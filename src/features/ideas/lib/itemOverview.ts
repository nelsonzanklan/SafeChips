import type { Item, ItemOverview, OverviewFeature } from "@/shared/types";

export function resolveItemOverview(item: Item): ItemOverview {
  const stored = item.overview || {};
  return {
    pitch: stored.pitch || item.summary || "",
    description: stored.description || item.summary || "",
    vision: stored.vision || "",
    problem: stored.problem || item.problem || "",
    need: stored.need || item.target || "",
    solution: stored.solution || item.solution || "",
    product: stored.product || stored.description || item.summary || "",
    features: stored.features?.length ? stored.features : defaultFeatures(item),
    differentiation: stored.differentiation || "",
    persona: stored.persona,
    hypothesis: stored.hypothesis || "",
    pricing: {
      model: stored.pricing?.model || pricingModel(item),
      range: stored.pricing?.range || item.price_hint || "À valider",
      notes: stored.pricing?.notes || "",
    },
    validation: stored.validation || defaultValidation(item),
    roadmap: stored.roadmap?.length ? stored.roadmap : defaultRoadmap(),
    risks: stored.risks?.length ? stored.risks : defaultRisks(item),
    looking_for: stored.looking_for || item.looking_for || "",
  };
}

export function normalizeFeatures(features: ItemOverview["features"] = []): OverviewFeature[] {
  return features.map((feature, index) => {
    if (typeof feature === "string") {
      return { title: feature, priority: index < 3 ? "P0" : "P1" };
    }
    return feature;
  });
}

export function splitParagraphs(text = ""): string[] {
  return text
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function descriptionLead(text = "", maxLength = 280): string {
  const first = splitParagraphs(text)[0] || text.trim();
  if (first.length <= maxLength) return first;
  return `${first.slice(0, maxLength - 1).trim()}…`;
}

function pricingModel(item: Item): string {
  if (item.kind === "need") return "Besoin ouvert — modèle à co-construire";
  return "SaaS par abonnement";
}

function defaultFeatures(item: Item): OverviewFeature[] {
  const fromSolution = (item.solution || "")
    .split(/[,;•]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 4);
  if (fromSolution.length >= 2) {
    return fromSolution.slice(0, 6).map((title, index) => ({
      title,
      priority: index < 3 ? "P0" : "P1",
    }));
  }
  return [
    { title: "Landing + waitlist", detail: "Mesurer l'intention avant le build", priority: "P0" },
    { title: "MVP sur un workflow", detail: "Un seul use case, une seule promesse", priority: "P0" },
    { title: "Boucle feedback SafeChips", detail: "Signaux, votes et interviews intégrés", priority: "P1" },
  ];
}

function defaultValidation(item: Item): ItemOverview["validation"] {
  return {
    plan: "10 interviews ciblées + landing avec CTA payant + test manuel du workflow décrit.",
    metrics: ["30+ inscriptions waitlist", "5 intentions de paiement", "3 testeurs actifs/semaine"],
  };
}

function defaultRoadmap(): ItemOverview["roadmap"] {
  return [
    { phase: "S0 — Cadrage", goal: "Valider problème et willingness-to-pay", weeks: "Sem. 1–2" },
    { phase: "S1 — MVP", goal: "Livrer le workflow P0 sur une niche", weeks: "Sem. 3–6" },
    { phase: "S2 — Beta", goal: "10 users actifs et itérations hebdo", weeks: "Sem. 7–10" },
  ];
}

function defaultRisks(item: Item): string[] {
  return [
    "Acquisition plus chère que prévu sur la niche cible",
    `Concurrence indirecte déjà installée chez ${item.target || "les utilisateurs"}`,
    "Scope MVP trop large — risque de ne rien shipper en 6 semaines",
  ];
}
