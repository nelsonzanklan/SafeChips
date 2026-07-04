import { http } from "@/shared/api/http";
import type { InnovationNewsResponse } from "@/shared/types/innovationNews";

export const innovationNewsApi = {
  fetch: (params?: { q?: string; limit?: number }) => {
    const search = new URLSearchParams();
    if (params?.q) search.set("q", params.q);
    if (params?.limit) search.set("limit", String(params.limit));
    const qs = search.toString();
    return http.get<InnovationNewsResponse>(`/api/innovation-news${qs ? `?${qs}` : ""}`);
  },
};
