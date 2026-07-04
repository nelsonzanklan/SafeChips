import type { FormEvent } from "react";
import { ArrowUp, Lightbulb, Lock, PanelLeftClose, PanelLeftOpen, Paperclip, Shield } from "lucide-react";
import { AiCofounderCanvas } from "@/features/ai/components/AiCofounderCanvas";
import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";

type AiCanvasStageProps = {
  chatTitle: string;
  canvasItems: CanvasItem[];
  privacyMode: boolean;
  sidebarCollapsed: boolean;
  onCollapseSidebar: () => void;
  onExpandSidebar: () => void;
  onTogglePrivacy: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBrainstorm: () => void;
};

export function AiCanvasStage({
  chatTitle,
  canvasItems,
  privacyMode,
  sidebarCollapsed,
  onCollapseSidebar,
  onExpandSidebar,
  onTogglePrivacy,
  onSubmit,
  onBrainstorm,
}: AiCanvasStageProps) {
  return (
    <section className="acf-stage">
      <header className="acf-stage-head">
        <div className="acf-stage-head-left">
          {sidebarCollapsed ? (
            <button type="button" className="acf-icon-btn" aria-label="Ouvrir les projets" onClick={onExpandSidebar}>
              <PanelLeftOpen size={16} />
            </button>
          ) : (
            <button type="button" className="acf-icon-btn" aria-label="Replier les projets" onClick={onCollapseSidebar}>
              <PanelLeftClose size={16} />
            </button>
          )}
          <span className="acf-chat-title">{chatTitle}</span>
        </div>
      </header>

      <div className="acf-stage-body">
        <AiCofounderCanvas items={canvasItems} />

        <div className="acf-hero-composer-wrap">
          <form className="acf-hero-composer" onSubmit={onSubmit}>
            <div className="acf-hero-composer-box">
              <textarea name="prompt" rows={1} placeholder="I want to build…" required />
              <div className="acf-hero-composer-row">
                <button type="button" className="acf-pill-btn acf-pill-btn--sm" onClick={onBrainstorm}>
                  <Lightbulb size={13} />
                  Brainstorm
                </button>
                <button
                  type="button"
                  className={`acf-privacy-btn acf-privacy-btn--sm ${privacyMode ? "is-on" : ""}`}
                  onClick={onTogglePrivacy}
                >
                  {privacyMode ? <Lock size={13} /> : <Shield size={13} />}
                  {privacyMode ? "Privé" : "Privacy"}
                </button>
                <div className="acf-hero-composer-actions">
                  <button type="button" className="acf-icon-btn acf-icon-btn--sm" aria-label="Joindre un fichier">
                    <Paperclip size={14} />
                  </button>
                  <button type="submit" className="acf-send-btn acf-send-btn--hero" aria-label="Envoyer">
                    <ArrowUp size={18} strokeWidth={2.25} />
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
