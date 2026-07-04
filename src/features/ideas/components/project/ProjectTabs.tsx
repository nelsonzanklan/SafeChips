import { PROJECT_TABS, type ProjectTabId } from "@/features/ideas/lib/projectTabs";
import type { NeedTab } from "@/features/needs/lib/needTabs";

type ProjectTabsProps = {
  active: string;
  onSelect: (tab: string) => void;
  discussionCount?: number;
  tabs?: NeedTab[] | typeof PROJECT_TABS;
};

export function ProjectTabs({ active, onSelect, discussionCount = 0, tabs = PROJECT_TABS }: ProjectTabsProps) {
  return (
    <nav className="project-tabs" aria-label="Sections du projet">
      <ul>
        {tabs.map((tab) => (
          <li key={tab.id}>
            <button
              type="button"
              className={active === tab.id ? "is-active" : ""}
              aria-current={active === tab.id ? "true" : undefined}
              onClick={() => onSelect(tab.id)}
            >
              {tab.label}
              {tab.id === "discussion" && discussionCount > 0 ? (
                <span className="project-tab-count">{discussionCount}</span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export type { ProjectTabId };
