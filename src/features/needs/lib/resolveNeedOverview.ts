import type { Item } from "@/shared/types";

export type NeedOverview = {
  raw_need: string;
  context: string;
  tried: string;
  refined: string;
  constraints: string;
  outcome: string;
  solution_hints: string;
  criteria: string;
  help: string;
};

export function resolveNeedOverview(item: Item): NeedOverview {
  const stored = (item.overview || {}) as Partial<NeedOverview & Record<string, string>>;

  return {
    raw_need: stored.raw_need || item.summary || "",
    context: stored.context || item.target || "",
    tried:
      stored.tried ||
      (item.solution
        ? `Approche envisagée : ${item.solution}`
        : "À documenter : quelles solutions ou contournements ont déjà été testés ?"),
    refined: stored.refined || item.problem || item.summary || "",
    constraints:
      stored.constraints ||
      [item.price_hint && `Budget : ${item.price_hint}`, item.category && `Secteur : ${item.category}`]
        .filter(Boolean)
        .join(" · ") ||
      "Précise budget, délai et contraintes techniques.",
    outcome: stored.outcome || item.solution || "Décris le résultat concret une fois le besoin satisfait.",
    solution_hints: stored.solution_hints || item.solution || "",
    criteria:
      stored.criteria ||
      "Le besoin est résolu quand la douleur disparaît de façon mesurable pour la personne concernée.",
    help: stored.help || item.looking_for || "Retours, interviews, prototypes, intros réseau.",
  };
}
