import { http } from "@/shared/api/http";
import type { TopupPayload, TopupResponse } from "@/shared/api/types";

export const userApi = {
  topupChips: (amount: number) => http.post<TopupResponse>("/api/chips/topup", { amount } satisfies TopupPayload),
};
