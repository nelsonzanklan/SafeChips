import type { FormEvent, RefObject } from "react";
import { ArrowUp, Lightbulb, Lock, MessageSquare, PanelLeftOpen, Paperclip, Play, Shield, LayoutGrid, Target } from "lucide-react";
import { UltraplanPanel } from "@/features/ai/components/UltraplanPanel";
import type { Ultraplan } from "@/features/ai/lib/parseUltraplan";
import { AiVisualizationBoard } from "@/features/ai/components/AiVisualizationBoard";
import { AiCofounderMessage } from "@/features/ai/components/AiCofounderMessage";
import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import type { CanvasActionId } from "@/features/ai/lib/aiCanvasActions";
import type { CanvasTemplateId } from "@/features/ai/lib/aiTemplates";
import type { AiMessage, User } from "@/shared/types";

export type AiMainView = "conversation" | "visualisation";

type AiChatMainProps = {
  user: User;
  chatTitle: string;
  messages: AiMessage[];
  canvasItems: CanvasItem[];
  mainView: AiMainView;
  onMainViewChange: (view: AiMainView) => void;
  privacyMode: boolean;
  sidebarCollapsed: boolean;
  onExpandSidebar: () => void;
  onTogglePrivacy: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBrainstorm: () => void;
  showAnalyzeBar?: boolean;
  analysisPercent?: number;
  onStartAnalysis?: () => void;
  analysisRunning?: boolean;
  onCanvasVote: (itemId: string) => void;
  onCanvasBrainstorm: () => void;
  onCanvasGroup: () => void;
  onCanvasAction: (action: CanvasActionId) => void;
  onCanvasTemplate: (template: CanvasTemplateId) => void;
  onCanvasExport: () => void;
  onCanvasAddNote: (category?: string) => void;
  onCanvasAddBoard: (category?: string) => void;
  onCanvasSynthesis: () => void;
  sheets: string[];
  activeSheet: string;
  onSelectSheet: (id: string) => void;
  onCanvasCapture: () => void;
  onCanvasAnalyzeSheet: () => void;
  activeSheetLabel: string;
  pendingRoadmapCount: number;
  onApproveRoadmap: () => void;
  onDismissRoadmap: () => void;
  goal: string;
  onGoalChange: (value: string) => void;
  onCanvasMove: (id: string, x: number, y: number) => void;
  onCanvasUpdate: (id: string, patch: Pick<CanvasItem, "title" | "preview">) => void;
  onCanvasDelete: (id: string) => void;
  onCanvasToggleVerify: (id: string) => void;
  canvasAnalyzing?: boolean;
  focusedMessageIndex: number | null;
  focusedItemId: string | null;
  onFocusMessage: (index: number | null) => void;
  onFocusItem: (id: string | null) => void;
  onOpenCanvasItem: (id: string) => void;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  activeUltraplan?: Ultraplan | null;
  onRunUltraplan?: () => void;
  onExploreAlternative?: (title: string) => void;
};

export function AiChatMain({
  user,
  chatTitle,
  messages,
  canvasItems,
  mainView,
  onMainViewChange,
  privacyMode,
  sidebarCollapsed,
  onExpandSidebar,
  onTogglePrivacy,
  onSubmit,
  onBrainstorm,
  showAnalyzeBar = false,
  onStartAnalysis,
  analysisRunning = false,
  onCanvasVote,
  onCanvasBrainstorm,
  onCanvasGroup,
  onCanvasAction,
  onCanvasTemplate,
  onCanvasExport,
  onCanvasAddNote,
  onCanvasAddBoard,
  onCanvasSynthesis,
  sheets,
  activeSheet,
  onSelectSheet,
  onCanvasCapture,
  onCanvasAnalyzeSheet,
  activeSheetLabel,
  pendingRoadmapCount,
  onApproveRoadmap,
  onDismissRoadmap,
  goal,
  onGoalChange,
  onCanvasMove,
  onCanvasUpdate,
  onCanvasDelete,
  onCanvasToggleVerify,
  canvasAnalyzing = false,
  focusedMessageIndex,
  focusedItemId,
  onFocusMessage,
  onFocusItem,
  onOpenCanvasItem,
  messagesEndRef,
  activeUltraplan,
  onRunUltraplan,
  onExploreAlternative,
}: AiChatMainProps) {
  return (
    <section className="acf-chat-main">
      <header className="acf-chat-main-head">
        <div className="acf-chat-main-head-left">
          {sidebarCollapsed ? (
            <button type="button" className="acf-icon-btn" onClick={onExpandSidebar} aria-label="Ouvrir la navigation">
              <PanelLeftOpen size={16} />
            </button>
          ) : null}
          <h1>{chatTitle}</h1>
        </div>

        <div className="acf-view-toggle" role="tablist" aria-label="Mode d'affichage">
          <button
            type="button"
            role="tab"
            aria-selected={mainView === "conversation"}
            className={mainView === "conversation" ? "is-active" : ""}
            onClick={() => onMainViewChange("conversation")}
          >
            <MessageSquare size={14} />
            Conversation
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mainView === "visualisation"}
            className={mainView === "visualisation" ? "is-active" : ""}
            onClick={() => onMainViewChange("visualisation")}
          >
            <LayoutGrid size={14} />
            Visualisation
          </button>
        </div>

        <div className="acf-chat-main-head-right" aria-hidden="true" />
      </header>

      <div className="acf-goal-bar">
        <Target size={14} className="acf-goal-bar-icon" />
        <input
          key={goal}
          type="text"
          className="acf-goal-bar-input"
          defaultValue={goal}
          placeholder="Objectif du projet en une ligne (goal)…"
          aria-label="Objectif du projet"
          onBlur={(event) => {
            const value = event.target.value.trim();
            if (value !== goal) onGoalChange(value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }}
        />
      </div>

      <div className="acf-chat-main-body">
        {mainView === "conversation" ? (
          <div className="acf-chat-main-feed">
            {activeUltraplan ? (
              <UltraplanPanel
                plan={activeUltraplan}
                onExploreAlternative={onExploreAlternative}
                compact={Boolean(messages.length)}
              />
            ) : null}
            {messages.length === 0 ? (
              <div className="acf-chat-main-empty">
                <p>Que veux-tu explorer ou valider aujourd&apos;hui ?</p>
              </div>
            ) : (
              messages.map((message, index) => (
                <AiCofounderMessage
                  key={`${message.role}-${index}`}
                  message={message}
                  user={user}
                  messageIndex={index}
                  isFocused={focusedMessageIndex === index}
                  onFocus={() => onFocusMessage(index)}
                  onOpenCanvasItem={onOpenCanvasItem}
                />
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        ) : (
          <div className="acf-chat-main-viz">
            <AiVisualizationBoard
              items={canvasItems}
              messages={messages}
              analyzing={canvasAnalyzing}
              focusedMessageIndex={focusedMessageIndex}
              focusedItemId={focusedItemId}
              onFocusMessage={onFocusMessage}
              onFocusItem={onFocusItem}
              onMoveItem={onCanvasMove}
              onUpdateItem={onCanvasUpdate}
              onDeleteItem={onCanvasDelete}
              onToggleVerify={onCanvasToggleVerify}
              onVote={onCanvasVote}
              onBrainstorm={onCanvasBrainstorm}
              onGroup={onCanvasGroup}
              onCanvasAction={onCanvasAction}
              onApplyTemplate={onCanvasTemplate}
              onExport={onCanvasExport}
              onAddNote={onCanvasAddNote}
              onAddBoard={onCanvasAddBoard}
              onSynthesis={onCanvasSynthesis}
              sheets={sheets as never}
              activeSheet={activeSheet as never}
              onSelectSheet={onSelectSheet as never}
              onCapture={onCanvasCapture}
              onAnalyzeSheet={onCanvasAnalyzeSheet}
              activeSheetLabel={activeSheetLabel}
              pendingRoadmapCount={pendingRoadmapCount}
              onApproveRoadmap={onApproveRoadmap}
              onDismissRoadmap={onDismissRoadmap}
            />
          </div>
        )}
      </div>

      <footer className="acf-chat-main-foot">
        {showAnalyzeBar ? (
          <div className="acf-suggestions" role="group" aria-label="Commandes suggérées">
            <button
              type="button"
              className="acf-suggestion-chip acf-suggestion-chip--primary"
              onClick={onStartAnalysis}
              disabled={analysisRunning}
              title="Recherche internet complète + Ultraplan GO/PIVOT/KILL"
            >
              <Play size={13} />
              {analysisRunning ? "Recherche web en cours…" : "Générer l'Ultraplan"}
            </button>
            {activeUltraplan && onRunUltraplan ? (
              <button
                type="button"
                className="acf-suggestion-chip"
                onClick={onRunUltraplan}
                disabled={analysisRunning}
              >
                Actualiser l&apos;Ultraplan
              </button>
            ) : null}
          </div>
        ) : null}
        <form className="acf-chat-main-composer" onSubmit={onSubmit}>
          <div className="acf-chat-main-composer-box">
            <textarea name="prompt" rows={1} placeholder="Poser une question" required />
            <div className="acf-chat-main-composer-bar">
              <button type="button" className="acf-icon-btn acf-icon-btn--xs" aria-label="Joindre">
                <Paperclip size={13} />
              </button>
              <button type="button" className="acf-pill-btn acf-pill-btn--xs" onClick={onBrainstorm}>
                <Lightbulb size={12} />
                Brainstorm
              </button>
              <button
                type="button"
                className={`acf-privacy-btn acf-privacy-btn--xs ${privacyMode ? "is-on" : ""}`}
                onClick={onTogglePrivacy}
              >
                {privacyMode ? <Lock size={12} /> : <Shield size={12} />}
                {privacyMode ? "Projet privé" : "Public"}
              </button>
              <button type="submit" className="acf-send-btn acf-send-btn--sm" aria-label="Envoyer">
                <ArrowUp size={16} strokeWidth={2.25} />
              </button>
            </div>
          </div>
        </form>
      </footer>
    </section>
  );
}
