import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";

const PROMPT_REF_RULES: Array<{ pattern: RegExp; ids: string[] }> = [
  { pattern: /\bicp\b|cible|target|client/i, ids: ["icp"] },
  { pattern: /\bmvp\b|scope|produit|feature/i, ids: ["mvp"] },
  { pattern: /marché|market|research|concurrent|validation/i, ids: ["research"] },
  { pattern: /reddit|social|forum|communaut/i, ids: ["reddit-scan", "research"] },
  { pattern: /bloqueur|ultraplan|next step|étape/i, ids: ["ultraplan"] },
  { pattern: /objection|critique|persona/i, ids: ["persona-critic"] },
  { pattern: /brainstorm|idée|idee/i, ids: [] },
];

export function inferCanvasRefsFromPrompt(prompt: string, items: CanvasItem[]): string[] {
  const ids = new Set<string>();
  const lower = prompt.toLowerCase();

  for (const item of items) {
    if (lower.includes(item.title.toLowerCase()) || lower.includes(item.id.replace(/-/g, " "))) {
      ids.add(item.id);
    }
  }

  for (const rule of PROMPT_REF_RULES) {
    if (rule.pattern.test(prompt)) {
      for (const id of rule.ids) {
        if (items.some((i) => i.id === id)) ids.add(id);
      }
    }
  }

  if (/brainstorm|idée|idee/i.test(prompt)) {
    for (const item of items.filter((i) => i.type === "note" && i.clusterId)) {
      ids.add(item.id);
    }
  }

  return [...ids];
}

export function inferCanvasRefsFromReply(body: string, items: CanvasItem[]): string[] {
  return inferCanvasRefsFromPrompt(body, items);
}

export function tagCanvasForMessage(
  items: CanvasItem[],
  messageIndex: number,
  refs: string[],
): CanvasItem[] {
  if (!refs.length) return items;
  const refSet = new Set(refs);
  return items.map((item) =>
    refSet.has(item.id) ? { ...item, messageIndex } : item,
  );
}

export function mergeCanvasState(current: CanvasItem[], patch: CanvasItem[]): CanvasItem[] {
  const prev = new Map(current.map((item) => [item.id, item]));
  return patch.map((item) => {
    const old = prev.get(item.id);
    if (!old) return item;
    return {
      ...item,
      x: old.x,
      y: old.y,
      w: old.w ?? item.w,
      h: old.h ?? item.h,
      title: old.title,
      preview: old.preview,
      votes: old.votes ?? item.votes ?? 0,
      messageIndex: old.messageIndex ?? item.messageIndex,
      linkedTo: old.linkedTo ?? item.linkedTo,
      verified: old.verified ?? item.verified,
    };
  });
}
