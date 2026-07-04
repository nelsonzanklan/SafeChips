import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";

export type CanvasTemplateId = "swot" | "six-hats";

export function buildTemplateCanvas(template: CanvasTemplateId, baseY = 40): CanvasItem[] {
  if (template === "swot") {
    return [
      { id: "swot-s", type: "note", title: "Forces", preview: "Avantages internes, assets uniques.", x: 48, y: baseY, w: 200, color: "green", clusterId: "swot" },
      { id: "swot-w", type: "note", title: "Faiblesses", preview: "Gaps produit, équipe, ressources.", x: 268, y: baseY, w: 200, color: "rose", clusterId: "swot" },
      { id: "swot-o", type: "note", title: "Opportunités", preview: "Tendances marché, niches sous-servies.", x: 48, y: baseY + 160, w: 200, color: "blue", clusterId: "swot" },
      { id: "swot-t", type: "note", title: "Menaces", preview: "Concurrents, substituts, régulation.", x: 268, y: baseY + 160, w: 200, color: "yellow", clusterId: "swot" },
      { id: "swot-cluster", type: "cluster", title: "SWOT", preview: "Analyse stratégique", x: 32, y: baseY - 24, w: 452, h: 360, color: "purple" },
    ];
  }
  const hats = [
    ["Blanc — Faits", "yellow"],
    ["Rouge — Émotions", "rose"],
    ["Noir — Risques", "purple"],
    ["Jaune — Bénéfices", "green"],
    ["Vert — Créativité", "blue"],
    ["Bleu — Process", "yellow"],
  ] as const;
  return [
    { id: "hats-cluster", type: "cluster", title: "Six Thinking Hats", preview: "Atelier facilitation", x: 32, y: baseY - 24, w: 620, h: 280, color: "blue" },
    ...hats.map(([title, color], i) => ({
      id: `hat-${i}`,
      type: "note" as const,
      title,
      preview: "Ajoute tes idées ici.",
      x: 48 + (i % 3) * 210,
      y: baseY + Math.floor(i / 3) * 130,
      w: 190,
      color,
      clusterId: "six-hats",
    })),
  ];
}
