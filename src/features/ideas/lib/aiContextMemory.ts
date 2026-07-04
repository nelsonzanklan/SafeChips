import type { Comment, Item, ItemReport } from "@/shared/types";
import { STACK_LANES } from "@/features/ideas/lib/stackCatalog";
import { AUDIENCE_LANES } from "@/features/ideas/lib/audienceCatalog";

export type AiContextMemory = {
  engine_linked: boolean;
  comment_total: number;
  thread_count: number;
  objection_count: number;
  signal_snapshot: Record<string, number>;
  by_section: { section_key: string; label: string; count: number; latest: string }[];
  key_objections: string[];
  insights: string[];
  rebuild_notes: string[];
  synthesis: string;
};

const STACK_LABELS = Object.fromEntries(STACK_LANES.map((lane) => [`stack:${lane.id}`, `Stack — ${lane.label}`])) as Record<
  string,
  string
>;

const AUDIENCE_LABELS = Object.fromEntries(
  AUDIENCE_LANES.map((lane) => [`audience:${lane.id}`, `Cible — ${lane.label}`]),
) as Record<string, string>;

const SECTION_LABELS: Record<string, string> = {
  overview: "Aperçu",
  validation: "Validation",
  "ai-review": "Review IA",
  discussion: "Discussion",
  stack: "Stack",
  alternatives: "Alternatives",
};

function labelForSection(key: string) {
  if (AUDIENCE_LABELS[key]) return AUDIENCE_LABELS[key];
  if (STACK_LABELS[key]) return STACK_LABELS[key];
  if (key === "audience:overview") return "Cible — vue d'ensemble";
  if (key === "stack:overview") return "Stack — vue d'ensemble";
  return SECTION_LABELS[key] || key.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Discussion";
}

/** Fallback client si le rapport n'a pas encore context_memory (v2). */
export function buildContextMemoryFromItem(item: Item): AiContextMemory {
  const comments = item.comments ?? [];
  const sectionMap = new Map<string, Comment[]>();

  for (const comment of comments) {
    const key = comment.section_key || "discussion";
    const list = sectionMap.get(key) ?? [];
    list.push(comment);
    sectionMap.set(key, list);
  }

  const objections = comments
    .filter((c) => ["risk", "challenge", "doubt"].includes(c.mode ?? ""))
    .map((c) => c.body);

  const signals = item.signals ?? {};
  const insights: string[] = [];
  if (comments.length) {
    insights.push(`${comments.length} commentaire(s) visible(s) sur la page — l'IA les intègre au prochain challenge.`);
  }
  if (objections.length) {
    insights.push(`${objections.length} objection(s) à intégrer dans le devil's advocate.`);
  }

  const by_section = [...sectionMap.entries()]
    .map(([section_key, rows]) => ({
      section_key,
      label: labelForSection(section_key),
      count: rows.length,
      latest:
        (rows[rows.length - 1]?.body?.slice(0, 160) ?? "") +
        ((rows[rows.length - 1]?.body?.length ?? 0) > 160 ? "…" : ""),
    }))
    .sort((a, b) => b.count - a.count);

  return {
    engine_linked: true,
    comment_total: comments.length,
    thread_count: comments.filter((c) => !c.parent_id).length,
    objection_count: objections.length,
    signal_snapshot: {
      problem: signals.problem ?? 0,
      pay: signals.pay ?? 0,
      doubt: signals.doubt ?? 0,
      test: signals.test ?? 0,
      interview: signals.interview ?? 0,
    },
    by_section,
    key_objections: objections.slice(0, 5),
    insights,
    rebuild_notes: [
      "Relance le challenge dans l'AI Lab pour absorber les nouveaux commentaires.",
      "Chaque vague de feedback reconstruit verdict, risques et roadmap.",
    ],
    synthesis:
      comments.length > 0
        ? `La communauté a déjà réagi (${comments.length} commentaire(s)). L'IA challenge à partir de ce contexte — pas d'une fiche vide.`
        : "Challenge basé sur la fiche idée. Poste en test et invite des retours pour enrichir la mémoire contextuelle.",
  };
}

export function resolveContextMemory(item: Item, report?: ItemReport | null): AiContextMemory {
  const challenge = (report?.challenge ?? report?.challenge_data) as Record<string, unknown> | undefined;
  const stored = challenge?.context_memory as AiContextMemory | undefined;
  if (stored?.synthesis) return stored;
  return buildContextMemoryFromItem(item);
}
