import type { NeedOverview } from "@/features/needs/lib/resolveNeedOverview";
import type { NeedSubmitTabId } from "@/features/needs/lib/needSubmitTabs";

export type NeedSubmitDraft = {
  title: string;
  category: string;
  raw_need: string;
  context: string;
  tried: string;
  refined: string;
  constraints: string;
  price_hint: string;
  outcome: string;
  solution_hints: string;
  criteria: string;
  help: string;
  images: string[];
};

export const NEED_DRAFT_STORAGE_KEY = "safechips-need-draft-v1";

export const EMPTY_NEED_DRAFT: NeedSubmitDraft = {
  title: "",
  category: "",
  raw_need: "",
  context: "",
  tried: "",
  refined: "",
  constraints: "",
  price_hint: "",
  outcome: "",
  solution_hints: "",
  criteria: "",
  help: "",
  images: [],
};

export function loadNeedDraft(): NeedSubmitDraft {
  try {
    const raw = localStorage.getItem(NEED_DRAFT_STORAGE_KEY);
    if (!raw) return { ...EMPTY_NEED_DRAFT };
    const parsed = JSON.parse(raw) as Partial<NeedSubmitDraft>;
    return { ...EMPTY_NEED_DRAFT, ...parsed, images: parsed.images ?? [] };
  } catch {
    return { ...EMPTY_NEED_DRAFT };
  }
}

export function saveNeedDraft(draft: NeedSubmitDraft) {
  localStorage.setItem(NEED_DRAFT_STORAGE_KEY, JSON.stringify(draft));
}

export function clearNeedDraft() {
  localStorage.removeItem(NEED_DRAFT_STORAGE_KEY);
}

export function buildNeedOverviewFromDraft(draft: NeedSubmitDraft): NeedOverview {
  return {
    raw_need: draft.raw_need.trim(),
    context: draft.context.trim(),
    tried: draft.tried.trim(),
    refined: draft.refined.trim(),
    constraints: draft.constraints.trim(),
    outcome: draft.outcome.trim(),
    solution_hints: draft.solution_hints.trim(),
    criteria: draft.criteria.trim(),
    help: draft.help.trim(),
  };
}

export function draftToNeedCreatePayload(draft: NeedSubmitDraft): Record<string, string> {
  const overview = buildNeedOverviewFromDraft(draft);
  const raw = draft.raw_need.trim();
  const refined = draft.refined.trim();
  return {
    kind: "need",
    title: draft.title.trim(),
    category: draft.category.trim() || "General",
    summary: raw,
    target: draft.context.trim(),
    problem: refined || raw,
    solution: draft.solution_hints.trim() || draft.outcome.trim(),
    price_hint: draft.price_hint.trim(),
    looking_for: draft.help.trim(),
    overview_data: JSON.stringify(overview),
    image_url: draft.images[0]?.trim() || "",
  };
}

export const NEED_TAB_FIELDS: Record<NeedSubmitTabId, (keyof NeedSubmitDraft)[]> = {
  essence: ["title", "category", "raw_need"],
  context: ["context", "tried"],
  refine: ["refined", "constraints", "price_hint"],
  outcome: ["outcome", "solution_hints", "criteria"],
  help: ["help"],
};

export function needTabCompletion(draft: NeedSubmitDraft, tab: NeedSubmitTabId): number {
  const fields = NEED_TAB_FIELDS[tab];
  const filled = fields.filter((key) => String(draft[key] || "").trim().length > 0).length;
  return Math.round((filled / fields.length) * 100);
}

export function canPublishNeedDraft(draft: NeedSubmitDraft): boolean {
  return Boolean(
    draft.title.trim() && draft.raw_need.trim() && draft.context.trim() && (draft.refined.trim() || draft.raw_need.trim()),
  );
}

export function needPublishErrors(draft: NeedSubmitDraft): string[] {
  const errors: string[] = [];
  if (!draft.title.trim()) errors.push("Titre requis");
  if (!draft.raw_need.trim()) errors.push("Besoin brut requis");
  if (!draft.context.trim()) errors.push("Contexte requis");
  if (!draft.refined.trim() && !draft.raw_need.trim()) errors.push("Besoin affiné requis");
  return errors;
}
