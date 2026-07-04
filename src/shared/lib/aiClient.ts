import { apiClient } from "@/shared/api/client";
import type { CanvasChange } from "@/features/ai/lib/aiCanvasCopilot";
import { summarizeCanvasForContext } from "@/features/ai/lib/aiCanvasCopilot";
import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import type { Item } from "@/shared/types";
import type { AiCompleteTask } from "@/shared/api/endpoints/ai";

type RequestAiReplyOptions = {
  task?: AiCompleteTask;
  prompt: string;
  item?: Item | null;
  mode?: string;
  canvas?: CanvasItem[];
  change?: CanvasChange | null;
  includeNews?: boolean;
  newsQuery?: string;
  conversation?: string;
  category?: string;
};

export async function requestAiReply(options: RequestAiReplyOptions): Promise<string> {
  const response = await apiClient.aiComplete({
    task: options.task ?? "chat",
    prompt: options.prompt,
    mode: options.mode ?? "brutal",
    item: options.item ?? undefined,
    canvas_summary: options.canvas ? summarizeCanvasForContext(options.canvas) : undefined,
    change: options.change ?? undefined,
    include_news: options.includeNews,
    news_query: options.newsQuery,
    conversation: options.conversation,
    category: options.category,
  });
  return response.reply;
}
