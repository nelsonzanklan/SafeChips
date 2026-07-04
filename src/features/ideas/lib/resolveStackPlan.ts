import { defaultStackLanes } from "@/features/ideas/lib/stackCatalog";
import type { Item } from "@/shared/types";
import type { ItemStackPlan, StackLaneId, StackLaneValue } from "@/shared/types/stack";

export function resolveStackPlan(item: Item): ItemStackPlan {
  const saved = item.stack ?? {};
  const defaults = defaultStackLanes(item);
  const lanes: ItemStackPlan["lanes"] = {};

  const ids = new Set<StackLaneId>([
    ...(Object.keys(defaults) as StackLaneId[]),
    ...(Object.keys(saved.lanes || {}) as StackLaneId[]),
  ]);

  for (const id of ids) {
    const savedLane = saved.lanes?.[id];
    const defaultLane = defaults[id];
    lanes[id] = mergeLane(savedLane, defaultLane);
  }

  return {
    summary: saved.summary ?? "",
    monthly_cost: saved.monthly_cost ?? estimateMonthlyCost(lanes),
    updated_at: saved.updated_at,
    lanes,
  };
}

function mergeLane(saved?: StackLaneValue, fallback?: StackLaneValue): StackLaneValue {
  return {
    tools: saved?.tools?.trim() || fallback?.tools || "",
    notes: saved?.notes?.trim() || fallback?.notes || "",
    budget: saved?.budget?.trim() || fallback?.budget || "",
  };
}

function estimateMonthlyCost(lanes: ItemStackPlan["lanes"]): string {
  const budgets = Object.values(lanes || {})
    .map((lane) => lane?.budget?.trim())
    .filter(Boolean);
  if (budgets.length) return budgets.join(" + ");
  const filled = Object.values(lanes || {}).filter((lane) => lane?.tools?.trim()).length;
  if (filled >= 8) return "~120–180 €/mois (estimation early-stage)";
  if (filled >= 4) return "~60–100 €/mois (estimation lean)";
  return "";
}

export function stackCompletionStats(plan: ItemStackPlan) {
  const total = 14;
  const filled = Object.values(plan.lanes || {}).filter((lane) => lane?.tools?.trim()).length;
  return { filled, total, percent: Math.round((filled / total) * 100) };
}
