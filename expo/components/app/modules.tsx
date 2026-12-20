import { useState } from "react";
import { Pressable, View } from "react-native";

import { Icon } from "@/components/app/ui";
import { Text } from "@/components/ui/Text";
import type { Lesson, Training } from "@/lib/api/types";
import { kindLabel } from "@/lib/course";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Les modules d'une formation, repliables ; une leçon s'ouvre d'un toucher quand le contenu est débloqué. */
export function ModuleList({
  training,
  locked,
  activeLessonId,
  onOpen,
}: {
  training: Training;
  locked: boolean;
  activeLessonId?: string;
  onOpen: (lesson: Lesson) => void;
}) {
  const c = useThemeColors();
  const initial = Math.max(
    0,
    training.modules.findIndex((m) =>
      activeLessonId ? m.lessons.some((l) => l.uuid === activeLessonId) : m.lessons.some((l) => !l.completed),
    ),
  );
  const [open, setOpen] = useState<number | null>(initial);

  return (
    <View className="overflow-hidden rounded-card border-hairline border-border bg-card">
      {training.modules.map((m, mi) => {
        const done = m.lessons.length > 0 && m.lessons.every((l) => l.completed);
        const expanded = open === mi;
        return (
          <View key={m.uuid}>
            {mi > 0 ? <View className="ml-inset h-hairline bg-border" /> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              onPress={() => setOpen(expanded ? null : mi)}
              className="min-h-[56px] flex-row items-center gap-item px-inset py-item active:bg-muted"
            >
              <View className="flex-1">
                <Text className="font-body-semibold text-[17px] leading-[22px]">
                  Module {mi + 1} · {m.title}
                </Text>
              </View>
              {done ? <Icon name="checkmark.circle.fill" size={20} color={c.success} /> : null}
              <Icon name={expanded ? "chevron.up" : "chevron.down"} size={20} color={c.mutedForeground} />
            </Pressable>
            {expanded
              ? m.lessons.map((l, li) => {
                const active = l.uuid === activeLessonId;
                return (
                  <Pressable
                    key={l.uuid}
                    accessibilityRole="button"
                    accessibilityLabel={`${l.title}, ${kindLabel[l.kind]}, ${l.duration_minutes} minutes${l.completed ? ", terminée" : ""}${locked ? ", verrouillée" : ""}`}
                    onPress={() => onOpen(l)}
                    className={cn("min-h-[52px] flex-row items-center gap-item px-inset py-stack active:bg-muted", active && "bg-primary/10")}
                  >
                    <Text className={cn("w-[32px] font-body-medium", active ? "text-primary" : "text-muted-foreground")}>
                      {mi + 1}.{li + 1}
                    </Text>
                    <View className="flex-1">
                      <Text className={cn("text-[15px] leading-[21px]", active && "font-body-semibold text-primary")}>{l.title}</Text>
                      <Text variant="caption">
                        {kindLabel[l.kind]} · {l.duration_minutes} min
                      </Text>
                    </View>
                    {locked ? (
                      <Icon name="lock" size={18} color={c.mutedForeground} />
                    ) : l.completed ? (
                      <Icon name="checkmark.circle.fill" size={20} color={c.success} />
                    ) : active ? (
                      <Icon name="play.circle.fill" size={20} color={c.primary} />
                    ) : null}
                  </Pressable>
                );
              })
              : null}
          </View>
        );
      })}
    </View>
  );
}
