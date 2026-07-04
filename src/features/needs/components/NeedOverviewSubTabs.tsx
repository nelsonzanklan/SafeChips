import { LayoutGrid } from "lucide-react";
import { NEED_OVERVIEW_SUB_TABS, type NeedOverviewSubTabId } from "@/features/needs/lib/needOverviewSubTabs";

type NeedOverviewSubTabsProps = {
  active: NeedOverviewSubTabId;
  onSelect: (id: NeedOverviewSubTabId) => void;
};

export function NeedOverviewSubTabs({ active, onSelect }: NeedOverviewSubTabsProps) {
  return (
    <nav className="overview-subtabs" aria-label="Sections du besoin">
      <span
        className="overview-explore-icon"
        title="Explore le besoin — une section à la fois"
        aria-hidden="true"
      >
        <LayoutGrid size={16} strokeWidth={2} />
      </span>
      <ul>
        {NEED_OVERVIEW_SUB_TABS.map((tab) => (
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
