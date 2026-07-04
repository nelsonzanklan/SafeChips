import { analyzeSection } from "@/features/ideas/lib/ideaSectionCoach";
import type { IdeaSubmitDraft } from "@/features/ideas/lib/ideaSubmitDraft";
import { SUBMIT_IDEA_TABS } from "@/features/ideas/lib/ideaSubmitTabs";
import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";

type SubmitIdeaProgressProps = {
  activeTab: OverviewSubTabId;
  draft: IdeaSubmitDraft;
  completionPct: number;
  stepIndex: number;
  stepTotal: number;
  hint: string;
};

export function SubmitIdeaProgress({
  activeTab,
  draft,
  completionPct,
  stepIndex,
  stepTotal,
  hint,
}: SubmitIdeaProgressProps) {
  const activeLabel = SUBMIT_IDEA_TABS.find((tab) => tab.id === activeTab)?.label ?? "";

  return (
    <div className="submit-idea-progress" aria-label={`Avancement du formulaire : ${completionPct}%`}>
      <div className="submit-idea-progress-meta">
        <p className="submit-idea-progress-hint">{hint}</p>
        <div className="submit-idea-progress-stats">
          <span className="submit-idea-progress-step">
            Étape <strong>{stepIndex}</strong>
            <span className="submit-idea-progress-step-total">/{stepTotal}</span>
            {activeLabel ? <span className="submit-idea-progress-step-name">· {activeLabel}</span> : null}
          </span>
          <span className="submit-idea-progress-pct">{completionPct}%</span>
        </div>
      </div>

      <div className="submit-idea-progress-track" role="progressbar" aria-valuenow={completionPct} aria-valuemin={0} aria-valuemax={100}>
        <div className="submit-idea-progress-fill" style={{ width: `${completionPct}%` }} />
      </div>

      <ol className="submit-idea-progress-segments" aria-hidden>
        {SUBMIT_IDEA_TABS.map((tab) => {
          const insight = analyzeSection(draft, tab.id);
          const isCurrent = tab.id === activeTab;
          const isDone = insight.status === "good" || insight.status === "strong";
          const isStarted = insight.status === "thin" || isDone;
          return (
            <li
              key={tab.id}
              className={[
                isCurrent ? "is-current" : "",
                isDone ? "is-done" : "",
                isStarted && !isDone ? "is-started" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              title={tab.label}
            >
              <span className="submit-idea-progress-segment-dot" />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
