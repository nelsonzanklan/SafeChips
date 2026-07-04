export const AI_COFUNDER_PHASES = [
  { id: "context", label: "Contexte" },
  { id: "research", label: "Recherche" },
  { id: "competitors", label: "Concurrence" },
  { id: "audience", label: "Audience" },
  { id: "product", label: "Produit" },
  { id: "validation", label: "Validation" },
  { id: "launch", label: "Lancement" },
] as const;

export type AiPhaseId = (typeof AI_COFUNDER_PHASES)[number]["id"];

export function resolveActivePhase(item: { reports?: { viability_score?: number }[] } | null): AiPhaseId {
  const score = item?.reports?.[0]?.viability_score ?? 0;
  if (score >= 75) return "launch";
  if (score >= 60) return "validation";
  if (score >= 45) return "product";
  if (score >= 30) return "audience";
  if (score >= 15) return "competitors";
  if (score > 0) return "research";
  return "context";
}
