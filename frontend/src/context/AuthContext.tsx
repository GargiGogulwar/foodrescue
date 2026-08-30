"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api, getErrorMessage } from "@/lib/api";
import { User, UserRole } from "@/types";
import toast from "react-hot-toast";

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  area: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("foodrescue_user");
    const token = localStorage.getItem("foodrescue_token");
    if (stored && token) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem("foodrescue_user");
      }
    }
    setLoading(false);
  }, []);

  function persistSession(token: string, userData: User) {
    localStorage.setItem("foodrescue_token", token);
    localStorage.setItem("foodrescue_user", JSON.stringify(userData));
    setUser(userData);
  }

  async function login(email: string, password: string) {
    try {
      const res = await api.post("/auth/login", { email, password });
      persistSession(res.data.access_token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      redirectByRole(res.data.user.role);
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  }

  async function register(payload: RegisterPayload) {
    try {
      const res = await api.post("/auth/register", payload);
      persistSession(res.data.access_token, res.data.user);
      toast.success("Account created successfully!");
      redirectByRole(res.data.user.role);
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  }

  function redirectByRole(role: UserRole) {
    if (role === "donor") router.push("/donor/dashboard");
    else if (role === "ngo") router.push("/ngo/dashboard");
    else router.push("/admin/dashboard");
  }

  function logout() {
    localStorage.removeItem("foodrescue_token");
    localStorage.removeItem("foodrescue_user");
    setUser(null);
    router.push("/login");
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
