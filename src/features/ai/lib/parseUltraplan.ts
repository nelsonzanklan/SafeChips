import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import { CANVAS_CATEGORY_MAP, type CanvasCategoryId } from "@/features/ai/lib/aiCanvasCategories";
import type { RoadmapPhase } from "@/shared/types";

export type UltraplanProofItem = {
  label: string;
  status: "proved" | "indicated" | "missing";
  how_to_obtain?: string;
};

export type UltraplanPivot = {
  title: string;
  description: string;
  why: string;
};

export type UltraplanAlternative = {
  title: string;
  pitch: string;
  why_better: string;
  icp: string;
  first_test: string;
};

export type UltraplanCanvasCard = {
  category?: string;
  type?: string;
  title?: string;
  preview?: string;
  url?: string;
};

export type UltraplanSource = {
  title?: string;
  url?: string;
  snippet?: string;
};

export type Ultraplan = {
  reply: string;
  verdict?: "GO" | "PIVOT" | "KILL" | string;
  conviction?: number;
  executive_summary?: string;
  ecosystem_summary?: string;
  market_reality?: string;
  what_holds?: string[];
  what_breaks?: string[];
  fatal_hypothesis?: string;
  web_insights?: string[];
  competitors_found?: string[];
  proof_checklist?: UltraplanProofItem[];
  pivot_options?: UltraplanPivot[];
  alternative_ideas?: UltraplanAlternative[];
  action_48h?: string;
  action_7d?: string;
  phases?: RoadmapPhase[];
  canvas?: UltraplanCanvasCard[];
  sources?: UltraplanSource[];
  /** @deprecated alias */
  adapted_solution?: string;
};

function extractJsonObject(raw: string): string | null {
  if (!raw) return null;
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return null;
  return text.slice(start, end + 1);
}

function normalizeVerdict(v?: string): Ultraplan["verdict"] {
  const upper = (v || "").toUpperCase();
  if (upper === "GO" || upper === "PIVOT" || upper === "KILL") return upper;
  return v;
}

export function parseUltraplan(raw: string): Ultraplan | null {
  const json = extractJsonObject(raw);
  if (!json) return null;
  try {
    const p = JSON.parse(json) as Record<string, unknown>;
    if (typeof p.reply !== "string" || !p.reply.trim()) return null;
    return {
      reply: p.reply.trim(),
      verdict: normalizeVerdict(p.verdict as string),
      conviction: typeof p.conviction === "number" ? p.conviction : undefined,
      executive_summary: typeof p.executive_summary === "string" ? p.executive_summary : undefined,
      ecosystem_summary: typeof p.ecosystem_summary === "string" ? p.ecosystem_summary : undefined,
      market_reality: typeof p.market_reality === "string" ? p.market_reality : undefined,
      what_holds: Array.isArray(p.what_holds) ? p.what_holds.map(String) : undefined,
      what_breaks: Array.isArray(p.what_breaks) ? p.what_breaks.map(String) : undefined,
      fatal_hypothesis: typeof p.fatal_hypothesis === "string" ? p.fatal_hypothesis : undefined,
      web_insights: Array.isArray(p.web_insights) ? p.web_insights.map(String) : undefined,
      competitors_found: Array.isArray(p.competitors_found) ? p.competitors_found.map(String) : undefined,
      proof_checklist: Array.isArray(p.proof_checklist)
        ? (p.proof_checklist as Record<string, unknown>[]).map((row) => ({
            label: String(row.label ?? ""),
            status: (["proved", "indicated", "missing"].includes(String(row.status))
              ? row.status
              : "missing") as UltraplanProofItem["status"],
            how_to_obtain: row.how_to_obtain ? String(row.how_to_obtain) : undefined,
          }))
        : undefined,
      pivot_options: Array.isArray(p.pivot_options)
        ? (p.pivot_options as Record<string, unknown>[]).map((row) => ({
            title: String(row.title ?? ""),
            description: String(row.description ?? ""),
            why: String(row.why ?? ""),
          }))
        : undefined,
      alternative_ideas: Array.isArray(p.alternative_ideas)
        ? (p.alternative_ideas as Record<string, unknown>[]).map((row) => ({
            title: String(row.title ?? ""),
            pitch: String(row.pitch ?? ""),
            why_better: String(row.why_better ?? ""),
            icp: String(row.icp ?? ""),
            first_test: String(row.first_test ?? ""),
          }))
        : undefined,
      action_48h: typeof p.action_48h === "string" ? p.action_48h : undefined,
      action_7d: typeof p.action_7d === "string" ? p.action_7d : undefined,
      phases: Array.isArray(p.phases)
        ? (p.phases as Record<string, unknown>[]).map((row) => ({
            title: String(row.title ?? "Phase"),
            objective: row.objective ? String(row.objective) : undefined,
            proof: row.proof ? String(row.proof) : undefined,
            risk: row.risk ? String(row.risk) : undefined,
            duration: row.duration ? String(row.duration) : undefined,
          }))
        : undefined,
      canvas: Array.isArray(p.canvas) ? (p.canvas as UltraplanCanvasCard[]) : undefined,
      sources: Array.isArray(p.sources) ? (p.sources as UltraplanSource[]) : undefined,
      adapted_solution: typeof p.adapted_solution === "string" ? p.adapted_solution : undefined,
    };
  } catch {
    return null;
  }
}

function normalizeCategory(value?: string): CanvasCategoryId {
  const id = (value || "brainstorm").toLowerCase() as CanvasCategoryId;
  return id in CANVAS_CATEGORY_MAP ? id : "brainstorm";
}

export function ultraplanToCanvasItems(plan: Ultraplan): CanvasItem[] {
  const ts = Date.now();
  const items: CanvasItem[] = [];

  (plan.canvas ?? []).forEach((card, index) => {
    const cat = normalizeCategory(card.category);
    const tone = CANVAS_CATEGORY_MAP[cat]?.tone;
    const color = tone && tone !== "slate" ? tone : "yellow";
    const type =
      card.type === "task" || card.type === "website" || card.type === "document" ? card.type : "note";
    items.push({
      id: `ultra-${cat}-${ts}-${index}`,
      type,
      title: (card.title || "Insight").slice(0, 80),
      preview:
        type === "website" && card.url
          ? `${(card.preview || "").slice(0, 280)}\n→ ${card.url}`
          : (card.preview || "").slice(0, 400),
      x: 48 + (index % 2) * 340,
      y: 80 + Math.floor(index / 2) * 130,
      w: 300,
      color,
      verified: type === "website",
    });
  });

  if (plan.verdict) {
    items.unshift({
      id: `ultra-verdict-${ts}`,
      type: "document",
      title: `Ultraplan · ${plan.verdict}${plan.conviction != null ? ` ${plan.conviction}/100` : ""}`,
      preview: [
        plan.executive_summary,
        plan.fatal_hypothesis && `Hypothèse fatale : ${plan.fatal_hypothesis}`,
        plan.action_48h && `48h : ${plan.action_48h}`,
      ]
        .filter(Boolean)
        .join("\n\n")
        .slice(0, 500),
      x: 1000,
      y: 40,
      w: 300,
      color: plan.verdict === "GO" ? "green" : plan.verdict === "PIVOT" ? "yellow" : "rose",
    });
  }

  (plan.sources ?? []).slice(0, 6).forEach((source, i) => {
    if (!source.url) return;
    items.push({
      id: `ultra-src-${ts}-${i}`,
      type: "website",
      title: (source.title || "Source").slice(0, 72),
      preview: `${(source.snippet || "").slice(0, 160)}\n→ ${source.url}`,
      x: 48 + (i % 2) * 340,
      y: 560 + Math.floor(i / 2) * 120,
      w: 300,
      color: "blue",
      verified: true,
    });
  });

  return items;
}

export function ultraplanToPendingRoadmap(plan: Ultraplan) {
  if (!plan.phases?.length) return null;
  return {
    verdict: plan.verdict,
    conviction: plan.conviction,
    summary: plan.executive_summary,
    phases: plan.phases,
    missing: plan.proof_checklist
      ?.filter((p) => p.status === "missing")
      .map((p) => p.how_to_obtain ? `${p.label} — ${p.how_to_obtain}` : p.label),
  };
}

/** @deprecated use parseUltraplan */
export const parseDeepChallenge = parseUltraplan;

export function formatUltraplanReply(plan: Ultraplan): string {
  const lines = [plan.reply.trim()];
  if (plan.executive_summary && !plan.reply.includes(plan.executive_summary.slice(0, 40))) {
    lines.unshift(plan.executive_summary);
  }
  if (plan.competitors_found?.length) {
    lines.push("", "**Repéré en ligne :**", ...plan.competitors_found.slice(0, 5).map((c) => `• ${c}`));
  }
  if (plan.alternative_ideas?.length && (plan.verdict === "PIVOT" || plan.verdict === "KILL")) {
    lines.push(
      "",
      "**Pistes alternatives :**",
      ...plan.alternative_ideas.slice(0, 3).map((a) => `• ${a.title} — ${a.pitch}`),
    );
  }
  return lines.join("\n");
}

export const deepChallengeToCanvasItems = ultraplanToCanvasItems;
export const formatDeepChallengeReply = formatUltraplanReply;
