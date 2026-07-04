import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { SubmitNeedFormTabs, needTabNeighbors } from "@/features/needs/components/submit/SubmitNeedFormTabs";
import { SubmitNeedInsights } from "@/features/needs/components/submit/SubmitNeedInsights";
import { SubmitNeedPanel } from "@/features/needs/components/submit/SubmitNeedPanel";
import {
  canPublishNeedDraft,
  clearNeedDraft,
  loadNeedDraft,
  saveNeedDraft,
  type NeedSubmitDraft,
} from "@/features/needs/lib/needSubmitDraft";
import type { NeedSubmitTabId } from "@/features/needs/lib/needSubmitTabs";
import type { User } from "@/shared/types";

type SubmitNeedPageProps = {
  user: User;
  onPublish: (draft: NeedSubmitDraft) => Promise<void>;
  onBack: () => void;
};

export function SubmitNeedPage({ user, onPublish, onBack }: SubmitNeedPageProps) {
  const [draft, setDraft] = useState<NeedSubmitDraft>(() => loadNeedDraft());
  const [activeTab, setActiveTab] = useState<NeedSubmitTabId>("essence");
  const [publishing, setPublishing] = useState(false);
  const fieldsRef = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const neighbors = useMemo(() => needTabNeighbors(activeTab), [activeTab]);

  const completionLabel = useMemo(() => {
    if (!draft.title.trim()) return "Commence par le titre et le besoin brut";
    if (!canPublishNeedDraft(draft)) return "Contexte et besoin affiné requis";
    return "Brouillon sauvegardé";
  }, [draft]);

  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveNeedDraft(draft), 400);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [draft]);

  const patchDraft = useCallback((patch: Partial<NeedSubmitDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
  }, []);

  function selectTab(tab: NeedSubmitTabId) {
    setActiveTab(tab);
    requestAnimationFrame(() => {
      fieldsRef.current?.querySelector<HTMLElement>("input, textarea")?.focus();
    });
  }

  async function handlePublish() {
    if (!canPublishNeedDraft(draft)) return;
    setPublishing(true);
    try {
      await onPublish(draft);
      clearNeedDraft();
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="project-page submit-idea-page submit-need-page">
      <header className="submit-idea-topbar">
        <button type="button" className="submit-idea-topbar-back" onClick={onBack}>
          <ArrowLeft size={18} />
          Besoins
        </button>
        <div className="submit-idea-topbar-copy">
          <h1>{draft.title.trim() || "Nouveau besoin"}</h1>
          <p>
            {completionLabel} · Étape {neighbors.index}/{neighbors.total}
          </p>
        </div>
        <span className="submit-need-topbar-badge">Besoin</span>
      </header>

      <div className="submit-idea-workspace">
        <section className="submit-idea-form-card" aria-label="Formulaire besoin">
          <SubmitNeedFormTabs active={activeTab} draft={draft} onSelect={selectTab} />

          <div className="submit-idea-form-body" ref={fieldsRef}>
            <SubmitNeedPanel activeTab={activeTab} draft={draft} onChange={patchDraft} />
          </div>

          <footer className="submit-idea-form-footer">
            <button
              type="button"
              className="submit-idea-step-btn"
              onClick={() => neighbors.prev && selectTab(neighbors.prev.id)}
              disabled={!neighbors.prev}
            >
              <ChevronLeft size={16} />
              {neighbors.prev?.label ?? "Précédent"}
            </button>
            <span className="submit-idea-form-step">
              {neighbors.index} / {neighbors.total}
            </span>
            <button
              type="button"
              className="submit-idea-step-btn is-primary submit-need-step-next"
              onClick={() => neighbors.next && selectTab(neighbors.next.id)}
              disabled={!neighbors.next}
            >
              {neighbors.next?.label ?? "Suivant"}
              <ChevronRight size={16} />
            </button>
          </footer>
        </section>

        <SubmitNeedInsights
          draft={draft}
          user={user}
          activeTab={activeTab}
          publishing={publishing}
          onSelectTab={selectTab}
          onPublish={handlePublish}
          onBack={onBack}
        />
      </div>
    </div>
  );
}
