import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";
import { SUBMIT_IDEA_TABS } from "@/features/ideas/lib/ideaSubmitTabs";
import { analyzeSection } from "@/features/ideas/lib/ideaSectionCoach";
import type { IdeaSubmitDraft } from "@/features/ideas/lib/ideaSubmitDraft";

type SubmitIdeaSectionNavProps = {
  active: OverviewSubTabId;
  draft: IdeaSubmitDraft;
  onSelect: (id: OverviewSubTabId) => void;
};

export function SubmitIdeaSectionNav({ active, draft, onSelect }: SubmitIdeaSectionNavProps) {
  return (
    <nav className="submit-idea-section-nav" aria-label="Sections du dossier">
      <p className="submit-idea-section-nav-label">Structure du dossier · 10 sections</p>
      <ul>
        {SUBMIT_IDEA_TABS.map((tab) => {
          const insight = analyzeSection(draft, tab.id);
          return (
            <li key={tab.id}>
              <button
                type="button"
                className={`submit-idea-section-pill ${active === tab.id ? "is-active" : ""}`}
                aria-current={active === tab.id ? "step" : undefined}
                onClick={() => onSelect(tab.id)}
              >
                <span className="submit-idea-section-pill-copy">
                  <strong>{tab.label}</strong>
                  <small>{insight.statusLabel}</small>
                </span>
                <span className="submit-idea-section-pill-score">{insight.score}%</span>
                <span className="submit-idea-section-pill-bar" aria-hidden="true">
                  <i style={{ width: `${insight.score}%` }} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
