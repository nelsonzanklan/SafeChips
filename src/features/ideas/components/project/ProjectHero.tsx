import { ChevronUp } from "lucide-react";
import { projectClarity } from "@/features/ideas/lib/projectMetrics";
import { initials } from "@/shared/lib/utils";
import type { Item } from "@/shared/types";

export function ProjectHero({ item, rank, voteItem }) {
  const creator = item.creator || {};
  const clarity = projectClarity(item);
  const votes = item.project_votes || 0;
  const clarityTone = clarity >= 70 ? "high" : clarity >= 45 ? "mid" : "low";

  return (
    <header className="project-hero">
      <div className="project-hero-main">
        <div className="project-icon-lg" aria-hidden="true">
          {item.title.slice(0, 1).toUpperCase()}
        </div>
        <div className="project-hero-copy">
          <span className="project-status-badge">En validation</span>
          <h1>{item.title}</h1>
          <p className="project-tagline">{item.summary}</p>
          <div className="project-hero-meta">
            <span className="project-creator-chip">
              <span className="avatar xs">{initials(creator)}</span>
              {creator.name || "Créateur"}
            </span>
            <span>{votes} vote{votes > 1 ? "s" : ""}</span>
            <span>#{rank || "—"} au classement</span>
            {creator.followers ? <span>{creator.followers} abonnés</span> : null}
          </div>
        </div>
      </div>

      <div className="project-hero-actions">
        <div className={`project-clarity ${clarityTone}`} title="Clarté de l'idée">
          <svg viewBox="0 0 36 36" className="project-clarity-ring" aria-hidden="true">
            <path
              className="project-clarity-bg"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className="project-clarity-fill"
              strokeDasharray={`${clarity}, 100`}
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <div className="project-clarity-text">
            <strong>{clarity}%</strong>
            <span>Clarté</span>
          </div>
        </div>
        <button
          className={`project-upvote ${item.has_voted ? "is-active" : ""}`}
          type="button"
          onClick={() => voteItem(item.id)}
        >
          <ChevronUp size={22} strokeWidth={2.5} />
          <strong>{votes}</strong>
          <span>{item.has_voted ? "Voté" : "Upvote"}</span>
        </button>
      </div>
    </header>
  );
}
