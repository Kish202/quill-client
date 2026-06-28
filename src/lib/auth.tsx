import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, ApiError } from "./api";

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  image?: string | null;
};

type AuthContextValue = {
  user: SessionUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ verificationRequired?: boolean }>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  async function refresh(retries = 3) {
    try {
      const { user } = await api<{ user: SessionUser | null }>("/api/auth/session");
      setUser(user);
      setLoading(false);
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 0;
      // A real "unauthorized" clears the session...
      if (status === 401) {
        setUser(null);
        setLoading(false);
        return;
      }
      // ...but a server-unreachable / 5xx blip (e.g. the API restarting) should
      // NOT log you out — keep showing the loading state and retry briefly.
      if (retries > 0) {
        setTimeout(() => refresh(retries - 1), 800);
        return;
      }
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function login(email: string, password: string) {
    const { user } = await api<{ user: SessionUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setUser(user);
  }

  async function signup(name: string, email: string, password: string) {
    // No auto-login — the server requires email verification first.
    return api<{ verificationRequired?: boolean }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
