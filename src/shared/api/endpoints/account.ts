import { http } from "@/shared/api/http";
import type { User } from "@/shared/types";

export type ProfileUpdatePayload = Partial<
  Pick<User, "name" | "handle" | "headline" | "bio" | "location" | "website" | "avatar">
>;

export const accountApi = {
  updateProfile: (payload: ProfileUpdatePayload) =>
    http.post<{ user: User }>("/api/account/profile", payload),

  changePassword: (currentPassword: string, newPassword: string) =>
    http.post<{ ok: boolean }>("/api/account/password", {
      current_password: currentPassword,
      new_password: newPassword,
    }),

  deleteAccount: () => http.post<{ ok: boolean }>("/api/account/delete", {}),
};
