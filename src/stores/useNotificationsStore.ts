import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { studentFetch } from "@/lib/api/resolve-url";
import { parseApiError } from "@/lib/api/error";
import type {
  APINotificationDetail,
  APINotificationListItem,
  APINotificationPreference,
  APINotificationsMeta,
  DeliveryMode,
  NotificationCategory,
  NotificationAction,
  APICleanupSettings,
} from "@/data/notifications";

const COMMUNITY_LAST_VISIT_KEY = "community:last-visited";

export function useUnreadCommunityActivityCount() {
  const q = useQuery({
    queryKey: ["community", "activity-count"],
    queryFn: async () => {
      const since = window.localStorage.getItem(COMMUNITY_LAST_VISIT_KEY);
      const qp = new URLSearchParams();
      if (since) qp.set("since", since);
      const response = await studentFetch(`/api/community/activity-count?${qp.toString()}`);
      if (!response.ok)
        throw await parseApiError(
          response,
          "Erreur lors du chargement des activités communautaires.",
        );
      const json = (await response.json()) as { data: { activityCount: number } };
      return json.data.activityCount;
    },
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
  return { count: q.data ?? 0 };
}

export function useMarkCommunityActivityVisited(pathname: string) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!pathname.startsWith("/community")) return;
    window.localStorage.setItem(COMMUNITY_LAST_VISIT_KEY, new Date().toISOString());
    qc.invalidateQueries({ queryKey: ["community", "activity-count"] });
  }, [pathname, qc]);
}

export interface NotificationsListParams {
  page?: number;
  perPage?: number;
}

async function fetchList(params: NotificationsListParams) {
  const qp = new URLSearchParams();
  if (params.page) qp.append("page", String(params.page));
  if (params.perPage) qp.append("perPage", String(params.perPage));
  const response = await studentFetch(`/api/notifications/manage/list?${qp.toString()}`);
  if (!response.ok)
    throw await parseApiError(response, "Erreur lors du chargement des notifications.");
  return (await response.json()) as { data: APINotificationListItem[]; meta: APINotificationsMeta };
}

export function useNotificationsList(params: NotificationsListParams = {}, enabled = true) {
  const q = useQuery({
    queryKey: ["notifications", "list", params],
    queryFn: () => fetchList(params),
    enabled,
    staleTime: 15_000,
  });
  return {
    items: q.data?.data ?? [],
    meta: q.data?.meta ?? null,
    isLoading: q.isLoading,
    isError: q.isError,
    refetch: q.refetch,
  };
}

/** Badge : rafraîchi toutes les 60 s */
export function useUnreadCount() {
  const q = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: async () => {
      const response = await studentFetch(`/api/notifications/manage/unread-count`);
      if (!response.ok)
        throw await parseApiError(response, "Erreur lors du chargement du compteur.");
      const json = (await response.json()) as { data: { unreadCount: number } };
      return json.data.unreadCount;
    },
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
  return { count: q.data ?? 0 };
}

/** Ouvrir le détail marque la notification comme lue côté backend : on rafraîchit liste + badge. */
function unwrapDetail(json: unknown): APINotificationDetail {
  const obj = json as Record<string, unknown>;
  const looksLikeNotification = (o: unknown): o is APINotificationDetail =>
    !!o && typeof o === "object" && "id" in o && "category" in o;

  if (looksLikeNotification(obj)) return obj;
  if (looksLikeNotification(obj.data)) return obj.data;
  throw new Error("Format de notification inattendu.");
}

/** Ouvrir le détail marque la notification comme lue côté backend : on rafraîchit liste + badge. */
export function useNotificationDetail(id: string | undefined) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["notifications", "detail", id],
    enabled: !!id,
    queryFn: async () => {
      const response = await studentFetch(`/api/notifications/manage/${id}`);
      if (response.status === 404) return null;
      if (!response.ok)
        throw await parseApiError(response, "Erreur lors du chargement de la notification.");
      const notification = unwrapDetail(await response.json());
      qc.invalidateQueries({ queryKey: ["notifications", "list"] });
      qc.invalidateQueries({ queryKey: ["notifications", "unread-count"] });
      return notification;
    },
  });
  return { notification: q.data ?? null, isLoading: q.isLoading, isError: q.isError };
}

export function useMarkAsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await studentFetch(`/api/notifications/manage/${id}/read`, {
        method: "PATCH",
      });
      if (!response.ok)
        throw await parseApiError(response, "Impossible de marquer la notification comme lue.");
      return (
        ((await response.json()) as { message?: string }).message ??
        "Notification marquée comme lue."
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useMarkAllAsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const response = await studentFetch(`/api/notifications/manage/read-all`, {
        method: "PATCH",
      });
      if (!response.ok) throw await parseApiError(response, "Impossible de tout marquer comme lu.");
      return (
        ((await response.json()) as { message?: string }).message ??
        "Notifications marquées comme lues."
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useNotificationPreferences() {
  const q = useQuery({
    queryKey: ["notification-preferences"],
    queryFn: async () => {
      const response = await studentFetch(`/api/notifications/preferences`);
      if (!response.ok)
        throw await parseApiError(response, "Erreur lors du chargement des préférences.");
      return ((await response.json()) as { data: APINotificationPreference[] }).data;
    },
  });
  return { preferences: q.data ?? [], isLoading: q.isLoading, isError: q.isError };
}

export interface UpdatePreferenceParams {
  category: NotificationCategory;
  enabled: boolean;
  deliveryMode: DeliveryMode;
  scheduleDays?: number[];
  scheduleStartTime?: string; // HH:mm
  scheduleEndTime?: string; // HH:mm
}

export function useUpdatePreference() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ category, ...body }: UpdatePreferenceParams) => {
      const response = await studentFetch(`/api/notifications/preferences/${category}/category`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok)
        throw await parseApiError(response, "Impossible d'enregistrer la préférence.");
      return ((await response.json()) as { data: APINotificationPreference }).data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notification-preferences"] }),
  });
}

export function useUpdateActionPreference() {
  return useMutation({
    mutationFn: async ({
      category,
      action,
      enabled,
    }: {
      category: NotificationCategory;
      action: NotificationAction;
      enabled: boolean;
    }) => {
      const response = await studentFetch(
        `/api/notifications/preferences/${category}/actions/${action}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ enabled }),
        },
      );
      if (!response.ok)
        throw await parseApiError(response, "Impossible d'enregistrer la préférence.");
      return ((await response.json()) as { message?: string }).message ?? "Préférence mise à jour.";
    },
  });
}

export function useDeleteNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await studentFetch(`/api/notifications/manage/${id}/delete`, {
        method: "DELETE",
      });
      if (!response.ok)
        throw await parseApiError(response, "Impossible de supprimer la notification.");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export type BulkDeleteParams =
  | { scope: "selected"; ids: string[] }
  | { scope: "all"; category?: NotificationCategory | ""; readOnly?: boolean };

export function useBulkDeleteNotifications() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: BulkDeleteParams) => {
      const qp = new URLSearchParams({ scope: params.scope });
      if (params.scope === "selected") {
        params.ids.forEach((id) => qp.append("ids[]", id));
      } else {
        if (params.category) qp.append("category", params.category);
        if (params.readOnly) qp.append("readOnly", "1");
      }
      const response = await studentFetch(`/api/notifications/manage/delete?${qp.toString()}`, {
        method: "DELETE",
      });
      if (!response.ok)
        throw await parseApiError(response, "Impossible de supprimer les notifications.");
      const json = (await response.json()) as { message?: string; data?: { deleted: number } };
      return {
        message: json.message ?? "Notifications supprimées.",
        deleted: json.data?.deleted ?? 0,
      };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useCleanupSettings() {
  const q = useQuery({
    queryKey: ["notification-cleanup"],
    queryFn: async () => {
      const response = await studentFetch(`/api/notifications/settings/cleanup`);
      if (!response.ok)
        throw await parseApiError(response, "Erreur lors du chargement des réglages de nettoyage.");
      return ((await response.json()) as { data: APICleanupSettings }).data;
    },
  });
  return { settings: q.data ?? null, isLoading: q.isLoading, isError: q.isError };
}

export function useUpdateCleanupSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: { enabled: boolean; days: number; includeUnread: boolean }) => {
      const response = await studentFetch(`/api/notifications/settings/cleanup`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok)
        throw await parseApiError(response, "Impossible d'enregistrer les réglages.");
      return ((await response.json()) as { message?: string }).message ?? "Réglages enregistrés.";
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notification-cleanup"] }),
  });
}
