import { MessageCircle } from "lucide-react";
import { Chat } from "@/features/inbox/components/Chat";
import { initials, shortText, timeAgo } from "@/shared/lib/utils";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { Conversation, User } from "@/shared/types";

type InboxProps = {
  user: User;
  conversations: Conversation[];
  selectedConversation: Conversation | null;
  selectConversation: (id: number) => void;
  submitMessage: (event: React.FormEvent<HTMLFormElement>) => void;
};

export function Inbox({
  user,
  conversations,
  selectedConversation,
  selectConversation,
  submitMessage,
}: InboxProps) {
  return (
    <div className="xp-page inbox-page">
      <header className="xp-hero compact">
        <div className="xp-hero-icon">
          <MessageCircle size={22} strokeWidth={1.75} />
        </div>
        <div>
          <p className="xp-eyebrow">Messages</p>
          <h1>Conversations</h1>
          <p className="xp-lead">{conversations.length} discussion{conversations.length !== 1 ? "s" : ""}</p>
        </div>
      </header>

      <section className="inbox-shell">
        <aside className="inbox-sidebar">
          {conversations.length ? (
            conversations.map((convo) => {
              const other = (convo.members || []).find((member) => member.id !== user?.id) || {};
              const active = selectedConversation?.id === convo.id;
              return (
                <button
                  className={`inbox-thread ${active ? "is-active" : ""} ${convo.unread ? "is-unread" : ""}`}
                  key={convo.id}
                  type="button"
                  onClick={() => selectConversation(convo.id)}
                >
                  <span className="inbox-thread-avatar">{initials(other)}</span>
                  <div className="inbox-thread-copy">
                    <div className="inbox-thread-head">
                      <strong>{other.name || convo.title}</strong>
                      {convo.last_message?.created_at ? (
                        <small>{timeAgo(convo.last_message.created_at)}</small>
                      ) : null}
                    </div>
                    <p>{shortText(convo.last_message?.body || "Nouvelle conversation", 48)}</p>
                  </div>
                </button>
              );
            })
          ) : (
            <EmptyState message="Aucune conversation." />
          )}
        </aside>

        <div className="inbox-main">
          {selectedConversation ? (
            <Chat user={user} conversation={selectedConversation} submitMessage={submitMessage} />
          ) : (
            <div className="inbox-empty">
              <MessageCircle size={32} strokeWidth={1.5} />
              <p>Sélectionne une conversation</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
