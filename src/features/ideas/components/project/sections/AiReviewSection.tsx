import { Bot, ShieldAlert, Sparkles } from "lucide-react";
import { ChallengeEngine } from "@/features/ideas/components/ChallengeEngine";
import { AiReviewCharts } from "@/features/ideas/components/project/ai-review/AiReviewCharts";
import { AiReviewChallengerHeader } from "@/features/ideas/components/project/ai-review/AiReviewChallengerHeader";
import { AiReviewContextMemory } from "@/features/ideas/components/project/ai-review/AiReviewContextMemory";
import { AiReviewLearnPath } from "@/features/ideas/components/project/ai-review/AiReviewLearnPath";
import { ProjectSection } from "@/features/ideas/components/project/ProjectSection";
import { resolveContextMemory } from "@/features/ideas/lib/aiContextMemory";
import { findChallengeReport, hasChallengeDashboard } from "@/features/ideas/lib/challengeReport";
import { ENTITY_SECTION_COPY } from "@/features/needs/lib/entitySectionCopy";
import type { Item } from "@/shared/types";
import type { ItemEntityKind } from "@/shared/types/entity";

type AiReviewSectionProps = {
  item: Item;
  openAi: () => void;
  entityKind?: ItemEntityKind;
};

export function AiReviewSection({ item, openAi, entityKind = "idea" }: AiReviewSectionProps) {
  const report = findChallengeReport(item);
  const hasReport = hasChallengeDashboard(report);
  const memory = resolveContextMemory(item, report);
  const viability = report?.viability_score ?? 0;
  const aiCopy = ENTITY_SECTION_COPY[entityKind];
  const sectionTitle = entityKind === "need" ? "Challenge IA" : "Review IA";
  const emptyLead =
    entityKind === "need"
      ? "L'IA n'a pas encore challengé ce besoin ni proposé de pistes de solution."
      : "L'IA n'a pas encore attaqué cette idée.";

  if (!hasReport) {
    return (
      <ProjectSection id="ai-review" title={sectionTitle} eyebrow={aiCopy.aiReview.eyebrow}>
        <div className="ai-review-shell ai-review-shell--empty">
          <AiReviewLearnPath openAi={openAi} commentTotal={memory.comment_total} />

          <div className="ai-review-empty">
            <div className="ai-review-empty-glow" aria-hidden="true" />
            <div className="ai-review-empty-icon" aria-hidden="true">
              <ShieldAlert size={30} strokeWidth={2} />
            </div>
            <h3>Pas encore de réponse challenger</h3>
            <p>
              {emptyLead} Lance le challenge : elle lira le besoin, les{" "}
              {memory.comment_total > 0 ? `${memory.comment_total} commentaire(s) déjà présents` : "commentaires à venir"}{" "}
              et les signaux — puis proposera un diagnostic et des pistes.
            </p>
            <button className="ai-review-cta" type="button" onClick={openAi}>
              <Bot size={16} strokeWidth={2.25} />
              Générer la réponse IA Challenger
            </button>
          </div>
        </div>
      </ProjectSection>
    );
  }

  return (
    <ProjectSection id="ai-review" title={sectionTitle} eyebrow={aiCopy.aiReview.eyebrow}>
      <div className="ai-review-shell">
        <div className="ai-review-ambient" aria-hidden="true">
          <span className="ai-review-ambient-orb ai-review-ambient-orb--1" />
          <span className="ai-review-ambient-orb ai-review-ambient-orb--2" />
        </div>

        <AiReviewChallengerHeader item={item} report={report!} viability={viability} />
        <AiReviewLearnPath openAi={openAi} commentTotal={memory.comment_total} />
        <AiReviewCharts report={report!} memory={memory} />
        <AiReviewContextMemory memory={memory} onRefresh={openAi} />

        <div className="ai-review-report-block">
          <header className="ai-review-report-head">
            <Sparkles size={18} strokeWidth={2.25} aria-hidden="true" />
            <div>
              <h4>Analyse complète — challenge reconstruit</h4>
              <p>Verdict, concurrents, budget, go-to-market, horizon 5 ans. À contredire avec des preuves.</p>
            </div>
          </header>
          <ChallengeEngine report={report!} variant="dashboard" />
        </div>

        <footer className="ai-review-footer ai-review-footer--rich">
          <p>
            Nouveaux commentaires ou signaux ? <strong>Relance le challenge dans l&apos;AI Lab</strong> — la mémoire
            contextuelle sera mise à jour et ce rapport reconstruit.
          </p>
          <button className="ai-review-cta ai-review-cta--secondary" type="button" onClick={openAi}>
            <Bot size={15} strokeWidth={2.25} />
            Peaufiner dans l&apos;AI Lab
          </button>
        </footer>
      </div>
    </ProjectSection>
  );
}
