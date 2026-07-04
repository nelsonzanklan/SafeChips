import type { Item } from "@/shared/types";

export function projectClarity(item: Item): number {
  const report = item.reports?.[0];
  if (report?.clarity_score) return Math.round(report.clarity_score);
  if (report?.viability_score) return Math.round(report.viability_score);
  return Math.min(100, Math.max(0, Math.round(item.score * 1.1)));
}

export function projectRank(item: Item, allItems: Item[]): number {
  const pool = rankedProjectPool(item, allItems);
  const index = pool.findIndex((candidate) => candidate.id === item.id);
  return index >= 0 ? index + 1 : 0;
}

export function rankedProjectPool(item: Item, allItems: Item[]): Item[] {
  return allItems
    .filter((candidate) => candidate.kind === item.kind)
    .sort((a, b) => (b.project_votes || 0) - (a.project_votes || 0) || b.score - a.score);
}

export function adjacentRankedProjects(item: Item, allItems: Item[]) {
  const pool = rankedProjectPool(item, allItems);
  const index = pool.findIndex((candidate) => candidate.id === item.id);
  return {
    prev: index > 0 ? pool[index - 1] : null,
    next: index >= 0 && index < pool.length - 1 ? pool[index + 1] : null,
  };
}

export function similarItems(item: Item, allItems: Item[]): Item[] {
  return allItems
    .filter((candidate) => candidate.id !== item.id)
    .filter(
      (candidate) =>
        candidate.category === item.category ||
        candidate.target?.toLowerCase().includes(item.target?.slice(0, 12).toLowerCase() || "___"),
    )
    .slice(0, 4);
}

export function stackTags(item: Item): string[] {
  const fromSolution = (item.solution || "")
    .split(/[,;•|]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 2);
  if (fromSolution.length) return fromSolution.slice(0, 8);
  return [item.category, "Landing page", "MVP", "Waitlist"].filter(Boolean) as string[];
}

export function wishlistSignals(item: Item) {
  const recent = item.recent_signals;
  if (recent?.length) {
    return recent.filter((signal) => ["test", "pay", "interview", "problem"].includes(signal.type));
  }
  const counts = item.signals || {};
  const synthetic = [];
  if (counts.test) synthetic.push({ type: "test", note: `${counts.test} personne(s) prête(s) à tester` });
  if (counts.pay) synthetic.push({ type: "pay", note: `${counts.pay} signal(aux) de paiement` });
  if (counts.interview) synthetic.push({ type: "interview", note: `${counts.interview} demande(s) d'interview` });
  return synthetic;
}
