import type { CSSProperties } from "react";
import { BrainCircuit, Sparkles, Zap } from "lucide-react";
import { useAnimatedNumber } from "@/features/ideas/components/project/ai-review/useAnimatedNumber";
import type { Item, ItemReport } from "@/shared/types";

type AiReviewChallengerHeaderProps = {
  item: Item;
  report: ItemReport;
  viability: number;
};

export function AiReviewChallengerHeader({ item, report, viability }: AiReviewChallengerHeaderProps) {
  const engine = (report.challenge as Record<string, string> | undefined)?.engine ?? "startup_challenge";
  const comments = item.comment_count ?? item.comments?.length ?? 0;
  const clarity = Number(report.clarity_score) || 0;

  const animViability = useAnimatedNumber(viability);
  const animComments = useAnimatedNumber(comments);
  const animClarity = useAnimatedNumber(clarity);

  return (
    <header className="ai-challenger-header">
      <div className="ai-challenger-header-bg" aria-hidden="true" />
      <div className="ai-challenger-mesh" aria-hidden="true">
        <span className="ai-challenger-orb ai-challenger-orb--a" />
        <span className="ai-challenger-orb ai-challenger-orb--b" />
        <span className="ai-challenger-orb ai-challenger-orb--c" />
      </div>
      <div className="ai-challenger-header-grid">
        <div className="ai-challenger-header-copy">
          <div className="ai-challenger-badge-row">
            <span className="ai-challenger-badge is-live">
              <span className="ai-challenger-pulse" aria-hidden="true" />
              Réponse IA Challenger
            </span>
            <span className="ai-challenger-badge is-muted">{engine.replace(/_/g, " ")}</span>
          </div>
          <h3 className="ai-challenger-title">
            Ce n&apos;est pas un compliment — c&apos;est l&apos;analyse brutale de{" "}
            <em>{item.title}</em>
          </h3>
          <p className="ai-challenger-sub">
            SafeChips a lu ta fiche, absorbé les commentaires de la page et croisé les signaux de validation.
            Verdict honnête, angles morts, budget, concurrence et plan pour décider si tu continues — ou tu pivotes.
          </p>
        </div>
        <aside className="ai-challenger-aside" aria-label="Scores clés">
          <div className="ai-challenger-stat ai-challenger-stat--glow">
            <Sparkles size={18} strokeWidth={2.25} aria-hidden="true" />
            <div>
              <strong className="ai-count-up">{animViability}</strong>
              <span>Viabilité</span>
            </div>
            <div className="ai-challenger-mini-bar" style={{ "--stat-pct": `${viability}%` } as CSSProperties} />
          </div>
          <div className="ai-challenger-stat">
            <BrainCircuit size={18} strokeWidth={2.25} aria-hidden="true" />
            <div>
              <strong className="ai-count-up">{animComments}</strong>
              <span>Commentaires lus</span>
            </div>
          </div>
          <div className="ai-challenger-stat">
            <Zap size={18} strokeWidth={2.25} aria-hidden="true" />
            <div>
              <strong className="ai-count-up">{clarity ? animClarity : "—"}</strong>
              <span>Clarté /100</span>
            </div>
            {clarity ? (
              <div className="ai-challenger-mini-bar is-cyan" style={{ "--stat-pct": `${clarity}%` } as CSSProperties} />
            ) : null}
          </div>
        </aside>
      </div>
    </header>
  );
}
