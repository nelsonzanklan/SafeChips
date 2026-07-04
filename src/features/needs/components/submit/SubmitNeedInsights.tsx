import { useMemo } from "react";
import { ArrowLeft, BarChart3, Sparkles } from "lucide-react";
import { initials } from "@/shared/lib/utils";
import type { User } from "@/shared/types";
import {
  analyzeAllNeedSections,
  analyzeNeedSection,
  globalNeedScore,
  weakestNeedSection,
} from "@/features/needs/lib/needSectionInsight";
import {
  canPublishNeedDraft,
  needPublishErrors,
  type NeedSubmitDraft,
} from "@/features/needs/lib/needSubmitDraft";
import type { NeedSubmitTabId } from "@/features/needs/lib/needSubmitTabs";

type SubmitNeedInsightsProps = {
  draft: NeedSubmitDraft;
  user: User;
  activeTab: NeedSubmitTabId;
  publishing: boolean;
  onSelectTab: (tab: NeedSubmitTabId) => void;
  onPublish: () => void;
  onBack: () => void;
};

export function SubmitNeedInsights({
  draft,
  user,
  activeTab,
  publishing,
  onSelectTab,
  onPublish,
  onBack,
}: SubmitNeedInsightsProps) {
  const sections = useMemo(() => analyzeAllNeedSections(draft), [draft]);
  const globalScore = globalNeedScore(sections);
  const activeInsight = analyzeNeedSection(draft, activeTab);
  const weakest = weakestNeedSection(sections);
  const errors = needPublishErrors(draft);
  const canPublish = canPublishNeedDraft(draft);

  return (
    <aside className="submit-idea-insights submit-need-insights">
      <div className="submit-idea-insights-header">
        <div className="submit-idea-insights-title">
          <BarChart3 size={18} strokeWidth={2} aria-hidden="true" />
          <div>
            <p className="submit-idea-insights-eyebrow">Analyse du besoin</p>
            <h2>Complétude</h2>
          </div>
        </div>
        <div className="submit-idea-insights-score submit-need-score" aria-label={`Score ${globalScore} pourcent`}>
          <strong>{globalScore}</strong>
          <span>%</span>
        </div>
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

      <div className="submit-idea-insights-detail submit-need-insights-detail">
        <header>
          <p className="submit-idea-insights-detail-eyebrow">{activeInsight.label}</p>
          <span className={`submit-idea-insights-status is-${activeInsight.status}`}>{activeInsight.statusLabel}</span>
        </header>
        <p className="submit-idea-insights-detail-summary">{activeInsight.summary}</p>
      </div>

      <div className="submit-idea-insights-actions">
        <button
          type="button"
          className="submit-idea-btn submit-need-btn--publish"
          onClick={onPublish}
          disabled={publishing || !canPublish}
        >
          <Sparkles size={18} strokeWidth={2} />
          {publishing ? "Publication…" : "Publier le besoin"}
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
        Retour aux besoins
      </button>
    </aside>
  );
}
