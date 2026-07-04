export type NeedOverviewSubTabId =
  | "raw"
  | "context"
  | "tried"
  | "refined"
  | "constraints"
  | "outcome"
  | "solution-hints"
  | "criteria"
  | "help";

export type NeedOverviewGroup = {
  id: string;
  label: string;
  tabs: { id: NeedOverviewSubTabId; label: string; hint: string }[];
};

export const NEED_OVERVIEW_GROUPS: NeedOverviewGroup[] = [
  {
    id: "understand",
    label: "Comprendre",
    tabs: [
      { id: "raw", label: "Besoin brut", hint: "Formulation initiale" },
      { id: "context", label: "Contexte", hint: "Qui, où, quand" },
      { id: "tried", label: "Déjà essayé", hint: "Ce qui a échoué" },
    ],
  },
  {
    id: "refine",
    label: "Affiner",
    tabs: [
      { id: "refined", label: "Besoin affiné", hint: "Version clarifiée" },
      { id: "constraints", label: "Contraintes", hint: "Budget, délai, technique" },
    ],
  },
  {
    id: "solve",
    label: "Résoudre",
    tabs: [
      { id: "outcome", label: "Résultat attendu", hint: "À quoi ça ressemble" },
      { id: "solution-hints", label: "Pistes", hint: "Directions possibles" },
      { id: "criteria", label: "Critères", hint: "Succès mesurable" },
      { id: "help", label: "Aide recherchée", hint: "Ce qu'il faut" },
    ],
  },
];

export const NEED_OVERVIEW_SUB_TABS = NEED_OVERVIEW_GROUPS.flatMap((group) => group.tabs);
