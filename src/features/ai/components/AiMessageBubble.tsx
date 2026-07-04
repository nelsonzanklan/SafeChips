import { initials } from "@/shared/lib/utils";
import type { AiMessage as AiMessageType, User } from "@/shared/types";

type AiMessageBubbleProps = {
  message: AiMessageType;
  user: User;
};

export function AiMessageBubble({ message, user }: AiMessageBubbleProps) {
  return (
    <article className={`ai-message ${message.role === "user" ? "is-user" : "is-assistant"}`}>
      <span className="ai-avatar">{message.role === "user" ? initials(user) : "AI"}</span>
      <div>
        <strong>{message.role === "user" ? user?.name || "You" : "SafeChips AI"}</strong>
        <p>{message.body}</p>
      </div>
    </article>
  );
}
