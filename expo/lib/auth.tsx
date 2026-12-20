import { useQueryClient } from "@tanstack/react-query";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { authApi } from "./api";
import type { Student } from "./api/types";
import { clearToken, getToken, setToken } from "./session";
import { cacheStorage } from "./storage";

const USER_KEY = "staf.user";

interface AuthState {
  user: Student | null;
  ready: boolean;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  activate: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<Student | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      const token = await getToken();
      const raw = token ? await cacheStorage.getItem(USER_KEY) : null;
      if (!live) return;
      if (raw) {
        try {
          setUser(JSON.parse(raw) as Student);
        } catch {}
      }
      setReady(true);
    })();
    return () => {
      live = false;
    };
  }, []);

  const open = useCallback(async (session: { token: string; student: Student }, remember: boolean) => {
    await setToken(session.token, remember);
    if (remember) await cacheStorage.setItem(USER_KEY, JSON.stringify(session.student));
    setUser(session.student);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      ready,
      login: async (email, password, remember) => open(await authApi.login(email, password), remember),
      activate: async (email, password) => open(await authApi.activate(email, password), true),
      logout: async () => {
        await authApi.logout();
        await clearToken();
        await cacheStorage.removeItem(USER_KEY);
        queryClient.clear();
        setUser(null);
      },
    }),
    [user, ready, open, queryClient],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within AuthProvider");
  return v;
}
