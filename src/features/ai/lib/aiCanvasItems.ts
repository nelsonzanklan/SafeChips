import type { Item } from "@/shared/types";
import type { ItemOverview, OverviewFeature } from "@/shared/types/overview";

export type CanvasItem = {
  id: string;
  type: "document" | "note" | "section" | "cluster" | "task" | "persona" | "interview" | "website";
  title: string;
  preview: string;
  x: number;
  y: number;
  w: number;
  h?: number;
  color?: "yellow" | "blue" | "green" | "purple" | "rose";
  clusterId?: string;
  votes?: number;
  messageIndex?: number;
  linkedTo?: string[];
  verified?: boolean;
};

function featureLabel(feature: string | OverviewFeature): { title: string; detail: string; priority: string } {
  if (typeof feature === "string") return { title: feature, detail: "", priority: "P1" };
  return {
    title: feature.title || "Fonctionnalité",
    detail: feature.detail || "",
    priority: feature.priority || "P1",
  };
}

type PersonaCard = { name: string; role: string; pain: string; quote?: string };

function collectPersonas(overview?: ItemOverview): PersonaCard[] {
  if (!overview) return [];
  const list: PersonaCard[] = [];
  const extra = (overview as { personas?: PersonaCard[] }).personas;
  if (Array.isArray(extra)) {
    for (const persona of extra) {
      if (persona && (persona.name || persona.role || persona.pain)) list.push(persona);
    }
  }
  if (!list.length && overview.persona && (overview.persona.name || overview.persona.pain)) {
    list.push(overview.persona);
  }
  return list;
}

/**
 * Décompose une idée en board structuré façon co-founder :
 * brief, problème, ICP, personas, solution, features, pricing, roadmap, risques.
 */
export function buildCanvasItems(item: Item): CanvasItem[] {
  const overview = item.overview;
  const report = item.reports?.[0];
  const items: CanvasItem[] = [];

  const COL1 = 40;
  const COL2 = 380;
  const COL3 = 720;

  // Colonne 1 — Brief & problème
  items.push({
    id: "brief",
    type: "document",
    title: item.title || "Brief",
    preview: overview?.pitch || item.summary || overview?.description || "Pitch produit.",
    x: COL1,
    y: 40,
    w: 300,
  });

  items.push({
    id: "problem",
    type: "note",
    title: "Problème",
    preview: overview?.problem || item.problem || "Quelle douleur réelle résous-tu ? À préciser.",
    x: COL1,
    y: 190,
    w: 300,
    color: "rose",
  });

  if (overview?.need || item.target) {
    items.push({
      id: "need",
      type: "note",
      title: "Besoin marché",
      preview: overview?.need || "Pourquoi maintenant et pourquoi c'est urgent pour la cible.",
      x: COL1,
      y: 340,
      w: 300,
      color: "blue",
    });
  }

  // Colonne 2 — Cible, personas, solution
  items.push({
    id: "icp",
    type: "note",
    title: "ICP — cible payante",
    preview: item.target || overview?.need || "Définir le segment précis qui paie.",
    x: COL2,
    y: 40,
    w: 300,
    color: "yellow",
  });

  const personas = collectPersonas(overview);
  let personaY = 160;
  personas.forEach((persona, index) => {
    const painLine = persona.pain ? persona.pain : "Douleur à préciser.";
    const quote = persona.quote ? ` « ${persona.quote} »` : "";
    items.push({
      id: `persona-${index}`,
      type: "persona",
      title: [persona.name, persona.role].filter(Boolean).join(" · ") || `Persona ${index + 1}`,
      preview: `${painLine}${quote}`,
      x: COL2,
      y: personaY,
      w: 300,
      color: "purple",
    });
    personaY += 150;
  });

  items.push({
    id: "solution",
    type: "document",
    title: "Solution V1",
    preview: overview?.solution || item.solution || "Comment tu résous le problème, version minimale.",
    x: COL2,
    y: personaY,
    w: 300,
  });

  if (overview?.differentiation) {
    items.push({
      id: "differentiation",
      type: "note",
      title: "Différenciation",
      preview: overview.differentiation,
      x: COL2,
      y: personaY + 150,
      w: 300,
      color: "green",
    });
  }

  // Colonne 3 — Features, pricing, hypothèse
  const features = (overview?.features ?? []).map(featureLabel).filter((f) => f.title);
  let col3Y = 40;
  if (features.length) {
    features.slice(0, 6).forEach((feature, index) => {
      items.push({
        id: `feature-${index}`,
        type: "task",
        title: `${feature.priority} · ${feature.title}`,
        preview: feature.detail || "Fonctionnalité V1.",
        x: COL3,
        y: col3Y,
        w: 240,
        color: feature.priority === "P0" ? "rose" : "blue",
        votes: 0,
      });
      col3Y += 110;
    });
  } else {
    items.push({
      id: "feature-empty",
      type: "task",
      title: "Scope V1",
      preview: "Liste 3 fonctionnalités P0 qui prouvent la valeur.",
      x: COL3,
      y: col3Y,
      w: 240,
      color: "blue",
    });
    col3Y += 110;
  }

  const pricing = overview?.pricing;
  items.push({
    id: "pricing",
    type: "note",
    title: "Pricing",
    preview:
      [pricing?.model, pricing?.range].filter(Boolean).join(" · ") ||
      item.price_hint ||
      "Modèle et fourchette de prix à valider tôt.",
    x: COL3,
    y: col3Y,
    w: 240,
    color: "green",
  });
  col3Y += 110;

  if (overview?.hypothesis) {
    items.push({
      id: "hypothesis",
      type: "note",
      title: "Hypothèse à valider",
      preview: overview.hypothesis,
      x: COL3,
      y: col3Y,
      w: 240,
      color: "yellow",
    });
  }

  // Plan / rapport en tête de board si présent
  if (report?.summary) {
    items.push({
      id: "research",
      type: "document",
      title: "Rapport challenge",
      preview: report.summary,
      x: COL1,
      y: 490,
      w: 300,
    });
  }

  return items;
}
