import { SUBMIT_IDEA_TABS } from "@/features/ideas/lib/ideaSubmitTabs";
import { analyzeSection } from "@/features/ideas/lib/ideaSectionCoach";
import type { IdeaSubmitDraft } from "@/features/ideas/lib/ideaSubmitDraft";
import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";

type SubmitIdeaFormTabsProps = {
  active: OverviewSubTabId;
  draft: IdeaSubmitDraft;
  onSelect: (id: OverviewSubTabId) => void;
};

export function SubmitIdeaFormTabs({ active, draft, onSelect }: SubmitIdeaFormTabsProps) {
  return (
    <nav className="submit-idea-form-tabs" aria-label="Sections">
      {SUBMIT_IDEA_TABS.map((tab) => {
        const insight = analyzeSection(draft, tab.id);
        const done = insight.status === "good" || insight.status === "strong";
        return (
          <button
            key={tab.id}
            type="button"
            className={`${active === tab.id ? "is-active" : ""} ${done ? "is-done" : ""}`}
            aria-current={active === tab.id ? "step" : undefined}
            onClick={() => onSelect(tab.id)}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}

export function tabNeighbors(active: OverviewSubTabId) {
  const index = SUBMIT_IDEA_TABS.findIndex((t) => t.id === active);
  return {
    prev: index > 0 ? SUBMIT_IDEA_TABS[index - 1] : null,
    next: index < SUBMIT_IDEA_TABS.length - 1 ? SUBMIT_IDEA_TABS[index + 1] : null,
    index: index + 1,
    total: SUBMIT_IDEA_TABS.length,
  };
}
