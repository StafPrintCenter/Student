import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ErrorState, PushHeader, ScreenSkeleton } from "@/components/app/ui";
import { EmptyState } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { notificationApi } from "@/lib/api";
import { readable } from "@/lib/layout";
import { q } from "@/lib/queries";

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery(q.notifications);
  const readAll = useMutation({
    mutationFn: notificationApi.markAllRead,
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const unread = (data ?? []).some((n) => !n.read);

  return (
    <View className="flex-1 bg-background">
      <PushHeader title="Notifications" />
      {isPending ? (
        <ScreenSkeleton />
      ) : isError ? (
        <ErrorState message="Les notifications n'ont pas pu être chargées." onRetry={refetch} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(n) => n.uuid}
          contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingBottom: insets.bottom + 32 }}
          ListHeaderComponent={
            unread ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => readAll.mutate()}
                className="min-h-[44px] justify-center self-end active:opacity-70"
              >
                <Text className="font-body-semibold text-primary">Tout marquer comme lu</Text>
              </Pressable>
            ) : undefined
          }
          ListEmptyComponent={<EmptyState title="Aucune notification" description="Vos rappels et messages du centre arriveront ici." />}
          ItemSeparatorComponent={() => <View className="h-hairline bg-border" />}
          renderItem={({ item }) => (
            <View className="flex-row gap-item py-inset">
              <View className={item.read ? "mt-[7px] h-[8px] w-[8px]" : "mt-[7px] h-[8px] w-[8px] rounded-full bg-primary"} />
              <View className="flex-1 gap-inline">
                <Text className="font-body-semibold text-[17px] leading-[22px]">{item.title}</Text>
                <Text className="text-muted-foreground">{item.body}</Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}
