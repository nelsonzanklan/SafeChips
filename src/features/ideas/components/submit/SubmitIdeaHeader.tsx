import { Tag } from "lucide-react";
import type { IdeaSubmitDraft } from "@/features/ideas/lib/ideaSubmitDraft";

export function SubmitIdeaHeader({ draft }: { draft: IdeaSubmitDraft }) {
  const headline = draft.pitch.trim() || draft.summary.trim() || "Écris ton pitch — il apparaît ici en direct.";
  const description =
    draft.description.trim() ||
    draft.problem.trim() ||
    "La description et le problème s'affichent ici pendant que tu rédiges.";
  const tags = [
    draft.category || "Catégorie",
    "Idée",
    draft.price_hint || draft.pricing_range || "Prix à valider",
  ].filter((t) => t !== "Catégorie" || draft.category.trim());
  const cover = draft.images[0];
  const letter = (draft.title.trim() || "?").slice(0, 1).toUpperCase();

  return (
    <header className="submit-idea-preview-card">
      <div className="submit-idea-preview-media">
        {cover ? (
          <img src={cover} alt="" className="submit-idea-preview-cover" />
        ) : (
          <div className="submit-idea-preview-placeholder" aria-hidden="true">
            {letter}
          </div>
        )}
      </div>
      <div className="submit-idea-preview-copy">
        <span className="project-status-badge submit-idea-badge">Aperçu live</span>
        <h2>{draft.title.trim() || "Titre de ton idée"}</h2>
        <p className="submit-idea-preview-headline">{headline}</p>
        <p className="submit-idea-preview-desc">{description}</p>
        <div className="project-tags submit-idea-preview-tags">
          <Tag size={14} strokeWidth={2} aria-hidden="true" />
          <p>{tags.join(" · ")}</p>
        </div>
      </div>
    </header>
  );
}
