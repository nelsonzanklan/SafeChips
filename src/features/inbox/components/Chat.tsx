import { Send } from "lucide-react";
import { initials } from "@/shared/lib/utils";
import type { Conversation, User } from "@/shared/types";

type ChatProps = {
  user: User;
  conversation: Conversation;
  submitMessage: (event: React.FormEvent<HTMLFormElement>) => void;
};

export function Chat({ user, conversation, submitMessage }: ChatProps) {
  const other = (conversation.members || []).find((member) => member.id !== user?.id) || {};

  return (
    <section className="chat-panel">
      <header className="chat-panel-head">
        <span className="inbox-thread-avatar">{initials(other)}</span>
        <div>
          <strong>{other.name || conversation.title}</strong>
          <small>@{other.handle || "membre"}</small>
        </div>
      </header>

      <div className="chat-panel-messages">
        {(conversation.messages || []).map((message) => {
          const mine = message.sender_id === user?.id;
          return (
            <div className={`chat-bubble ${mine ? "is-mine" : ""}`} key={message.id}>
              <p>{message.body}</p>
            </div>
          );
        })}
      </div>

      <form className="chat-panel-compose" onSubmit={submitMessage}>
        <input name="body" required placeholder="Écrire un message…" autoComplete="off" />
        <button type="submit" aria-label="Envoyer">
          <Send size={16} />
        </button>
      </form>
    </section>
  );
}
