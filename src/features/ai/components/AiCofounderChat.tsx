import type { FormEvent, RefObject } from "react";
import { ArrowUp, Lightbulb, List, Lock, PanelLeftClose, Paperclip, Shield } from "lucide-react";
import { AiCofounderMessage } from "@/features/ai/components/AiCofounderMessage";
import type { AiMessage, User } from "@/shared/types";

type AiCofounderChatProps = {
  user: User;
  chatTitle: string;
  messages: AiMessage[];
  privacyMode: boolean;
  onOpenDrawer: () => void;
  onTogglePrivacy: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBrainstorm: () => void;
  onCollapse: () => void;
  messagesEndRef: RefObject<HTMLDivElement | null>;
};

export function AiCofounderChat({
  user,
  chatTitle,
  messages,
  privacyMode,
  onOpenDrawer,
  onTogglePrivacy,
  onSubmit,
  onBrainstorm,
  onCollapse,
  messagesEndRef,
}: AiCofounderChatProps) {
  return (
    <section className="acf-chat">
      <header className="acf-chat-head acf-chat-head--compact">
        <div className="acf-chat-head-row">
          <div className="acf-chat-head-left">
            <button type="button" className="acf-icon-btn" aria-label="Projets et conversations" onClick={onOpenDrawer}>
              <List size={16} />
            </button>
            <button type="button" className="acf-icon-btn" aria-label="Replier le chat" onClick={onCollapse}>
              <PanelLeftClose size={16} />
            </button>
            <span className="acf-chat-title">{chatTitle}</span>
          </div>
        </div>
      </header>

      <div className="acf-chat-feed">
        {messages.length === 0 ? (
          <div className="acf-chat-empty">
            <p>Ton AI cofounder va mener cette conversation.</p>
            <span>Décris ce que tu veux construire ou explorer.</span>
          </div>
        ) : (
          messages.map((message, index) => (
            <AiCofounderMessage key={`${message.role}-${index}`} message={message} user={user} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <footer className="acf-chat-foot">
        <form className="acf-composer" onSubmit={onSubmit}>
          <div className="acf-composer-box">
            <textarea name="prompt" rows={1} placeholder="I want to" required />
            <div className="acf-composer-tools">
              <button type="button" className="acf-icon-btn" aria-label="Joindre un fichier">
                <Paperclip size={16} />
              </button>
              <button type="submit" className="acf-send-btn" aria-label="Envoyer">
                <ArrowUp size={18} strokeWidth={2.25} />
              </button>
            </div>
          </div>
        </form>
        <div className="acf-composer-meta">
          <button type="button" className="acf-pill-btn" onClick={onBrainstorm}>
            <Lightbulb size={14} />
            Brainstorm ideas
          </button>
          <button
            type="button"
            className={`acf-privacy-btn ${privacyMode ? "is-on" : ""}`}
            onClick={onTogglePrivacy}
          >
            {privacyMode ? <Lock size={14} /> : <Shield size={14} />}
            {privacyMode ? "Privacy on" : "Privacy mode"}
          </button>
        </div>
      </footer>
    </section>
  );
}
