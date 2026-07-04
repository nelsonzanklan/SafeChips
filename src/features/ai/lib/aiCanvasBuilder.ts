import type { Item } from "@/shared/types";
import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import { buildCanvasItems } from "@/features/ai/lib/aiCanvasItems";
import { clusterIdeas, generateBrainstormIdeas } from "@/features/ai/lib/aiBrainstorm";
import { mergeCanvasState } from "@/features/ai/lib/aiCanvasSync";

type BuildOpts = {
  prompt?: string;
  brainstormIdeas?: string[];
};

export function buildRichCanvas(item: Item, opts: BuildOpts = {}): CanvasItem[] {
  const base = buildCanvasItems(item);
  const ideas = opts.brainstormIdeas?.length ? opts.brainstormIdeas : generateBrainstormIdeas(item, 4);
  const clusters = clusterIdeas(ideas);
  const items: CanvasItem[] = [...base];

  let clusterY = 680;
  clusters.forEach((cluster, ci) => {
    const clusterId = `cluster-${ci}`;
    items.push({
      id: clusterId,
      type: "cluster",
      title: cluster.label,
      preview: `${cluster.ideas.length} idées`,
      x: 40,
      y: clusterY,
      w: 720,
      h: 120 + cluster.ideas.length * 8,
      color: (["blue", "green", "yellow", "purple"] as const)[ci % 4],
    });
    cluster.ideas.forEach((idea, ii) => {
      items.push({
        id: `${clusterId}-idea-${ii}`,
        type: "note",
        title: `Idée ${ii + 1}`,
        preview: idea,
        x: 56 + (ii % 2) * 340,
        y: clusterY + 36 + Math.floor(ii / 2) * 88,
        w: 320,
        color: "yellow",
        clusterId,
        votes: 0,
      });
    });
    clusterY += 160 + cluster.ideas.length * 44;
  });

  const report = item.reports?.[0];
  const nextStep = report
    ? Array.isArray(report.next_steps)
      ? String(report.next_steps[0])
      : typeof report.next_steps === "string"
        ? report.next_steps.split("\n")[0]
        : "10 interviews ICP cette semaine"
    : "Valider la demande : 10 interviews ICP cette semaine";
  items.push({
    id: "next-step",
    type: "task",
    title: "Prochaine action (48h)",
    preview: nextStep,
    x: 1000,
    y: 40,
    w: 240,
    color: "rose",
    votes: 0,
  });

  items.push({
    id: "persona-critic",
    type: "persona",
    title: "L'avocat du diable",
    preview: item.top_objection || "Qui paie vraiment pour ça aujourd'hui ? Montre-moi 3 preuves.",
    x: 1000,
    y: 160,
    w: 240,
    color: "purple",
  });

  if (opts.prompt && /reddit|social|forum/i.test(opts.prompt)) {
    items.push({
      id: "reddit-scan",
      type: "document",
      title: "Reddit / social scan",
      preview: `Signaux communautaires autour de « ${item.title} » — pain points récurrents, workarounds, langage client.`,
      x: 1000,
      y: 300,
      w: 280,
    });
  }

  return items;
}

export function mergeCanvasVotes(current: CanvasItem[], patch: CanvasItem[]): CanvasItem[] {
  return mergeCanvasState(current, patch);
}

export { mergeCanvasState } from "@/features/ai/lib/aiCanvasSync";

export function exportCanvasCsv(items: CanvasItem[]): string {
  const rows = [["type", "title", "preview", "votes", "cluster"]];
  for (const item of items) {
    if (item.type === "cluster") continue;
    rows.push([item.type, item.title, item.preview.replace(/"/g, '""'), String(item.votes ?? 0), item.clusterId ?? ""]);
  }
  return rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
}
