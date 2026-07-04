import type { NeedSubmitDraft } from "@/features/needs/lib/needSubmitDraft";
import { needTabCompletion } from "@/features/needs/lib/needSubmitDraft";
import { NEED_SUBMIT_TABS } from "@/features/needs/lib/needSubmitTabs";

export type NeedSectionStatus = "empty" | "thin" | "good" | "strong";

export type NeedSectionInsight = {
  id: NeedSubmitTabId;
  label: string;
  status: NeedSectionStatus;
  score: number;
  statusLabel: string;
  summary: string;
};

const STATUS_LABELS: Record<NeedSectionStatus, string> = {
  empty: "Incomplet",
  thin: "À enrichir",
  good: "Suffisant",
  strong: "Complet",
};

function statusFromScore(score: number): NeedSectionStatus {
  if (score === 0) return "empty";
  if (score < 50) return "thin";
  if (score < 85) return "good";
  return "strong";
}

const COPY: Record<NeedSubmitTabId, Record<NeedSectionStatus, string>> = {
  essence: {
    empty: "Titre et besoin brut à renseigner.",
    thin: "Préciser le titre et la formulation du besoin.",
    good: "Base identifiée.",
    strong: "Essentiel documenté.",
  },
  context: {
    empty: "Décrire qui vit le besoin et ce qui a été tenté.",
    thin: "Ajouter le contexte et les solutions déjà testées.",
    good: "Contexte établi.",
    strong: "Situation bien cadrée.",
  },
  refine: {
    empty: "Formuler le besoin affiné et les contraintes.",
    thin: "Clarifier le besoin et budget/délais.",
    good: "Besoin structuré.",
    strong: "Contraintes explicites.",
  },
  outcome: {
    empty: "Définir le résultat attendu et critères de succès.",
    thin: "Détailler l'issue souhaitée.",
    good: "Résultat envisageable.",
    strong: "Succès mesurable.",
  },
  help: {
    empty: "Indiquer l'aide recherchée auprès de la communauté.",
    thin: "Préciser le type d'accompagnement souhaité.",
    good: "Demande formulée.",
    strong: "Besoin d'aide clair.",
  },
};

export function analyzeNeedSection(draft: NeedSubmitDraft, tab: NeedSubmitTabId): NeedSectionInsight {
  const score = needTabCompletion(draft, tab);
  const status = statusFromScore(score);
  const label = NEED_SUBMIT_TABS.find((t) => t.id === tab)?.label ?? tab;
  return {
    id: tab,
    label,
    status,
    score,
    statusLabel: STATUS_LABELS[status],
    summary: COPY[tab][status],
  };
}

export function analyzeAllNeedSections(draft: NeedSubmitDraft): NeedSectionInsight[] {
  return NEED_SUBMIT_TABS.map((t) => analyzeNeedSection(draft, t.id));
}

export function globalNeedScore(sections: NeedSectionInsight[]): number {
  if (!sections.length) return 0;
  return Math.round(sections.reduce((a, s) => a + s.score, 0) / sections.length);
}

export function weakestNeedSection(sections: NeedSectionInsight[]): NeedSectionInsight | null {
  const weak = sections.filter((s) => s.status === "empty" || s.status === "thin");
  if (!weak.length) return null;
  return weak.sort((a, b) => a.score - b.score)[0];
}
