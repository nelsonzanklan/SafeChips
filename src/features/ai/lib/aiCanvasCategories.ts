import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";

export type CanvasCategoryId =
  | "probleme"
  | "cible"
  | "solution"
  | "marche"
  | "concurrents"
  | "pricing"
  | "risques"
  | "reseau"
  | "brainstorm"
  | "actions"
  | "autre";

export type CanvasCategory = {
  id: CanvasCategoryId;
  label: string;
  description: string;
  tone: "rose" | "yellow" | "green" | "blue" | "purple" | "slate";
};

export const CANVAS_CATEGORIES: CanvasCategory[] = [
  { id: "probleme", label: "Problème", description: "La douleur réelle que tu résous.", tone: "rose" },
  { id: "cible", label: "Cible & demande", description: "ICP, personas et signaux de demande.", tone: "yellow" },
  { id: "solution", label: "Solution", description: "Approche V1, produit et différenciation.", tone: "blue" },
  { id: "marche", label: "Marché", description: "Taille, timing et étude de marché.", tone: "green" },
  { id: "concurrents", label: "Concurrents", description: "Substituts, gaps et positionnement.", tone: "purple" },
  { id: "pricing", label: "Pricing", description: "Modèle, prix et plan de validation.", tone: "green" },
  { id: "risques", label: "Challenge & risques", description: "Objections, bloqueurs et hypothèses fatales.", tone: "rose" },
  { id: "reseau", label: "Réseau / social", description: "Signaux communautaires et langage client.", tone: "blue" },
  { id: "brainstorm", label: "Brainstorming", description: "Pistes ouvertes à explorer.", tone: "yellow" },
  { id: "actions", label: "Actions", description: "Prochaines preuves à obtenir.", tone: "slate" },
  { id: "autre", label: "Autre", description: "Éléments libres du board.", tone: "slate" },
];

export const CANVAS_CATEGORY_MAP: Record<CanvasCategoryId, CanvasCategory> = CANVAS_CATEGORIES.reduce(
  (acc, category) => {
    acc[category.id] = category;
    return acc;
  },
  {} as Record<CanvasCategoryId, CanvasCategory>,
);

function matchById(id: string): CanvasCategoryId | null {
  const explicit = id.match(/^note-cat-([a-z]+)/);
  if (explicit && explicit[1] in CANVAS_CATEGORY_MAP) {
    return explicit[1] as CanvasCategoryId;
  }
  if (/^problem/.test(id)) return "probleme";
  if (/^(persona|icp|need|demand|audience)/.test(id)) return "cible";
  if (/^(solution|differentiation|brief|value-prop|one-liner|feature|product)/.test(id)) return "solution";
  if (/^(market|research|plan|hypothesis|study)/.test(id)) return "marche";
  if (/^(comp|competitor)/.test(id)) return "concurrents";
  if (/^(pricing|price)/.test(id)) return "pricing";
  if (/^(risk|objection|fatal|persona-critic)/.test(id)) return "risques";
  if (/^(reddit|social)/.test(id) || /-live-/.test(id)) return "reseau";
  if (/^(cluster|brainstorm)/.test(id) || /-idea-/.test(id)) return "brainstorm";
  if (/^(next-step|proof|mvp-cut|pivot|adapt)/.test(id)) return "actions";
  return null;
}

export function sheetMaturity(cards: CanvasItem[]): number {
  const total = cards.length;
  if (!total) return 0;
  const verified = cards.filter((card) => card.verified).length;
  const coverage = Math.min(total, 4) / 4; // jusqu'à 40 % : avoir ~4 cartes
  const validation = verified / total; // jusqu'à 60 % : cartes validées
  return Math.round(coverage * 40 + validation * 60);
}

export function categoryForItem(item: CanvasItem): CanvasCategoryId {
  const byId = matchById(item.id);
  if (byId) return byId;
  switch (item.type) {
    case "persona":
      return "cible";
    case "task":
      return "actions";
    case "cluster":
    case "note":
      return "brainstorm";
    case "document":
    case "section":
      return "marche";
    default:
      return "autre";
  }
}
