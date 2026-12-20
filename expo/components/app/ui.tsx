import { Image } from "expo-image";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { type AndroidSymbol, type SFSymbol, SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { ActivityIndicator, type ColorValue, Platform, Pressable, View, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Text } from "@/components/ui/Text";
import { q } from "@/lib/queries";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function Icon({
  name,
  size = 22,
  color,
  android,
}: {
  name: SFSymbol;
  size?: number;
  color?: ColorValue;
  android?: AndroidSymbol;
}) {
  const c = useThemeColors();
  return <SymbolView {...symbolProps(name, android ? { android } : {})} size={size} tintColor={color ?? c.foreground} />;
}

/** Marges haute et basse d'un écran d'onglet : la barre native s'en charge sur iPhone. */
export function useTabPadding() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + 12,
    paddingBottom: (Platform.OS === "web" ? clearance : 0) + 32,
  };
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
      className={cn("h-[8px] overflow-hidden rounded-full bg-muted", className)}
    >
      <View className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
    </View>
  );
}

const pillTones = {
  primary: ["bg-primary/15", "text-primary"],
  success: ["bg-success/15", "text-success"],
  info: ["bg-info/15", "text-info"],
  warning: ["bg-warning/15", "text-warning"],
  danger: ["bg-destructive/15", "text-destructive"],
  muted: ["bg-muted", "text-muted-foreground"],
} as const;
export type PillTone = keyof typeof pillTones;

export function Pill({ label, tone = "primary" }: { label: string; tone?: PillTone }) {
  const [bg, fg] = pillTones[tone];
  return (
    <View className={cn("self-start rounded-full px-[10px] py-[4px]", bg)}>
      <Text className={cn("font-body-medium text-[13px] leading-[18px]", fg)}>{label}</Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
  icon,
  variant = "solid",
  className,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: SFSymbol;
  variant?: "solid" | "outline";
  className?: string;
}) {
  const c = useThemeColors();
  const solid = variant === "solid";
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={onPress}
      className={cn(
        "min-h-[52px] flex-row items-center justify-center gap-stack rounded-control px-inset active:opacity-80",
        solid ? "bg-primary" : "border border-primary bg-transparent",
        off && "opacity-50",
        className,
      )}
    >
      {loading ? (
        <ActivityIndicator color={solid ? c.primaryForeground : c.primary} />
      ) : (
        <>
          <Text className={cn("font-body-semibold text-[17px] leading-[22px]", solid ? "text-primary-foreground" : "text-primary")}>
            {label}
          </Text>
          {icon ? <Icon name={icon} size={18} color={solid ? c.primaryForeground : c.primary} /> : null}
        </>
      )}
    </Pressable>
  );
}

export function Surface({ className, ...props }: ViewProps) {
  return <View className={cn("rounded-card border-hairline border-border bg-card p-inset", className)} {...props} />;
}

export function Skeleton({ className }: { className?: string }) {
  return <View className={cn("rounded-control bg-muted", className)} />;
}

export function ScreenSkeleton() {
  return (
    <View className="gap-item px-margin pt-group" accessibilityLabel="Chargement">
      <Skeleton className="h-[34px] w-2/3" />
      <Skeleton className="h-[160px]" />
      <Skeleton className="h-[84px]" />
      <Skeleton className="h-[84px]" />
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View className="items-center gap-item px-margin py-pause">
      <Icon name="wifi" size={32} />
      <Text className="text-center text-muted-foreground">{message}</Text>
      <PrimaryButton label="Réessayer" variant="outline" onPress={onRetry} className="self-stretch" />
    </View>
  );
}

export function Avatar({ name, photo, size = 44 }: { name: string; photo?: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((p) => p[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2 }}
      className="items-center justify-center overflow-hidden bg-primary/15"
    >
      {photo ? (
        <Image source={{ uri: photo }} style={{ width: size, height: size }} contentFit="cover" />
      ) : (
        <Text className="font-body-semibold text-primary" style={{ fontSize: size * 0.36, lineHeight: size * 0.5 }}>
          {initials}
        </Text>
      )}
    </View>
  );
}

/** L'en-tête d'un écran ouvert depuis un onglet : retour, titre, une action. */
export function PushHeader({ title, right, close }: { title: string; right?: ReactNode; close?: boolean }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 4 }} className="flex-row items-center gap-stack bg-background px-stack pb-stack">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={close ? "Fermer" : "Retour"}
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)"))}
        className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-muted"
      >
        <Icon name={close ? "xmark" : "chevron.left"} size={22} />
      </Pressable>
      <Text className="flex-1 text-center font-display text-[20px] leading-[26px]">{title}</Text>
      <View className="min-h-[44px] min-w-[44px] items-center justify-center">{right}</View>
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return <Text className="font-display text-[22px] leading-[28px]">{children}</Text>;
}

/** La cloche des onglets : ouvre les notifications et compte celles qui ne sont pas lues. */
export function BellButton() {
  const router = useRouter();
  const { data } = useQuery(q.notifications);
  const unread = (data ?? []).filter((n) => !n.read).length;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={unread ? `Notifications, ${unread} non lues` : "Notifications"}
      onPress={() => router.push("/notifications")}
      className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-muted"
    >
      <Icon name="bell" size={24} />
      {unread ? (
        <View className="absolute right-[4px] top-[4px] min-w-[18px] items-center rounded-full bg-primary px-[4px]">
          <Text className="font-body-semibold text-[11px] leading-[18px] text-primary-foreground">{unread > 9 ? "9+" : unread}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/** L'en-tête d'un onglet : la marque (ou ce que l'écran y met) à gauche, la cloche à droite. */
export function TabHeader({ children }: { children?: ReactNode }) {
  return (
    <View className="flex-row items-center gap-item">
      <View className="flex-1">
        {children ?? (
          <Text accessibilityRole="header" className="font-display text-[20px] leading-[26px]">
            STAF <Text className="font-display text-[20px] leading-[26px] text-primary">Learn</Text>
          </Text>
        )}
      </View>
      <BellButton />
    </View>
  );
}

/** Une paire libellé / valeur sur une ligne. */
export function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View className="flex-row items-baseline justify-between gap-item">
      <Text className="text-muted-foreground">{label}</Text>
      <Text className={cn("flex-1 text-right", strong ? "font-body-semibold text-[17px] leading-[22px]" : "font-body-medium")}>{value}</Text>
    </View>
  );
}
