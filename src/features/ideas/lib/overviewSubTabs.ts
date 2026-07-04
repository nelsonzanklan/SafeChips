export type OverviewSubTabId =
  | "pitch"
  | "description"
  | "problem"
  | "solution"
  | "product"
  | "features"
  | "pricing"
  | "roadmap"
  | "risks"
  | "looking";

export type OverviewSubTab = {
  id: OverviewSubTabId;
  label: string;
};

export const OVERVIEW_SUB_TABS: OverviewSubTab[] = [
  { id: "pitch", label: "Pitch" },
  { id: "description", label: "Description" },
  { id: "problem", label: "Problème" },
  { id: "solution", label: "Solution" },
  { id: "product", label: "Produit" },
  { id: "features", label: "Fonctionnalités" },
  { id: "pricing", label: "Prix" },
  { id: "roadmap", label: "Roadmap" },
  { id: "risks", label: "Risques" },
  { id: "looking", label: "On cherche" },
];
