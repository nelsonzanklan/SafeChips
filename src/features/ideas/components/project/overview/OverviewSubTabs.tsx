import { LayoutGrid } from "lucide-react";
import { OVERVIEW_SUB_TABS, type OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";

export function OverviewSubTabs({
  active,
  onSelect,
}: {
  active: OverviewSubTabId;
  onSelect: (id: OverviewSubTabId) => void;
}) {
  return (
    <nav className="overview-subtabs" aria-label="Sections du brainstorm">
      <span
        className="overview-explore-icon"
        title="Explore le brainstorm — une section à la fois"
        aria-hidden="true"
      >
        <LayoutGrid size={16} strokeWidth={2} />
      </span>
      <ul>
        {OVERVIEW_SUB_TABS.map((tab) => (
          <li key={tab.id}>
            <button
              type="button"
              className={active === tab.id ? "is-active" : ""}
              aria-current={active === tab.id ? "true" : undefined}
              onClick={() => onSelect(tab.id)}
            >
              {tab.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
