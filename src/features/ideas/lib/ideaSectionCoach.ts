import type { IdeaSubmitDraft } from "@/features/ideas/lib/ideaSubmitDraft";
import { TAB_FIELDS, tabCompletion } from "@/features/ideas/lib/ideaSubmitDraft";
import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";
import { SUBMIT_IDEA_TABS } from "@/features/ideas/lib/ideaSubmitTabs";

export type SectionInsightStatus = "empty" | "thin" | "good" | "strong";

export type SectionInsight = {
  id: OverviewSubTabId;
  label: string;
  status: SectionInsightStatus;
  score: number;
  statusLabel: string;
  summary: string;
  recommendations: string[];
};

function textLen(draft: IdeaSubmitDraft, tab: OverviewSubTabId): number {
  return TAB_FIELDS[tab].map((k) => String(draft[k] || "")).join(" ").trim().length;
}

function statusFromScore(score: number, chars: number): SectionInsightStatus {
  if (score === 0 || chars < 8) return "empty";
  if (score < 40 || chars < 40) return "thin";
  if (score < 75 || chars < 120) return "good";
  return "strong";
}

const STATUS_LABELS: Record<SectionInsightStatus, string> = {
  empty: "Incomplet",
  thin: "À enrichir",
  good: "Suffisant",
  strong: "Complet",
};

const SECTION_COPY: Record<
  OverviewSubTabId,
  { empty: string; thin: string; good: string; strong: string; recommendations: string[] }
> = {
  pitch: {
    empty: "Titre, catégorie et pitch requis pour structurer la fiche.",
    thin: "Renforcer la promesse, la cible et le positionnement marché.",
    good: "Base solide. Compléter la vision long terme pour crédibiliser l'ambition.",
    strong: "Pitch clair et immédiatement compréhensible.",
    recommendations: [
      "Formuler le problème résolu en une phrase",
      "Préciser l'ICP (métier, taille d'équipe)",
      "Justifier le timing marché",
    ],
  },
  description: {
    empty: "Contexte marché, promesse et urgence à documenter.",
    thin: "Développer en 2–3 paragraphes : marché, promesse, timing.",
    good: "Contexte établi. Ajouter un exemple concret ou un indicateur chiffré.",
    strong: "Description complète, prête pour review communautaire.",
    recommendations: [
      "Décrire le workflow actuel et ses limites",
      "Quantifier le coût du statu quo",
      "Identifier le déclencheur récent (IA, régulation, etc.)",
    ],
  },
  problem: {
    empty: "Problème, audience et douleur marché à formaliser.",
    thin: "Préciser qui est impacté, la fréquence et l'intensité.",
    good: "Douleur identifiée. Ajouter persona et hypothèse testable.",
    strong: "Problème cadré avec ICP et hypothèse de validation.",
    recommendations: [
      "Définir le persona et son contexte opérationnel",
      "Lister les alternatives déjà testées",
      "Définir un critère de résolution mesurable",
    ],
  },
  solution: {
    empty: "Décrire la V1 — périmètre minimal viable.",
    thin: "Détailler le workflow en 3–4 étapes opérationnelles.",
    good: "Approche claire. Expliciter la différenciation vs alternatives.",
    strong: "Solution crédible et différenciée.",
    recommendations: [
      "Décrire le parcours utilisateur en étapes",
      "Délimiter explicitement le hors-scope V1",
      "Comparer aux solutions existantes",
    ],
  },
  product: {
    empty: "Livrables, interfaces et outputs utilisateur à préciser.",
    thin: "Documenter écrans, notifications et livrables concrets.",
    good: "Produit envisageable. Lister les écrans ou outputs clés.",
    strong: "Périmètre produit tangible et vérifiable.",
    recommendations: [
      "Premier écran post-inscription",
      "Notifications et alertes prévues",
      "Exports ou intégrations (PDF, API, etc.)",
    ],
  },
  features: {
    empty: "Lister 3–6 fonctionnalités V1 (format : Nom | Détail | Priorité).",
    thin: "Ajouter priorités P0/P1 et détail par feature.",
    good: "Scope raisonnable. Vérifier que les P0 suffisent pour valider.",
    strong: "Roadmap fonctionnelle priorisée.",
    recommendations: [
      "Identifier la feature différenciante",
      "Reporter les éléments hors V1",
      "Format : GitHub App | Connexion 2 clics | P0",
    ],
  },
  pricing: {
    empty: "Modèle économique et fourchette tarifaire à indiquer.",
    thin: "Compléter plan de validation et métriques associées.",
    good: "Pricing cohérent. Préciser gratuit vs payant.",
    strong: "Modèle économique et métriques de validation définis.",
    recommendations: [
      "Définir le payeur (utilisateur, équipe, entreprise)",
      "Benchmark vs alternative manuelle",
      "3 métriques de succès sur 2 semaines",
    ],
  },
  roadmap: {
    empty: "Planifier 3 phases : discovery → MVP → beta.",
    thin: "Ajouter délais (semaines) et objectif par phase.",
    good: "Roadmap réaliste. Vérifier le jalon acquisition.",
    strong: "Plan d'exécution structuré jusqu'au produit.",
    recommendations: [
      "Nombre d'interviews avant développement",
      "Jalon de preuve de demande pré-build",
      "Ex. : S1 — MVP | Scoring + alertes | Sem. 3–6",
    ],
  },
  risks: {
    empty: "Documenter 2–3 risques majeurs (marché, tech, distribution).",
    thin: "Couvrir marché, technique et go-to-market.",
    good: "Risques identifiés — transparence renforcée.",
    strong: "Analyse des blockers complète.",
    recommendations: [
      "Risque de copie par un acteur établi",
      "Saisonnalité ou one-shot du besoin",
      "Dépendances API ou réglementaires",
    ],
  },
  looking: {
    empty: "Spécifier l'aide recherchée (beta, co-build, intros, pricing).",
    thin: "Détailler profils cibles et engagement attendu.",
    good: "Demande communautaire formulée.",
    strong: "Besoins d'accompagnement explicites.",
    recommendations: [
      "Profils cibles pour interviews (5 minimum)",
      "Compétences recherchées (tech, marketing, etc.)",
      "Contrepartie proposée (accès early, equity, etc.)",
    ],
  },
};

export function analyzeSection(draft: IdeaSubmitDraft, tab: OverviewSubTabId): SectionInsight {
  const score = tabCompletion(draft, tab);
  const chars = textLen(draft, tab);
  const status = statusFromScore(score, chars);
  const copy = SECTION_COPY[tab];
  const label = SUBMIT_IDEA_TABS.find((t) => t.id === tab)?.label ?? tab;

  const summary =
    status === "empty" ? copy.empty : status === "thin" ? copy.thin : status === "good" ? copy.good : copy.strong;

  return {
    id: tab,
    label,
    status,
    score,
    statusLabel: STATUS_LABELS[status],
    summary,
    recommendations: status === "strong" ? [] : copy.recommendations,
  };
}

export function analyzeAllSections(draft: IdeaSubmitDraft): SectionInsight[] {
  return SUBMIT_IDEA_TABS.map((t) => analyzeSection(draft, t.id));
}

export function weakestSection(sections: SectionInsight[]): SectionInsight | null {
  const weak = sections.filter((s) => s.status === "empty" || s.status === "thin");
  if (weak.length === 0) return null;
  return weak.sort((a, b) => a.score - b.score)[0];
}

export function globalInsightScore(sections: SectionInsight[]): number {
  if (sections.length === 0) return 0;
  return Math.round(sections.reduce((a, s) => a + s.score, 0) / sections.length);
}

// Alias rétrocompatibilité interne
export type SectionCoachStatus = SectionInsightStatus;
export type SectionCoachInsight = SectionInsight;
export const globalCoachScore = globalInsightScore;
