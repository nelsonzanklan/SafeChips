import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";

export type SubmitIdeaTab = {
  id: OverviewSubTabId;
  label: string;
  hint: string;
};

export const SUBMIT_IDEA_TABS: SubmitIdeaTab[] = [
  { id: "pitch", label: "Pitch", hint: "Titre, catégorie, accroche et vision" },
  { id: "description", label: "Description", hint: "Contexte complet et pourquoi maintenant" },
  { id: "problem", label: "Problème", hint: "Douleur, besoin marché, persona, hypothèse" },
  { id: "solution", label: "Solution", hint: "Approche V1 et différenciation" },
  { id: "product", label: "Produit", hint: "Ce que l'utilisateur obtient concrètement" },
  { id: "features", label: "Fonctionnalités", hint: "Scope V1 priorisé P0/P1" },
  { id: "pricing", label: "Prix", hint: "Modèle, tarif, plan de validation" },
  { id: "roadmap", label: "Roadmap", hint: "Étapes jusqu'au produit" },
  { id: "risks", label: "Risques", hint: "Ce qui peut bloquer" },
  { id: "looking", label: "On cherche", hint: "Aide demandée à la communauté" },
];
