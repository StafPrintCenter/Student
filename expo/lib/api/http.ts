// Point de branchement de la future API REST Laravel (Sanctum).
// Tant que EXPO_PUBLIC_API_URL n'est pas défini, l'app lit la couche fictive de ./index.ts, au même format.
import { getToken } from "@/lib/session";

export const API_URL: string | undefined = process.env.EXPO_PUBLIC_API_URL;

export async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_URL) throw new Error("API non configurée");
  const token = await getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : null),
      ...init.headers,
    },
  });
  if (!res.ok) throw new Error(`Erreur ${res.status}`);
  return (await res.json()) as T;
}
