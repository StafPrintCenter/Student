import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";

import { ErrorState, Icon, Pill, type PillTone, ScreenSkeleton, Surface, TabHeader, useTabPadding } from "@/components/app/ui";
import { SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import type { CalendarEvent } from "@/lib/api/types";
import { clock, dayKey, DAYS_SHORT, fcfa, longDay, monthYear, sameDay, shortDate } from "@/lib/format";
import { readable } from "@/lib/layout";
import { q } from "@/lib/queries";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const kinds: Record<CalendarEvent["kind"], { label: string; tone: PillTone }> = {
  lesson: { label: "Session sur site", tone: "primary" },
  live: { label: "Classe en ligne", tone: "info" },
  assignment: { label: "Échéance", tone: "warning" },
  exam: { label: "Examen", tone: "danger" },
  appointment: { label: "Rendez-vous", tone: "muted" },
};

interface Entry {
  id: string;
  date: Date;
  time: string;
  title: string;
  detail?: string;
  label: string;
  tone: PillTone;
}

const WEEK = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const weekStart = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));

function EntryCard({ entry, dated }: { entry: Entry; dated?: boolean }) {
  return (
    <Surface className="flex-row gap-item">
      <View className="w-[64px]">
        <Text className="font-body-semibold text-[17px] leading-[22px]">{dated ? shortDate(entry.date) : entry.time}</Text>
        {dated ? <Text variant="caption">{DAYS_SHORT[entry.date.getDay()]}</Text> : null}
      </View>
      <View className="flex-1 gap-inline">
        <Pill label={entry.label} tone={entry.tone} />
        <Text className="font-body-semibold text-[17px] leading-[22px]">{entry.title}</Text>
        {entry.detail ? <Text className="text-muted-foreground">{entry.detail}</Text> : null}
      </View>
    </Surface>
  );
}

export default function Calendar() {
  const pad = useTabPadding();
  const c = useThemeColors();
  const calendar = useQuery(q.calendar);
  const summary = useQuery(q.paymentSummary);
  const [mode, setMode] = useState<"week" | "month">("week");
  const [selected, setSelected] = useState(() => midnight(new Date()));
  const today = midnight(new Date());

  const entries = useMemo<Entry[]>(() => {
    const events = (calendar.data ?? []).map((e) => {
      const start = new Date(e.start);
      const end = new Date(e.end);
      return {
        id: e.uuid,
        date: start,
        time: clock(start),
        title: e.title,
        detail: [end > start ? `${clock(start)} – ${clock(end)}` : null, e.location].filter(Boolean).join(" · ") || undefined,
        ...kinds[e.kind],
      };
    });
    const dues = (summary.data?.rows ?? [])
      .filter((r) => r.enrollment.amount_due > 0)
      .map((r) => ({
        id: `due-${r.enrollment.uuid}`,
        date: new Date(r.due_date),
        time: "Solde",
        title: `Solde de ${fcfa(r.enrollment.amount_due)}`,
        detail: r.training.title,
        label: "Paiement",
        tone: "success" as const,
      }));
    return [...events, ...dues].sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [calendar.data, summary.data]);

  const marked = useMemo(() => new Set(entries.map((e) => dayKey(e.date))), [entries]);
  const dayEntries = entries.filter((e) => sameDay(e.date, selected));
  const soon = entries.filter((e) => midnight(e.date) > selected).slice(0, 4);

  const days = useMemo(() => {
    if (mode === "week") {
      const start = weekStart(selected);
      return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    }
    const first = new Date(selected.getFullYear(), selected.getMonth(), 1);
    const start = weekStart(first);
    const count = Math.ceil(((first.getDay() + 6) % 7 + new Date(selected.getFullYear(), selected.getMonth() + 1, 0).getDate()) / 7) * 7;
    return Array.from({ length: count }, (_, i) => addDays(start, i));
  }, [mode, selected]);

  const move = (dir: 1 | -1) =>
    setSelected((d) => (mode === "week" ? addDays(d, 7 * dir) : new Date(d.getFullYear(), d.getMonth() + dir, 1)));

  return (
    <FlatList
      className="flex-1 bg-background"
      data={calendar.isSuccess ? dayEntries : []}
      keyExtractor={(e) => e.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, ...pad, paddingHorizontal: 20, gap: 12 }}
      ListHeaderComponent={
        <View className="gap-inset">
          <TabHeader />
          <Text accessibilityRole="header" className="font-display text-[34px] leading-[42px]">
            Calendrier
          </Text>
          <SegmentedControl
            options={[
              { label: "Semaine", value: "week" },
              { label: "Mois", value: "month" },
            ]}
            value={mode}
            onChange={setMode}
          />
          <View className="flex-row items-center">
            <Text className="flex-1 font-body-semibold text-[17px] capitalize leading-[22px]">{monthYear(selected)}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={mode === "week" ? "Semaine précédente" : "Mois précédent"}
              onPress={() => move(-1)}
              className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-muted"
            >
              <Icon name="chevron.left" size={20} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={mode === "week" ? "Semaine suivante" : "Mois suivant"}
              onPress={() => move(1)}
              className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-muted"
            >
              <Icon name="chevron.right" size={20} />
            </Pressable>
          </View>
          <View>
            <View className="flex-row">
              {WEEK.map((d) => (
                <Text key={d} variant="caption" className="flex-1 text-center">
                  {d}
                </Text>
              ))}
            </View>
            <View className="flex-row flex-wrap">
              {days.map((d) => {
                const isSelected = sameDay(d, selected);
                const outside = mode === "month" && d.getMonth() !== selected.getMonth();
                return (
                  <Pressable
                    key={dayKey(d)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`${longDay(d)}${marked.has(dayKey(d)) ? ", avec des événements" : ""}`}
                    onPress={() => setSelected(d)}
                    style={{ width: `${100 / 7}%` }}
                    className="min-h-[52px] items-center justify-center gap-[3px] active:opacity-70"
                  >
                    <View className={cn("h-[36px] w-[36px] items-center justify-center rounded-full", isSelected && "bg-primary")}>
                      <Text
                        className={cn(
                          "font-body-medium text-[17px] leading-[22px]",
                          isSelected ? "text-primary-foreground" : outside ? "text-muted-foreground" : sameDay(d, today) ? "text-primary" : "text-foreground",
                        )}
                      >
                        {d.getDate()}
                      </Text>
                    </View>
                    <View className={cn("h-[5px] w-[5px] rounded-full", marked.has(dayKey(d)) && "bg-primary")} />
                  </Pressable>
                );
              })}
            </View>
          </View>
          <Text className="font-display text-[22px] leading-[28px]">{longDay(selected)}</Text>
          {calendar.isPending ? <ScreenSkeleton /> : null}
          {calendar.isError ? <ErrorState message="Le calendrier n'a pas pu être chargé." onRetry={calendar.refetch} /> : null}
        </View>
      }
      ListEmptyComponent={
        calendar.isSuccess ? <Text className="py-inset text-muted-foreground">Rien de prévu ce jour-là.</Text> : undefined
      }
      renderItem={({ item }) => <EntryCard entry={item} />}
      ListFooterComponent={
        soon.length ? (
          <View className="mt-group gap-item">
            <Text className="font-display text-[22px] leading-[28px]">Bientôt</Text>
            {soon.map((e) => (
              <EntryCard key={e.id} entry={e} dated />
            ))}
          </View>
        ) : undefined
      }
    />
  );
}
