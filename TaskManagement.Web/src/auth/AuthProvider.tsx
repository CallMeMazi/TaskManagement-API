import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError, authApi, refreshSession, setSessionExpiredHandler, startSessionKeepAlive, tokenStore } from "../lib/api";
import type { UserDetails } from "../types/api";

type AuthStatus = "loading" | "authenticated" | "anonymous" | "error";

interface LoginInput {
  mobileNumber: string;
  password: string;
}

interface RegisterInput {
  mobileNumber: string;
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
}

interface AuthContextValue {
  user: UserDetails | null;
  status: AuthStatus;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  endLocalSession: () => void;
  retrySession: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDetails | null>(null);
  const [status, setStatus] = useState<AuthStatus>(() =>
    tokenStore.hasSession() ? "loading" : "anonymous",
  );
  const [bootTick, setBootTick] = useState(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      if (!tokenStore.hasSession()) {
        setStatus("anonymous");
        return;
      }

      if (!tokenStore.hasUsableAccess(5_000)) {
        const refreshed = await refreshSession(true);
        if (!refreshed && !tokenStore.getAccess()) {
          if (cancelled) return;
          setUser(null);
          setStatus("anonymous");
          return;
        }
      }

      try {
        const profile = await authApi.me();
        if (cancelled) return;
        setUser(profile);
        setStatus("authenticated");
      } catch (error) {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 401) {
          tokenStore.clear();
          setUser(null);
          setStatus("anonymous");
          return;
        }
        if (!tokenStore.getAccess()) {
          setUser(null);
          setStatus("anonymous");
          return;
        }
        toast.error("پروفایل بارگذاری نشد", { description: "اتصال را بررسی کنید و دوباره تلاش کنید." });
        setStatus("error");
      }
    }

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, [bootTick]);

  const retrySession = useCallback(() => {
    setStatus("loading");
    setBootTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      setStatus("anonymous");
      queryClient.clear();
      toast.error("نشست شما منقضی شد", { description: "برای ادامه دوباره وارد شوید." });
    });

    return () => setSessionExpiredHandler(null);
  }, [queryClient]);

  useEffect(() => {
    if (status !== "authenticated") return;
    return startSessionKeepAlive();
  }, [status]);

  const login = useCallback(async (input: LoginInput) => {
    const tokens = await authApi.login(input);
    tokenStore.set(tokens);
    try {
      const profile = await authApi.me();
      setUser(profile);
      setStatus("authenticated");
    } catch (error) {
      tokenStore.clear();
      setUser(null);
      setStatus("anonymous");
      throw error;
    }
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const tokens = await authApi.signup(input);
    tokenStore.set(tokens);
    try {
      const profile = await authApi.me();
      setUser(profile);
      setStatus("authenticated");
    } catch (error) {
      tokenStore.clear();
      setUser(null);
      setStatus("anonymous");
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    tokenStore.clear();
    setUser(null);
    setStatus("anonymous");
    queryClient.clear();
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    const profile = await authApi.me();
    setUser(profile);
  }, []);

  const endLocalSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus("anonymous");
    queryClient.clear();
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, login, register, logout, refreshUser, endLocalSession, retrySession }),
    [user, status, login, register, logout, refreshUser, endLocalSession, retrySession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
