import { Bot, MessageCircle, UserPlus } from "lucide-react";
import { initials } from "@/shared/lib/utils";

export function ProjectAside({ item, onShowAiReview, followUser, openConversation, openSignal }) {
  const creator = item.creator || {};

  return (
    <aside className="project-aside">
      <section className="project-aside-card">
        <h3>Créateur</h3>
        <div className="project-creator-row">
          <span className="avatar">{initials(creator)}</span>
          <div>
            <strong>{creator.name || "Builder"}</strong>
            <small>@{creator.handle || "creator"}</small>
          </div>
        </div>
        <p>{creator.headline || creator.bio || "Valide cette idée avant de la construire."}</p>
        <div className="project-aside-actions">
          <button type="button" onClick={() => followUser(creator.id)}>
            <UserPlus size={16} /> Suivre
          </button>
          <button type="button" onClick={() => openConversation(creator.id)}>
            <MessageCircle size={16} /> Message
          </button>
          <button type="button" onClick={onShowAiReview}>
            <Bot size={16} /> Review IA
          </button>
        </div>
      </section>

      <section className="project-aside-card muted">
        <h3>Agir avant de construire</h3>
        <p>SafeChips mesure la demande réelle, les objections et l&apos;intérêt à tester — pas le hype.</p>
        <div className="project-aside-actions stack">
          <button type="button" onClick={() => openSignal(item.id, "test")}>
            Je veux tester
          </button>
          <button type="button" onClick={() => openSignal(item.id, "pay")}>
            Je paierais
          </button>
          <button type="button" onClick={() => openSignal(item.id, "cobuild")}>
            Co-construire
          </button>
        </div>
      </section>
    </aside>
  );
}
