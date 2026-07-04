import type { CSSProperties } from "react";
import { useAnimatedNumber } from "@/features/ideas/components/project/ai-review/useAnimatedNumber";
import type { AiContextMemory } from "@/features/ideas/lib/aiContextMemory";
import type { ItemReport } from "@/shared/types";

type ChallengeData = Record<string, unknown>;

type AiReviewChartsProps = {
  report: ItemReport;
  memory: AiContextMemory;
};

const SIGNAL_META = [
  { key: "problem", label: "Problème", color: "#0071e3", hint: "Oui — « j'ai ce problème »" },
  { key: "pay", label: "Paiement", color: "#34c759", hint: "Oui — intention de payer" },
  { key: "test", label: "Testeurs", color: "#bf5af2", hint: "Oui — veulent tester" },
  { key: "interview", label: "Interviews", color: "#ff9f0a", hint: "Oui — dispo feedback" },
  { key: "doubt", label: "Je doute", color: "#ff3b30", hint: "Réponse constructive requise" },
] as const;

function scoreTone(value: number, invert = false) {
  const v = invert ? 100 - value : value;
  if (v >= 70) return "is-high";
  if (v >= 45) return "is-mid";
  return "is-low";
}

function AnimatedStat({
  value,
  label,
  suffix = "",
  tone = "",
  delay = 0,
}: {
  value: number;
  label: string;
  suffix?: string;
  tone?: string;
  delay?: number;
}) {
  const animated = useAnimatedNumber(value);
  return (
    <div
      className={`ai-chart-stat ${tone}`.trim()}
      style={{ "--chart-delay": `${delay}ms` } as CSSProperties}
    >
      <strong>
        {animated}
        {suffix}
      </strong>
      <span>{label}</span>
    </div>
  );
}

function ScoreRadar({
  viability,
  clarity,
  demand,
  risk,
}: {
  viability: number;
  clarity: number;
  demand: number;
  risk: number;
}) {
  const cx = 100;
  const cy = 100;
  const maxR = 72;
  const axes = [
    { label: "Viabilité", value: viability, angle: -90 },
    { label: "Clarté", value: clarity, angle: 0 },
    { label: "Demande", value: demand, angle: 90 },
    { label: "Risque ↓", value: 100 - risk, angle: 180 },
  ];

  const toPoint = (angleDeg: number, value: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    const r = (value / 100) * maxR;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const gridLevels = [25, 50, 75, 100];
  const dataPoints = axes.map((a) => toPoint(a.angle, a.value));
  const polygon = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="ai-chart-radar-wrap">
      <svg className="ai-chart-radar" viewBox="0 0 200 200" role="img" aria-label="Radar des scores IA">
        <defs>
          <linearGradient id="ai-radar-fill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0071e3" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#bf5af2" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#34c759" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="ai-radar-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0071e3" />
            <stop offset="100%" stopColor="#5ac8fa" />
          </linearGradient>
        </defs>

        {gridLevels.map((level) => {
          const pts = axes
            .map((a) => toPoint(a.angle, level))
            .map((p) => `${p.x},${p.y}`)
            .join(" ");
          return <polygon key={level} className="ai-radar-grid" points={pts} />;
        })}

        {axes.map((a) => {
          const end = toPoint(a.angle, 100);
          return <line key={a.label} className="ai-radar-axis" x1={cx} y1={cy} x2={end.x} y2={end.y} />;
        })}

        <polygon className="ai-radar-area" points={polygon} />
        <polygon className="ai-radar-area-stroke" points={polygon} />

        {dataPoints.map((p, i) => (
          <circle key={axes[i].label} className="ai-radar-dot" cx={p.x} cy={p.y} r="4" />
        ))}

        {axes.map((a) => {
          const labelPt = toPoint(a.angle, 118);
          return (
            <text key={a.label} className="ai-radar-label" x={labelPt.x} y={labelPt.y} textAnchor="middle">
              {a.label}
            </text>
          );
        })}
      </svg>
      <ul className="ai-radar-legend">
        {axes.map((a) => (
          <li key={a.label} className={scoreTone(a.label === "Risque ↓" ? 100 - a.value : a.value)}>
            <span>{a.label}</span>
            <strong>{a.label === "Risque ↓" ? `${100 - a.value}` : a.value}/100</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SignalBarChart({ snapshot }: { snapshot: Record<string, number> }) {
  const max = Math.max(1, ...SIGNAL_META.map((s) => snapshot[s.key] ?? 0));

  return (
    <div className="ai-chart-bars">
      {SIGNAL_META.map((signal, index) => {
        const count = snapshot[signal.key] ?? 0;
        const pct = (count / max) * 100;
        return (
          <div
            className="ai-chart-bar-row"
            key={signal.key}
            style={
              {
                "--bar-color": signal.color,
                "--bar-pct": `${pct}%`,
                "--bar-delay": `${index * 80}ms`,
              } as CSSProperties
            }
          >
            <div className="ai-chart-bar-meta">
              <span>{signal.label}</span>
              <strong>{count}</strong>
            </div>
            <div className="ai-chart-bar-track">
              <div className="ai-chart-bar-fill" />
            </div>
            <small>{signal.hint}</small>
          </div>
        );
      })}
    </div>
  );
}

function AgentScoreChart({ agents }: { agents: { emoji: string; name: string; score: number }[] }) {
  return (
    <div className="ai-chart-agents">
      {agents.map((agent, index) => (
        <div
          className="ai-chart-agent-row"
          key={agent.name}
          style={
            {
              "--agent-pct": `${agent.score}%`,
              "--agent-delay": `${index * 70}ms`,
            } as CSSProperties
          }
        >
          <span className="ai-chart-agent-emoji">{agent.emoji}</span>
          <div className="ai-chart-agent-body">
            <div className="ai-chart-agent-head">
              <strong>{agent.name}</strong>
              <em>{agent.score}/100</em>
            </div>
            <div className="ai-chart-agent-track">
              <div className="ai-chart-agent-fill" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function TamFunnelChart({ tam, sam, som }: { tam: string; sam: string; som: string }) {
  const levels = [
    { key: "tam", label: "TAM", value: tam, width: 100, color: "#0071e3" },
    { key: "sam", label: "SAM", value: sam, width: 72, color: "#5ac8fa" },
    { key: "som", label: "SOM", value: som, width: 48, color: "#34c759" },
  ];

  return (
    <div className="ai-chart-tam">
      {levels.map((level, index) => (
        <div
          className="ai-chart-tam-level"
          key={level.key}
          style={
            {
              "--tam-width": `${level.width}%`,
              "--tam-color": level.color,
              "--tam-delay": `${index * 120}ms`,
            } as CSSProperties
          }
        >
          <span>{level.label}</span>
          <div className="ai-chart-tam-bar">
            <strong>{level.value}</strong>
          </div>
        </div>
      ))}
      <p className="ai-chart-tam-note">
        TAM = marché total · SAM = segment accessible · SOM = part réaliste à 3 ans
      </p>
    </div>
  );
}

function ProblemScoresChart({
  rows,
  global,
}: {
  rows: { label: string; value: number }[];
  global: number;
}) {
  return (
    <div className="ai-chart-problem">
      {rows.map((row, index) => (
        <div
          className="ai-chart-problem-row"
          key={row.label}
          style={
            {
              "--prob-pct": `${(row.value || 0) * 10}%`,
              "--prob-delay": `${index * 60}ms`,
            } as CSSProperties
          }
        >
          <span>{row.label}</span>
          <div className="ai-chart-problem-track">
            <div className="ai-chart-problem-fill" />
          </div>
          <strong>{row.value}/10</strong>
        </div>
      ))}
      <div className="ai-chart-problem-global">
        Score problème global <strong>{global}/100</strong>
      </div>
    </div>
  );
}

const EXPLAINERS = [
  {
    id: "radar",
    title: "Radar des scores",
    body: "4 axes synthétisés par l'IA. Un polygone petit et déséquilibré = idée floue ou risquée. Cherche l'alignement clarté + demande avant de builder.",
  },
  {
    id: "signals",
    title: "Signaux communauté",
    body: "Chaque barre = un « oui » validé sur la page. Le paiement pèse le plus. « Je doute » force l'IA à challenger sans binaire oui/non.",
  },
  {
    id: "agents",
    title: "5 agents",
    body: "Investisseur, client, concurrent, analyste marché, mentor YC — chacun note sur 100. La viabilité globale est la moyenne de ces angles.",
  },
  {
    id: "tam",
    title: "TAM / SAM / SOM",
    body: "Estimation de marché par catégorie. Le SOM est ce qui compte : ta part réaliste, pas le fantasme du milliard d'adresse.",
  },
];

export function AiReviewCharts({ report, memory }: AiReviewChartsProps) {
  const challenge = (report.challenge ?? report.challenge_data ?? {}) as ChallengeData;
  const scores = (challenge.problem_scores ?? {}) as Record<string, unknown>;
  const agents = (challenge.agents ?? []) as { emoji: string; name: string; score: number }[];
  const tam = (challenge.tam_sam_som ?? {}) as { tam?: string; sam?: string; som?: string };
  const labels = (scores.labels ?? {}) as Record<string, string>;

  const problemRows = Object.entries(labels).map(([key, label]) => ({
    label,
    value: Number(scores[key]) || 0,
  }));

  const viability = report.viability_score ?? 0;
  const clarity = report.clarity_score ?? 0;
  const demand = report.demand_score ?? 0;
  const risk = report.risk_score ?? 0;

  return (
    <section className="ai-charts-panel" aria-labelledby="ai-charts-title">
      <div className="ai-charts-ambient" aria-hidden="true">
        <span className="ai-charts-orb ai-charts-orb--blue" />
        <span className="ai-charts-orb ai-charts-orb--purple" />
        <span className="ai-charts-orb ai-charts-orb--green" />
      </div>

      <header className="ai-charts-head">
        <div>
          <p className="ai-charts-eyebrow">Visualisation live</p>
          <h4 id="ai-charts-title">Tableau de bord graphique — lis les signaux en un coup d&apos;œil</h4>
        </div>
        <div className="ai-charts-stats-row">
          <AnimatedStat value={viability} label="Viabilité" suffix="/100" tone={scoreTone(viability)} delay={0} />
          <AnimatedStat value={clarity} label="Clarté" suffix="/100" tone={scoreTone(clarity)} delay={80} />
          <AnimatedStat value={demand} label="Demande" suffix="/100" tone={scoreTone(demand)} delay={160} />
          <AnimatedStat value={risk} label="Risque" suffix="/100" tone={scoreTone(risk, true)} delay={240} />
        </div>
      </header>

      <div className="ai-charts-grid">
        <article className="ai-chart-card ai-chart-card--radar">
          <h5>Radar IA</h5>
          <p className="ai-chart-card-desc">Forme globale de l&apos;idée — plus le polygone est grand et régulier, mieux c&apos;est.</p>
          <ScoreRadar viability={viability} clarity={clarity} demand={demand} risk={risk} />
        </article>

        <article className="ai-chart-card ai-chart-card--signals">
          <h5>Signaux de validation</h5>
          <p className="ai-chart-card-desc">
            {memory.comment_total} commentaire(s) en mémoire · barres = oui communauté sur chaque type.
          </p>
          <SignalBarChart snapshot={memory.signal_snapshot} />
        </article>

        <article className="ai-chart-card ai-chart-card--agents">
          <h5>Scores des 5 agents</h5>
          <p className="ai-chart-card-desc">Chaque agent attaque un angle différent — la barre montre sa sévérité.</p>
          <AgentScoreChart agents={agents} />
        </article>

        <article className="ai-chart-card ai-chart-card--tam">
          <h5>Entonnoir marché</h5>
          <p className="ai-chart-card-desc">Rétrécissement réaliste du marché adressable.</p>
          <TamFunnelChart tam={tam.tam ?? "—"} sam={tam.sam ?? "—"} som={tam.som ?? "—"} />
        </article>

        {problemRows.length > 0 ? (
          <article className="ai-chart-card ai-chart-card--problem span-2">
            <h5>Validation du problème</h5>
            <p className="ai-chart-card-desc">5 critères notés /10 — douleur, fréquence, urgence, budget, taille marché.</p>
            <ProblemScoresChart rows={problemRows} global={Number(scores.global) || 0} />
          </article>
        ) : null}
      </div>

      <div className="ai-charts-explainers">
        <p className="ai-charts-explainers-label">Comment lire ces graphiques</p>
        <div className="ai-charts-explainer-grid">
          {EXPLAINERS.map((item, index) => (
            <article
              className="ai-chart-explainer"
              key={item.id}
              style={{ "--exp-delay": `${index * 90}ms` } as CSSProperties}
            >
              <span className="ai-chart-explainer-num">0{index + 1}</span>
              <strong>{item.title}</strong>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
