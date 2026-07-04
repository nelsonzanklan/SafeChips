import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { TOUR_STEPS, TOUR_STORAGE_KEY } from "@/shared/lib/constants/tour";
import { pathFromView, viewFromPath, navIdFromView } from "@/app/navigation";
import { useToast } from "@/app/providers/ToastProvider";
import { useRunSafe } from "@/shared/hooks/useRunSafe";
import type { AppContextValue, SignalModalState } from "@/app/providers/context";
import type {
  AiMessage,
  AuthModalMode,
  BootstrapData,
  CofounderFilter,
  Conversation,
  HomeSection,
  Item,
  ItemModalKind,
  NeedAnalysis,
  AppNotification,
} from "@/shared/types";
import type { InnovationArticle } from "@/shared/types/innovationNews";
import { apiClient } from "@/shared/api/client";
import { setAuthToken } from "@/shared/api/http";
import { getErrorMessage } from "@/shared/api/errors";
import { AUTH_VIEWS, type LoadState } from "./app-state/constants";
import { useBootstrap } from "./app-state/useBootstrap";
import { useItemActions } from "./app-state/useItemActions";
import { useAiWorkspace } from "./app-state/useAiWorkspace";
import { useSocialActions } from "./app-state/useSocialActions";
import { buildHomeFeed, buildVisibleItems, countUnreadMessages } from "./app-state/selectors";
import { useNotifications } from "./app-state/useNotifications";

export type { LoadState } from "./app-state/constants";

export function useAppState() {
  const routerNavigate = useNavigate();
  const location = useLocation();
  const view = viewFromPath(location.pathname);
  const toast = useToast();
  const run = useRunSafe(toast);

  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [data, setData] = useState<BootstrapData>({
    user: null,
    stats: {},
    items: [],
    posts: [],
    people: [],
    conversations: [],
    aiProjects: [],
  });
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [welcomeClosed, setWelcomeClosed] = useState(
    () => localStorage.getItem("safechipsWelcomeClosed") === "1",
  );
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [itemModalKind, setItemModalKind] = useState<ItemModalKind>(null);
  const [signalModal, setSignalModal] = useState<SignalModalState>(null);
  const [aiMode, setAiMode] = useState("brutal");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authModal, setAuthModal] = useState<AuthModalMode>(null);
  const [dockOpen, setDockOpen] = useState(false);
  const [dockMinimized, setDockMinimized] = useState(false);
  const [cofounderFilter, setCofounderFilter] = useState<CofounderFilter>({ role: "all", skill: "" });
  const [homeSection, setHomeSection] = useState<HomeSection>("start");
  const [newsCategories, setNewsCategories] = useState<string[]>([]);
  const [needAnalysis, setNeedAnalysis] = useState<NeedAnalysis | null>(null);
  const [expandedNewsId, setExpandedNewsId] = useState<number | null>(null);
  const [liveInnovationNews, setLiveInnovationNews] = useState<InnovationArticle[]>([]);
  const [newsLoadState, setNewsLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [newsLoadError, setNewsLoadError] = useState<string | null>(null);

  const loadBootstrap = useBootstrap({
    setLoadState,
    setLoadError,
    setData,
    setSelectedItem,
    setSelectedConversation,
  });

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    if (data.authenticated !== undefined) {
      setIsAuthenticated(Boolean(data.authenticated));
    }
  }, [data.authenticated]);

  useEffect(() => {
    document.body.dataset.view =
      view === "need-detail" || view === "submit-idea" || view === "submit-need"
        ? "project"
        : view === "forum-thread"
          ? "discussions"
          : view;
  }, [view]);

  useEffect(() => {
    document.querySelectorAll(".tour-highlight").forEach((node) => node.classList.remove("tour-highlight"));
    if (tourStep === null) return undefined;
    const step = TOUR_STEPS[tourStep];
    const target = document.querySelector(step.selector);
    target?.classList.add("tour-highlight");
    return () => target?.classList.remove("tour-highlight");
  }, [tourStep, view, data.items.length]);

  useEffect(() => {
    let cancelled = false;
    setNewsLoadState("loading");
    setNewsLoadError(null);
    void apiClient
      .fetchInnovationNews({ limit: 15 })
      .then((response) => {
        if (cancelled) return;
        setLiveInnovationNews(response.articles);
        setNewsLoadState("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        setNewsLoadState("error");
        setNewsLoadError(getErrorMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleItems = useMemo(
    () => buildVisibleItems(data.items, search, view),
    [data.items, search, view],
  );

  const homeFeed = useMemo(
    () => buildHomeFeed(data.items, data.posts, newsCategories, liveInnovationNews),
    [data.items, data.posts, newsCategories, liveInnovationNews],
  );

  const {
    notifications,
    unreadNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useNotifications(data);

  const requireAuth = useCallback(
    (mode: "signin" | "signup" = "signup") => {
      if (isAuthenticated) return true;
      setAuthModal(mode);
      return false;
    },
    [isAuthenticated],
  );

  const authenticate = useCallback(
    async (
      mode: "signin" | "signup",
      credentials: { email: string; password: string; name?: string },
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res =
          mode === "signup"
            ? await apiClient.signup(credentials.email, credentials.password, credentials.name ?? "")
            : await apiClient.login(credentials.email, credentials.password);
        setAuthToken(res.token);
        setIsAuthenticated(true);
        setAuthModal(null);
        toast.success(mode === "signup" ? "Compte créé — bienvenue" : "Connecté");
        await loadBootstrap();
        if (mode === "signup" && !localStorage.getItem(TOUR_STORAGE_KEY)) {
          setTourStep(0);
        }
        return { ok: true };
      } catch (error) {
        return { ok: false, error: getErrorMessage(error) };
      }
    },
    [toast, loadBootstrap],
  );

  const signOut = useCallback(async () => {
    try {
      await apiClient.logout();
    } catch {
      /* token déjà invalide */
    }
    setAuthToken(null);
    setIsAuthenticated(false);
    setProfileOpen(false);
    toast.info("Déconnecté");
  }, [toast]);

  const updateProfile = useCallback(
    async (
      payload: import("@/shared/api/endpoints/account").ProfileUpdatePayload,
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const { user } = await apiClient.updateProfile(payload);
        setData((current) => ({ ...current, user }));
        toast.success("Profil mis à jour");
        return { ok: true };
      } catch (error) {
        return { ok: false, error: getErrorMessage(error) };
      }
    },
    [toast],
  );

  const changePassword = useCallback(
    async (current: string, next: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        await apiClient.changePassword(current, next);
        toast.success("Mot de passe modifié");
        return { ok: true };
      } catch (error) {
        return { ok: false, error: getErrorMessage(error) };
      }
    },
    [toast],
  );

  const deleteAccount = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      await apiClient.deleteAccount();
      setAuthToken(null);
      setIsAuthenticated(false);
      setProfileOpen(false);
      toast.info("Compte supprimé");
      routerNavigate("/");
      await loadBootstrap();
      return { ok: true };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error) };
    }
  }, [toast, routerNavigate, loadBootstrap]);

  const updateItem = useCallback((item: Item) => {
    setData((current) => ({
      ...current,
      items: current.items.map((candidate) => (candidate.id === item.id ? item : candidate)),
    }));
    setSelectedItem((current) => (current?.id === item.id ? item : current));
  }, []);

  const projectItem = useMemo(() => {
    if (view !== "project" && view !== "need-detail") return selectedItem;
    const match = location.pathname.match(/^\/(ideas|needs)\/(\d+)/);
    if (match) {
      const id = Number(match[2]);
      return data.items.find((candidate) => candidate.id === id) ?? selectedItem ?? null;
    }
    return selectedItem ?? null;
  }, [view, location.pathname, data.items, selectedItem]);

  const forumPost = useMemo(() => {
    if (view !== "forum-thread") return null;
    const match = location.pathname.match(/^\/forum\/discussions\/(\d+)/);
    if (!match) return null;
    const id = Number(match[1]);
    return data.posts.find((post) => post.id === id) ?? null;
  }, [view, location.pathname, data.posts]);

  const openForumThread = useCallback(
    (postId: number) => {
      routerNavigate(`/forum/discussions/${postId}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [routerNavigate],
  );

  useEffect(() => {
    if (view !== "project" && view !== "need-detail") return;
    const match = location.pathname.match(/^\/(ideas|needs)\/(\d+)/);
    if (!match) return;
    const id = Number(match[2]);
    if (selectedItem?.id === id && selectedItem.comments) return;
    const cached = data.items.find((candidate) => candidate.id === id);
    if (cached) {
      setSelectedItem(cached);
    }
  }, [view, location.pathname, data.items, selectedItem?.id, selectedItem?.comments]);

  const navigate = useCallback(
    (nextView: string) => {
      routerNavigate(pathFromView(nextView, selectedItem?.id));
      setProfileOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [routerNavigate, selectedItem?.id],
  );

  const guardedNavigate = useCallback(
    (nextView: string) => {
      if (AUTH_VIEWS.has(nextView) && !requireAuth()) return;
      navigate(nextView);
    },
    [navigate, requireAuth],
  );

  const itemActions = useItemActions({
    run,
    requireAuth,
    navigate,
    routerNavigate,
    data,
    selectedItem,
    signalModal,
    setData,
    setSelectedItem,
    setItemModalKind,
    setSignalModal,
    updateItem,
  });

  const aiWorkspace = useAiWorkspace({
    run,
    requireAuth,
    data,
    selectedItem,
    setData,
    setSelectedItem,
    aiMode,
    view,
  });

  const socialActions = useSocialActions({
    run,
    requireAuth,
    navigate,
    data,
    selectedItem,
    selectedConversation,
    setData,
    setSelectedItem,
    setSelectedConversation,
  });

  const dismissWelcome = useCallback(() => {
    setWelcomeClosed(true);
    localStorage.setItem("safechipsWelcomeClosed", "1");
  }, []);

  const goTourStep = useCallback(
    (index: number) => {
      if (index >= TOUR_STEPS.length) {
        setTourStep(null);
        localStorage.setItem(TOUR_STORAGE_KEY, "1");
        return;
      }
      const nextIndex = Math.max(0, index);
      const step = TOUR_STEPS[nextIndex];
      if (step.view === "project") {
        const item = selectedItem ?? data.items[0] ?? null;
        setSelectedItem(item);
        if (item) routerNavigate(`/ideas/${item.id}?tab=validation`);
      } else if (step.view === "submit-idea") {
        routerNavigate("/ideas/submit");
      } else {
        navigate(step.view);
      }
      setProfileOpen(false);
      setTourStep(nextIndex);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [selectedItem, data.items, routerNavigate, navigate],
  );

  const openSubmitIdea = useCallback(() => {
    if (!requireAuth()) return;
    setProfileOpen(false);
    routerNavigate("/ideas/submit");
  }, [requireAuth, routerNavigate]);

  const openAiLab = useCallback(() => {
    if (!requireAuth()) return;
    setProfileOpen(false);
    routerNavigate("/ai");
  }, [requireAuth, routerNavigate]);

  const openSubmitNeed = useCallback(() => {
    if (!requireAuth()) return;
    setProfileOpen(false);
    routerNavigate("/needs/submit");
  }, [requireAuth, routerNavigate]);

  const openNotification = useCallback(
    (notif: AppNotification) => {
      markNotificationRead(notif.id);
      if (notif.targetView === "home") {
        setHomeSection("ideas-top");
        navigate("home");
        return;
      }
      if (notif.targetView === "project" && notif.itemId) {
        void itemActions.openProject(notif.itemId);
        return;
      }
      guardedNavigate(notif.targetView);
    },
    [markNotificationRead, navigate, guardedNavigate, itemActions.openProject],
  );

  const viewAllNotifications = useCallback(() => {
    guardedNavigate("notifications");
  }, [guardedNavigate]);

  const context: AppContextValue = {
    data,
    view,
    navView: navIdFromView(view),
    search,
    setSearch,
    selectedItem,
    projectItem,
    forumPost,
    selectedConversation,
    profileOpen,
    setProfileOpen,
    welcomeClosed,
    dismissWelcome,
    tourStep,
    setTourStep,
    itemModalKind,
    setItemModalKind,
    signalModal,
    setSignalModal,
    aiMessages: aiWorkspace.aiMessages,
    aiProjects: aiWorkspace.aiProjects,
    activeAiProject: aiWorkspace.activeProject,
    activeAiChat: aiWorkspace.activeChat,
    activeAiItem: aiWorkspace.activeItem,
    aiWorkspaceLoading: aiWorkspace.workspaceLoading,
    aiCanvasItems: aiWorkspace.canvasItems,
    aiCanvasAnalyzing: aiWorkspace.canvasAnalyzing,
    activeUltraplan: aiWorkspace.activeUltraplan,
    aiDrawerOpen: aiWorkspace.drawerOpen,
    setAiDrawerOpen: aiWorkspace.setDrawerOpen,
    selectAiProject: aiWorkspace.selectAiProject,
    selectAiChat: aiWorkspace.selectAiChat,
    createAiProject: aiWorkspace.createAiProject,
    createAiChat: aiWorkspace.createAiChat,
    toggleAiPrivacy: aiWorkspace.toggleAiPrivacy,
    archiveAiProject: aiWorkspace.archiveAiProject,
    deleteAiProject: aiWorkspace.deleteAiProject,
    archiveAiChat: aiWorkspace.archiveAiChat,
    deleteAiChat: aiWorkspace.deleteAiChat,
    aiMode,
    setAiMode,
    isAuthenticated,
    authModal,
    setAuthModal,
    dockOpen,
    setDockOpen,
    dockMinimized,
    setDockMinimized,
    cofounderFilter,
    setCofounderFilter,
    homeSection,
    setHomeSection,
    newsCategories,
    setNewsCategories,
    newsLoadState,
    newsLoadError,
    needAnalysis,
    setNeedAnalysis,
    expandedNewsId,
    setExpandedNewsId,
    visibleItems,
    homeFeed,
    unreadMessages: countUnreadMessages(data.conversations),
    notifications,
    unreadNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    openNotification,
    viewAllNotifications,
    requireAuth,
    authenticate,
    accountExists: Boolean(data.accountExists),
    signOut,
    updateProfile,
    changePassword,
    deleteAccount,
    navigate,
    guardedNavigate,
    ...itemActions,
    runAi: aiWorkspace.runAi,
    selectAiItem: aiWorkspace.selectAiItem,
    submitAiChat: aiWorkspace.submitAiChat,
    resetAi: aiWorkspace.resetAiChat,
    voteCanvasItem: aiWorkspace.voteCanvasItem,
    runBrainstorm: aiWorkspace.runBrainstorm,
    groupCanvasTopics: aiWorkspace.groupCanvasTopics,
    applyCanvasTemplate: aiWorkspace.applyCanvasTemplate,
    addCanvasNote: aiWorkspace.addCanvasNote,
    addCanvasBoard: aiWorkspace.addCanvasBoard,
    exportCanvas: aiWorkspace.exportCanvas,
    moveCanvasItem: aiWorkspace.moveCanvasItem,
    updateCanvasItem: aiWorkspace.updateCanvasItem,
    deleteCanvasItem: aiWorkspace.deleteCanvasItem,
    toggleCanvasVerified: aiWorkspace.toggleCanvasVerified,
    runCanvasAction: aiWorkspace.runCanvasAction,
    startAnalysis: aiWorkspace.startAnalysis,
    startSynthesis: aiWorkspace.startSynthesis,
    captureCanvasCards: aiWorkspace.captureCanvasCards,
    setProjectGoal: aiWorkspace.setProjectGoal,
    analyzeSheet: aiWorkspace.analyzeSheet,
    pendingRoadmap: aiWorkspace.pendingRoadmap,
    approveRoadmap: aiWorkspace.approveRoadmap,
    dismissRoadmap: aiWorkspace.dismissRoadmap,
    runUltraplan: aiWorkspace.runUltraplan,
    ...socialActions,
    goTourStep,
    openSubmitIdea,
    openSubmitNeed,
    openAiLab,
    openForumThread,
  };

  return { context, loadState, loadError, retryBootstrap: loadBootstrap };
}
