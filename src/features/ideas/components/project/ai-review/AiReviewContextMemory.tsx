import type { CSSProperties } from "react";
import { Brain, GitBranch, MessageCircle, RefreshCw } from "lucide-react";
import type { AiContextMemory } from "@/features/ideas/lib/aiContextMemory";

const SIGNAL_COLORS: Record<string, string> = {
  problem: "#0071e3",
  pay: "#34c759",
  test: "#bf5af2",
  interview: "#ff9f0a",
  doubt: "#ff3b30",
};

const SIGNAL_LABELS: Record<string, string> = {
  problem: "Problème",
  pay: "Pay",
  test: "Test",
  interview: "Interview",
  doubt: "Doute",
};

type AiReviewContextMemoryProps = {
  memory: AiContextMemory;
  onRefresh?: () => void;
};

export function AiReviewContextMemory({ memory, onRefresh }: AiReviewContextMemoryProps) {
  const signals = memory.signal_snapshot;

  return (
    <section className="ai-context-memory" aria-labelledby="ai-context-memory-title">
      <header className="ai-context-memory-head">
        <div className="ai-context-memory-title-wrap">
          <span className="ai-context-memory-icon" aria-hidden="true">
            <Brain size={20} strokeWidth={2.25} />
          </span>
          <div>
            <p className="ai-context-memory-eyebrow">Mémoire contextuelle</p>
            <h4 id="ai-context-memory-title">L&apos;IA est connectée à cette idée</h4>
          </div>
        </div>
        {onRefresh ? (
          <button className="ai-context-refresh" type="button" onClick={onRefresh}>
            <RefreshCw size={14} />
            Reconstruire le challenge
          </button>
        ) : null}
      </header>

      <p className="ai-context-synthesis">{memory.synthesis}</p>

      <div className="ai-context-stats">
        <div className="ai-context-stat">
          <MessageCircle size={16} aria-hidden="true" />
          <strong>{memory.comment_total}</strong>
          <span>commentaires</span>
        </div>
        <div className="ai-context-stat">
          <GitBranch size={16} aria-hidden="true" />
          <strong>{memory.objection_count}</strong>
          <span>tensions</span>
        </div>
        <div className="ai-context-stat">
          <strong>{signals.pay ?? 0}</strong>
          <span>oui pay</span>
        </div>
        <div className="ai-context-stat">
          <strong>{signals.doubt ?? 0}</strong>
          <span>je doute</span>
        </div>
      </div>

      <div className="ai-context-signal-viz" aria-label="Visualisation des signaux absorbés">
        <span className="ai-context-signal-viz-label">Signaux ingérés par l&apos;IA</span>
        <div className="ai-context-signal-bars">
          {Object.entries(signals).map(([key, count], index) => {
            const max = Math.max(1, ...Object.values(signals));
            const pct = ((count ?? 0) / max) * 100;
            return (
              <div
                className="ai-context-signal-bar"
                key={key}
                style={
                  {
                    "--sig-color": SIGNAL_COLORS[key] ?? "#86868b",
                    "--sig-pct": `${pct}%`,
                    "--sig-delay": `${index * 70}ms`,
                  } as CSSProperties
                }
              >
                <span>{SIGNAL_LABELS[key] ?? key}</span>
                <div className="ai-context-signal-track">
                  <div className="ai-context-signal-fill" />
                </div>
                <em>{count ?? 0}</em>
              </div>
            );
          })}
        </div>
      </div>

      {memory.insights.length > 0 ? (
        <ul className="ai-context-insights">
          {memory.insights.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}

      {memory.by_section.length > 0 ? (
        <div className="ai-context-sections">
          <span className="ai-context-sections-label">Lu par section</span>
          <div className="ai-context-section-grid">
            {memory.by_section.map((row) => (
              <article className="ai-context-section-card" key={row.section_key || row.label}>
                <header>
                  <strong>{row.label}</strong>
                  <em>{row.count}</em>
                </header>
                {row.latest ? <p>{row.latest}</p> : null}
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {memory.key_objections.length > 0 ? (
        <div className="ai-context-objections">
          <span>Objections absorbées dans le challenge</span>
          <ul>
            {memory.key_objections.map((obj) => (
              <li key={obj}>{obj}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="ai-context-rebuild">
        <span>Comment le rapport est reconstruit</span>
        <ol>
          {memory.rebuild_notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
