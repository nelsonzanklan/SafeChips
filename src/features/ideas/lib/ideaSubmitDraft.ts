import type { ItemOverview } from "@/shared/types/overview";
import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";

export type PersonaDraft = {
  name: string;
  role: string;
  pain: string;
  quote: string;
};

export function emptyPersona(): PersonaDraft {
  return { name: "", role: "", pain: "", quote: "" };
}

export type IdeaSubmitDraft = {
  title: string;
  category: string;
  summary: string;
  pitch: string;
  description: string;
  vision: string;
  target: string;
  problem: string;
  need: string;
  persona_name: string;
  persona_role: string;
  persona_pain: string;
  persona_quote: string;
  personas: PersonaDraft[];
  hypothesis: string;
  solution: string;
  differentiation: string;
  product: string;
  features_text: string;
  pricing_model: string;
  pricing_range: string;
  pricing_notes: string;
  price_hint: string;
  validation_plan: string;
  validation_metrics: string;
  roadmap_text: string;
  risks_text: string;
  looking_for: string;
  images: string[];
};

export const IDEA_DRAFT_STORAGE_KEY = "safechips-idea-draft-v1";

export const EMPTY_IDEA_DRAFT: IdeaSubmitDraft = {
  title: "",
  category: "",
  summary: "",
  pitch: "",
  description: "",
  vision: "",
  target: "",
  problem: "",
  need: "",
  persona_name: "",
  persona_role: "",
  persona_pain: "",
  persona_quote: "",
  personas: [],
  hypothesis: "",
  solution: "",
  differentiation: "",
  product: "",
  features_text: "",
  pricing_model: "SaaS par abonnement",
  pricing_range: "",
  pricing_notes: "",
  price_hint: "",
  validation_plan: "",
  validation_metrics: "",
  roadmap_text: "",
  risks_text: "",
  looking_for: "",
  images: [],
};

export function loadIdeaDraft(): IdeaSubmitDraft {
  try {
    const raw = localStorage.getItem(IDEA_DRAFT_STORAGE_KEY);
    if (!raw) return { ...EMPTY_IDEA_DRAFT };
    const parsed = JSON.parse(raw) as Partial<IdeaSubmitDraft>;
    const draft = { ...EMPTY_IDEA_DRAFT, ...parsed, images: parsed.images ?? [] };
    if (!Array.isArray(draft.personas) || draft.personas.length === 0) {
      draft.personas =
        draft.persona_name || draft.persona_role || draft.persona_pain
          ? [
              {
                name: draft.persona_name,
                role: draft.persona_role,
                pain: draft.persona_pain,
                quote: draft.persona_quote,
              },
            ]
          : [];
    }
    return draft;
  } catch {
    return { ...EMPTY_IDEA_DRAFT };
  }
}

export function collectDraftPersonas(draft: IdeaSubmitDraft): PersonaDraft[] {
  const fromArray = (draft.personas ?? []).filter(
    (persona) => persona.name.trim() || persona.role.trim() || persona.pain.trim(),
  );
  if (fromArray.length) return fromArray;
  if (draft.persona_name.trim() || draft.persona_pain.trim()) {
    return [
      {
        name: draft.persona_name,
        role: draft.persona_role,
        pain: draft.persona_pain,
        quote: draft.persona_quote,
      },
    ];
  }
  return [];
}

export function saveIdeaDraft(draft: IdeaSubmitDraft) {
  localStorage.setItem(IDEA_DRAFT_STORAGE_KEY, JSON.stringify(draft));
}

export function clearIdeaDraft() {
  localStorage.removeItem(IDEA_DRAFT_STORAGE_KEY);
}

function parseFeatures(text: string): ItemOverview["features"] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, detail = "", priority = "P1"] = line.split("|").map((p) => p.trim());
      const p = (priority.toUpperCase() as "P0" | "P1" | "P2") || "P1";
      return { title, detail, priority: ["P0", "P1", "P2"].includes(p) ? p : "P1" };
    });
}

function parseRoadmap(text: string): ItemOverview["roadmap"] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [phase, goal = "", weeks = ""] = line.split("|").map((p) => p.trim());
      return { phase, goal, weeks };
    });
}

export function buildOverviewFromDraft(draft: IdeaSubmitDraft): ItemOverview {
  const pitch = draft.pitch.trim() || draft.summary.trim();
  const personaList = collectDraftPersonas(draft).map((persona) => ({
    name: persona.name.trim(),
    role: persona.role.trim(),
    pain: persona.pain.trim(),
    quote: persona.quote.trim() || undefined,
  }));
  const persona = personaList[0];

  return {
    pitch,
    description: draft.description.trim() || pitch,
    vision: draft.vision.trim() || undefined,
    problem: draft.problem.trim(),
    need: draft.need.trim() || draft.target.trim(),
    solution: draft.solution.trim(),
    product: draft.product.trim() || draft.solution.trim(),
    differentiation: draft.differentiation.trim() || undefined,
    persona,
    personas: personaList.length ? personaList : undefined,
    hypothesis: draft.hypothesis.trim() || undefined,
    features: parseFeatures(draft.features_text),
    pricing: {
      model: draft.pricing_model.trim() || "SaaS par abonnement",
      range: draft.pricing_range.trim() || draft.price_hint.trim(),
      notes: draft.pricing_notes.trim() || undefined,
    },
    validation: draft.validation_plan.trim()
      ? {
          plan: draft.validation_plan.trim(),
          metrics: draft.validation_metrics
            .split(/[,;]/)
            .map((m) => m.trim())
            .filter(Boolean),
        }
      : undefined,
    roadmap: parseRoadmap(draft.roadmap_text),
    risks: draft.risks_text
      .split("\n")
      .map((r) => r.trim())
      .filter(Boolean),
    looking_for: draft.looking_for.trim(),
    media_gallery: draft.images.length ? draft.images : undefined,
  };
}

export type SubmitIdeaOptions = {
  publishStatus?: "draft" | "published";
  returnTo?: "ai" | "detail";
};

export function draftToCreatePayload(
  draft: IdeaSubmitDraft,
  publishStatus: "draft" | "published" = "published",
): Record<string, string> {
  const pitch = draft.pitch.trim() || draft.summary.trim();
  const overview = buildOverviewFromDraft(draft);
  return {
    kind: "idea",
    title: draft.title.trim(),
    category: draft.category.trim() || "General",
    summary: pitch || draft.title.trim(),
    target: draft.target.trim(),
    problem: draft.problem.trim() || (publishStatus === "draft" ? "À préciser" : ""),
    solution: draft.solution.trim(),
    price_hint: draft.price_hint.trim() || draft.pricing_range.trim(),
    looking_for: draft.looking_for.trim(),
    overview_data: JSON.stringify(overview),
    image_url: draft.images[0]?.trim() || "",
    publish_status: publishStatus,
  };
}

export const TAB_FIELDS: Record<OverviewSubTabId, (keyof IdeaSubmitDraft)[]> = {
  pitch: ["title", "category", "summary", "pitch", "vision"],
  description: ["description"],
  problem: ["problem", "need", "target", "persona_name", "persona_role", "persona_pain", "hypothesis"],
  solution: ["solution", "differentiation"],
  product: ["product"],
  features: ["features_text"],
  pricing: ["pricing_model", "pricing_range", "pricing_notes", "price_hint", "validation_plan", "validation_metrics"],
  roadmap: ["roadmap_text"],
  risks: ["risks_text"],
  looking: ["looking_for"],
};

export function tabCompletion(draft: IdeaSubmitDraft, tab: OverviewSubTabId): number {
  const fields = TAB_FIELDS[tab];
  const filled = fields.filter((key) => String(draft[key] || "").trim().length > 0).length;
  return Math.round((filled / fields.length) * 100);
}

export function draftCompletion(draft: IdeaSubmitDraft): number {
  const tabs = Object.keys(TAB_FIELDS) as OverviewSubTabId[];
  const scores = tabs.map((tab) => tabCompletion(draft, tab));
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

export function canSaveDraft(draft: IdeaSubmitDraft): boolean {
  return Boolean(draft.title.trim());
}

export function canPublishDraft(draft: IdeaSubmitDraft): boolean {
  return Boolean(
    draft.title.trim() &&
      (draft.pitch.trim() || draft.summary.trim()) &&
      draft.target.trim() &&
      draft.problem.trim(),
  );
}

export function draftPublishErrors(draft: IdeaSubmitDraft): string[] {
  const errors: string[] = [];
  if (!draft.title.trim()) errors.push("Titre requis");
  if (!draft.pitch.trim() && !draft.summary.trim()) errors.push("Pitch requis");
  if (!draft.target.trim()) errors.push("Audience cible requise");
  if (!draft.problem.trim()) errors.push("Problème requis");
  return errors;
}
