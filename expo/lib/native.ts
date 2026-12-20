// Modules natifs ajoutés après la première installation : chargés seulement s'ils sont dans l'app installée.
import { requireOptionalNativeModule } from "expo";
import type * as DocumentPickerModule from "expo-document-picker";
import type * as ImagePickerModule from "expo-image-picker";
import type * as PrintModule from "expo-print";
import type * as SecureStoreModule from "expo-secure-store";
import type * as SharingModule from "expo-sharing";
import type * as VideoModule from "expo-video";
import { Platform, TurboModuleRegistry } from "react-native";
import type * as MMKVModule from "react-native-mmkv";

const web = Platform.OS === "web";

export const SecureStore: typeof SecureStoreModule | null =
  !web && requireOptionalNativeModule("ExpoSecureStore") ? require("expo-secure-store") : null;
export const Video: typeof VideoModule | null =
  web || requireOptionalNativeModule("ExpoVideo") ? require("expo-video") : null;
export const DocumentPicker: typeof DocumentPickerModule | null =
  web || requireOptionalNativeModule("ExpoDocumentPicker") ? require("expo-document-picker") : null;
export const ImagePicker: typeof ImagePickerModule | null =
  web || requireOptionalNativeModule("ExponentImagePicker") ? require("expo-image-picker") : null;
export const Print: typeof PrintModule | null =
  web || requireOptionalNativeModule("ExpoPrint") ? require("expo-print") : null;
export const Sharing: typeof SharingModule | null =
  !web && requireOptionalNativeModule("ExpoSharing") ? require("expo-sharing") : null;
export const MMKV: typeof MMKVModule | null =
  !web && TurboModuleRegistry?.get("NitroModules") ? require("react-native-mmkv") : null;
