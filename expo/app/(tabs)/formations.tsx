import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";

import { ErrorState, Icon, Pill, ScreenSkeleton, TabHeader, useTabPadding } from "@/components/app/ui";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { coverFor } from "@/lib/covers";
import { fcfa } from "@/lib/format";
import { readable } from "@/lib/layout";
import { q } from "@/lib/queries";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const ALL = "Tout";

export default function Catalogue() {
  const pad = useTabPadding();
  const router = useRouter();
  const c = useThemeColors();
  const trainings = useQuery(q.trainings);
  const enrollments = useQuery(q.enrollments);
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState(ALL);

  const themes = useMemo(() => [ALL, ...new Set((trainings.data ?? []).map((t) => t.theme))], [trainings.data]);
  const enrolled = useMemo(() => new Set((enrollments.data ?? []).map((e) => e.training_uuid)), [enrollments.data]);
  const items = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return (trainings.data ?? []).filter(
      (t) =>
        (theme === ALL || t.theme === theme) &&
        (!needle || t.title.toLowerCase().includes(needle) || t.theme.toLowerCase().includes(needle)),
    );
  }, [trainings.data, search, theme]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        data={trainings.isPending || trainings.isError ? [] : items}
        keyExtractor={(t) => t.uuid}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, ...pad, paddingHorizontal: 20, gap: 16 }}
        ListHeaderComponent={
          <View className="gap-inset">
            <TabHeader />
            <Text accessibilityRole="header" className="font-display text-[34px] leading-[42px]">
              Formations
            </Text>
            <View className="justify-center">
              <Input
                value={search}
                onChangeText={setSearch}
                accessibilityLabel="Rechercher une formation"
                placeholder="Rechercher une formation…"
                placeholderTextColor={c.mutedForeground}
                returnKeyType="search"
                autoCorrect={false}
                className="min-h-[48px] border-hairline border-border pl-[44px] font-body text-[17px]"
              />
              <View className="absolute left-[14px]" pointerEvents="none">
                <Icon name="magnifyingglass" size={20} color={c.mutedForeground} />
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8 }}>
              {themes.map((t) => {
                const selected = t === theme;
                return (
                  <Pressable
                    key={t}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setTheme(t)}
                    className={cn(
                      "min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-inset active:opacity-80",
                      selected ? "bg-primary" : "border-hairline border-border bg-card",
                    )}
                  >
                    <Text className={cn("font-body-medium", selected ? "text-primary-foreground" : "text-foreground")}>{t}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            {trainings.isPending ? <ScreenSkeleton /> : null}
            {trainings.isError ? (
              <ErrorState message="Les formations n'ont pas pu être chargées." onRetry={trainings.refetch} />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          trainings.isSuccess ? (
            <View className="items-center gap-stack py-pause">
              <Text className="font-display text-[20px] leading-[26px]">Aucune formation trouvée</Text>
              <Text className="text-center text-muted-foreground">Essayez un autre mot ou une autre catégorie.</Text>
            </View>
          ) : undefined
        }
        renderItem={({ item: t }) => {
          const left = t.maximum_students - t.current_students;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t.title}, ${t.level}, ${fcfa(t.price)}`}
              onPress={() => router.push(`/formation/${t.uuid}`)}
              className="overflow-hidden rounded-card border-hairline border-border bg-card active:opacity-80"
            >
              <Image source={coverFor(t.uuid)} style={{ width: "100%", height: 140 }} contentFit="cover" />
              <View className="gap-stack p-inset">
                <View className="flex-row items-center gap-stack">
                  <Pill label={t.level} tone="muted" />
                  {enrolled.has(t.uuid) ? <Pill label="Inscrit" tone="success" /> : null}
                </View>
                <Text className="font-display text-[20px] leading-[26px]">{t.title}</Text>
                <Text className="text-muted-foreground">
                  {t.duration} · {t.location}
                </Text>
                <View className="flex-row items-baseline justify-between gap-item">
                  <Text className="font-body-semibold text-[17px] leading-[22px]">{fcfa(t.price)}</Text>
                  {enrolled.has(t.uuid) ? null : (
                    <Text className="flex-1 text-right text-muted-foreground">
                      {left > 0 ? `${left} place${left > 1 ? "s" : ""} restante${left > 1 ? "s" : ""}` : "Complet"}
                    </Text>
                  )}
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </KeyboardAvoidingView>
  );
}
