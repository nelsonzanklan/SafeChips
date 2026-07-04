import type { CSSProperties } from "react";
import { ArrowUpRight, ExternalLink, Scale, Skull, Sparkles, Target } from "lucide-react";
import type { SimilarTool } from "@/features/ideas/lib/similarTools";

const TYPE_LABELS: Record<string, string> = {
  saas: "SaaS",
  ai: "IA",
  manual: "Manuel",
  platform: "Plateforme",
};

const TIER_LABELS: Record<string, string> = {
  giant: "Géant du marché",
  leader: "Leader",
  niche: "Niche",
  manual: "Manuel",
};

type SimilarToolCardProps = {
  tool: SimilarTool;
  index: number;
  ideaTitle: string;
};

export function SimilarToolCard({ tool, index, ideaTitle }: SimilarToolCardProps) {
  return (
    <article
      className={`similar-tool-card ${tool.unwinnableHeadOn ? "is-giant" : ""} tier-${tool.tier}`}
      style={{ "--card-delay": `${index * 70}ms` } as CSSProperties}
    >
      <div className="similar-tool-card-glow" aria-hidden="true" />

      {tool.tier === "giant" ? (
        <div className="similar-tool-giant-banner">
          <Skull size={14} aria-hidden="true" />
          Impossible à battre en frontal — pivote sur un segment
        </div>
      ) : null}

      <div className="similar-tool-top">
        <div className="similar-tool-media">
          <img
            className="similar-tool-image"
            src={tool.imageUrl}
            alt=""
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget;
              img.onerror = null;
              img.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(tool.name)}&size=128&background=1d1d1f&color=fff&bold=true`;
            }}
          />
          <div className="similar-tool-similarity" aria-label={`Chevauchement ${tool.similarity}%`}>
            <svg className="similar-tool-ring" viewBox="0 0 44 44" aria-hidden="true">
              <circle className="similar-tool-ring-bg" cx="22" cy="22" r="18" />
              <circle
                className="similar-tool-ring-fill"
                cx="22"
                cy="22"
                r="18"
                style={
                  {
                    "--ring-offset": `${113 - (tool.similarity / 100) * 113}`,
                  } as CSSProperties
                }
              />
            </svg>
            <strong>{tool.similarity}%</strong>
          </div>
        </div>

        <div className="similar-tool-intro">
          <header className="similar-tool-head">
            <div>
              <h3>{tool.name}</h3>
              <div className="similar-tool-badges">
                <span className={`similar-tool-tier is-${tool.tier}`}>{TIER_LABELS[tool.tier]}</span>
                <span className={`similar-tool-type is-${tool.type}`}>{TYPE_LABELS[tool.type]}</span>
                {tool.pricing ? <span className="similar-tool-price">{tool.pricing}</span> : null}
              </div>
            </div>
            {tool.url ? (
              <a
                className="similar-tool-visit"
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink size={14} />
                Site officiel
                <ArrowUpRight size={13} />
              </a>
            ) : null}
          </header>

          <p className="similar-tool-description">{tool.description}</p>
          <p className="similar-tool-verdict">{tool.honestVerdict}</p>
        </div>
      </div>

      <div className="similar-tool-compare">
        <div className="similar-tool-compare-col is-same">
          <h4>
            <Scale size={15} strokeWidth={2.25} aria-hidden="true" />
            Pourquoi c&apos;est la même chose
          </h4>
          <p>{tool.whySame}</p>
        </div>

        <div className="similar-tool-compare-col is-them">
          <h4>
            <Skull size={15} strokeWidth={2.25} aria-hidden="true" />
            Pourquoi {tool.name} gagne (et pas toi en frontal)
          </h4>
          <p>{tool.whyTheyWin}</p>
        </div>

        <div className="similar-tool-compare-col is-pivot">
          <h4>
            <Target size={15} strokeWidth={2.25} aria-hidden="true" />
            Où jouer à la place
          </h4>
          <p>{tool.whyYouWin}</p>
          <ul className="similar-tool-pivot-hints">
            {tool.pivotHints.map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ul>
        </div>
      </div>

      <footer className="similar-tool-foot">
        {tool.url ? (
          <a className="similar-tool-link" href={tool.url} target="_blank" rel="noopener noreferrer">
            <Sparkles size={13} />
            Voir {tool.name} — le vrai produit
            <ArrowUpRight size={13} />
          </a>
        ) : (
          <span className="similar-tool-link is-muted">Alternative comportementale (pas de site)</span>
        )}
      </footer>
    </article>
  );
}
