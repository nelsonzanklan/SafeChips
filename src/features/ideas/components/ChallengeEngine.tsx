import type { CSSProperties, ReactNode } from "react";
import {
  AlertTriangle,
  Calendar,
  CircleDollarSign,
  Compass,
  Megaphone,
  Target,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { AI_REVEAL } from "@/features/ideas/components/project/ai-review/aiReviewDelays";
import {
  AiReveal,
  AnimatedScoreBar,
  ViabilityGauge,
} from "@/features/ideas/components/project/ai-review/AiReviewVisuals";
import { decodeList } from "@/shared/lib/utils";
import type { ItemReport } from "@/shared/types";

type ChallengeEngineProps = {
  report: ItemReport;
  compact?: boolean;
  variant?: "default" | "dashboard";
};

type ChallengeData = Record<string, any>;

function toneClass(score: number, invert = false) {
  const high = invert ? score < 45 : score >= 70;
  const mid = invert ? score < 65 : score >= 45;
  if (high) return "is-high";
  if (mid) return "is-mid";
  return "is-low";
}

function DashPanel({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <section
      className={`challenge-section ai-panel ai-reveal ${className}`.trim()}
      style={{ "--ai-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </section>
  );
}

export function ChallengeEngine({ report, compact = false, variant = "default" }: ChallengeEngineProps) {
  const challenge: ChallengeData = (report.challenge || report.challenge_data || {}) as ChallengeData;
  const intake = challenge.intake || {};
  const devil = challenge.devils_advocate || {};
  const scores = challenge.problem_scores || {};
  const competitors = challenge.competitors || {};
  const tam = challenge.tam_sam_som || {};
  const roadmap = challenge.roadmap || [];
  const canvas = challenge.canvas || {};
  const agents = challenge.agents || [];
  const experiments = challenge.experiments || [];
  const verdict = challenge.executive_verdict || {};
  const gtm = challenge.go_to_market || {};
  const budget = challenge.budget_plan || {};
  const timeline = challenge.timeline || {};
  const tools = challenge.tools_stack || [];
  const horizon = challenge.horizon_5y || {};

  const viability = report.viability_score || challenge.viability_score || 0;
  const strengths = decodeList(report.strengths);
  const risks = decodeList(report.risks);
  const isDashboard = variant === "dashboard";

  const scoreRows = scores.labels
    ? Object.entries(scores.labels).map(([key, label]) => ({ key, label: label as string, value: scores[key] }))
    : [];

  const kpiCards = [
    { label: "Viabilité", value: viability, suffix: "/100", tone: toneClass(viability) },
    { label: "Clarté", value: report.clarity_score ?? "—", suffix: report.clarity_score ? "/100" : "", tone: toneClass(report.clarity_score || 0) },
    { label: "Demande", value: report.demand_score ?? "—", suffix: report.demand_score ? "/100" : "", tone: toneClass(report.demand_score || 0) },
    { label: "Risque", value: report.risk_score ?? "—", suffix: report.risk_score ? "/100" : "", tone: toneClass(report.risk_score || 0, true) },
  ];

  const verdictTone = verdict.worth_it ? "is-promising" : verdict.waste_risk === "élevé" ? "is-danger" : "is-caution";
  let dashSectionIndex = 0;

  return (
    <div className={`challenge-engine ${compact ? "is-compact" : ""} ${isDashboard ? "is-dashboard" : ""}`}>
      {isDashboard && verdict.headline ? (
        <AiReveal delay={AI_REVEAL.verdict}>
          <section className={`ai-verdict ${verdictTone}`}>
            <div className="ai-verdict-glow" aria-hidden="true" />
            <div className="ai-verdict-top">
              <div className="ai-verdict-icon">
                <AlertTriangle size={20} strokeWidth={2.25} aria-hidden="true" />
              </div>
              <div>
                <span className="ai-verdict-eyebrow">Verdict honnête</span>
                <h3>{verdict.headline}</h3>
              </div>
            </div>
            <p className="ai-verdict-body">{verdict.honest_summary || report.summary}</p>
            <div className="ai-verdict-pills">
              <span className={`ai-verdict-pill ${verdict.worth_it ? "is-good" : "is-warn"}`}>{verdict.worth_it_label}</span>
              <span className={`ai-verdict-pill ${verdict.direction_ok ? "is-good" : "is-warn"}`}>{verdict.direction_label}</span>
              <span className={`ai-verdict-pill ${verdict.real_need ? "is-good" : "is-warn"}`}>{verdict.real_need_label}</span>
              <span
                className={`ai-verdict-pill is-risk-${verdict.waste_risk === "élevé" ? "high" : verdict.waste_risk === "modéré" ? "mid" : "low"}`}
              >
                Risque perte de temps : {verdict.waste_risk}
              </span>
            </div>
          </section>
        </AiReveal>
      ) : null}

      <AiReveal className="ai-hero-reveal" delay={isDashboard ? AI_REVEAL.hero : 0}>
        <header className={`challenge-hero ${isDashboard ? "ai-hero-premium" : ""}`}>
          <div>
            <p className="eyebrow">{isDashboard ? "Startup Challenge Engine v2" : "Startup Challenge Engine"}</p>
            <h3>{intake.idea || "Rapport de challenge"}</h3>
            <p>{report.summary}</p>
          </div>
          {isDashboard ? (
            <ViabilityGauge
              score={viability}
              tone={toneClass(viability)}
              sublabel={challenge.business_potential || "—"}
            />
          ) : (
            <div className={`viability-ring ${toneClass(viability)}`}>
              <strong>{viability}</strong>
              <span>Viabilité /100</span>
              <small>{challenge.business_potential || "—"}</small>
            </div>
          )}
        </header>
      </AiReveal>

      {isDashboard ? (
        <div className="ai-kpi-grid">
          {kpiCards.map((kpi, index) => (
            <AiReveal key={kpi.label} className="ai-kpi-reveal" delay={AI_REVEAL.kpi(index)}>
              <div className={`ai-kpi-card ${kpi.tone}`}>
                <span>{kpi.label}</span>
                <strong>
                  {kpi.value}
                  <small>{kpi.suffix}</small>
                </strong>
              </div>
            </AiReveal>
          ))}
        </div>
      ) : null}

      {isDashboard && (gtm.niche || budget.mvp_build_eur) ? (
        <div className="ai-dashboard-grid">
          {gtm.niche ? (
            <AiReveal className="ai-dash-reveal" delay={AI_REVEAL.dashCard(0)}>
              <section className="ai-dash-card">
                <header>
                  <span className="ai-dash-icon">
                    <Megaphone size={18} strokeWidth={2.25} />
                  </span>
                  <h4>Niche & go-to-market</h4>
                </header>
              <p className="ai-dash-lead">
                <strong>Niche :</strong> {gtm.niche}
              </p>
              {gtm.wedge ? <p className="ai-dash-note">{gtm.wedge}</p> : null}
              <div className="ai-dash-block">
                <span>Canaux d&apos;acquisition</span>
                <ul className="ai-channel-list">
                  {(gtm.channels || []).map((ch: { name: string; fit: string; note: string }) => (
                    <li key={ch.name}>
                      <div className="ai-channel-head">
                        <strong>{ch.name}</strong>
                        <em className={`fit-${ch.fit}`}>{ch.fit}</em>
                      </div>
                      <p>{ch.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="ai-dash-block">
                <span>Comment trouver les 100 premiers clients</span>
                <ol>
                  {(gtm.first_100_customers || []).map((step: string) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
              <p className="ai-dash-budget-tag">
                Budget acquisition 90j : <strong>{gtm.acquisition_budget_90d}</strong>
              </p>
              </section>
            </AiReveal>
          ) : null}

          {budget.mvp_build_eur ? (
            <AiReveal className="ai-dash-reveal" delay={AI_REVEAL.dashCard(1)}>
              <section className="ai-dash-card">
                <header>
                  <span className="ai-dash-icon">
                    <CircleDollarSign size={18} strokeWidth={2.25} />
                  </span>
                  <h4>Budget & temps</h4>
                </header>
              <div className="ai-budget-grid">
                <div>
                  <span>MVP (build)</span>
                  <strong>{budget.mvp_build_eur}</strong>
                  <small>{budget.mvp_build_note}</small>
                </div>
                <div>
                  <span>Marketing / mois</span>
                  <strong>{budget.marketing_monthly_eur}</strong>
                </div>
                <div>
                  <span>Outils / mois</span>
                  <strong>{budget.tools_monthly_eur}</strong>
                </div>
                <div>
                  <span>Total 90 jours</span>
                  <strong>{budget.total_90_days_eur}</strong>
                </div>
              </div>
              <p className="ai-dash-note">{budget.notes}</p>
              {timeline.milestones ? (
                <div className="ai-dash-block">
                  <span>
                    <Calendar size={14} /> Timeline
                  </span>
                  <ul className="ai-timeline-list">
                    {timeline.milestones.map((m: { week: string; title: string; goal: string }) => (
                      <li key={m.week}>
                        <strong>{m.week}</strong> — {m.title}
                        <small>{m.goal}</small>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              </section>
            </AiReveal>
          ) : null}

          {tools.length > 0 ? (
            <AiReveal className="ai-dash-reveal" delay={AI_REVEAL.dashCard(2)}>
              <section className="ai-dash-card">
                <header>
                  <span className="ai-dash-icon">
                    <Wrench size={18} strokeWidth={2.25} />
                  </span>
                  <h4>Stack & outils</h4>
                </header>
              <ul className="ai-tools-list">
                {tools.map((row: { category: string; tools: string; cost: string }) => (
                  <li key={row.category}>
                    <strong>{row.category}</strong>
                    <p>{row.tools}</p>
                    <em>{row.cost}</em>
                  </li>
                ))}
              </ul>
              </section>
            </AiReveal>
          ) : null}

          {horizon.verdict ? (
            <AiReveal className="ai-dash-reveal" delay={AI_REVEAL.dashCard(3)}>
              <section className="ai-dash-card">
                <header>
                  <span className="ai-dash-icon">
                    <TrendingUp size={18} strokeWidth={2.25} />
                  </span>
                  <h4>Horizon 5 ans</h4>
                </header>
              <p className={`ai-horizon-verdict ${horizon.viable_5y ? "is-viable" : "is-weak"}`}>{horizon.verdict}</p>
              <p className="ai-dash-note">{horizon.thesis}</p>
              <div className="ai-dash-block">
                <span>Menaces long terme</span>
                <ul className="risk-list">
                  {(horizon.threats || []).map((t: string) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <p className="ai-dash-note">
                <strong>Moat possible :</strong> {horizon.moat_path}
              </p>
              </section>
            </AiReveal>
          ) : null}
        </div>
      ) : null}

      {isDashboard ? (
        <DashPanel className="devil-section" delay={AI_REVEAL.section(dashSectionIndex++)}>
          <h4>
            <Target size={16} /> Devil&apos;s Advocate — questions brutales
          </h4>
          <div className="challenge-cols">
            <div>
              <strong>Ce qu&apos;un investisseur te demanderait</strong>
              <ul>{(devil.questions || []).map((q: string) => <li key={q}>{q}</li>)}</ul>
            </div>
            <div>
              <strong>Pourquoi ça peut échouer</strong>
              <ul className="risk-list">{(devil.risks || risks).map((r: string) => <li key={r}>{r}</li>)}</ul>
            </div>
          </div>
        </DashPanel>
      ) : (
        <section className="challenge-section devil-section">
          <h4>
            <Target size={16} /> Devil&apos;s Advocate — questions brutales
          </h4>
          <div className="challenge-cols">
            <div>
              <strong>Ce qu&apos;un investisseur te demanderait</strong>
              <ul>{(devil.questions || []).map((q: string) => <li key={q}>{q}</li>)}</ul>
            </div>
            <div>
              <strong>Pourquoi ça peut échouer</strong>
              <ul className="risk-list">{(devil.risks || risks).map((r: string) => <li key={r}>{r}</li>)}</ul>
            </div>
          </div>
        </section>
      )}

      {isDashboard ? (
        <DashPanel delay={AI_REVEAL.section(dashSectionIndex++)}>
          <h4>
            <Compass size={16} /> Validation du problème
          </h4>
          <div className="score-bars ai-score-bars">
            {scoreRows.map(({ key, label, value }, index) => (
              <AnimatedScoreBar key={key} label={label} value={value} delay={index * 80} />
            ))}
          </div>
          <p className="score-global ai-score-global">
            Score problème global : <strong>{scores.global || "—"}/100</strong>
          </p>
        </DashPanel>
      ) : (
        <section className="challenge-section">
          <h4>
            <Compass size={16} /> Validation du problème
          </h4>
          <div className="score-bars">
            {scoreRows.map(({ key, label, value }) => (
              <div className="score-bar-row" key={key}>
                <span>{label}</span>
                <div className="score-bar-track">
                  <div className="score-bar-fill" style={{ width: `${(value || 0) * 10}%` }} />
                </div>
                <strong>{value}/10</strong>
              </div>
            ))}
          </div>
          <p className="score-global">
            Score problème global : <strong>{scores.global || "—"}/100</strong>
          </p>
        </section>
      )}

      {isDashboard ? (
        <DashPanel className="ai-competitors-panel" delay={AI_REVEAL.section(dashSectionIndex++)}>
          <h4>④ Carte concurrentielle</h4>
          <div className="competitor-tree ai-competitor-tree">
            <div className="competitor-you">{competitors.you || intake.idea}</div>
            <div className="competitor-branches">
              {(competitors.items || []).map((c: { name: string; note: string; you_better?: boolean }) => (
                <div className={`competitor-node ${c.you_better ? "you-win" : ""}`} key={c.name}>
                  <strong>{c.name}</strong>
                  <small>{c.note}</small>
                  {c.you_better ? <span className="wedge-tag">Ton wedge</span> : null}
                </div>
              ))}
            </div>
          </div>
        </DashPanel>
      ) : (
        <section className="challenge-section">
          <h4>④ Carte concurrentielle</h4>
          <div className="competitor-tree">
            <div className="competitor-you">{competitors.you || intake.idea}</div>
            <div className="competitor-branches">
              {(competitors.items || []).map((c: { name: string; note: string; you_better?: boolean }) => (
                <div className={`competitor-node ${c.you_better ? "you-win" : ""}`} key={c.name}>
                  <strong>{c.name}</strong>
                  <small>{c.note}</small>
                  {c.you_better ? <span className="wedge-tag">Ton wedge</span> : null}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {isDashboard ? (
        <DashPanel className="ai-tam-panel" delay={AI_REVEAL.section(dashSectionIndex++)}>
          <h4>⑤ TAM / SAM / SOM</h4>
          <div className="tam-funnel ai-tam-funnel">
            <div className="tam-level">
              <span>TAM</span>
              <strong>{tam.tam}</strong>
            </div>
            <div className="tam-arrow">↓</div>
            <div className="tam-level">
              <span>SAM</span>
              <strong>{tam.sam}</strong>
            </div>
            <div className="tam-arrow">↓</div>
            <div className="tam-level som">
              <span>SOM</span>
              <strong>{tam.som}</strong>
            </div>
          </div>
          {tam.note ? <p className="tam-note">{tam.note}</p> : null}
        </DashPanel>
      ) : (
        <section className="challenge-section">
          <h4>⑤ TAM / SAM / SOM</h4>
          <div className="tam-funnel">
            <div className="tam-level">
              <span>TAM</span>
              <strong>{tam.tam}</strong>
            </div>
            <div className="tam-arrow">↓</div>
            <div className="tam-level">
              <span>SAM</span>
              <strong>{tam.sam}</strong>
            </div>
            <div className="tam-arrow">↓</div>
            <div className="tam-level som">
              <span>SOM</span>
              <strong>{tam.som}</strong>
            </div>
          </div>
          {tam.note ? <p className="tam-note">{tam.note}</p> : null}
        </section>
      )}

      {isDashboard ? (
        <DashPanel className="ai-roadmap-panel" delay={AI_REVEAL.section(dashSectionIndex++)}>
          <h4>⑥ Roadmap de validation</h4>
          <p className="roadmap-motto">Validate with money, not opinions.</p>
          <div className="roadmap-steps ai-roadmap-steps">
            {roadmap.map((step: { phase: number; title: string; metric: string; target: string; status?: string }) => (
              <div className={`roadmap-step status-${step.status || "pending"}`} key={step.phase}>
                <span className="roadmap-phase">Phase {step.phase}</span>
                <strong>{step.title}</strong>
                <small>
                  {step.metric} → cible {step.target}
                </small>
              </div>
            ))}
          </div>
        </DashPanel>
      ) : (
        <section className="challenge-section">
          <h4>⑥ Roadmap de validation</h4>
          <p className="roadmap-motto">Validate with money, not opinions.</p>
          <div className="roadmap-steps">
            {roadmap.map((step: { phase: number; title: string; metric: string; target: string; status?: string }) => (
              <div className={`roadmap-step status-${step.status || "pending"}`} key={step.phase}>
                <span className="roadmap-phase">Phase {step.phase}</span>
                <strong>{step.title}</strong>
                <small>
                  {step.metric} → cible {step.target}
                </small>
              </div>
            ))}
          </div>
        </section>
      )}

      {!isDashboard ? (
        <section className="challenge-section">
          <h4>① Idea Intake</h4>
          <div className="intake-flow">
            {["idea", "problem", "target", "solution", "value_prop"].map((key, i, arr) => (
              <div className="intake-step" key={key}>
                <span className="intake-label">
                  {key === "idea"
                    ? "Idée"
                    : key === "target"
                      ? "Client"
                      : key === "value_prop"
                        ? "Promesse"
                        : key === "problem"
                          ? "Problème"
                          : "Solution"}
                </span>
                <p>{intake[key] || "—"}</p>
                {i < arr.length - 1 ? <span className="intake-arrow">↓</span> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {isDashboard ? (
        <DashPanel className="ai-canvas-panel" delay={AI_REVEAL.section(dashSectionIndex++)}>
          <h4>⑦ Challenge Canvas</h4>
          <div className="canvas-grid ai-canvas-grid">
            {[
              ["Problème", canvas.problem],
              ["Segment client", canvas.segment],
              ["Alternatives", canvas.alternatives],
              ["Proposition de valeur", canvas.value_prop],
              ["Risques", canvas.risks],
              ["Résultats actuels", canvas.results],
            ].map(([title, body]) => (
              <div className="canvas-cell" key={title as string}>
                <span>{title}</span>
                <p>{body as string}</p>
              </div>
            ))}
            <div className="canvas-cell span-2">
              <span>Hypothèses à tuer</span>
              <ul>{(canvas.hypotheses || []).map((h: string) => <li key={h}>{h}</li>)}</ul>
            </div>
            <div className="canvas-cell span-2">
              <span>Tests concrets</span>
              <ul>{(canvas.tests || []).map((t: string) => <li key={t}>{t}</li>)}</ul>
            </div>
          </div>
        </DashPanel>
      ) : (
        <section className="challenge-section">
          <h4>⑦ Challenge Canvas</h4>
          <div className="canvas-grid">
            {[
              ["Problème", canvas.problem],
              ["Segment client", canvas.segment],
              ["Alternatives", canvas.alternatives],
              ["Proposition de valeur", canvas.value_prop],
              ["Risques", canvas.risks],
              ["Résultats actuels", canvas.results],
            ].map(([title, body]) => (
              <div className="canvas-cell" key={title as string}>
                <span>{title}</span>
                <p>{body as string}</p>
              </div>
            ))}
            <div className="canvas-cell span-2">
              <span>Hypothèses à tuer</span>
              <ul>{(canvas.hypotheses || []).map((h: string) => <li key={h}>{h}</li>)}</ul>
            </div>
            <div className="canvas-cell span-2">
              <span>Tests concrets</span>
              <ul>{(canvas.tests || []).map((t: string) => <li key={t}>{t}</li>)}</ul>
            </div>
          </div>
        </section>
      )}

      {isDashboard ? (
        <DashPanel className="ai-agents-panel" delay={AI_REVEAL.section(dashSectionIndex++)}>
          <h4>5 agents — attaque multi-angle</h4>
          <div className="agents-grid ai-agents-grid">
            {agents.map((agent: { id: string; emoji: string; name: string; score: number; verdict: string }, index: number) => (
              <article
                className="agent-card ai-agent-card"
                key={agent.id}
                style={{ "--ai-delay": `${AI_REVEAL.agent(index)}ms` } as CSSProperties}
              >
                <header>
                  <span className="agent-emoji">{agent.emoji}</span>
                  <strong>{agent.name}</strong>
                  <em>{agent.score}/100</em>
                </header>
                <p>{agent.verdict}</p>
              </article>
            ))}
          </div>
        </DashPanel>
      ) : (
        <section className="challenge-section">
          <h4>5 agents — attaque multi-angle</h4>
          <div className="agents-grid">
            {agents.map((agent: { id: string; emoji: string; name: string; score: number; verdict: string }) => (
              <article className="agent-card" key={agent.id}>
                <header>
                  <span>{agent.emoji}</span>
                  <strong>{agent.name}</strong>
                  <em>{agent.score}/100</em>
                </header>
                <p>{agent.verdict}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {isDashboard ? (
        <AiReveal delay={AI_REVEAL.section(dashSectionIndex++)}>
          <section className="challenge-section challenge-footer ai-footer-panel">
            <div className="challenge-footer-col">
              <strong>Forces (si tu insistes)</strong>
              {strengths.map((s) => (
                <p key={s}>{s}</p>
              ))}
            </div>
            <div className="challenge-footer-col">
              <strong>Expériences à lancer</strong>
              {experiments.map((exp: { title: string; duration: string; success: string }) => (
                <div className="experiment-row" key={exp.title}>
                  <strong>{exp.title}</strong>
                  <small>
                    {exp.duration} — succès si : {exp.success}
                  </small>
                </div>
              ))}
            </div>
            <div className="challenge-footer-col">
              <strong>Synthèse</strong>
              <p>
                {challenge.business_potential} — Viabilité {viability}/100
              </p>
              <p>
                Clarté {report.clarity_score} · Demande {report.demand_score} · Risque {report.risk_score}
              </p>
              {(gtm.marketing_plays || []).slice(0, 2).map((play: string) => (
                <p key={play}>→ {play}</p>
              ))}
            </div>
          </section>
        </AiReveal>
      ) : (
        <section className="challenge-section challenge-footer">
          <div className="challenge-footer-col">
            <strong>Forces (si tu insistes)</strong>
            {strengths.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </div>
          <div className="challenge-footer-col">
            <strong>Expériences à lancer</strong>
            {experiments.map((exp: { title: string; duration: string; success: string }) => (
              <div className="experiment-row" key={exp.title}>
                <strong>{exp.title}</strong>
                <small>
                  {exp.duration} — succès si : {exp.success}
                </small>
              </div>
            ))}
          </div>
          <div className="challenge-footer-col">
            <strong>Synthèse</strong>
            <p>
              {challenge.business_potential} — Viabilité {viability}/100
            </p>
            <p>
              Clarté {report.clarity_score} · Demande {report.demand_score} · Risque {report.risk_score}
            </p>
            {(gtm.marketing_plays || []).slice(0, 2).map((play: string) => (
              <p key={play}>→ {play}</p>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
