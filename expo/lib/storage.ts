// Cache hors ligne : MMKV sur le téléphone, AsyncStorage tant que MMKV n'est pas dans l'app installée (et en aperçu web).
import AsyncStorage from "@react-native-async-storage/async-storage";

import { MMKV } from "./native";

function open() {
  try {
    return MMKV ? MMKV.createMMKV({ id: "staf-learn-cache" }) : null;
  } catch {
    return null;
  }
}
const mmkv = open();

export const cacheStorage = {
  getItem: async (key: string): Promise<string | null> =>
    mmkv ? (mmkv.getString(key) ?? null) : AsyncStorage.getItem(key),
  setItem: async (key: string, value: string): Promise<void> => {
    if (mmkv) mmkv.set(key, value);
    else await AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    if (mmkv) mmkv.remove(key);
    else await AsyncStorage.removeItem(key);
  },
};
