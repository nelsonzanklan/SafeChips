import { useState } from "react";
import type { FormEvent } from "react";
import { Send } from "lucide-react";
import type { User } from "@/shared/types";
import { initials } from "@/shared/lib/utils";
import { FORUM_KINDS } from "@/features/forum/lib/forumKinds";

type ForumComposerProps = {
  user?: User | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  requireAuth: () => boolean;
};

export function ForumComposer({ user, onSubmit, requireAuth }: ForumComposerProps) {
  const [kind, setKind] = useState("question");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!requireAuth()) {
      event.preventDefault();
      return;
    }
    onSubmit(event);
  }

  return (
    <form className="forum-composer" onSubmit={handleSubmit}>
      <div className="forum-composer-head">
        <span className="forum-composer-avatar">{initials(user)}</span>
        <div className="forum-composer-intro">
          <strong>{user ? "Partager avec la communauté" : "Connecte-toi pour poster"}</strong>
          <span>Question, avancement build, retour de validation…</span>
        </div>
      </div>
      <textarea
        name="body"
        required
        rows={3}
        placeholder="Pose une question, partage un apprentissage ou demande un retour sur ton idée…"
      />
      <input type="hidden" name="kind" value={kind} />
      <footer className="forum-composer-foot">
        <div className="forum-kind-pills" role="group" aria-label="Type de publication">
          {FORUM_KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              className={`forum-kind-pill tone-${k.tone} ${kind === k.id ? "is-active" : ""}`}
              onClick={() => setKind(k.id)}
            >
              <k.icon size={14} strokeWidth={1.75} />
              {k.label}
            </button>
          ))}
        </div>
        <button className="forum-composer-submit" type="submit">
          <Send size={16} strokeWidth={2} />
          Publier
        </button>
      </footer>
    </form>
  );
}
