/** Entités produit distinctes — une idée ≠ un besoin */
export type ItemEntityKind = "idea" | "need";

export function entityKindFromItem(item: { kind?: string }): ItemEntityKind {
  return item.kind === "need" ? "need" : "idea";
}

export function detailPathForItem(item: { id: number; kind?: string }, tab?: string): string {
  const base = item.kind === "need" ? `/needs/${item.id}` : `/ideas/${item.id}`;
  if (tab && tab !== "overview") return `${base}?tab=${encodeURIComponent(tab)}`;
  return base;
}
