import { CommentRow } from "@/features/ideas/components/CommentRow";
import { ProjectSection } from "@/features/ideas/components/project/ProjectSection";
import { initials } from "@/shared/lib/utils";
import { EmptyState } from "@/shared/ui/EmptyState";

export function ChallengeSection({ item, user, submitComment }) {
  const comments = item.comments || [];

  return (
    <ProjectSection id="challenge" title="Challenge & discussion" eyebrow="Remarques pour améliorer">
      <p className="project-lead">
        Pose des questions dures, partage des risques, propose des améliorations — comme une review Product Hunt, mais avant le build.
      </p>
      <form className="project-comment-form" onSubmit={submitComment}>
        <span className="avatar sm">{initials(user)}</span>
        <div className="project-comment-fields">
          <select name="mode" defaultValue="challenge">
            <option value="challenge">Challenge</option>
            <option value="risk">Risque</option>
            <option value="advice">Conseil</option>
            <option value="question">Question</option>
            <option value="proof">Preuve</option>
          </select>
          <input name="body" required placeholder="Objection, angle manquant, question client..." />
        </div>
        <button className="project-chip-btn primary" type="submit">
          Publier
        </button>
      </form>
      <div className="project-comment-list">
        {comments.length ? comments.map((comment) => <CommentRow key={comment.id} comment={comment} />) : (
          <EmptyState message="Aucun challenge pour l'instant. Lance la discussion." />
        )}
      </div>
    </ProjectSection>
  );
}
