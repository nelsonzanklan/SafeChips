import { LayoutGrid } from "lucide-react";
import { OVERVIEW_SUB_TABS, type OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";
import { tabCompletion } from "@/features/ideas/lib/ideaSubmitDraft";
import type { IdeaSubmitDraft } from "@/features/ideas/lib/ideaSubmitDraft";

export function SubmitIdeaSubTabs({
  active,
  draft,
  onSelect,
}: {
  active: OverviewSubTabId;
  draft: IdeaSubmitDraft;
  onSelect: (id: OverviewSubTabId) => void;
}) {
  return (
    <nav className="overview-subtabs submit-idea-subtabs" aria-label="Sections du brainstorm">
      <span className="overview-explore-icon" title="Même structure que la fiche idée publiée" aria-hidden="true">
        <LayoutGrid size={16} strokeWidth={2} />
      </span>
      <ul>
        {OVERVIEW_SUB_TABS.map((tab) => {
          const done = tabCompletion(draft, tab.id) >= 60;
          return (
            <li key={tab.id}>
              <button
                type="button"
                className={`${active === tab.id ? "is-active" : ""} ${done ? "is-done" : ""}`}
                aria-current={active === tab.id ? "true" : undefined}
                onClick={() => onSelect(tab.id)}
              >
                {tab.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
