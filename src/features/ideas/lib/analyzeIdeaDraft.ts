import type { IdeaSubmitDraft } from "@/features/ideas/lib/ideaSubmitDraft";
import { buildOverviewFromDraft, canPublishDraft, draftCompletion } from "@/features/ideas/lib/ideaSubmitDraft";
import type { Item } from "@/shared/types";

export type IdeaDraftAnalysis = {
  clarity: number;
  demand: number;
  viability: number;
  verdict: "early" | "promising" | "ready";
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  summary: string;
};

function pseudoItem(draft: IdeaSubmitDraft): Item {
  const overview = buildOverviewFromDraft(draft);
  return {
    id: 0,
    kind: "idea",
    title: draft.title || "Ton idée",
    summary: overview.pitch || draft.summary,
    category: draft.category,
    target: draft.target,
    problem: draft.problem,
    solution: draft.solution,
    looking_for: draft.looking_for,
    price_hint: draft.price_hint || draft.pricing_range,
    score: 0,
    overview,
  };
}

export function analyzeIdeaDraft(draft: IdeaSubmitDraft): IdeaDraftAnalysis {
  const item = pseudoItem(draft);
  const completion = draftCompletion(draft);
  const strengths: string[] = [];
  const gaps: string[] = [];
  const recommendations: string[] = [];

  if (draft.pitch.trim() || draft.summary.trim()) {
    strengths.push("Pitch identifiable — la promesse est formulée.");
  } else {
    gaps.push("Pas de pitch clair en une phrase.");
    recommendations.push("Rédige une accroche qui dit qui, quoi, et pourquoi maintenant.");
  }

  if (draft.problem.trim().length > 40) {
    strengths.push("Problème décrit avec assez de contexte.");
  } else {
    gaps.push("Problème trop vague ou trop court.");
    recommendations.push("Décris la douleur concrète : qui souffre, quand, combien ça coûte.");
  }

  if (draft.target.trim()) {
    strengths.push(`ICP ciblé : ${draft.target.trim()}.`);
  } else {
    gaps.push("Audience cible non définie.");
  }

  if (draft.solution.trim() && draft.product.trim()) {
    strengths.push("Solution et produit sont distingués.");
  } else if (!draft.solution.trim()) {
    gaps.push("Solution V1 non décrite.");
  }

  if (draft.hypothesis.trim()) {
    strengths.push("Hypothèse testable identifiée.");
  } else {
    recommendations.push("Ajoute une hypothèse mesurable (ex. « X paieront Y€ si Z »).");
  }

  if (draft.validation_plan.trim()) {
    strengths.push("Plan de validation présent.");
  } else {
    gaps.push("Pas de plan de validation.");
    recommendations.push("Définis 3 métriques et un test sur 2 semaines avant de builder.");
  }

  if (draft.risks_text.trim()) {
    strengths.push("Risques anticipés — bon réflexe.");
  } else {
    recommendations.push("Liste 2–3 risques fatals (marché, technique, distribution).");
  }

  if (draft.looking_for.trim()) {
    strengths.push("Demande communautaire claire.");
  }

  const clarity = Math.min(
    95,
    Math.round(
      (draft.title.trim() ? 15 : 0) +
        (draft.pitch.trim() ? 20 : 0) +
        (draft.description.trim().length > 80 ? 20 : draft.description.trim() ? 10 : 0) +
        (draft.problem.trim().length > 40 ? 20 : draft.problem.trim() ? 8 : 0) +
        (draft.solution.trim() ? 15 : 0) +
        (draft.product.trim() ? 10 : 0),
    ),
  );

  const demand = Math.min(
    90,
    Math.round(
      (draft.target.trim() ? 25 : 0) +
        (draft.need.trim() || draft.persona_pain.trim() ? 25 : 0) +
        (draft.hypothesis.trim() ? 20 : 0) +
        (draft.validation_plan.trim() ? 20 : 0),
    ),
  );

  const viability = Math.min(92, Math.round((clarity * 0.35 + demand * 0.35 + completion * 0.3)));

  let verdict: IdeaDraftAnalysis["verdict"] = "early";
  if (viability >= 70 && canPublishDraft(draft)) verdict = "ready";
  else if (viability >= 45) verdict = "promising";

  const summary =
    verdict === "ready"
      ? `${item.title} est bien cadrée pour publication. La communauté pourra challenger sur des bases solides.`
      : verdict === "promising"
        ? `${item.title} a du potentiel mais quelques zones à renforcer avant publication.`
        : `${item.title} est encore au stade brouillon — complète les sections clés avant de publier.`;

  return {
    clarity,
    demand,
    viability,
    verdict,
    strengths,
    gaps,
    recommendations,
    summary,
  };
}
