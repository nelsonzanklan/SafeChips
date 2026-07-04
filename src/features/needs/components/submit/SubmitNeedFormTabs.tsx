import { NEED_SUBMIT_TABS } from "@/features/needs/lib/needSubmitTabs";
import { analyzeNeedSection } from "@/features/needs/lib/needSectionInsight";
import type { NeedSubmitDraft } from "@/features/needs/lib/needSubmitDraft";
import type { NeedSubmitTabId } from "@/features/needs/lib/needSubmitTabs";

type SubmitNeedFormTabsProps = {
  active: NeedSubmitTabId;
  draft: NeedSubmitDraft;
  onSelect: (id: NeedSubmitTabId) => void;
};

export function SubmitNeedFormTabs({ active, draft, onSelect }: SubmitNeedFormTabsProps) {
  return (
    <nav className="submit-idea-form-tabs" aria-label="Sections besoin">
      {NEED_SUBMIT_TABS.map((tab) => {
        const insight = analyzeNeedSection(draft, tab.id);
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

export function needTabNeighbors(active: NeedSubmitTabId) {
  const index = NEED_SUBMIT_TABS.findIndex((t) => t.id === active);
  return {
    prev: index > 0 ? NEED_SUBMIT_TABS[index - 1] : null,
    next: index < NEED_SUBMIT_TABS.length - 1 ? NEED_SUBMIT_TABS[index + 1] : null,
    index: index + 1,
    total: NEED_SUBMIT_TABS.length,
  };
}
