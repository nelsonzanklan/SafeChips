export type ProjectTabId =
  | "overview"
  | "validation"
  | "ai-review"
  | "alternatives"
  | "stack"
  | "discussion"
  | "audience"
  | "wishlist";

export type ProjectTab = {
  id: ProjectTabId;
  label: string;
};

export const PROJECT_TABS: ProjectTab[] = [
  { id: "overview", label: "Aperçu" },
  { id: "validation", label: "Validation" },
  { id: "ai-review", label: "Review IA" },
  { id: "alternatives", label: "Similaires" },
  { id: "stack", label: "Stack" },
  { id: "discussion", label: "Discussion" },
  { id: "audience", label: "Cible" },
  { id: "wishlist", label: "Wishlist" },
];

export type OpenProjectOptions = {
  tab?: ProjectTabId;
};

export function parseProjectTab(value: string | null | undefined): ProjectTabId {
  if (value && PROJECT_TABS.some((tab) => tab.id === value)) {
    return value as ProjectTabId;
  }
  return "overview";
}
