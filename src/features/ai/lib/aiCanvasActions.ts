import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import { articlesToCanvasBlocks, buildNewsInsight } from "@/features/ai/lib/innovationNews";
import type { InnovationArticle } from "@/shared/types/innovationNews";
import type { Item } from "@/shared/types";
import type { AiMessage } from "@/shared/types";

export type CanvasActionId =
  | "market-study"
  | "challenge"
  | "refine"
  | "adapt"
  | "competitors"
  | "social-scan";

function slot(ts: number, i: number) {
  return { x: 48 + (i % 2) * 340, y: 420 + Math.floor(i / 2) * 130 };
}

export function buildActionCanvasBlocks(
  item: Item,
  action: CanvasActionId,
  options?: { articles?: InnovationArticle[] },
): CanvasItem[] {
  const articles = options?.articles ?? [];
  const report = item.reports?.[0];
  const ts = Date.now();
  const pay = item.signals?.pay ?? 0;
  const test = item.signals?.test ?? 0;

  if (action === "market-study") {
    return [
      {
        id: `market-${ts}`,
        type: "document",
        title: "Étude marché",
        preview:
          report?.summary ||
          `Marché pour « ${item.title} » — segment ${item.target || "ICP à préciser"}, demande à valider avec preuves payantes.`,
        ...slot(ts, 0),
        w: 320,
      },
      {
        id: `demand-${ts}`,
        type: "note",
        title: "Signaux demande",
        preview: `${pay} intentions pay · ${test} testeurs · ${item.comment_count || 0} challenges communauté.`,
        ...slot(ts, 1),
        w: 280,
        color: "green",
      },
      {
        id: `icp-market-${ts}`,
        type: "note",
        title: "ICP prioritaire",
        preview: item.target || "Qui souffre assez pour payer dans les 30 jours ?",
        ...slot(ts, 2),
        w: 300,
        color: "yellow",
      },
    ];
  }

  if (action === "challenge") {
    return [
      {
        id: `objection-${ts}`,
        type: "persona",
        title: "Devil's advocate",
        preview: item.top_objection || `Pourquoi « ${item.title} » ne marcherait pas à grande échelle ?`,
        ...slot(ts, 0),
        w: 280,
        color: "purple",
      },
      {
        id: `fatal-risk-${ts}`,
        type: "note",
        title: "Risque fatal",
        preview: "Construire sans 3 signaux pay de l'ICP. Valider avec la mauvaise audience.",
        ...slot(ts, 1),
        w: 280,
        color: "rose",
      },
      {
        id: `proof-${ts}`,
        type: "task",
        title: "Preuve exigée",
        preview: "10 interviews ICP + 1 intention de paiement avant la prochaine feature.",
        ...slot(ts, 2),
        w: 300,
        color: "rose",
      },
    ];
  }

  if (action === "refine") {
    const wedge = item.solution || item.mvp_scope || item.summary;
    return [
      {
        id: `value-prop-${ts}`,
        type: "document",
        title: "Proposition affinée",
        preview: wedge
          ? `Wedge : ${wedge.slice(0, 160)}`
          : `Formule : [ICP] obtient [résultat] en [temps] sans [friction actuelle].`,
        ...slot(ts, 0),
        w: 340,
      },
      {
        id: `one-liner-${ts}`,
        type: "note",
        title: "One-liner",
        preview: `${item.title} — ${item.problem?.slice(0, 100) || "problème à une phrase"}`,
        ...slot(ts, 1),
        w: 300,
        color: "blue",
      },
      {
        id: `mvp-cut-${ts}`,
        type: "task",
        title: "Coupe MVP",
        preview: item.mvp_scope || "Garde 1 flux, 1 persona, 1 métrique. Supprime le reste.",
        ...slot(ts, 2),
        w: 280,
        color: "yellow",
      },
    ];
  }

  if (action === "adapt") {
    return [
      {
        id: `pivot-a-${ts}`,
        type: "note",
        title: "Angle adjacent",
        preview: `Et si tu ciblais un segment plus étroit de ${item.target || "l'ICP"} avec un wedge 10× plus simple ?`,
        ...slot(ts, 0),
        w: 300,
        color: "yellow",
      },
      {
        id: `pivot-b-${ts}`,
        type: "note",
        title: "Modèle alternatif",
        preview: `Concierge / service d'abord, produit ensuite — valide ${item.price_hint || "le prix"} sans code.`,
        ...slot(ts, 1),
        w: 300,
        color: "green",
      },
      {
        id: `pivot-c-${ts}`,
        type: "note",
        title: "Canal différent",
        preview: "Là où l'ICP cherche déjà : communautés, LinkedIn, partenaires, pas ads.",
        ...slot(ts, 2),
        w: 280,
        color: "blue",
      },
    ];
  }

  if (action === "competitors") {
    const liveBlocks = articles.length ? articlesToCanvasBlocks(articles, "comp-live", 0) : [];
    return [
      ...liveBlocks,
      {
        id: `comp-map-${ts}`,
        type: "document",
        title: "Carte concurrentielle",
        preview:
          liveBlocks.length > 0
            ? `Marché live : ${articles[0]?.title ?? "—"} · ${articles.length} signaux récents.`
            : "Substituts : spreadsheets, ChatGPT, outils legacy. Wedge = plus rapide + plus fiable sur 1 job-to-be-done.",
        ...slot(ts, liveBlocks.length),
        w: 320,
      },
      {
        id: `comp-gap-${ts}`,
        type: "note",
        title: "Gap exploitable",
        preview:
          report?.summary?.split(".")[1]?.trim() ||
          (articles[1]
            ? `Signal : ${articles[1].title.slice(0, 100)}`
            : "Où les solutions actuelles échouent pour ton ICP ?"),
        ...slot(ts, liveBlocks.length + 1),
        w: 300,
        color: "purple",
      },
    ];
  }

  const liveBlocks = articles.length
    ? articlesToCanvasBlocks(articles, "social-live", 0)
    : [
        {
          id: `reddit-${ts}`,
          type: "document" as const,
          title: "Communautés / forums",
          preview: `Pain points récurrents sur « ${item.title} » — langage client, workarounds, objections.`,
          ...slot(ts, 0),
          w: 300,
        },
      ];

  if (articles.length) {
    liveBlocks.push({
      id: `social-signal-${ts}`,
      type: "note",
      title: "Langage ICP",
      preview: `Vocabulaire extrait de ${articles.map((a) => a.source).join(", ")} — relie chaque titre à une objection terrain.`,
      ...slot(ts, liveBlocks.length),
      w: 300,
      color: "yellow",
    });
  } else {
    liveBlocks.push({
      id: `social-signal-${ts}`,
      type: "note",
      title: "Signaux sociaux",
      preview: "Cherche : « I wish », « alternative to », « too expensive » dans les subs de ta niche.",
      ...slot(ts, 1),
      w: 300,
      color: "yellow",
    });
  }

  return liveBlocks;
}

export function buildActionResearchMessage(
  item: Item,
  action: CanvasActionId,
  options?: { articles?: InnovationArticle[] },
): AiMessage {
  const articles = options?.articles ?? [];
  const report = item.reports?.[0];
  const titles: Record<CanvasActionId, string> = {
    "market-study": "Étude marché — agents",
    challenge: "Challenge brutal",
    refine: "Peaufinage proposition",
    adapt: "Angles d'adaptation",
    competitors: "Analyse concurrentielle",
    "social-scan": "Scan social / Reddit",
  };

  const bodies: Record<CanvasActionId, string> = {
    "market-study":
      report?.summary ||
      `Analyse marché pour ${item.title}. Priorité : confirmer l'ICP (${item.target || "à définir"}) et 3 signaux payants.`,
    challenge: `Objection centrale : ${item.top_objection || "demande non prouvée"}. Ne construis pas tant que l'ICP n'a pas payé ou pré-commandé.`,
    refine: `Affine le wedge : une promesse, une cible, une preuve. MVP = ${item.mvp_scope || "le plus petit test monétisable"}.`,
    adapt: `3 pivots possibles ajoutés au board. Choisis celui avec le chemin le plus court vers une preuve payante.`,
    competitors:
      articles.length > 0
        ? buildNewsInsight(articles, item.title)
        : "Cartographie des substituts et du gap produit. Ton avantage doit tenir en une phrase testable en 48 h.",
    "social-scan":
      articles.length > 0
        ? buildNewsInsight(articles, item.title)
        : `Scan communautaire autour de « ${item.title} » — extrait le langage exact de l'ICP et les workarounds actuels.`,
  };

  const canvasIds = buildActionCanvasBlocks(item, action, { articles }).map((b) => b.id);
  const liveSources = articles.length;

  return {
    role: "assistant",
    variant: "research",
    body: bodies[action],
    meta: {
      title: titles[action],
      sources: (item.comment_count || 0) + (item.signals?.pay || 0) + (item.signals?.test || 0) + 80 + liveSources,
      insight: item.top_objection || "Croise chaque bloc du board avec une action terrain cette semaine.",
      canvasItemIds: canvasIds,
    },
  };
}

export function canvasChangeForAction(action: CanvasActionId) {
  const map = {
    "market-study": { kind: "market-study" as const },
    challenge: { kind: "challenge" as const },
    refine: { kind: "refine" as const },
    adapt: { kind: "adapt" as const },
    competitors: { kind: "competitors" as const },
    "social-scan": { kind: "social-scan" as const },
  };
  return map[action];
}
