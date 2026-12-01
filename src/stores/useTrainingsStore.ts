import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { studentFetch } from "@/lib/api/resolve-url";
import { parseApiError } from "@/lib/api/error";
import type {
  APIStudentTrainingEnrollment,
  APIStudentTrainingDetailResponse,
  APIPublicTrainingCatalogItem,
  APIPublicTrainingDetail,
  TrainingEnrollmentStatus,
  TrainingPaymentStatus,
} from "@/data/trainings";

const resourceKey = "trainings";

interface CatalogListResponse {
  data: APIPublicTrainingCatalogItem[];
  links: unknown;
  meta: {
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
    from: number | null;
    to: number | null;
  };
}

export interface TrainingsCatalogParams {
  page?: number;
  perPage?: number;
  query?: string;
  category?: string;
  sortBy?: "default" | "alpha" | "price" | "duration" | "level" | "enrollment";
  sortDir?: "asc" | "desc";
  availableOnly?: boolean;
}

export interface StudentTrainingListParams {
  query?: string;
  status?: TrainingEnrollmentStatus;
  paymentStatus?: TrainingPaymentStatus;
  sortBy?: "default" | "alpha" | "enrolledAt" | "progress" | "status";
  sortDir?: "asc" | "desc";
}

/* ---- Mes formations (inscriptions de l'étudiant connecté) ---- */

async function fetchTrainings(
  params: StudentTrainingListParams = {},
): Promise<APIStudentTrainingEnrollment[]> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, String(value));
  }
  const queryString = query.toString();
  const suffix = queryString ? `?${queryString}` : "";
  const response = await studentFetch(`/api/student/trainings/catalogs/list${suffix}`);
  if (!response.ok)
    throw await parseApiError(response, "Erreur lors de la récupération de vos formations.");
  const json: { data: APIStudentTrainingEnrollment[] } = await response.json();
  return json.data;
}

export const fetchStudentTrainings = fetchTrainings;

export function useStudentTrainingsList(params: StudentTrainingListParams = {}) {
  const query = useQuery({
    queryKey: [resourceKey, "student-list", params],
    queryFn: () => fetchTrainings(params),
    staleTime: 1000 * 30,
  });
  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/* ---- Catalogue public (liste) ---- */

async function fetchCatalog(params: TrainingsCatalogParams = {}): Promise<CatalogListResponse> {
  const qp = new URLSearchParams();
  qp.append("page", String(params.page ?? 1));
  qp.append("perPage", String(params.perPage ?? 12));
  if (params.query) qp.append("query", params.query);
  if (params.category) qp.append("category", params.category);
  if (params.sortBy) qp.append("sortBy", params.sortBy);
  if (params.sortDir) qp.append("sortDir", params.sortDir);
  if (params.availableOnly) qp.append("availableOnly", "1");

  const response = await studentFetch(`/api/public/trainings/catalogs/list?${qp.toString()}`);
  if (!response.ok)
    throw await parseApiError(response, "Erreur lors de la récupération du catalogue.");
  return response.json();
}

export const fetchTrainingsCatalog = fetchCatalog;

export function useTrainingsCatalog(params: TrainingsCatalogParams = {}) {
  const query = useQuery({
    queryKey: [resourceKey, "catalog", params],
    queryFn: () => fetchCatalog(params),
    staleTime: 1000 * 30,
  });
  return {
    items: query.data?.data ?? [],
    meta: query.data?.meta ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/* ---- Détail public - route /trainings/public/$id, pour toute formation du catalogue ---- */

async function fetchPublicDetail(id: string): Promise<APIPublicTrainingDetail | null> {
  const response = await studentFetch(`/api/public/trainings/catalogs/${id}`);
  if (response.status === 404) return null;
  if (!response.ok)
    throw await parseApiError(response, "Erreur lors de la récupération de la formation.");
  const json: { data: APIPublicTrainingDetail } = await response.json();
  return json.data;
}

export const fetchPublicTrainingDetail = fetchPublicDetail;

export function usePublicTrainingDetail(id: string | undefined) {
  const query = useQuery({
    queryKey: [resourceKey, "public-detail", id],
    queryFn: () => fetchPublicDetail(id as string),
    enabled: !!id,
  });
  return {
    item: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/* ---- Détail privé - route /trainings/$id, uniquement pour une formation où l'étudiant est inscrit ---- */

async function fetchTrainingById(id: string): Promise<APIStudentTrainingDetailResponse | null> {
  const response = await studentFetch(`/api/student/trainings/catalogs/${id}`);

  if (response.status === 404 || response.status === 403) return null;
  if (!response.ok)
    throw await parseApiError(response, "Erreur lors de la récupération de la formation.");
  return response.json();
}

export const fetchStudentTrainingById = fetchTrainingById;

export function useStudentTrainingDetail(id: string | undefined) {
  const query = useQuery({
    queryKey: [resourceKey, "student-detail", id],
    queryFn: () => fetchTrainingById(id as string),
    enabled: !!id,
  });
  return {
    item: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/* ---- Souscription ---- */

async function subscribeTraining(id: string): Promise<void> {
  const response = await studentFetch(`/api/student/trainings/catalogs/${id}/subscribe`, {
    method: "POST",
  });
  if (!response.ok)
    throw await parseApiError(response, "Erreur lors de la souscription à la formation.");
}

export const subscribeToTraining = subscribeTraining;

export function useSubscribeToTraining() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => subscribeTraining(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [resourceKey] }),
  });
}
