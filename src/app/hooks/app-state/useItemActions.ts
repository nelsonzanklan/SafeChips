import { useCallback } from "react";
import type { FormEvent } from "react";
import { apiClient } from "@/shared/api/client";
import { requestAiReply } from "@/shared/lib/aiClient";
import type { useRunSafe } from "@/shared/hooks/useRunSafe";
import type { AiMessage, BootstrapData, Item } from "@/shared/types";
import type { ItemStackPlan } from "@/shared/types/stack";
import type { ItemAudiencePlan } from "@/shared/types/audience";
import type { OpenProjectOptions } from "@/features/ideas/lib/projectTabs";
import type { OpenNeedOptions } from "@/features/needs/lib/needTabs";
import { detailPathForItem } from "@/shared/types/entity";
import {
  draftToCreatePayload,
  type IdeaSubmitDraft,
  type SubmitIdeaOptions,
} from "@/features/ideas/lib/ideaSubmitDraft";
import { draftToNeedCreatePayload, type NeedSubmitDraft } from "@/features/needs/lib/needSubmitDraft";
import type { SignalModalState } from "@/app/providers/context";

type Run = ReturnType<typeof useRunSafe>;

type ItemActionDeps = {
  run: Run;
  requireAuth: (mode?: "signin" | "signup") => boolean;
  navigate: (view: string) => void;
  routerNavigate: (path: string) => void;
  data: BootstrapData;
  selectedItem: Item | null;
  signalModal: SignalModalState;
  setData: React.Dispatch<React.SetStateAction<BootstrapData>>;
  setSelectedItem: React.Dispatch<React.SetStateAction<Item | null>>;
  setItemModalKind: (kind: "idea" | "need" | null) => void;
  setSignalModal: (modal: SignalModalState) => void;
  updateItem: (item: Item) => void;
};

export function useItemActions(deps: ItemActionDeps) {
  const {
    run,
    requireAuth,
    navigate,
    routerNavigate,
    selectedItem,
    signalModal,
    setData,
    setSelectedItem,
    setItemModalKind,
    setSignalModal,
    updateItem,
  } = deps;

  const openProject = useCallback(
    async (itemId: number, options?: OpenProjectOptions | OpenNeedOptions) => {
      const response = await run(() => apiClient.getItem(itemId));
      if (!response) return;
      const item = response.item;
      updateItem(item);
      setSelectedItem(item);
      const tab = options?.tab;
      const path = detailPathForItem(item, tab && tab !== "overview" ? tab : undefined);
      routerNavigate(path);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [run, updateItem, routerNavigate, setSelectedItem],
  );

  const voteItem = useCallback(
    async (itemId: number) => {
      if (!requireAuth()) return;
      const response = await run(() => apiClient.voteItem(itemId));
      if (!response) return;
      updateItem(response.item);
      setData((current) => ({ ...current, stats: response.stats }));
    },
    [requireAuth, run, updateItem, setData],
  );

  const submitItem = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!requireAuth()) return;
      const form = event.currentTarget;
      const payload = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
      const response = await run(() => apiClient.createItem(payload), { successMessage: "Idée publiée" });
      if (!response) return;
      setData((current) => ({
        ...current,
        items: [response.item, ...current.items],
        stats: response.stats,
      }));
      setSelectedItem(response.item);
      setItemModalKind(null);
      navigate("project");
    },
    [requireAuth, run, navigate, setData, setSelectedItem, setItemModalKind],
  );

  const submitSignal = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!signalModal || !requireAuth()) return;
      const payload = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
      const response = await run(() => apiClient.submitSignal(signalModal.itemId, payload), {
        successMessage: "Signal envoyé",
      });
      if (!response) return;
      updateItem(response.item);
      setData((current) => ({ ...current, stats: response.stats }));
      setSignalModal(null);
    },
    [signalModal, requireAuth, run, updateItem, setData, setSignalModal],
  );

  const submitItemSignal = useCallback(
    async (event: FormEvent<HTMLFormElement>, itemId: number) => {
      event.preventDefault();
      if (!requireAuth()) return;
      const payload = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
      const response = await run(() => apiClient.submitSignal(itemId, payload), {
        successMessage: "Réponse publiée",
      });
      if (!response) return;
      updateItem(response.item);
      setSelectedItem((current) => (current?.id === itemId ? response.item : current));
      setData((current) => ({ ...current, stats: response.stats }));
    },
    [requireAuth, run, updateItem, setSelectedItem, setData],
  );

  const submitComment = useCallback(
    async (event: FormEvent<HTMLFormElement>, itemId?: number) => {
      event.preventDefault();
      const targetItemId = itemId ?? selectedItem?.id;
      if (!targetItemId) return;
      const payload = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
      if (payload.parent_id === "" || payload.parent_id === "undefined") {
        delete payload.parent_id;
      }
      const response = await run(() => apiClient.submitComment(targetItemId, payload), {
        successMessage: "Commentaire publié",
      });
      if (!response?.item) return;
      updateItem(response.item);
      setSelectedItem(response.item);
      setData((current) => ({ ...current, stats: response.stats }));
      return response.item;
    },
    [selectedItem, run, updateItem, setSelectedItem, setData],
  );

  const openSubmitIdea = useCallback(() => {
    if (!requireAuth()) return;
    routerNavigate("/ideas/submit");
  }, [requireAuth, routerNavigate]);

  const openSubmitIdeaFromAi = useCallback(() => {
    if (!requireAuth()) return;
    routerNavigate("/ideas/submit?from=ai");
  }, [requireAuth, routerNavigate]);

  const submitIdeaDraft = useCallback(
    async (draft: IdeaSubmitDraft, options?: SubmitIdeaOptions) => {
      if (!requireAuth()) return;
      const publishStatus = options?.publishStatus ?? "draft";
      const returnTo = options?.returnTo ?? "detail";
      const payload = draftToCreatePayload(draft, publishStatus);
      const successMessage =
        publishStatus === "draft"
          ? "Brouillon privé enregistré"
          : returnTo === "ai"
            ? "Idée privée créée — ouvre l'AI Lab"
            : "Carte de validation publiée";
      const response = await run(() => apiClient.createItem(payload), { successMessage });
      if (!response?.item?.id) return;
      const full = await run(() => apiClient.getItem(response.item.id));
      const item = full?.item ?? response.item;
      setData((current) => ({
        ...current,
        items: [item, ...current.items.filter((i) => i.id !== item.id)],
        stats: response.stats,
      }));
      setSelectedItem(item);

      if (returnTo === "ai") {
        const projectRes = await run(() =>
          apiClient.createAiProject({ title: item.title, item_id: item.id }),
        );
        if (projectRes?.project) {
          sessionStorage.setItem("safechips_active_ai_project", String(projectRes.project.id));
          setData((current) => ({
            ...current,
            aiProjects: [projectRes.project, ...(current.aiProjects ?? []).filter((p) => p.id !== projectRes.project.id)],
          }));
        }
        routerNavigate("/ai");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      routerNavigate(`/ideas/${item.id}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [requireAuth, run, setData, setSelectedItem, routerNavigate],
  );

  const setItemPublishStatus = useCallback(
    async (itemId: number, publish_status: "draft" | "published") => {
      if (!requireAuth()) return;
      const response = await run(() => apiClient.setItemPublish(itemId, publish_status), {
        successMessage:
          publish_status === "published" ? "Carte de validation publiée" : "Idée repassée en privé",
      });
      if (!response?.item) return;
      updateItem(response.item);
      setData((current) => ({
        ...current,
        items: current.items.map((i) => (i.id === itemId ? response.item : i)),
        stats: response.stats,
      }));
    },
    [requireAuth, run, updateItem, setData],
  );

  const publishValidationCard = useCallback(
    async (itemId: number) => {
      if (!requireAuth()) return;
      const item = deps.data.items.find((i) => i.id === itemId);
      if (item?.publish_status === "draft") {
        await setItemPublishStatus(itemId, "published");
      }
      routerNavigate(`/ideas/${itemId}?tab=validation`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [requireAuth, deps.data.items, setItemPublishStatus, routerNavigate],
  );

  const openSubmitNeed = useCallback(() => {
    if (!requireAuth()) return;
    routerNavigate("/needs/submit");
  }, [requireAuth, routerNavigate]);

  const submitNeedDraft = useCallback(
    async (draft: NeedSubmitDraft) => {
      if (!requireAuth()) return;
      const payload = draftToNeedCreatePayload(draft);
      const response = await run(() => apiClient.createItem(payload), { successMessage: "Besoin publié" });
      if (!response?.item?.id) return;
      const full = await run(() => apiClient.getItem(response.item.id));
      const item = full?.item ?? response.item;
      setData((current) => ({
        ...current,
        items: [item, ...current.items.filter((i) => i.id !== item.id)],
        stats: response.stats,
      }));
      setSelectedItem(item);
      routerNavigate(`/needs/${item.id}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [requireAuth, run, setData, setSelectedItem, routerNavigate],
  );

  const voteComment = useCallback(
    async (commentId: number) => {
      if (!selectedItem || !requireAuth()) return;
      const response = await run(() => apiClient.voteComment(commentId));
      if (!response) return;
      updateItem(response.item);
      setSelectedItem(response.item);
    },
    [selectedItem, requireAuth, run, updateItem, setSelectedItem],
  );

  const saveStack = useCallback(
    async (itemId: number, stack: ItemStackPlan) => {
      if (!requireAuth()) return;
      const response = await run(() => apiClient.updateStack(itemId, { stack }), {
        successMessage: "Stack enregistrée",
      });
      if (!response?.item) return;
      updateItem(response.item);
      setSelectedItem(response.item);
      setData((current) => ({ ...current, stats: response.stats }));
      return response.item;
    },
    [requireAuth, run, updateItem, setSelectedItem, setData],
  );

  const saveAudience = useCallback(
    async (itemId: number, audience: ItemAudiencePlan) => {
      if (!requireAuth()) return;
      const response = await run(() => apiClient.updateAudience(itemId, { audience }), {
        successMessage: "Cible enregistrée",
      });
      if (!response?.item) return;
      updateItem(response.item);
      setSelectedItem(response.item);
      setData((current) => ({ ...current, stats: response.stats }));
      return response.item;
    },
    [requireAuth, run, updateItem, setSelectedItem, setData],
  );

  const submitNeedProposal = useCallback(
    async (event: FormEvent<HTMLFormElement>, itemId: number) => {
      event.preventDefault();
      if (!requireAuth()) return;
      const form = event.currentTarget;
      const payload = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
      const response = await run(() => apiClient.submitNeedProposal(itemId, payload), {
        successMessage: "Proposition publiée",
      });
      if (!response?.item) return;
      updateItem(response.item);
      setSelectedItem(response.item);
      setData((current) => ({ ...current, stats: response.stats }));
      form.reset();
    },
    [requireAuth, run, updateItem, setSelectedItem, setData],
  );

  return {
    openProject,
    voteItem,
    submitItem,
    submitSignal,
    submitItemSignal,
    submitComment,
    voteComment,
    saveStack,
    saveAudience,
    submitNeedProposal,
    submitIdeaDraft,
    submitNeedDraft,
    openSubmitIdea,
    openSubmitIdeaFromAi,
    openSubmitNeed,
    setItemPublishStatus,
    publishValidationCard,
  };
}

type AiActionDeps = {
  run: Run;
  selectedItem: Item | null;
  data: BootstrapData;
  aiContextId: number | null;
  aiMode: string;
  requireAuth: (mode?: "signin" | "signup") => boolean;
  setData: React.Dispatch<React.SetStateAction<BootstrapData>>;
  setSelectedItem: React.Dispatch<React.SetStateAction<Item | null>>;
  setAiContextId: React.Dispatch<React.SetStateAction<number | null>>;
  setAiMessages: React.Dispatch<React.SetStateAction<AiMessage[]>>;
};

export function useAiActions(deps: AiActionDeps) {
  const {
    run,
    selectedItem,
    data,
    aiContextId,
    aiMode,
    requireAuth,
    setData,
    setSelectedItem,
    setAiContextId,
    setAiMessages,
  } = deps;

  const runAi = useCallback(async () => {
    const item = selectedItem ?? data.items[0];
    if (!item) return;
    const response = await run(() => apiClient.aiChallenge(item.id));
    if (!response) return;
    setData((current) => ({
      ...current,
      user: response.user,
      stats: response.stats ?? current.stats,
      items: current.items.map((candidate) => (candidate.id === response.item.id ? response.item : candidate)),
    }));
    setSelectedItem(response.item);
    setAiContextId(response.item.id);
    let aiReply = "Analyse IA indisponible — vérifie OPENAI_API_KEY.";
    try {
      aiReply = await requestAiReply({
        task: "research",
        prompt: "deep challenge report",
        item: response.item,
        mode: aiMode,
        includeNews: true,
      });
    } catch {
      /* garde le message de fallback */
    }
    const finalReply = aiReply;
    setAiMessages((current) => {
      const base =
        aiContextId === response.item.id && current.length
          ? current
          : [
              {
                role: "assistant" as const,
                body: "I am SafeChips AI. I will challenge the idea like a sharp investor, product lead, and first customer at the same time.",
              },
              { role: "user" as const, body: `Challenge ${response.item.title}: ${response.item.summary}` },
            ];
      return [
        ...base,
        {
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
              response.item.reports?.[0]?.top_risk ||
              "Valide la demande avec des signaux payants avant de construire.",
          },
        },
        {
          role: "assistant",
          body: finalReply,
        },
      ];
    });
  }, [selectedItem, data.items, run, aiContextId, aiMode, setData, setSelectedItem, setAiContextId, setAiMessages]);

  const selectAiItem = useCallback(
    (itemId: number) => {
      const item = data.items.find((candidate) => candidate.id === itemId);
      if (!item) return;
      setSelectedItem(item);
      setAiContextId(null);
      setAiMessages([]);
    },
    [data.items, setSelectedItem, setAiContextId, setAiMessages],
  );

  const submitAiChat = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!requireAuth()) return;
      const item = selectedItem ?? data.items[0];
      const prompt = (event.currentTarget.elements.namedItem("prompt") as HTMLInputElement)?.value?.trim();
      if (!item || !prompt) return;
      const isResearch = /research|marché|market|concurrent|reddit|validation|actualit|innovation|news/i.test(prompt);
      setAiMessages((current) => [...current, { role: "user", body: prompt }]);
      event.currentTarget.reset();
      try {
        const reply = await requestAiReply({
          task: isResearch ? "research" : "chat",
          prompt,
          item,
          mode: aiMode,
          includeNews: isResearch,
        });
        setAiMessages((current) => [
          ...current,
          isResearch
            ? {
                role: "assistant",
                variant: "research",
                body: item.reports?.[0]?.summary
                  ? `${item.reports[0].summary}\n\n${reply}`
                  : reply,
                meta: {
                  title: "Market research report",
                  sources:
                    (item.comment_count || 0) + (item.signals?.test || 0) + (item.signals?.pay || 0) + 80,
                  insight: item.top_objection || "Croise les signaux avec ton ICP.",
                },
              }
            : { role: "assistant", body: reply },
        ]);
      } catch {
        setAiMessages((current) => [
          ...current,
          {
            role: "assistant",
            body: "L'IA est indisponible. Vérifie OPENAI_API_KEY dans le fichier .env du serveur.",
          },
        ]);
      }
    },
    [requireAuth, selectedItem, data.items, aiMode, setAiMessages],
  );

  return { runAi, selectAiItem, submitAiChat };
}
