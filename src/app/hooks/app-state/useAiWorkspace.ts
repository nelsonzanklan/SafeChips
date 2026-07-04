import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { apiClient } from "@/shared/api/client";
import { requestAiReply } from "@/shared/lib/aiClient";
import type { useRunSafe } from "@/shared/hooks/useRunSafe";
import { buildRichCanvas, exportCanvasCsv, mergeCanvasVotes } from "@/features/ai/lib/aiCanvasBuilder";
import { generateBrainstormIdeas } from "@/features/ai/lib/aiBrainstorm";
import {
  formatUltraplanReply,
  parseUltraplan,
  ultraplanToCanvasItems,
  ultraplanToPendingRoadmap,
  type Ultraplan,
} from "@/features/ai/lib/parseUltraplan";
import type { CanvasChange } from "@/features/ai/lib/aiCanvasCopilot";
import {
  buildActionCanvasBlocks,
  buildActionResearchMessage,
  canvasChangeForAction,
  type CanvasActionId,
} from "@/features/ai/lib/aiCanvasActions";
import { articlesToCanvasBlocks, newsSearchQueryFromItem } from "@/features/ai/lib/innovationNews";
import type { InnovationArticle } from "@/shared/types/innovationNews";
import { buildTemplateCanvas, type CanvasTemplateId } from "@/features/ai/lib/aiTemplates";
import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import { categoryForItem, CANVAS_CATEGORY_MAP, type CanvasCategoryId } from "@/features/ai/lib/aiCanvasCategories";
import { resolveActivePhase } from "@/features/ai/lib/aiPhases";
import type { AiMessage, AiProject, BootstrapData, Item, PendingRoadmap } from "@/shared/types";

type Run = ReturnType<typeof useRunSafe>;

type ExtractedCard = { type?: string; title?: string; preview?: string };

function parseExtractedCards(raw: string): ExtractedCard[] {
  if (!raw) return [];
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start === -1 || end === -1 || end < start) return [];
  try {
    const parsed = JSON.parse(text.slice(start, end + 1));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseRoadmap(raw: string): PendingRoadmap | null {
  if (!raw) return null;
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return null;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1));
    const phases = Array.isArray(parsed.phases) ? parsed.phases : [];
    if (!phases.length) return null;
    return {
      verdict: typeof parsed.verdict === "string" ? parsed.verdict : undefined,
      conviction: typeof parsed.conviction === "number" ? parsed.conviction : undefined,
      summary: typeof parsed.summary === "string" ? parsed.summary : undefined,
      phases: phases.slice(0, 6).map((p: Record<string, unknown>) => ({
        title: String(p.title ?? "Phase"),
        objective: p.objective ? String(p.objective) : undefined,
        proof: p.proof ? String(p.proof) : undefined,
        risk: p.risk ? String(p.risk) : undefined,
        duration: p.duration ? String(p.duration) : undefined,
      })),
      missing: Array.isArray(parsed.missing) ? parsed.missing.map((m: unknown) => String(m)) : undefined,
    };
  } catch {
    return null;
  }
}

type ChatResponse = {
  thinking?: string;
  reply: string;
  captures: ExtractedCard[];
};

function parseChatResponse(raw: string): ChatResponse {
  const fallback: ChatResponse = { reply: raw.trim(), captures: [] };
  if (!raw) return fallback;
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return fallback;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1));
    if (typeof parsed.reply !== "string" || !parsed.reply.trim()) return fallback;
    return {
      thinking: typeof parsed.thinking === "string" ? parsed.thinking.trim() : undefined,
      reply: parsed.reply.trim(),
      captures: Array.isArray(parsed.captures) ? parsed.captures.slice(0, 2) : [],
    };
  } catch {
    return fallback;
  }
}

function extractedCardType(type?: string): CanvasItem["type"] {
  if (
    type === "document" ||
    type === "task" ||
    type === "note" ||
    type === "section" ||
    type === "interview" ||
    type === "website"
  ) {
    return type;
  }
  return "note";
}

type AiWorkspaceDeps = {
  run: Run;
  requireAuth: (mode?: "signin" | "signup") => boolean;
  data: BootstrapData;
  selectedItem: Item | null;
  setData: React.Dispatch<React.SetStateAction<BootstrapData>>;
  setSelectedItem: React.Dispatch<React.SetStateAction<Item | null>>;
  aiMode: string;
  view: string;
};

function upsertProject(projects: AiProject[], project: AiProject) {
  const exists = projects.some((p) => p.id === project.id);
  return exists ? projects.map((p) => (p.id === project.id ? project : p)) : [project, ...projects];
}

export function useAiWorkspace(deps: AiWorkspaceDeps) {
  const { run, requireAuth, data, selectedItem, setData, setSelectedItem, aiMode, view } = deps;

  const [activeProjectId, setActiveProjectId] = useState<number | null>(null);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [linkedItems, setLinkedItems] = useState<Record<number, Item>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [canvasAnalyzing, setCanvasAnalyzing] = useState(false);
  const [activeUltraplan, setActiveUltraplan] = useState<Ultraplan | null>(null);
  const [pendingRoadmap, setPendingRoadmap] = useState<PendingRoadmap | null>(null);
  const canvasItemsRef = useRef<CanvasItem[]>([]);
  const activeChatIdRef = useRef<number | null>(null);
  const aiProjectsRef = useRef<AiProject[]>([]);

  const aiProjects = data.aiProjects ?? [];

  useEffect(() => {
    if (view !== "ai" || aiProjects.length) return;
    let cancelled = false;
    setWorkspaceLoading(true);
    void run(() => apiClient.listAiWorkspace(), { silent: true })
      .then((response) => {
        if (cancelled) return;
        const projects = response?.projects ?? [];
        if (projects.length) {
          setData((current) => ({ ...current, aiProjects: projects }));
          const linked = selectedItem
            ? projects.find((p) => p.item_id === selectedItem.id) ?? projects[0]
            : projects[0];
          setActiveProjectId(linked.id);
          setActiveChatId(linked.chats[0]?.id ?? null);
        }
      })
      .finally(() => {
        if (!cancelled) setWorkspaceLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [view, aiProjects.length, selectedItem?.id, run, setData]);

  useEffect(() => {
    if (view !== "ai" || activeProjectId || !aiProjects.length) return;
    const linked = selectedItem
      ? aiProjects.find((p) => p.item_id === selectedItem.id) ?? aiProjects[0]
      : aiProjects[0];
    setActiveProjectId(linked.id);
    setActiveChatId(linked.chats[0]?.id ?? null);
  }, [view, aiProjects, activeProjectId, selectedItem?.id]);

  useEffect(() => {
    if (view !== "ai") return;
    const raw = sessionStorage.getItem("safechips_active_ai_project");
    if (!raw) return;
    const projectId = Number(raw);
    const project = aiProjects.find((p) => p.id === projectId);
    if (!project) return;
    setActiveProjectId(project.id);
    setActiveChatId(project.chats[0]?.id ?? null);
    sessionStorage.removeItem("safechips_active_ai_project");
    if (project.item_id) {
      const item = data.items.find((i) => i.id === project.item_id);
      if (item) setSelectedItem(item);
    }
  }, [view, aiProjects, data.items, setSelectedItem]);

  const activeProject = useMemo(
    () => aiProjects.find((p) => p.id === activeProjectId) ?? null,
    [aiProjects, activeProjectId],
  );

  // L'idée liée peut être un brouillon absent du bootstrap (qui ne renvoie que le publié).
  // On la récupère par id pour donner à l'IA + au canvas le formulaire complet.
  useEffect(() => {
    const itemId = activeProject?.item_id;
    if (!itemId) return;
    if (data.items.some((i) => i.id === itemId)) return;
    if (linkedItems[itemId]) return;
    let cancelled = false;
    void run(() => apiClient.getItem(itemId), { silent: true }).then((response) => {
      if (cancelled || !response?.item) return;
      setLinkedItems((current) => ({ ...current, [itemId]: response.item }));
    });
    return () => {
      cancelled = true;
    };
  }, [activeProject?.item_id, data.items, linkedItems, run]);

  const activeChat = useMemo(() => {
    if (!activeProject) return null;
    return activeProject.chats.find((c) => c.id === activeChatId) ?? activeProject.chats[0] ?? null;
  }, [activeProject, activeChatId]);

  const aiMessages = activeChat?.messages ?? [];

  const activeItem = useMemo(() => {
    if (activeProject?.item_id) {
      return (
        data.items.find((i) => i.id === activeProject.item_id) ??
        linkedItems[activeProject.item_id] ??
        selectedItem
      );
    }
    const fallback = selectedItem ?? data.items[0] ?? null;
    if (fallback) return fallback;
    if (activeProject) {
      return {
        id: 0,
        kind: "idea" as const,
        title: activeProject.title,
        summary: activeProject.title,
        score: 0,
      };
    }
    return null;
  }, [activeProject?.item_id, activeProject?.title, data.items, linkedItems, selectedItem]);

  const canvasItems = useMemo(() => {
    if (activeProject?.canvas?.length) return activeProject.canvas;
    return [];
  }, [activeProject?.canvas]);

  useEffect(() => {
    canvasItemsRef.current = canvasItems;
  }, [canvasItems]);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  useEffect(() => {
    aiProjectsRef.current = aiProjects;
  }, [aiProjects]);

  useEffect(() => {
    const last = [...aiMessages].reverse().find((m) => m.variant === "ultraplan" && m.meta?.ultraplan);
    setActiveUltraplan(last?.meta?.ultraplan ?? null);
  }, [aiMessages, activeChat?.id]);

  const syncProjects = useCallback(
    (projects: AiProject[]) => {
      setData((current) => ({ ...current, aiProjects: projects }));
    },
    [setData],
  );

  const patchProject = useCallback(
    (project: AiProject) => {
      syncProjects(upsertProject(aiProjects, project));
    },
    [aiProjects, syncProjects],
  );

  const updateCanvas = useCallback(
    async (canvas: CanvasItem[]) => {
      if (!activeProject) return;
      const phase = activeItem ? resolveActivePhase(activeItem) : activeProject.phase;
      const response = await run(
        () => apiClient.updateAiProject(activeProject.id, { canvas, phase }),
        { silent: true },
      );
      if (response) patchProject(response.project);
    },
    [activeProject, activeItem, run, patchProject],
  );

  const persistChatMessages = useCallback(
    async (chatId: number, messages: AiMessage[], title?: string) => {
      const response = await run(() => apiClient.updateAiChat(chatId, { messages, title }), { silent: true });
      if (!response) return;
      const project = aiProjects.find((p) => p.chats.some((c) => c.id === chatId));
      if (!project) return;
      const nextProject: AiProject = {
        ...project,
        chats: project.chats.map((c) => (c.id === chatId ? response.chat : c)),
      };
      patchProject(nextProject);
    },
    [run, aiProjects, patchProject],
  );

  const analyzeSheet = useCallback(async () => {
    if (!activeItem || !activeChat || !activeProject) return;
    const category = activeChat.category || "brainstorm";
    const isFinal = category === "synthesis";
    setCanvasAnalyzing(true);

    const convo = (aiMessages ?? [])
      .filter((m) => m.variant !== "status")
      .slice(-10)
      .map((m) => `${m.role === "user" ? "Fondateur" : "IA"}: ${m.body}`)
      .join("\n");

    const sheetCards = canvasItemsRef.current.filter((card) =>
      isFinal ? Boolean(card.verified) : categoryForItem(card) === category,
    );
    const cardsText = sheetCards
      .map((card) => `- [${card.verified ? "validé" : "à creuser"}] ${card.title}: ${card.preview ?? ""}`)
      .join("\n");

    const label = CANVAS_CATEGORY_MAP[category as CanvasCategoryId]?.label ?? category;
    const prompt = isFinal
      ? `Construis le Final Plan progressivement, en t'appuyant UNIQUEMENT sur les éléments DÉJÀ VALIDÉS du projet.\nÉléments validés :\n${cardsText || "(rien n'est encore validé)"}\n\nDonne la roadmap en phases pour ce qui est solide (chaque phase : titre, objectif, critère de complétion), puis liste ce qu'il reste à valider dans les autres feuilles avant d'aller plus loin. Ne va pas plus vite que les preuves.`
      : `Analyse la feuille « ${label} ». Post-its actuels :\n${cardsText || "(aucun post-it)"}\n\nNe rédige PAS une synthèse. À la place :\n1) pose-moi 2 à 4 questions précises encore sans réponse,\n2) commente les post-its à peaufiner en citant leur titre (ce qui manque, ce qui est flou),\n3) signale l'hypothèse la plus risquée.\nOuvre la réflexion, ne conclus pas à ma place.`;

    let reply = "IA indisponible — vérifie OPENAI_API_KEY.";
    try {
      reply = await requestAiReply({
        task: isFinal ? "synthesis" : "chat",
        category,
        prompt,
        item: activeItem,
        mode: isFinal ? "investor" : aiMode,
        canvas: isFinal ? canvasItemsRef.current : undefined,
        conversation: convo || undefined,
      });
    } catch {
      setCanvasAnalyzing(false);
      return;
    }

    const analyzeMsg: AiMessage = {
      role: "assistant",
      variant: isFinal ? "research" : "copilot",
      body: reply,
      meta: { title: isFinal ? "Final Plan — roadmap" : `Analyse · ${label}` },
    };
    await persistChatMessages(activeChat.id, [...aiMessages, analyzeMsg]);
    setCanvasAnalyzing(false);
  }, [activeItem, activeChat, activeProject, aiMessages, aiMode, persistChatMessages]);

  const commitCanvas = useCallback(
    async (canvas: CanvasItem[], _change?: CanvasChange) => {
      // Pas de ré-analyse automatique : l'IA ne réfléchit que sur action explicite « Analyser ».
      canvasItemsRef.current = canvas;
      await updateCanvas(canvas);
    },
    [updateCanvas],
  );

  const patchCanvasLocal = useCallback(
    (canvas: CanvasItem[]) => {
      canvasItemsRef.current = canvas;
      if (!activeProject) return;
      patchProject({ ...activeProject, canvas });
    },
    [activeProject, patchProject],
  );

  const voteCanvasItem = useCallback(
    async (itemId: string) => {
      const next = canvasItems.map((item) =>
        item.id === itemId ? { ...item, votes: (item.votes ?? 0) + 1 } : item,
      );
      await updateCanvas(next);
    },
    [canvasItems, updateCanvas],
  );

  const applyCanvasTemplate = useCallback(
    async (template: CanvasTemplateId) => {
      const templateItems = buildTemplateCanvas(template, 520);
      await updateCanvas([...canvasItems, ...templateItems]);
    },
    [canvasItems, updateCanvas],
  );

  const runBrainstorm = useCallback(async () => {
    if (!activeItem) return;
    const ideas = generateBrainstormIdeas(activeItem, 8);
    const canvas = buildRichCanvas(activeItem, { brainstormIdeas: ideas });
    const next = mergeCanvasVotes(canvasItems, canvas);
    await commitCanvas(next, { kind: "brainstorm" });
  }, [activeItem, canvasItems, commitCanvas]);

  const groupCanvasTopics = useCallback(async () => {
    if (!activeItem) return;
    const ideas = canvasItems
      .filter((item) => item.type === "note")
      .map((item) => item.preview)
      .filter(Boolean);
    const canvas = buildRichCanvas(activeItem, {
      brainstormIdeas: ideas.length ? ideas : generateBrainstormIdeas(activeItem),
    });
    const next = mergeCanvasVotes(canvasItems, canvas);
    await commitCanvas(next, { kind: "group" });
  }, [activeItem, canvasItems, commitCanvas]);

  const addCanvasNote = useCallback(
    async (category?: string) => {
      const cat = category || "brainstorm";
      const note: CanvasItem = {
        id: `note-cat-${cat}-${Date.now()}`,
        type: "note",
        title: "Nouvelle note",
        preview: "Décris ton insight ici… (double-clic pour éditer)",
        x: 80 + Math.random() * 120,
        y: 80 + Math.random() * 80,
        w: 260,
        color: "yellow",
        votes: 0,
      };
      const next = [...canvasItems, note];
      await commitCanvas(next, { kind: "add", itemId: note.id, title: note.title });
    },
    [canvasItems, commitCanvas],
  );

  const addCanvasBoard = useCallback(
    async (category?: string) => {
      const cat = category || "brainstorm";
      const board: CanvasItem = {
        id: `note-cat-${cat}-board-${Date.now()}`,
        type: "section",
        title: "Nouveau board",
        preview: "Regroupe ici tes éléments sur ce sujet… (double-clic pour éditer)",
        x: 80 + Math.random() * 120,
        y: 80 + Math.random() * 80,
        w: 300,
      };
      const next = [...canvasItems, board];
      await commitCanvas(next, { kind: "add", itemId: board.id, title: board.title });
    },
    [canvasItems, commitCanvas],
  );

  const exportCanvas = useCallback(() => {
    const csv = exportCanvasCsv(canvasItems);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${activeProject?.title || "canvas"}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [canvasItems, activeProject?.title]);

  const moveCanvasItem = useCallback(
    async (itemId: string, x: number, y: number) => {
      const current = canvasItemsRef.current;
      const target = current.find((item) => item.id === itemId);
      const next = current.map((item) => (item.id === itemId ? { ...item, x, y } : item));
      patchCanvasLocal(next);
      await commitCanvas(
        next,
        target ? { kind: "move", itemId, title: target.title } : undefined,
      );
    },
    [patchCanvasLocal, commitCanvas],
  );

  const updateCanvasItem = useCallback(
    async (itemId: string, patch: Pick<CanvasItem, "title" | "preview">) => {
      const current = canvasItemsRef.current;
      const target = current.find((item) => item.id === itemId);
      const next = current.map((item) => (item.id === itemId ? { ...item, ...patch } : item));
      patchCanvasLocal(next);
      await commitCanvas(
        next,
        target
          ? { kind: "edit", itemId, title: patch.title ?? target.title, preview: patch.preview ?? target.preview }
          : undefined,
      );
    },
    [patchCanvasLocal, commitCanvas],
  );

  const deleteCanvasItem = useCallback(
    async (itemId: string) => {
      const current = canvasItemsRef.current;
      const target = current.find((item) => item.id === itemId);
      if (!target) return;
      let next = current.filter((item) => item.id !== itemId);
      if (target.type === "cluster") {
        next = next.filter((item) => item.clusterId !== itemId);
      }
      patchCanvasLocal(next);
      await commitCanvas(next, { kind: "delete", itemId, title: target.title });
    },
    [patchCanvasLocal, commitCanvas],
  );

  const toggleCanvasVerified = useCallback(
    async (itemId: string) => {
      const current = canvasItemsRef.current;
      const target = current.find((item) => item.id === itemId);
      if (!target) return;
      const verified = !target.verified;
      const next = current.map((item) => (item.id === itemId ? { ...item, verified } : item));
      patchCanvasLocal(next);
      await commitCanvas(next, { kind: "verify", itemId, title: target.title, verified });
    },
    [patchCanvasLocal, commitCanvas],
  );

  const captureCanvasCards = useCallback(async () => {
    if (!activeItem || !activeChat) return;
    const category = activeChat.category || "brainstorm";
    const convo = (aiMessages ?? [])
      .filter((m) => m.variant !== "status")
      .map((m) => `${m.role === "user" ? "Fondateur" : "IA"}: ${m.body}`)
      .join("\n");
    if (!convo.trim()) return;
    setCanvasAnalyzing(true);
    let raw = "";
    try {
      raw = await requestAiReply({
        task: "extract",
        category,
        prompt: "Extrait les cartes clés de cette feuille.",
        item: activeItem,
        conversation: convo,
      });
    } catch {
      setCanvasAnalyzing(false);
      return;
    }
    const cards = parseExtractedCards(raw).slice(0, 3);
    if (!cards.length) {
      setCanvasAnalyzing(false);
      return;
    }
    const ts = Date.now();
    const tone = CANVAS_CATEGORY_MAP[category as CanvasCategoryId]?.tone;
    const color = tone && tone !== "slate" ? tone : "yellow";
    const newItems: CanvasItem[] = cards.map((card, index) => ({
      id: `note-cat-${category}-${ts}-${index}`,
      type: extractedCardType(card.type),
      title: (card.title || "Carte").slice(0, 80),
      preview: (card.preview || "").slice(0, 400),
      x: 80 + Math.random() * 140,
      y: 80 + index * 30 + Math.random() * 60,
      w: 300,
      color: color as CanvasItem["color"],
    }));
    await commitCanvas([...canvasItemsRef.current, ...newItems]);
    setCanvasAnalyzing(false);
  }, [activeItem, activeChat, aiMessages, commitCanvas]);

  const selectAiProject = useCallback(
    (projectId: number) => {
      const project = aiProjects.find((p) => p.id === projectId);
      if (!project) return;
      setActiveProjectId(projectId);
      setActiveChatId(project.chats[0]?.id ?? null);
      setDrawerOpen(false);
      if (project.item_id) {
        const item = data.items.find((i) => i.id === project.item_id);
        if (item) setSelectedItem(item);
      }
    },
    [aiProjects, data.items, setSelectedItem],
  );

  const selectAiChat = useCallback((chatId: number) => {
    setActiveChatId(chatId);
    setDrawerOpen(false);
  }, []);

  const createAiProject = useCallback(
    async (title: string, itemId?: number) => {
      if (!requireAuth()) return;
      const response = await run(() => apiClient.createAiProject({ title, item_id: itemId }));
      if (!response) return;
      syncProjects([response.project, ...aiProjects]);
      setActiveProjectId(response.project.id);
      setActiveChatId(response.project.chats[0]?.id ?? null);
      setDrawerOpen(false);
    },
    [requireAuth, run, aiProjects, syncProjects],
  );

  const createAiChat = useCallback(async () => {
    if (!activeProjectId || !requireAuth()) return;
    const response = await run(() => apiClient.createAiChat(activeProjectId));
    if (!response) return;
    patchProject(response.project);
    setActiveChatId(response.chat.id);
    setDrawerOpen(false);
  }, [activeProjectId, requireAuth, run, patchProject]);

  const toggleAiPrivacy = useCallback(async () => {
    if (!activeProject) return;
    const response = await run(() =>
      apiClient.updateAiProject(activeProject.id, { privacy_mode: !activeProject.privacy_mode }),
    );
    if (!response) return;
    patchProject(response.project);
  }, [activeProject, run, patchProject]);

  const setProjectGoal = useCallback(
    async (goal: string) => {
      if (!activeProject || goal === (activeProject.goal ?? "")) return;
      patchProject({ ...activeProject, goal });
      await run(() => apiClient.updateAiProject(activeProject.id, { goal }), { silent: true });
    },
    [activeProject, run, patchProject],
  );

  const fetchInnovationArticles = useCallback(
    async (item: Item, limit = 6): Promise<InnovationArticle[]> => {
      const q = newsSearchQueryFromItem(item.title, item.category, item.target);
      const response = await run(() => apiClient.fetchInnovationNews({ q, limit }), { silent: true });
      return response?.articles ?? [];
    },
    [run],
  );

  const runAi = useCallback(async () => {
    const item = activeItem;
    if (!item || !activeChat) return;
    const response = await run(() => apiClient.aiChallenge(item.id));
    if (!response) return;
    setData((current) => ({
      ...current,
      user: response.user,
      stats: response.stats ?? current.stats,
      items: current.items.map((candidate) => (candidate.id === response.item.id ? response.item : candidate)),
    }));
    setSelectedItem(response.item);

    const statusMsg: AiMessage = {
      role: "assistant",
      variant: "status",
      body: "Waiting for agent reports…",
      meta: { sources: 120, title: "Research in progress" },
    };
    const researchMsg: AiMessage = {
      role: "assistant",
      variant: "research",
      body: response.item.reports?.[0]?.summary || `Analyse marché pour ${response.item.title}.`,
      meta: {
        title: "Market research report",
        sources:
          (response.item.comment_count || 0) +
          (response.item.signals?.test || 0) +
          (response.item.signals?.pay || 0) +
          120,
        insight:
          response.item.top_objection ||
          "Valide la demande avec des signaux payants avant de construire.",
      },
    };
    let replyText = "IA indisponible — vérifie OPENAI_API_KEY.";
    try {
      replyText = await requestAiReply({
        task: "research",
        prompt: "deep challenge report",
        item: response.item,
        mode: aiMode,
        includeNews: true,
      });
    } catch {
      /* fallback */
    }
    const replyMsg: AiMessage = {
      role: "assistant",
      body: replyText,
    };
    const nextMessages = [...aiMessages, statusMsg, researchMsg, replyMsg];
    await persistChatMessages(activeChat.id, nextMessages, activeChat.title);

    const phase = resolveActivePhase(response.item);
    const articles = await fetchInnovationArticles(response.item, 4);
    const canvas = buildRichCanvas(response.item, { prompt: "research market validation" });
    const newsBlocks = articles.length ? articlesToCanvasBlocks(articles, "market-live", canvas.length) : [];
    const fullCanvas = [...canvas, ...newsBlocks];
    const projectResponse = await run(() =>
      apiClient.updateAiProject(activeProject!.id, { phase, canvas: fullCanvas }),
    );
    if (projectResponse) patchProject(projectResponse.project);
  }, [
    activeItem,
    activeChat,
    activeProject,
    aiMessages,
    aiMode,
    run,
    setData,
    setSelectedItem,
    persistChatMessages,
    patchProject,
    fetchInnovationArticles,
  ]);

  const runUltraplan = useCallback(
    async (prompt: string, statusTitle = "Ultraplan · décision") => {
      if (!activeItem || !activeChat) return null;

      const status1: AiMessage = {
        role: "assistant",
        variant: "status",
        body: "Consultation des sources web (concurrents, marché, substituts, écosystème local)…",
        meta: { title: statusTitle },
      };
      const status2: AiMessage = {
        role: "assistant",
        variant: "status",
        body: "Construction de l'Ultraplan : verdict, preuves, pivots, idées alternatives…",
        meta: { title: statusTitle },
      };
      const kickoff: AiMessage = {
        role: "user",
        body: prompt,
      };
      await persistChatMessages(activeChat.id, [...aiMessages, kickoff, status1]);

      let raw = "";
      try {
        raw = await requestAiReply({
          task: "ultraplan",
          prompt,
          item: activeItem,
          mode: aiMode,
          canvas: canvasItemsRef.current,
          conversation: activeProject?.chats
            ?.map((chat) => {
              const lines = (chat.messages ?? [])
                .filter((m) => m.variant !== "status")
                .map((m) => `${m.role === "user" ? "Fondateur" : "IA"}: ${m.body}`)
                .join("\n");
              return lines.trim() ? `### ${chat.title || "Feuille"}\n${lines}` : "";
            })
            .filter(Boolean)
            .join("\n\n"),
        });
      } catch {
        raw = "";
      }

      const parsed = parseUltraplan(raw);
      if (!parsed) {
        const fail: AiMessage = {
          role: "assistant",
          variant: "research",
          body:
            raw.trim() ||
            "Ultraplan indisponible — vérifie OPENAI_API_KEY et la connexion web du serveur.",
          meta: { title: statusTitle },
        };
        await persistChatMessages(activeChat.id, [...aiMessages, kickoff, fail]);
        return null;
      }

      setActiveUltraplan(parsed);

      const baseCanvas = buildRichCanvas(activeItem);
      const ultraItems = ultraplanToCanvasItems(parsed);
      const merged = mergeCanvasVotes([...baseCanvas, ...ultraItems], canvasItemsRef.current);
      await commitCanvas(merged, { kind: "market-study" });

      const roadmap = ultraplanToPendingRoadmap(parsed);
      if (roadmap?.phases.length) {
        setPendingRoadmap(roadmap);
      }

      const replyBody = formatUltraplanReply(parsed);
      const intro: AiMessage = {
        role: "assistant",
        variant: "ultraplan",
        body: replyBody,
        meta: {
          title: parsed.verdict
            ? `Ultraplan · ${parsed.verdict}${parsed.conviction != null ? ` ${parsed.conviction}/100` : ""}`
            : statusTitle,
          ultraplan: parsed,
        },
      };
      await persistChatMessages(activeChat.id, [...aiMessages, kickoff, status1, status2, intro]);
      return parsed;
    },
    [
      activeItem,
      activeChat,
      activeProject,
      aiMessages,
      aiMode,
      persistChatMessages,
      commitCanvas,
      setPendingRoadmap,
    ],
  );

  const runCanvasAction = useCallback(
    async (action: CanvasActionId) => {
      if (!requireAuth() || !activeItem || !activeChat) return;

      if (action === "market-study" || action === "challenge" || action === "competitors") {
        setCanvasAnalyzing(true);
        try {
          const prompts: Record<string, string> = {
            "market-study": `Étude marché web complète pour « ${activeItem.title} » : taille, timing, substituts, signaux demande, adapté à mon écosystème.`,
            challenge: `Challenge brutal de « ${activeItem.title} » avec preuves web : hypothèse fatale, objections, pourquoi ça pourrait échouer localement.`,
            competitors: `Cartographie concurrents et substituts réels (apps, Excel, WhatsApp, prestataires) pour « ${activeItem.title} » sur mon marché.`,
          };
          await runUltraplan(prompts[action], `Ultraplan · ${action}`);
        } finally {
          setCanvasAnalyzing(false);
        }
        return;
      }

      setCanvasAnalyzing(true);
      const statusMsg: AiMessage = {
        role: "assistant",
        variant: "status",
        body: "Recherche en cours…",
        meta: { title: "Analyse en cours" },
      };
      const withStatus = [...aiMessages, statusMsg];
      await persistChatMessages(activeChat.id, withStatus);
      await new Promise((resolve) => window.setTimeout(resolve, 600));

      const usesLiveNews = action === "social-scan";
      const articles = usesLiveNews ? await fetchInnovationArticles(activeItem, 6) : [];

      const blocks = buildActionCanvasBlocks(activeItem, action, { articles });
      const next = [...canvasItemsRef.current, ...blocks];
      const researchMsg = buildActionResearchMessage(activeItem, action, { articles });
      await persistChatMessages(activeChat.id, [...withStatus, researchMsg]);

      patchCanvasLocal(next);
      await commitCanvas(next, canvasChangeForAction(action));
    },
    [requireAuth, activeItem, activeChat, aiMessages, persistChatMessages, patchCanvasLocal, commitCanvas, fetchInnovationArticles, runUltraplan],
  );

  const submitAiChat = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!requireAuth() || !activeItem || !activeChat) return;
      const textarea = event.currentTarget.elements.namedItem("prompt") as HTMLTextAreaElement | null;
      const prompt = textarea?.value?.trim();
      if (!prompt) return;
      event.currentTarget.reset();

      const userMsg: AiMessage = { role: "user", body: prompt };
      let title = activeChat.title;
      if ((activeChat.title === "New chat" || !activeChat.title) && aiMessages.length <= 1) {
        title = prompt.length > 48 ? `${prompt.slice(0, 48)}…` : prompt;
      }

      // 1) On affiche tout de suite le message + l'IA "qui réfléchit".
      const thinkingMsg: AiMessage = { role: "assistant", variant: "thinking", body: "Je réfléchis à ça…" };
      await persistChatMessages(activeChat.id, [...aiMessages, userMsg, thinkingMsg], title);

      const goalPrefix = activeProject?.goal?.trim() ? `Objectif du projet : ${activeProject.goal.trim()}\n\n` : "";
      const history = (aiMessages ?? [])
        .filter((m) => m.variant !== "status" && m.variant !== "thinking")
        .slice(-10)
        .map((m) => `${m.role === "user" ? "Fondateur" : "IA"}: ${m.body}`)
        .join("\n");
      const conversation = `${goalPrefix}${history}`.trim() || undefined;

      let raw = "";
      try {
        raw = await requestAiReply({
          task: "chat",
          prompt,
          item: activeItem,
          mode: aiMode,
          category: activeChat.category,
          canvas: canvasItemsRef.current,
          conversation,
        });
      } catch {
        await persistChatMessages(
          activeChat.id,
          [...aiMessages, userMsg, { role: "assistant", body: "IA indisponible — vérifie OPENAI_API_KEY." }],
          title,
        );
        return;
      }

      const { thinking, reply, captures } = parseChatResponse(raw);

      // 2) On laisse voir ce que l'IA "fait" (sa pensée réelle) un court instant.
      if (thinking) {
        await persistChatMessages(
          activeChat.id,
          [...aiMessages, userMsg, { role: "assistant", variant: "thinking", body: thinking }],
          title,
        );
        await new Promise((resolve) => window.setTimeout(resolve, 650));
      }

      // 3) Captures éventuelles -> cartes rangées dans la bonne catégorie (sans quitter la conversation).
      const appliedCaptures: { id: string; category: string; title: string }[] = [];
      if (captures.length) {
        const ts = Date.now();
        const newItems: CanvasItem[] = captures.map((card, index) => {
          const category = CANVAS_CATEGORY_MAP[card.category as CanvasCategoryId] ? card.category! : "brainstorm";
          const tone = CANVAS_CATEGORY_MAP[category as CanvasCategoryId]?.tone;
          const color = tone && tone !== "slate" ? tone : "yellow";
          const id = `note-cat-${category}-${ts}-${index}`;
          appliedCaptures.push({ id, category, title: (card.title || "Note").slice(0, 80) });
          return {
            id,
            type: card.type === "task" ? "task" : "note",
            title: (card.title || "Note").slice(0, 80),
            preview: (card.preview || "").slice(0, 400),
            x: 80 + Math.random() * 140,
            y: 80 + index * 30 + Math.random() * 60,
            w: 300,
            color: color as CanvasItem["color"],
          };
        });
        await commitCanvas([...canvasItemsRef.current, ...newItems]);
      }

      // 4) Réponse finale, conversationnelle. On NE bascule PAS vers le canvas.
      const assistantMsg: AiMessage = {
        role: "assistant",
        body: reply,
        meta: appliedCaptures.length
          ? {
              captures: appliedCaptures,
              canvasItemIds: appliedCaptures.map((c) => c.id),
            }
          : undefined,
      };
      await persistChatMessages(activeChat.id, [...aiMessages, userMsg, assistantMsg], title);
    },
    [
      requireAuth,
      activeItem,
      activeChat,
      activeProject,
      aiMessages,
      aiMode,
      persistChatMessages,
      commitCanvas,
    ],
  );

  const selectAiItem = useCallback(
    (itemId: number) => {
      const item = data.items.find((candidate) => candidate.id === itemId);
      if (!item) return;
      setSelectedItem(item);
      const project = aiProjects.find((p) => p.item_id === itemId);
      if (project) {
        selectAiProject(project.id);
        return;
      }
      void createAiProject(item.title, itemId);
    },
    [data.items, aiProjects, setSelectedItem, selectAiProject, createAiProject],
  );

  const startAnalysis = useCallback(async () => {
    if (!activeItem || !activeChat) return;
    setCanvasAnalyzing(true);
    try {
      await runUltraplan(
        `Ultraplan complet pour « ${activeItem.title} » : consulte toutes les sources web pertinentes, `
          + `challenge l'idée sur mon écosystème réel, rends un verdict GO/PIVOT/KILL avec conviction, `
          + `checklist de preuves, et si l'idée est faible propose 2-3 idées alternatives mieux positionnées pour moi.`,
        "Ultraplan · décision",
      );
    } finally {
      setCanvasAnalyzing(false);
    }
  }, [activeItem, activeChat, runUltraplan]);

  const startSynthesis = useCallback(async () => {
    if (!activeItem || !activeChat || !activeProject) return;
    setCanvasAnalyzing(true);

    const goalLine = activeProject.goal?.trim() ? `## Objectif (goal) : ${activeProject.goal.trim()}\n\n` : "";
    const transcript =
      goalLine +
      activeProject.chats
        .map((chat) => {
          const lines = (chat.messages ?? [])
            .filter((m) => m.variant !== "status")
            .map((m) => `${m.role === "user" ? "Fondateur" : "IA"}: ${m.body}`)
            .join("\n");
          if (!lines.trim()) return "";
          return `### Feuille : ${chat.title || "Sans titre"}\n${lines}`;
        })
        .filter(Boolean)
        .join("\n\n");

    const kickoff: AiMessage = {
      role: "user",
      body: "Génère le Final Plan : passe en revue tout le projet et propose la roadmap.",
    };
    const status1: AiMessage = {
      role: "assistant",
      variant: "status",
      body: "Lecture de l'idée, de toutes les feuilles et du canvas…",
      meta: { title: "Final Plan — revue du projet" },
    };
    await persistChatMessages(activeChat.id, [...aiMessages, kickoff, status1]);

    let raw = "";
    try {
      raw = await requestAiReply({
        task: "roadmap",
        prompt: "Construis la roadmap après revue complète du projet.",
        item: activeItem,
        mode: "investor",
        canvas: canvasItemsRef.current,
        conversation: transcript,
        includeNews: true,
      });
    } catch {
      /* garde le fallback */
    }

    const roadmap = parseRoadmap(raw);
    if (!roadmap) {
      const failMsg: AiMessage = {
        role: "assistant",
        variant: "research",
        body:
          raw.trim() ||
          "Final Plan indisponible — vérifie OPENAI_API_KEY. Je n'ai pas pu construire la roadmap.",
        meta: { title: "Final Plan" },
      };
      await persistChatMessages(activeChat.id, [...aiMessages, kickoff, failMsg]);
      setCanvasAnalyzing(false);
      return;
    }

    setPendingRoadmap(roadmap);

    const verdictLine = roadmap.verdict
      ? `**Verdict : ${roadmap.verdict}${roadmap.conviction != null ? ` · ${roadmap.conviction}/100` : ""}**${roadmap.summary ? ` — ${roadmap.summary}` : ""}`
      : roadmap.summary || "Roadmap proposée.";
    const phasesText = roadmap.phases
      .map((phase, index) => {
        const bits = [
          phase.objective && `objectif : ${phase.objective}`,
          phase.proof && `preuve : ${phase.proof}`,
          phase.risk && `risque levé : ${phase.risk}`,
          phase.duration && `durée : ${phase.duration}`,
        ]
          .filter(Boolean)
          .join(" · ");
        return `**Phase ${index + 1} — ${phase.title}**${bits ? `\n${bits}` : ""}`;
      })
      .join("\n\n");
    const missingText = roadmap.missing?.length
      ? `\n\n**Encore à valider :**\n${roadmap.missing.map((m) => `- ${m}`).join("\n")}`
      : "";

    const proposalMsg: AiMessage = {
      role: "assistant",
      variant: "roadmap",
      body: `${verdictLine}\n\n${phasesText}${missingText}\n\n_Approuve la roadmap depuis le board pour ajouter les phases au canvas._`,
      meta: { title: "Roadmap proposée — à approuver" },
    };
    await persistChatMessages(activeChat.id, [...aiMessages, kickoff, proposalMsg]);
    setCanvasAnalyzing(false);
  }, [activeItem, activeChat, activeProject, aiMessages, persistChatMessages]);

  const approveRoadmap = useCallback(async () => {
    if (!pendingRoadmap) return;
    const ts = Date.now();
    const phaseNodes: CanvasItem[] = pendingRoadmap.phases.map((phase, index) => ({
      id: `note-cat-actions-phase-${ts}-${index}`,
      type: "section",
      title: `Phase ${index + 1} — ${phase.title}`,
      preview: [
        phase.objective && `Objectif : ${phase.objective}`,
        phase.proof && `Preuve : ${phase.proof}`,
        phase.risk && `Risque levé : ${phase.risk}`,
        phase.duration && `Durée : ${phase.duration}`,
      ]
        .filter(Boolean)
        .join("\n"),
      x: 80 + index * 30,
      y: 80 + index * 150,
      w: 300,
      color: "blue",
      verified: false,
    }));
    await commitCanvas([...canvasItemsRef.current, ...phaseNodes]);
    setPendingRoadmap(null);
  }, [pendingRoadmap, commitCanvas]);

  const dismissRoadmap = useCallback(() => setPendingRoadmap(null), []);

  const resetAiChat = useCallback(() => {
    void createAiChat();
  }, [createAiChat]);

  const applyWorkspace = useCallback(
    (projects: AiProject[]) => {
      setData((current) => ({ ...current, aiProjects: projects }));
      const project = projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null;
      if (!project) {
        setActiveProjectId(null);
        setActiveChatId(null);
        return;
      }
      setActiveProjectId(project.id);
      const chat = project.chats.find((c) => c.id === activeChatId) ?? project.chats[0] ?? null;
      setActiveChatId(chat?.id ?? null);
    },
    [activeProjectId, activeChatId, setData],
  );

  const archiveAiProject = useCallback(
    async (projectId: number) => {
      const response = await run(() => apiClient.updateAiProject(projectId, { archived: true }));
      if (response?.projects) applyWorkspace(response.projects);
    },
    [run, applyWorkspace],
  );

  const deleteAiProject = useCallback(
    async (projectId: number) => {
      const response = await run(() => apiClient.updateAiProject(projectId, { delete: true }));
      if (response?.projects) applyWorkspace(response.projects);
    },
    [run, applyWorkspace],
  );

  const archiveAiChat = useCallback(
    async (chatId: number) => {
      const response = await run(() => apiClient.updateAiChat(chatId, { archived: true }));
      if (response?.projects) applyWorkspace(response.projects);
    },
    [run, applyWorkspace],
  );

  const deleteAiChat = useCallback(
    async (chatId: number) => {
      const response = await run(() => apiClient.updateAiChat(chatId, { delete: true }));
      if (response?.projects) applyWorkspace(response.projects);
    },
    [run, applyWorkspace],
  );

  return {
    aiProjects,
    activeProject,
    activeChat,
    activeItem,
    aiMessages,
    canvasItems,
    canvasAnalyzing,
    activeUltraplan,
    drawerOpen,
    workspaceLoading,
    setDrawerOpen,
    selectAiProject,
    selectAiChat,
    createAiProject,
    createAiChat,
    toggleAiPrivacy,
    setProjectGoal,
    analyzeSheet,
    runAi,
    submitAiChat,
    selectAiItem,
    resetAiChat,
    archiveAiProject,
    deleteAiProject,
    archiveAiChat,
    deleteAiChat,
    voteCanvasItem,
    applyCanvasTemplate,
    runBrainstorm,
    startAnalysis,
    startSynthesis,
    groupCanvasTopics,
    addCanvasNote,
    addCanvasBoard,
    exportCanvas,
    moveCanvasItem,
    updateCanvasItem,
    deleteCanvasItem,
    toggleCanvasVerified,
    captureCanvasCards,
    pendingRoadmap,
    approveRoadmap,
    dismissRoadmap,
    runCanvasAction,
    runUltraplan,
  };
}
