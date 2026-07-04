import { http } from "@/shared/api/http";
import type {
  ConversationMutationResponse,
  ConversationResponse,
  ConversationsResponse,
  FollowResponse,
  MessagePayload,
} from "@/shared/api/types";

export const socialApi = {
  followUser: (userId: number) => http.post<FollowResponse>(`/api/users/${userId}/follow`),

  createConversation: (userId: number) =>
    http.post<ConversationMutationResponse>("/api/conversations", { user_id: userId }),

  getConversation: (id: number) => http.get<ConversationResponse>(`/api/conversations/${id}`),

  sendMessage: (conversationId: number, payload: MessagePayload) =>
    http.post<ConversationMutationResponse>(`/api/conversations/${conversationId}/messages`, payload),
};
