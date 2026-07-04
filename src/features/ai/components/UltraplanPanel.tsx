import { AlertTriangle, ArrowRight, CheckCircle2, ExternalLink, Lightbulb, XCircle } from "lucide-react";
import type { Ultraplan } from "@/features/ai/lib/parseUltraplan";

type UltraplanPanelProps = {
  plan: Ultraplan;
  onExploreAlternative?: (title: string) => void;
  compact?: boolean;
};

function verdictClass(verdict?: string) {
  if (verdict === "GO") return "is-go";
  if (verdict === "PIVOT") return "is-pivot";
  if (verdict === "KILL") return "is-kill";
  return "";
}

export function UltraplanPanel({ plan, onExploreAlternative, compact = false }: UltraplanPanelProps) {
  return (
    <section className={`ultraplan-panel ${compact ? "is-compact" : ""}`} aria-label="Ultraplan">
      <header className="ultraplan-head">
        <div>
          <span className="ultraplan-eyebrow">Ultraplan</span>
          <h2 className={`ultraplan-verdict ${verdictClass(plan.verdict)}`}>
            {plan.verdict ?? "—"}
            {plan.conviction != null ? <em>{plan.conviction}/100</em> : null}
          </h2>
          {plan.executive_summary ? <p className="ultraplan-summary">{plan.executive_summary}</p> : null}
        </div>
      </header>

      {plan.market_reality ? (
        <div className="ultraplan-block">
          <h3>Réalité marché (web)</h3>
          <p>{plan.market_reality}</p>
        </div>
      ) : null}

      {plan.ecosystem_summary ? (
        <div className="ultraplan-block">
          <h3>Écosystème</h3>
          <p>{plan.ecosystem_summary}</p>
        </div>
      ) : null}

      <div className="ultraplan-columns">
        {plan.what_holds?.length ? (
          <div className="ultraplan-col is-positive">
            <h3>
              <CheckCircle2 size={16} /> Ce qui tient
            </h3>
            <ul>
              {plan.what_holds.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {plan.what_breaks?.length ? (
          <div className="ultraplan-col is-negative">
            <h3>
              <XCircle size={16} /> Ce qui cloche
            </h3>
            <ul>
              {plan.what_breaks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {plan.fatal_hypothesis ? (
        <div className="ultraplan-fatal">
          <AlertTriangle size={16} />
          <div>
            <strong>Hypothèse fatale</strong>
            <p>{plan.fatal_hypothesis}</p>
          </div>
        </div>
      ) : null}

      {plan.proof_checklist?.length ? (
        <div className="ultraplan-block">
          <h3>Checklist preuves</h3>
          <ul className="ultraplan-proof-list">
            {plan.proof_checklist.map((proof) => (
              <li key={proof.label} className={`proof-${proof.status}`}>
                <span className="ultraplan-proof-status">{proof.status}</span>
                <div>
                  <strong>{proof.label}</strong>
                  {proof.how_to_obtain ? <small>{proof.how_to_obtain}</small> : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {plan.competitors_found?.length ? (
        <div className="ultraplan-block">
          <h3>Concurrents / substituts (web)</h3>
          <ul className="ultraplan-simple-list">
            {plan.competitors_found.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {(plan.verdict === "PIVOT" || plan.verdict === "KILL") && plan.alternative_ideas?.length ? (
        <div className="ultraplan-block ultraplan-alternatives">
          <h3>
            <Lightbulb size={16} /> Idées mieux positionnées pour toi
          </h3>
          <div className="ultraplan-alt-grid">
            {plan.alternative_ideas.map((alt) => (
              <article key={alt.title} className="ultraplan-alt-card">
                <h4>{alt.title}</h4>
                <p className="ultraplan-alt-pitch">{alt.pitch}</p>
                <p className="ultraplan-alt-why">{alt.why_better}</p>
                <dl>
                  <div>
                    <dt>ICP</dt>
                    <dd>{alt.icp}</dd>
                  </div>
                  <div>
                    <dt>Test 7j</dt>
                    <dd>{alt.first_test}</dd>
                  </div>
                </dl>
                {onExploreAlternative ? (
                  <button type="button" className="ultraplan-alt-btn" onClick={() => onExploreAlternative(alt.title)}>
                    Explorer cette piste
                    <ArrowRight size={14} />
                  </button>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {plan.pivot_options?.length ? (
        <div className="ultraplan-block">
          <h3>Pivots possibles</h3>
          <ul className="ultraplan-pivot-list">
            {plan.pivot_options.map((p) => (
              <li key={p.title}>
                <strong>{p.title}</strong>
                <p>{p.description}</p>
                <small>{p.why}</small>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="ultraplan-actions">
        {plan.action_48h ? (
          <div className="ultraplan-action-chip">
            <span>48h</span>
            <p>{plan.action_48h}</p>
          </div>
        ) : null}
        {plan.action_7d ? (
          <div className="ultraplan-action-chip">
            <span>7 jours</span>
            <p>{plan.action_7d}</p>
          </div>
        ) : null}
      </div>

      {plan.sources?.length && !compact ? (
        <div className="ultraplan-sources">
          <h3>Sources consultées</h3>
          <ul>
            {plan.sources.slice(0, 6).map((s) =>
              s.url ? (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.title || s.url}
                    <ExternalLink size={12} />
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
