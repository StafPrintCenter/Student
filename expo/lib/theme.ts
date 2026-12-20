import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// L'atelier d'impression : papier ivoire, encre brune, ambre de la marque. Titres en Fraunces, texte en Inter Tight.
export const palette = {
  light: {
    background: "#faf7f1",
    foreground: "#1f1b16",
    card: "#fffdf9",
    cardForeground: "#1f1b16",
    primary: "#a35a14",
    primaryForeground: "#ffffff",
    secondary: "#f1eae0",
    secondaryForeground: "#1f1b16",
    muted: "#f1eae0",
    mutedForeground: "#6b6257",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#e7dfd3",
    input: "#fffdf9",
    success: "#206e3e",
    warning: "#8a5e00",
    info: "#1e60a8",
  },
  dark: {
    background: "#17130f",
    foreground: "#f5efe6",
    card: "#221c16",
    cardForeground: "#f5efe6",
    primary: "#e39a4f",
    primaryForeground: "#1f1408",
    secondary: "#2e261e",
    secondaryForeground: "#f5efe6",
    muted: "#2e261e",
    mutedForeground: "#b5a998",
    destructive: "#ff6b5e",
    destructiveForeground: "#1f0a08",
    border: "#3a3027",
    input: "#221c16",
    success: "#6fcf8e",
    warning: "#f0be5a",
    info: "#7ab2f0",
  },
} as const;

export const fonts = {
  display: "Fraunces_600SemiBold",
  displayItalic: "Fraunces_500Medium_Italic",
  body: "InterTight_400Regular",
  bodyMedium: "InterTight_500Medium",
  bodySemibold: "InterTight_600SemiBold",
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
