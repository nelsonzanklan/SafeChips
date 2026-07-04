import { http } from "@/shared/api/http";
import type { CreatePostPayload, PostMutationResponse } from "@/shared/api/types";
import type { Post } from "@/shared/types";

const base = "/api/posts";

export const postsApi = {
  create: (payload: CreatePostPayload) => http.post<PostMutationResponse>(base, payload),

  vote: (postId: number, value = 1) =>
    http.post<{ post: Post }>(`${base}/${postId}/vote`, { value }),

  reply: (postId: number, body: string) => http.post<{ post: Post }>(`${base}/${postId}/replies`, { body }),
};
