import { AUDIENCE_LANES, defaultAudienceLanes, defaultAudienceMeta } from "@/features/ideas/lib/audienceCatalog";
import type { Item } from "@/shared/types";
import type { AudienceLaneId, AudienceLaneValue, ItemAudiencePlan } from "@/shared/types/audience";

export function resolveAudiencePlan(item: Item): ItemAudiencePlan {
  const saved = item.audience ?? {};
  const defaults = defaultAudienceLanes(item);
  const meta = defaultAudienceMeta(item);
  const lanes: ItemAudiencePlan["lanes"] = {};

  const ids = new Set<AudienceLaneId>([
    ...(Object.keys(defaults) as AudienceLaneId[]),
    ...(Object.keys(saved.lanes || {}) as AudienceLaneId[]),
  ]);

  for (const id of ids) {
    lanes[id] = mergeLane(saved.lanes?.[id], defaults[id]);
  }

  return {
    niche_level: saved.niche_level || meta.niche_level,
    summary: saved.summary?.trim() || meta.summary || "",
    wedge: saved.wedge?.trim() || meta.wedge || "",
    updated_at: saved.updated_at,
    lanes,
  };
}

function mergeLane(saved?: AudienceLaneValue, fallback?: AudienceLaneValue): AudienceLaneValue {
  return {
    content: saved?.content?.trim() || fallback?.content || "",
    notes: saved?.notes?.trim() || fallback?.notes || "",
  };
}

export function audienceCompletionStats(plan: ItemAudiencePlan) {
  const total = AUDIENCE_LANES.length;
  const filled = Object.values(plan.lanes || {}).filter((lane) => lane?.content?.trim()).length;
  return { filled, total, percent: Math.round((filled / total) * 100) };
}

export function nicheLevelIndex(level: ItemAudiencePlan["niche_level"]): number {
  const order = ["broad", "segment", "niche", "micro"] as const;
  const index = order.indexOf(level || "broad");
  return index >= 0 ? index : 0;
}
