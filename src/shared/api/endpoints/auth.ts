import { http } from "@/shared/api/http";
import type { User } from "@/shared/types";

export type AuthResponse = { token: string; user: User };

export const authApi = {
  signup: (email: string, password: string, name: string) =>
    http.post<AuthResponse>("/api/auth/signup", { email, password, name }),

  login: (email: string, password: string) =>
    http.post<AuthResponse>("/api/auth/login", { email, password }),

  logout: () => http.post<{ ok: boolean }>("/api/auth/logout", {}),
};
