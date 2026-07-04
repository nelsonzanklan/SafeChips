import { MessageCircle, Minus, X } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";

export function MessageDock({ user, conversations, selectedConversation, selectConversation, submitMessage, dockOpen, setDockOpen, dockMinimized, setDockMinimized, onOpenInbox }) {
  const active = selectedConversation || conversations[0];
  const other = active ? (active.members || []).find((m) => m.id !== user?.id) : null;

  if (!dockOpen) {
    return (
      <div className="message-dock">
        <button className="dock-launcher" type="button" onClick={() => { setDockOpen(true); if (conversations[0]) selectConversation(conversations[0].id); }}>
          <MessageCircle size={18} />
          Messagerie
        </button>
      </div>
    );
  }

  if (dockMinimized) {
    return (
      <div className="message-dock">
        <button className="dock-launcher" type="button" onClick={() => setDockMinimized(false)}>
          <MessageCircle size={18} />
          {other?.name || "Messagerie"}
        </button>
      </div>
    );
  }

  return (
    <div className="message-dock">
      <section className="dock-panel">
        <header>
          <strong>{other?.name || "Messagerie"}</strong>
          <div className="dock-panel-actions">
            <button type="button" onClick={() => setDockMinimized(true)} aria-label="Réduire"><Minus size={16} /></button>
            <button type="button" onClick={onOpenInbox} aria-label="Ouvrir inbox"><MessageCircle size={16} /></button>
            <button type="button" onClick={() => setDockOpen(false)} aria-label="Fermer"><X size={16} /></button>
          </div>
        </header>
        {active ? (
          <>
            <div className="dock-messages">
              {(active.messages || []).slice(-6).map((message) => (
                <div className={`message ${message.sender_id === user?.id ? "mine" : ""}`} key={message.id}>
                  <p>{message.body}</p>
                </div>
              ))}
            </div>
            <form className="dock-input" onSubmit={submitMessage}>
              <input name="body" required placeholder="Écrire un message..." />
              <button type="submit">Envoyer</button>
            </form>
          </>
        ) : (
          <EmptyState message="Aucune conversation." />
        )}
      </section>
    </div>
  );
}
