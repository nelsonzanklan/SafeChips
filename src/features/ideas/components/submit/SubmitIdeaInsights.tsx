import { useMemo } from "react";
import { ArrowLeft, BarChart3, Bot, CheckCircle2, Circle, Sparkles } from "lucide-react";
import { initials } from "@/shared/lib/utils";
import type { User } from "@/shared/types";
import type { IdeaDraftAnalysis } from "@/features/ideas/lib/analyzeIdeaDraft";
import {
  analyzeAllSections,
  analyzeSection,
  globalInsightScore,
  weakestSection,
} from "@/features/ideas/lib/ideaSectionCoach";
import {
  canPublishDraft,
  draftPublishErrors,
  type IdeaSubmitDraft,
} from "@/features/ideas/lib/ideaSubmitDraft";
import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";
import { SubmitIdeaAiReport } from "@/features/ideas/components/submit/SubmitIdeaAiReport";

type SubmitIdeaInsightsProps = {
  draft: IdeaSubmitDraft;
  user: User;
  activeTab: OverviewSubTabId;
  analysis: IdeaDraftAnalysis | null;
  analyzing: boolean;
  publishing: boolean;
  onSelectTab: (tab: OverviewSubTabId) => void;
  onAnalyze: () => void;
  onPublish: () => void;
  onBack: () => void;
};

export function SubmitIdeaInsights({
  draft,
  user,
  activeTab,
  analysis,
  analyzing,
  publishing,
  onSelectTab,
  onAnalyze,
  onPublish,
  onBack,
}: SubmitIdeaInsightsProps) {
  const sections = useMemo(() => analyzeAllSections(draft), [draft]);
  const globalScore = globalInsightScore(sections);
  const activeInsight = analyzeSection(draft, activeTab);
  const weakest = weakestSection(sections);
  const errors = draftPublishErrors(draft);
  const canPublish = canPublishDraft(draft);

  const completeCount = sections.filter((s) => s.status === "strong" || s.status === "good").length;
  const pendingCount = sections.filter((s) => s.status === "empty" || s.status === "thin").length;

  return (
    <aside className="submit-idea-insights">
      <div className="submit-idea-insights-header">
        <div className="submit-idea-insights-title">
          <BarChart3 size={18} strokeWidth={2} aria-hidden="true" />
          <div>
            <p className="submit-idea-insights-eyebrow">Analyse du dossier</p>
            <h2>Complétude</h2>
          </div>
        </div>
        <div className="submit-idea-insights-score" aria-label={`Score global ${globalScore} pourcent`}>
          <strong>{globalScore}</strong>
          <span>%</span>
        </div>
      </div>

      <div className="submit-idea-insights-kpis">
        <div className="submit-idea-kpi">
          <span className="submit-idea-kpi-value">{completeCount}</span>
          <span className="submit-idea-kpi-label">Sections OK</span>
        </div>
        <div className="submit-idea-kpi">
          <span className="submit-idea-kpi-value">{pendingCount}</span>
          <span className="submit-idea-kpi-label">À traiter</span>
        </div>
        <div className="submit-idea-kpi">
          <span className="submit-idea-kpi-value">{draft.images.length}</span>
          <span className="submit-idea-kpi-label">Visuels</span>
        </div>
      </div>

      <div className="submit-idea-insights-progress">
        <div className="submit-idea-insights-progress-track">
          <div className="submit-idea-insights-progress-fill" style={{ width: `${globalScore}%` }} />
        </div>
        <p>
          {globalScore < 40
            ? "Priorité : Pitch et Problème pour débloquer la publication."
            : globalScore < 70
              ? "Enrichir les sections incomplètes avant publication."
              : "Dossier prêt pour publication ou revue IA."}
        </p>
      </div>

      <div className="submit-idea-insights-table">
        <div className="submit-idea-insights-table-head">
          <span>Section</span>
          <span>Statut</span>
          <span>%</span>
        </div>
        <ul>
          {sections.map((section) => (
            <li key={section.id}>
              <button
                type="button"
                className={`submit-idea-insights-row ${activeTab === section.id ? "is-active" : ""} ${
                  weakest?.id === section.id ? "is-priority" : ""
                }`}
                onClick={() => onSelectTab(section.id)}
              >
                <span className="submit-idea-insights-row-name">{section.label}</span>
                <span className={`submit-idea-insights-status is-${section.status}`}>{section.statusLabel}</span>
                <span className="submit-idea-insights-row-score">{section.score}</span>
                <span className="submit-idea-insights-row-bar" aria-hidden="true">
                  <i style={{ width: `${section.score}%` }} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="submit-idea-insights-detail">
        <header>
          <p className="submit-idea-insights-detail-eyebrow">{activeInsight.label}</p>
          <div className="submit-idea-insights-detail-meta">
            <span className={`submit-idea-insights-status is-${activeInsight.status}`}>
              {activeInsight.statusLabel}
            </span>
            <span className="submit-idea-insights-detail-pct">{activeInsight.score}%</span>
          </div>
        </header>
        <p className="submit-idea-insights-detail-summary">{activeInsight.summary}</p>
        {activeInsight.recommendations.length > 0 ? (
          <ul className="submit-idea-insights-recs">
            {activeInsight.recommendations.map((rec) => (
              <li key={rec}>
                <Circle size={14} strokeWidth={2} aria-hidden="true" />
                {rec}
              </li>
            ))}
          </ul>
        ) : (
          <p className="submit-idea-insights-detail-done">
            <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />
            Section conforme aux critères de publication.
          </p>
        )}
      </div>

      {analysis ? (
        <div className="submit-idea-insights-ai">
          <SubmitIdeaAiReport analysis={analysis} />
        </div>
      ) : null}

      <div className="submit-idea-insights-actions">
        <button
          type="button"
          className="submit-idea-btn submit-idea-btn--ai"
          onClick={onAnalyze}
          disabled={analyzing || !draft.title.trim()}
        >
          <Bot size={18} strokeWidth={2} />
          {analyzing ? "Analyse en cours…" : "Lancer l'analyse IA"}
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
          <p className="submit-idea-checklist is-done">Champs obligatoires validés.</p>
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

/** @deprecated Utiliser SubmitIdeaInsights */
export const SubmitIdeaCoach = SubmitIdeaInsights;
