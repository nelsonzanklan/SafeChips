import { AlertTriangle, Lightbulb, Target } from "lucide-react";
import type { IdeaDraftAnalysis } from "@/features/ideas/lib/analyzeIdeaDraft";

export function SubmitIdeaAiReport({ analysis }: { analysis: IdeaDraftAnalysis }) {
  const verdictLabel =
    analysis.verdict === "ready" ? "Prête à publier" : analysis.verdict === "promising" ? "Prometteuse" : "Encore tôt";

  return (
    <section className="submit-idea-ai-report" aria-live="polite">
      <header className="submit-idea-ai-report-head">
        <div>
          <p className="submit-idea-ai-report-eyebrow">Rapport IA</p>
          <h3>{verdictLabel}</h3>
        </div>
        <span className={`submit-idea-verdict is-${analysis.verdict}`}>{analysis.viability}/100</span>
      </header>

      <p className="submit-idea-ai-report-lead">{analysis.summary}</p>

      <div className="submit-idea-ai-columns">
        {analysis.strengths.length > 0 ? (
          <div className="submit-idea-ai-block is-good">
            <h4>
              <Lightbulb size={16} aria-hidden="true" />
              Points forts
            </h4>
            <ul>
              {analysis.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {analysis.gaps.length > 0 ? (
          <div className="submit-idea-ai-block is-warn">
            <h4>
              <AlertTriangle size={16} aria-hidden="true" />
              Lacunes
            </h4>
            <ul>
              {analysis.gaps.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {analysis.recommendations.length > 0 ? (
        <div className="submit-idea-ai-block is-action">
          <h4>
            <Target size={16} aria-hidden="true" />
            Recommandations
          </h4>
          <ul>
            {analysis.recommendations.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
