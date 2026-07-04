import { http } from "@/shared/api/http";
import type { Item } from "@/shared/types";
import type { CanvasChange } from "@/features/ai/lib/aiCanvasCopilot";

export type AiCompleteTask =
  | "chat"
  | "copilot"
  | "research"
  | "synthesis"
  | "extract"
  | "roadmap"
  | "deep_challenge"
  | "ultraplan";

export type AiCompletePayload = {
  task?: AiCompleteTask;
  prompt: string;
  mode?: string;
  item?: Item | null;
  canvas_summary?: string;
  change?: CanvasChange | null;
  include_news?: boolean;
  news_query?: string;
  conversation?: string;
  category?: string;
};

export type AiCompleteResponse = {
  reply: string;
  model: string;
};

export const aiApi = {
  complete: (payload: AiCompletePayload) => http.post<AiCompleteResponse>("/api/ai/complete", payload),
};
