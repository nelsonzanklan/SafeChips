export type NeedSubmitTabId = "essence" | "context" | "refine" | "outcome" | "help";

export type NeedSubmitTab = {
  id: NeedSubmitTabId;
  label: string;
  hint: string;
};

export const NEED_SUBMIT_TABS: NeedSubmitTab[] = [
  { id: "essence", label: "Essentiel", hint: "Titre et formulation du besoin" },
  { id: "context", label: "Contexte", hint: "Situation et tentatives passées" },
  { id: "refine", label: "Affiner", hint: "Besoin clarifié et contraintes" },
  { id: "outcome", label: "Résultat", hint: "Ce que tu attends concrètement" },
  { id: "help", label: "Aide", hint: "Ce que la communauté peut apporter" },
];
