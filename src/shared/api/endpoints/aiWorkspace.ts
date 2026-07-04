import { http } from "@/shared/api/http";
import type { AiChat, AiMessage, AiProject } from "@/shared/types";

export const aiWorkspaceApi = {
  list: () => http.get<{ projects: AiProject[] }>("/api/ai/workspace"),

  createProject: (payload: { title: string; item_id?: number }) =>
    http.post<{ project: AiProject }>("/api/ai/projects", payload),

  createChat: (projectId: number, payload?: { title?: string }) =>
    http.post<{ chat: AiChat; project: AiProject }>(`/api/ai/projects/${projectId}/chats`, payload ?? {}),

  updateChat: (chatId: number, payload: { title?: string; messages?: AiMessage[]; archived?: boolean; delete?: boolean }) =>
    http.post<{ chat?: AiChat; projects?: AiProject[] }>(`/api/ai/chats/${chatId}`, payload),

  updateProject: (
    projectId: number,
    payload: {
      title?: string;
      goal?: string;
      privacy_mode?: boolean;
      phase?: string;
      canvas?: unknown[];
      archived?: boolean;
      delete?: boolean;
    },
  ) => http.post<{ project?: AiProject; projects?: AiProject[] }>(`/api/ai/projects/${projectId}`, payload),
};
