export type NeedTabId = "overview" | "challenge" | "solutions" | "contributors";

export type NeedTab = {
  id: NeedTabId;
  label: string;
};

export const NEED_TABS: NeedTab[] = [
  { id: "overview", label: "Besoin" },
  { id: "challenge", label: "Challenge" },
  { id: "solutions", label: "Solutions" },
  { id: "contributors", label: "Contributeurs" },
];

export type OpenNeedOptions = {
  tab?: NeedTabId;
};

export function parseNeedTab(value: string | null | undefined): NeedTabId {
  if (value && NEED_TABS.some((tab) => tab.id === value)) {
    return value as NeedTabId;
  }
  return "overview";
}

export function needSectionKey(part: string): string {
  return `need:${part}`;
}

export const NEED_OVERVIEW_KEY = "need:overview";
export const NEED_SOLUTION_PROPOSAL_KEY = "need:solution-proposal";
