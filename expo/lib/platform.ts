import { Platform } from "react-native";

type BrowserWindow = { parent: unknown };
type GlobalWithWindow = typeof globalThis & { window?: BrowserWindow };

const browserWindow = (globalThis as GlobalWithWindow).window;

export const isEmbeddedWeb =
  Platform.OS === "web" && browserWindow !== undefined && browserWindow.parent !== browserWindow;
