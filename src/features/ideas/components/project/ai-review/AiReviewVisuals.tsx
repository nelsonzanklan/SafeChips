import type { CSSProperties, ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function AiReveal({ children, className = "", delay = 0 }: RevealProps) {
  return (
    <div
      className={`ai-reveal ${className}`.trim()}
      style={{ "--ai-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

type ViabilityGaugeProps = {
  score: number;
  tone: string;
  label?: string;
  sublabel?: string;
};

export function ViabilityGauge({ score, tone, label = "Viabilité", sublabel }: ViabilityGaugeProps) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <div className={`viability-gauge ${tone}`} aria-label={`${label} ${safeScore} sur 100`}>
      <svg className="viability-gauge-svg" viewBox="0 0 100 100" aria-hidden="true">
        <circle className="viability-gauge-bg" cx="50" cy="50" r={radius} />
        <circle
          className="viability-gauge-fill"
          cx="50"
          cy="50"
          r={radius}
          style={
            {
              "--gauge-circumference": circumference,
              "--gauge-offset": offset,
            } as CSSProperties
          }
        />
      </svg>
      <div className="viability-gauge-center">
        <strong>{safeScore}</strong>
        <span>{label}</span>
        {sublabel ? <small>{sublabel}</small> : null}
      </div>
    </div>
  );
}

type AnimatedScoreBarProps = {
  label: string;
  value: number;
  delay?: number;
};

export function AnimatedScoreBar({ label, value, delay = 0 }: AnimatedScoreBarProps) {
  const pct = Math.max(0, Math.min(100, (value || 0) * 10));
  return (
    <div className="score-bar-row ai-score-row" style={{ "--ai-delay": `${delay}ms` } as CSSProperties}>
      <span>{label}</span>
      <div className="score-bar-track">
        <div className="score-bar-fill ai-score-fill" style={{ "--score-pct": `${pct}%` } as CSSProperties} />
      </div>
      <strong>{value}/10</strong>
    </div>
  );
}
