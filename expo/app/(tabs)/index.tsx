import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";

import { Avatar, ErrorState, Icon, PrimaryButton, ProgressBar, ScreenSkeleton, Surface, TabHeader, useTabPadding } from "@/components/app/ui";
import { Text } from "@/components/ui/Text";
import { hasUnlockedAccess } from "@/lib/api/utils";
import { lessonHref, nextLesson } from "@/lib/course";
import { coverFor } from "@/lib/covers";
import { clock, dayAndDate, fcfa } from "@/lib/format";
import { readable } from "@/lib/layout";
import { q } from "@/lib/queries";
import { useThemeColors } from "@/lib/theme";

export default function Home() {
  const pad = useTabPadding();
  const router = useRouter();
  const c = useThemeColors();
  const { data, isPending, isError, refetch, isRefetching } = useQuery(q.dashboard);

  const current = data?.current_trainings.find((e) => e.status === "in_progress") ?? data?.current_trainings[0];
  const next = current ? nextLesson(current.training) : null;
  const unlocked = current ? hasUnlockedAccess(current, current.training) : false;
  const session = data?.upcoming_sessions[0];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, ...pad, paddingHorizontal: 20 }}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={c.primary} />}
    >
      {isPending ? (
        <ScreenSkeleton />
      ) : isError ? (
        <ErrorState message="Votre accueil n'a pas pu être chargé." onRetry={refetch} />
      ) : (
        <View className="gap-group">
          <View className="gap-inset">
            <TabHeader>
              <View className="flex-row items-center gap-item">
                <Avatar name={`${data.student.first_name} ${data.student.last_name}`} photo={data.student.photo_url || undefined} />
                <Text className="flex-1 text-[17px] leading-[22px] text-muted-foreground">Bonjour, {data.student.first_name}</Text>
              </View>
            </TabHeader>
            <Text accessibilityRole="header" className="font-display text-[34px] leading-[42px]">
              Votre <Text className="font-display-italic text-[34px] leading-[42px] text-primary">atelier</Text> d'apprentissage
            </Text>
          </View>

          {current ? (
            <Surface className="gap-item">
              <View className="flex-row items-center gap-item">
                <Image source={coverFor(current.training.uuid)} style={{ width: 56, height: 56, borderRadius: 14 }} contentFit="cover" />
                <View className="flex-1 gap-inline">
                  <Text className="font-body-semibold text-[13px] leading-[18px] text-primary">CONTINUER</Text>
                  <Text className="font-display text-[20px] leading-[26px]">{current.training.title}</Text>
                </View>
              </View>
              {next ? (
                <Text className="text-muted-foreground">
                  Module {next.moduleIndex + 1} · Leçon {next.lessonIndex + 1} — {next.lesson.title}
                </Text>
              ) : (
                <Text className="text-muted-foreground">Toutes les leçons sont terminées.</Text>
              )}
              <View className="flex-row items-center gap-item">
                <ProgressBar value={current.progress} className="flex-1" />
                <Text className="font-body-semibold">{current.progress} %</Text>
              </View>
              {unlocked ? (
                <PrimaryButton
                  label={next ? "Reprendre" : "Revoir la formation"}
                  icon="play.fill"
                  onPress={() => router.push(next ? lessonHref(current.training.uuid, next.lesson) : `/formation/${current.training.uuid}`)}
                />
              ) : (
                <PrimaryButton label="Régler l'acompte pour commencer" onPress={() => router.push("/(tabs)/paiements")} />
              )}
            </Surface>
          ) : (
            <Surface className="gap-item">
              <Text className="font-display text-[20px] leading-[26px]">Aucune formation en cours</Text>
              <Text className="text-muted-foreground">Choisissez une formation pour commencer à apprendre.</Text>
              <PrimaryButton label="Voir les formations" onPress={() => router.push("/(tabs)/formations")} />
            </Surface>
          )}

          <View className="flex-row gap-item">
            <Surface className="flex-1 gap-inline">
              <Text className="text-muted-foreground">Progression</Text>
              <Text className="font-display text-[34px] leading-[42px]">{data.overall_progress} %</Text>
            </Surface>
            <Surface className="flex-1 gap-inline">
              <Text className="text-muted-foreground">Assiduité</Text>
              <Text className="font-display text-[34px] leading-[42px]">{data.attendance_percentage} %</Text>
            </Surface>
          </View>

          <View className="gap-item">
            {data.outstanding_balance > 0 ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/(tabs)/paiements")}
                className="min-h-[64px] flex-row items-center gap-item rounded-card bg-primary/10 p-inset active:opacity-80"
              >
                <View className="flex-1">
                  <Text className="text-muted-foreground">Solde à régler</Text>
                  <Text className="font-body-semibold text-[20px] leading-[26px]">{fcfa(data.outstanding_balance)}</Text>
                </View>
                <Text className="font-body-semibold text-[17px] leading-[22px] text-primary">Payer</Text>
                <Icon name="arrow.right" size={18} color={c.primary} />
              </Pressable>
            ) : null}
            {session ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/(tabs)/calendrier")}
                className="min-h-[64px] flex-row items-center gap-item rounded-card border-hairline border-border bg-card p-inset active:opacity-80"
              >
                <Icon name="calendar" size={22} color={c.primary} />
                <View className="flex-1">
                  <Text className="text-muted-foreground">Prochaine session</Text>
                  <Text className="font-body-semibold text-[17px] leading-[22px]">
                    {dayAndDate(session.start)} · {clock(session.start)}
                  </Text>
                  <Text variant="caption">{session.title}</Text>
                </View>
                <Icon name="chevron.right" size={18} color={c.mutedForeground} />
              </Pressable>
            ) : null}
          </View>
        </View>
      )}
    </ScrollView>
  );
}
