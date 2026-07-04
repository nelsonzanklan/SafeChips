import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { AiChatMain, type AiMainView } from "@/features/ai/components/AiChatMain";
import { AiProjectSidebar } from "@/features/ai/components/AiProjectSidebar";
import { AiCreateProjectModal } from "@/features/ai/components/AiCreateProjectModal";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { AiChat, AiMessage, AiProject, Item, PendingRoadmap, User } from "@/shared/types";
import type { CanvasActionId } from "@/features/ai/lib/aiCanvasActions";
import type { CanvasTemplateId } from "@/features/ai/lib/aiTemplates";
import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import { CANVAS_CATEGORIES } from "@/features/ai/lib/aiCanvasCategories";
import { itemFormCompletion } from "@/features/ai/lib/itemFormCompletion";

type AiLabProps = {
  user: User;
  item: Item | null;
  items: Item[];
  messages: AiMessage[];
  projects: AiProject[];
  activeProject: AiProject | null;
  activeChat: AiChat | null;
  workspaceLoading?: boolean;
  canvasItems: CanvasItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  selectItem: (id: number) => void;
  selectProject: (projectId: number) => void;
  selectChat: (chatId: number) => void;
  createProject: (title: string, itemId?: number) => Promise<void>;
  createChat: () => Promise<void>;
  togglePrivacy: () => Promise<void>;
  archiveProject: (projectId: number) => Promise<void>;
  deleteProject: (projectId: number) => Promise<void>;
  archiveChat: (chatId: number) => Promise<void>;
  deleteChat: (chatId: number) => Promise<void>;
  submitAiChat: (event: FormEvent<HTMLFormElement>) => void;
  runAi: () => void;
  resetAi: () => void;
  voteCanvasItem: (itemId: string) => Promise<void>;
  runBrainstorm: () => Promise<void>;
  groupCanvasTopics: () => Promise<void>;
  applyCanvasTemplate: (template: CanvasTemplateId) => Promise<void>;
  addCanvasNote: (category?: string) => Promise<void>;
  addCanvasBoard: (category?: string) => Promise<void>;
  exportCanvas: () => void;
  moveCanvasItem: (itemId: string, x: number, y: number) => Promise<void>;
  updateCanvasItem: (itemId: string, patch: Pick<CanvasItem, "title" | "preview">) => Promise<void>;
  deleteCanvasItem: (itemId: string) => Promise<void>;
  toggleCanvasVerified: (itemId: string) => Promise<void>;
  runCanvasAction: (action: CanvasActionId) => Promise<void>;
  canvasAnalyzing?: boolean;
  openSubmitIdeaFromAi: () => void;
  startAnalysis: () => Promise<void>;
  startSynthesis: () => Promise<void>;
  captureCanvasCards: () => Promise<void>;
  analyzeSheet: () => Promise<void>;
  setProjectGoal: (goal: string) => Promise<void>;
  pendingRoadmap: PendingRoadmap | null;
  approveRoadmap: () => Promise<void>;
  dismissRoadmap: () => void;
  linkedItem?: Item | null;
  activeUltraplan?: import("@/features/ai/lib/parseUltraplan").Ultraplan | null;
  onRunUltraplan?: () => void;
  onExploreAlternative?: (title: string) => void;
};

export function AiLab({
  user,
  item,
  messages,
  projects,
  activeProject,
  activeChat,
  workspaceLoading = false,
  canvasItems,
  selectProject,
  selectChat,
  createProject,
  createChat,
  togglePrivacy,
  archiveProject,
  deleteProject,
  archiveChat,
  deleteChat,
  submitAiChat,
  resetAi,
  voteCanvasItem,
  runBrainstorm,
  groupCanvasTopics,
  applyCanvasTemplate,
  addCanvasNote,
  addCanvasBoard,
  exportCanvas,
  moveCanvasItem,
  updateCanvasItem,
  deleteCanvasItem,
  toggleCanvasVerified,
  runCanvasAction,
  canvasAnalyzing = false,
  openSubmitIdeaFromAi,
  startAnalysis,
  startSynthesis,
  captureCanvasCards,
  analyzeSheet,
  setProjectGoal,
  pendingRoadmap,
  approveRoadmap,
  dismissRoadmap,
  activeUltraplan,
  onRunUltraplan,
  onExploreAlternative,
}: AiLabProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileView, setMobileView] = useState<"nav" | "chat">("chat");
  const [mainView, setMainView] = useState<AiMainView>("conversation");
  const [focusedMessageIndex, setFocusedMessageIndex] = useState<number | null>(null);
  const [focusedItemId, setFocusedItemId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const privacyMode = Boolean(activeProject?.privacy_mode);

  useEffect(() => {
    setMainView("conversation");
    setFocusedMessageIndex(null);
    setFocusedItemId(null);
  }, [activeChat?.id]);

  useEffect(() => {
    if (mainView === "conversation") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, mainView]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // On reste TOUJOURS dans la conversation. C'est l'utilisateur qui ouvre le canvas (toggle ou bouton « Voir »).
    setMainView("conversation");
    submitAiChat(event);
  }

  function handleNewProject() {
    setCreateOpen(true);
  }

  function handleSelectExisting(selected: Item) {
    setCreateOpen(false);
    void createProject(selected.title, selected.id);
  }

  function handleNewIdea() {
    setCreateOpen(false);
    openSubmitIdeaFromAi();
  }

  const hasUserMessages = messages.some((message) => message.role === "user");
  const showAnalyzeBar = !hasUserMessages && Boolean(item);
  const analysisPercent = itemFormCompletion(item);

  function handleBrainstorm() {
    const input = document.querySelector<HTMLTextAreaElement>(".acf-chat-main-composer textarea[name='prompt']");
    if (input) {
      input.value = "Brainstorm — trouve les vrais problèmes discutés en ligne pour cette idée";
      input.focus();
    }
    void runBrainstorm().then(() => setMainView("visualisation"));
  }

  function handleOpenCanvasItem(id: string) {
    setFocusedItemId(id);
    setMainView("visualisation");
  }

  function handleFocusMessage(index: number | null) {
    setFocusedMessageIndex(index);
    if (index !== null) setFocusedItemId(null);
  }

  function handleFocusItem(id: string | null) {
    setFocusedItemId(id);
  }

  function handleDeleteCanvasItem(id: string) {
    void deleteCanvasItem(id).then(() => {
      if (focusedItemId === id) setFocusedItemId(null);
    });
  }

  if (workspaceLoading) {
    return <EmptyState message="Chargement du workspace AI…" />;
  }

  const createModal = (
    <AiCreateProjectModal
      open={createOpen}
      onClose={() => setCreateOpen(false)}
      onSelectItem={handleSelectExisting}
      onNewIdea={handleNewIdea}
    />
  );

  if (!activeProject || !activeChat) {
    return (
      <>
        <div className="acf-empty-lab">
          <div className="acf-empty-lab-card">
            <span className="acf-empty-lab-badge">Co-fondateur IA</span>
            <h2>Décide avant de builder</h2>
            <p>
              Dépose une idée en privé, lance le <strong>deep dive web</strong> : l&apos;IA cherche sur internet
              (concurrents, substituts, marché), s&apos;adapte à ton écosystème — Sénégal, Côte d&apos;Ivoire,
              Kenya, France — et te propose un verdict avec pivots concrets.
            </p>
            <button type="button" className="acf-empty-lab-btn" onClick={handleNewProject}>
              Créer un projet
            </button>
          </div>
        </div>
        {createModal}
      </>
    );
  }

  const projectSheetCats = new Set(
    activeProject.chats.map((chat) => chat.category).filter((cat): cat is string => Boolean(cat)),
  );
  const sheets = CANVAS_CATEGORIES.map((category) => category.id).filter(
    (id) => id !== "autre" && projectSheetCats.has(id),
  );
  const activeSheet =
    !activeChat.category || activeChat.category === "synthesis" ? "all" : activeChat.category;
  const activeSheetLabel =
    !activeChat.category || activeChat.category === "synthesis"
      ? "Final Plan"
      : CANVAS_CATEGORIES.find((c) => c.id === activeChat.category)?.label ?? "feuille";
  const handleSelectSheet = (id: string) => {
    const targetCat = id === "all" ? "synthesis" : id;
    const chat =
      activeProject.chats.find((c) => c.category === targetCat) ??
      (targetCat === "synthesis"
        ? activeProject.chats.find((c) => !c.category) ?? activeProject.chats[0]
        : undefined);
    if (chat) selectChat(chat.id);
  };

  return (
    <div className={`acf-workspace ${sidebarCollapsed ? "is-sidebar-collapsed" : ""}`}>
      <div className={`acf-layout ${mobileView === "chat" ? "show-chat" : "show-nav"}`}>
        {!sidebarCollapsed ? (
          <AiProjectSidebar
            projects={projects}
            activeProjectId={activeProject.id}
            activeChatId={activeChat.id}
            onSelectProject={selectProject}
            onSelectChat={selectChat}
            onCreateProject={handleNewProject}
            onCreateChat={resetAi}
            onCollapse={() => setSidebarCollapsed(true)}
            onArchiveProject={(id) => void archiveProject(id)}
            onDeleteProject={(id) => void deleteProject(id)}
            onArchiveChat={(id) => void archiveChat(id)}
            onDeleteChat={(id) => void deleteChat(id)}
          />
        ) : null}

        <AiChatMain
          user={user}
          chatTitle={
            !activeChat.title || activeChat.title === "New chat" ? activeProject.title : activeChat.title
          }
          messages={messages}
          canvasItems={canvasItems}
          mainView={mainView}
          onMainViewChange={setMainView}
          privacyMode={privacyMode}
          sidebarCollapsed={sidebarCollapsed}
          onExpandSidebar={() => setSidebarCollapsed(false)}
          onTogglePrivacy={() => void togglePrivacy()}
          onSubmit={handleSubmit}
          onBrainstorm={handleBrainstorm}
          showAnalyzeBar={showAnalyzeBar}
          analysisPercent={analysisPercent}
          onStartAnalysis={() => void startAnalysis().then(() => setMainView("visualisation"))}
          analysisRunning={canvasAnalyzing}
          onCanvasVote={(id) => void voteCanvasItem(id)}
          onCanvasBrainstorm={() => void runBrainstorm().then(() => setMainView("visualisation"))}
          onCanvasGroup={() => void groupCanvasTopics()}
          onCanvasAction={(action) => void runCanvasAction(action).then(() => setMainView("visualisation"))}
          onCanvasTemplate={(t) => void applyCanvasTemplate(t)}
          onCanvasExport={exportCanvas}
          onCanvasAddNote={(cat) => void addCanvasNote(cat)}
          onCanvasAddBoard={(cat) => void addCanvasBoard(cat)}
          onCanvasSynthesis={() => void startSynthesis().then(() => setMainView("conversation"))}
          sheets={sheets}
          activeSheet={activeSheet}
          onSelectSheet={handleSelectSheet}
          onCanvasCapture={() => void captureCanvasCards()}
          onCanvasAnalyzeSheet={() => void analyzeSheet()}
          activeSheetLabel={activeSheetLabel}
          pendingRoadmapCount={pendingRoadmap?.phases.length ?? 0}
          onApproveRoadmap={() => void approveRoadmap()}
          onDismissRoadmap={dismissRoadmap}
          goal={activeProject?.goal ?? ""}
          onGoalChange={(value) => void setProjectGoal(value)}
          onCanvasMove={(id, x, y) => void moveCanvasItem(id, x, y)}
          onCanvasUpdate={(id, patch) => void updateCanvasItem(id, patch)}
          onCanvasDelete={handleDeleteCanvasItem}
          onCanvasToggleVerify={(id) => void toggleCanvasVerified(id)}
          canvasAnalyzing={canvasAnalyzing}
          focusedMessageIndex={focusedMessageIndex}
          focusedItemId={focusedItemId}
          onFocusMessage={handleFocusMessage}
          onFocusItem={handleFocusItem}
          onOpenCanvasItem={handleOpenCanvasItem}
          messagesEndRef={messagesEndRef}
          activeUltraplan={activeUltraplan}
          onRunUltraplan={onRunUltraplan}
          onExploreAlternative={onExploreAlternative}
        />
      </div>

      <div className="acf-mobile-toggle">
        <button type="button" className={mobileView === "nav" ? "is-active" : ""} onClick={() => setMobileView("nav")}>
          Menu
        </button>
        <button type="button" className={mobileView === "chat" ? "is-active" : ""} onClick={() => setMobileView("chat")}>
          Chat
        </button>
      </div>
      {createModal}
    </div>
  );
}
