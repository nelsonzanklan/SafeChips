import { http } from "@/shared/api/http";
import type {
  AiChallengeResponse,
  CommentPayload,
  CreateItemPayload,
  ItemMutationResponse,
  ItemResponse,
  SignalPayload,
} from "@/shared/api/types";
import type { Item } from "@/shared/types";

const base = "/api/items";

export const itemsApi = {
  get: (id: number) => http.get<ItemResponse>(`${base}/${id}`),

  vote: (id: number) => http.post<ItemMutationResponse>(`${base}/${id}/vote`),

  create: (payload: CreateItemPayload) => http.post<ItemMutationResponse>(base, payload),

  listMyItems: (kind?: "idea" | "need") =>
    http.get<{ items: Item[] }>(`/api/items/mine${kind ? `?kind=${kind}` : ""}`),

  setItemPublish: (itemId: number, publish_status: "draft" | "published") =>
    http.post<ItemMutationResponse>(`${base}/${itemId}/publish`, { publish_status }),

  submitSignal: (itemId: number, payload: SignalPayload) =>
    http.post<ItemMutationResponse>(`${base}/${itemId}/signals`, payload),

  submitComment: (itemId: number, payload: CommentPayload) =>
    http.post<ItemMutationResponse>(`${base}/${itemId}/comments`, payload),

  voteComment: (commentId: number) =>
    http.post<ItemMutationResponse>(`/api/comments/${commentId}/vote`),

  aiChallenge: (itemId: number) => http.post<AiChallengeResponse>(`${base}/${itemId}/ai-challenge`),

  updateStack: (itemId: number, payload: import("@/shared/api/types").StackPayload) =>
    http.post<ItemMutationResponse>(`${base}/${itemId}/stack`, payload),

  updateAudience: (itemId: number, payload: import("@/shared/api/types").AudiencePayload) =>
    http.post<ItemMutationResponse>(`${base}/${itemId}/audience`, payload),

  submitNeedProposal: (itemId: number, payload: Record<string, string>) =>
    http.post<ItemMutationResponse>(`${base}/${itemId}/need-proposals`, payload),
};
