import type { CSSProperties } from "react";
import { ArrowLeft, Bot, Sparkles } from "lucide-react";
import { initials } from "@/shared/lib/utils";
import type { User } from "@/shared/types";
import {
  canPublishDraft,
  draftCompletion,
  draftPublishErrors,
  type IdeaSubmitDraft,
} from "@/features/ideas/lib/ideaSubmitDraft";

type SubmitIdeaAsideProps = {
  draft: IdeaSubmitDraft;
  user: User;
  analyzing: boolean;
  publishing: boolean;
  onAnalyze: () => void;
  onPublish: () => void;
  onBack: () => void;
};

export function SubmitIdeaAside({
  draft,
  user,
  analyzing,
  publishing,
  onAnalyze,
  onPublish,
  onBack,
}: SubmitIdeaAsideProps) {
  const completion = draftCompletion(draft);
  const errors = draftPublishErrors(draft);
  const canPublish = canPublishDraft(draft);

  return (
    <aside className="submit-idea-aside">
      <div className="submit-idea-aside-card">
        <div className="submit-idea-progress-ring" style={{ "--pct": completion } as CSSProperties}>
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <path
              className="submit-idea-ring-bg"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className="submit-idea-ring-fill"
              strokeDasharray={`${completion}, 100`}
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <strong>{completion}%</strong>
        </div>
        <p className="submit-idea-aside-lead">Brainstorm complété — publié tel quel sur ta fiche idée.</p>

        <button
          type="button"
          className="submit-idea-btn submit-idea-btn--ai"
          onClick={onAnalyze}
          disabled={analyzing || !draft.title.trim()}
        >
          <Bot size={18} strokeWidth={2} />
          {analyzing ? "Analyse…" : "Analyse IA"}
        </button>

        <button
          type="button"
          className="submit-idea-btn submit-idea-btn--publish"
          onClick={onPublish}
          disabled={publishing || !canPublish}
        >
          <Sparkles size={18} strokeWidth={2} />
          {publishing ? "Publication…" : "Publier l'idée"}
        </button>

        {errors.length > 0 ? (
          <ul className="submit-idea-checklist">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        ) : (
          <p className="submit-idea-checklist is-done">Tous les champs requis sont remplis.</p>
        )}
      </div>

      <div className="submit-idea-author-card">
        <span className="submit-idea-author-avatar">{initials(user)}</span>
        <div>
          <strong>{user.name}</strong>
          <span>@{user.handle}</span>
        </div>
      </div>

      <button type="button" className="submit-idea-back" onClick={onBack}>
        <ArrowLeft size={16} />
        Retour aux idées
      </button>
    </aside>
  );
}
