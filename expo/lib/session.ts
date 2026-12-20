// Jeton Sanctum : dans le coffre du téléphone (expo-secure-store). L'aperçu web n'a pas de coffre et garde le stockage web.
import AsyncStorage from "@react-native-async-storage/async-storage";

import { SecureStore } from "./native";

const KEY = "staf.sanctum.token";
let memory: string | null = null;

export async function getToken(): Promise<string | null> {
  if (memory) return memory;
  try {
    memory = SecureStore ? await SecureStore.getItemAsync(KEY) : await AsyncStorage.getItem(KEY);
  } catch {
    memory = null;
  }
  return memory;
}

/** `remember` à false : le jeton ne vit que le temps de la session. */
export async function setToken(token: string, remember: boolean) {
  memory = token;
  if (!remember) return;
  if (SecureStore) await SecureStore.setItemAsync(KEY, token);
  else await AsyncStorage.setItem(KEY, token);
}

export async function clearToken() {
  memory = null;
  try {
    if (SecureStore) await SecureStore.deleteItemAsync(KEY);
    else await AsyncStorage.removeItem(KEY);
  } catch {}
}
