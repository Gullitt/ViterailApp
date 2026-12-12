import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError, api, setUnauthorizedHandler, tokenStore } from "./api";
import type { Me } from "./types";

interface AuthState {
  user: Me | null;
  ready: boolean;
  isModerator: boolean;
  login: (email: string, password: string) => Promise<Me>;
  register: (name: string, email: string, password: string) => Promise<Me>;
  logout: () => void;
  setUser: (u: Me) => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => {
    tokenStore.set(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) {
      setReady(true);
      return;
    }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = (attempt: number) => {
      api<{ user: Me; token?: string }>("/auth/me")
        .then((r) => {
          if (cancelled) return;
          if (r.token) tokenStore.set(r.token); // renewed for another 7 days
          setUser(r.user);
          setReady(true);
        })
        .catch((e) => {
          if (cancelled) return;
          // Only a rejected token means "logged out" (the 401 handler already cleared it). A dropped
          // connection or a server that is still starting up must not wipe the session: keep the token
          // and try again, backing off up to 30 s, and again as soon as the device is back online.
          if (e instanceof ApiError && e.status === 401) {
            setReady(true);
            return;
          }
          if (attempt >= 1) setReady(true);
          timer = setTimeout(() => load(attempt + 1), Math.min(30_000, 2_000 * 2 ** attempt));
        });
    };
    load(0);
    const onOnline = () => {
      clearTimeout(timer);
      load(0);
    };
    window.addEventListener("online", onOnline);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("online", onOnline);
    };
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    const r = await api<{ token: string; user: Me }>("/auth/login", { body: { email, password } });
    tokenStore.set(r.token);
    setUser(r.user);
    return r.user;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const r = await api<{ token: string; user: Me }>("/auth/register", { body: { name, email, password } });
    tokenStore.set(r.token);
    setUser(r.user);
    return r.user;
  }, []);

  const value = useMemo(
    () => ({ user, ready, isModerator: user?.role === "MODERATOR" || user?.role === "ADMIN", login, register, logout, setUser }),
    [user, ready, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
