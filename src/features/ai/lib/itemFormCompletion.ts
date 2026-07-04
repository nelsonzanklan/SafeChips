import type { Item } from "@/shared/types";

export function itemFormCompletion(item: Item | null): number {
  if (!item) return 0;
  const fields = [
    item.title,
    item.summary,
    item.problem,
    item.solution,
    item.target,
    item.looking_for,
    item.price_hint,
  ];
  const filled = fields.filter((value) => String(value || "").trim().length > 0).length;
  return Math.round((filled / fields.length) * 100);
}
