import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, Save, Sparkles } from "lucide-react";
import { SubmitIdeaFormTabs, tabNeighbors } from "@/features/ideas/components/submit/SubmitIdeaFormTabs";
import { SubmitIdeaProgress } from "@/features/ideas/components/submit/SubmitIdeaProgress";
import { SubmitIdeaInsights } from "@/features/ideas/components/submit/SubmitIdeaInsights";
import { SubmitIdeaPanel } from "@/features/ideas/components/submit/SubmitIdeaPanel";
import { analyzeIdeaDraft, type IdeaDraftAnalysis } from "@/features/ideas/lib/analyzeIdeaDraft";
import {
  canPublishDraft,
  canSaveDraft,
  clearIdeaDraft,
  draftCompletion,
  loadIdeaDraft,
  saveIdeaDraft,
  type IdeaSubmitDraft,
  type SubmitIdeaOptions,
} from "@/features/ideas/lib/ideaSubmitDraft";
import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";
import type { User } from "@/shared/types";

type SubmitIdeaPageProps = {
  user: User;
  onFinish: (draft: IdeaSubmitDraft, options?: SubmitIdeaOptions) => Promise<void>;
  onBack: () => void;
};

export function SubmitIdeaPage({ user, onFinish, onBack }: SubmitIdeaPageProps) {
  const [draft, setDraft] = useState<IdeaSubmitDraft>(() => loadIdeaDraft());
  const [activeTab, setActiveTab] = useState<OverviewSubTabId>("pitch");
  const [analysis, setAnalysis] = useState<IdeaDraftAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [analyzingAi, setAnalyzingAi] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const fieldsRef = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const neighbors = useMemo(() => tabNeighbors(activeTab), [activeTab]);
  const completionPct = useMemo(() => draftCompletion(draft), [draft]);

  const completionLabel = useMemo(() => {
    if (!draft.title.trim()) return "Commence par le titre et le pitch";
    if (!canPublishDraft(draft)) return "Section Problème : titre, pitch et audience requis";
    return "Brouillon sauvegardé localement";
  }, [draft]);

  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveIdeaDraft(draft);
      setSavedFlash(true);
      if (flashTimer.current) clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setSavedFlash(false), 1200);
    }, 400);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, [draft]);

  const patchDraft = useCallback((patch: Partial<IdeaSubmitDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setAnalysis(null);
  }, []);

  function selectTab(tab: OverviewSubTabId) {
    setActiveTab(tab);
    requestAnimationFrame(() => {
      fieldsRef.current?.querySelector<HTMLElement>("input, textarea")?.focus();
    });
  }

  function goPrev() {
    if (neighbors.prev) selectTab(neighbors.prev.id);
  }

  function goNext() {
    if (neighbors.next) selectTab(neighbors.next.id);
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    await new Promise((r) => setTimeout(r, 500));
    setAnalysis(analyzeIdeaDraft(draft));
    setAnalyzing(false);
  }

  const busy = publishing || savingDraft || analyzingAi;

  async function handlePublish() {
    if (!canPublishDraft(draft) || busy) return;
    setPublishing(true);
    try {
      await onFinish(draft, { publishStatus: "published", returnTo: "detail" });
      clearIdeaDraft();
    } finally {
      setPublishing(false);
    }
  }

  async function handleSaveDraft() {
    if (!canSaveDraft(draft) || busy) return;
    setSavingDraft(true);
    try {
      await onFinish(draft, { publishStatus: "draft", returnTo: "detail" });
      clearIdeaDraft();
    } finally {
      setSavingDraft(false);
    }
  }

  async function handleAnalyzeAi() {
    if (!canSaveDraft(draft) || busy) return;
    setAnalyzingAi(true);
    try {
      await onFinish(draft, { publishStatus: "draft", returnTo: "ai" });
      clearIdeaDraft();
    } finally {
      setAnalyzingAi(false);
    }
  }

  return (
    <div className="project-page submit-idea-page">
      <header className="submit-idea-topbar">
        <div className="submit-idea-topbar-row">
          <button type="button" className="submit-idea-topbar-back" onClick={onBack}>
            <ArrowLeft size={18} />
            Idées
          </button>
          <div className="submit-idea-topbar-copy">
            <h1>{draft.title.trim() || "Nouvelle idée"}</h1>
            {savedFlash ? (
              <span className="submit-idea-autosave-badge" aria-live="polite">
                Sauvegardé
              </span>
            ) : null}
          </div>
        </div>
        <SubmitIdeaProgress
          activeTab={activeTab}
          draft={draft}
          completionPct={completionPct}
          stepIndex={neighbors.index}
          stepTotal={neighbors.total}
          hint={completionLabel}
        />
      </header>

      <div className="submit-idea-workspace">
        <section className="submit-idea-form-card" aria-label="Formulaire">
          <SubmitIdeaFormTabs active={activeTab} draft={draft} onSelect={selectTab} />

          <div className="submit-idea-form-body" ref={fieldsRef}>
            <SubmitIdeaPanel activeTab={activeTab} draft={draft} onChange={patchDraft} />
          </div>

          <footer className="submit-idea-form-footer">
            <button type="button" className="submit-idea-step-btn" onClick={goPrev} disabled={!neighbors.prev}>
              <ChevronLeft size={16} />
              {neighbors.prev?.label ?? "Précédent"}
            </button>
            <span className="submit-idea-form-step">
              {neighbors.index} / {neighbors.total}
            </span>
            <button type="button" className="submit-idea-step-btn is-primary" onClick={goNext} disabled={!neighbors.next}>
              {neighbors.next?.label ?? "Suivant"}
              <ChevronRight size={16} />
            </button>
          </footer>

          <div className="submit-idea-publish-bar">
            <p className="submit-idea-publish-bar-label">
              <strong>100 % privé.</strong> Enregistre puis lance l&apos;Ultraplan dans l&apos;AI Lab — verdict,
              preuves, pivots et idées alternatives si la tienne ne tient pas.
            </p>
            <div className="submit-idea-publish-bar-actions">
              <button
                type="button"
                className="submit-idea-btn submit-idea-btn--ai"
                onClick={() => void handleAnalyzeAi()}
                disabled={!canSaveDraft(draft) || busy}
              >
                {analyzingAi ? (
                  <Loader2 size={16} className="submit-idea-btn-spin" />
                ) : (
                  <Sparkles size={16} aria-hidden />
                )}
                <span>{analyzingAi ? "Ouverture…" : "Générer l'Ultraplan"}</span>
              </button>
              <button
                type="button"
                className="submit-idea-btn submit-idea-btn--draft"
                onClick={() => void handleSaveDraft()}
                disabled={!canSaveDraft(draft) || busy}
              >
                {savingDraft ? (
                  <Loader2 size={16} className="submit-idea-btn-spin" />
                ) : (
                  <Save size={16} aria-hidden />
                )}
                <span>{savingDraft ? "Enregistrement…" : "Brouillon privé"}</span>
              </button>
            </div>
            <p className="submit-idea-publish-hint">
              Poster en public n&apos;est pas recommandé tant que tu n&apos;as pas tranché (GO / PIVOT / KILL).
            </p>
          </div>
        </section>

        <SubmitIdeaInsights
          draft={draft}
          user={user}
          activeTab={activeTab}
          analysis={analysis}
          analyzing={analyzing}
          publishing={publishing}
          onSelectTab={selectTab}
          onAnalyze={handleAnalyze}
          onPublish={handlePublish}
          onBack={onBack}
        />
      </div>
    </div>
  );
}
