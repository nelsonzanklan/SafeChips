import { useMemo, useState } from "react";
import { Crown, Search, Skull, Target } from "lucide-react";
import { SimilarHonestPanel } from "@/features/ideas/components/project/alternatives/SimilarHonestPanel";
import { SimilarToolCard } from "@/features/ideas/components/project/alternatives/SimilarToolCard";
import { RankedItem } from "@/features/ideas/components/RankedItem";
import { ProjectSection } from "@/features/ideas/components/project/ProjectSection";
import {
  filterSimilarTools,
  resolveSimilarLandscape,
  resolveSimilarTools,
  similarToolStats,
  type SimilarToolFilter,
} from "@/features/ideas/lib/similarTools";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { Item } from "@/shared/types";

type AlternativesSectionProps = {
  item: Item;
  alternatives: Item[];
  openProject: (id: number, options?: import("@/features/ideas/lib/projectTabs").OpenProjectOptions) => Promise<void>;
  voteItem: (id: number) => void;
};

const FILTERS: { id: SimilarToolFilter; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "giants", label: "Géants" },
  { id: "leaders", label: "Leaders" },
  { id: "manual", label: "Manuels" },
];

export function AlternativesSection({ item, alternatives, openProject, voteItem }: AlternativesSectionProps) {
  const [filter, setFilter] = useState<SimilarToolFilter>("all");
  const landscape = useMemo(() => resolveSimilarLandscape(item), [item]);
  const tools = useMemo(() => resolveSimilarTools(item), [item]);
  const filtered = useMemo(() => filterSimilarTools(tools, filter), [tools, filter]);
  const stats = useMemo(() => similarToolStats(tools), [tools]);

  return (
    <ProjectSection id="alternatives" title="Outils similaires" eyebrow="Vrais leaders du marché — pas de faux espoir">
      <div className="similar-tools-shell">
        <header className="similar-tools-hero">
          <div className="similar-tools-hero-bg" aria-hidden="true" />
          <div className="similar-tools-hero-copy">
            <h3>Les vrais outils qui existent déjà face à <em>{item.title}</em></h3>
            <p>
              ChatGPT, Cursor, Shopify… ce ne sont pas des « concurrents locaux » — ce sont des géants.
              On te montre pourquoi tu ne les bats pas en frontal, et quels segments tu peux viser à la place.
            </p>
          </div>
          <div className="similar-tools-stats">
            <div className="similar-tools-stat">
              <Crown size={18} aria-hidden="true" />
              <strong>{stats.giants}</strong>
              <span>géants</span>
            </div>
            <div className="similar-tools-stat is-warn">
              <Skull size={18} aria-hidden="true" />
              <strong>{stats.unwinnable}</strong>
              <span>frontal perdu</span>
            </div>
            <div className="similar-tools-stat">
              <Target size={18} aria-hidden="true" />
              <strong>{landscape.segmentPivots.length}</strong>
              <span>pivots possibles</span>
            </div>
          </div>
        </header>

        <SimilarHonestPanel landscape={landscape} />

        <div className="similar-tools-you">
          <span className="similar-tools-you-label">Ton idée (position actuelle)</span>
          <div className="similar-tools-you-card">
            <strong>{item.title}</strong>
            <p>{item.summary}</p>
            <span>{item.category} · {item.target ? item.target.slice(0, 48) : "Cible à préciser"}</span>
          </div>
        </div>

        <div className="similar-tools-toolbar">
          <div className="similar-tools-filters" role="tablist" aria-label="Filtrer les outils">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                className={filter === f.id ? "is-active" : ""}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="similar-tools-count">
            <Search size={14} aria-hidden="true" />
            {filtered.length} outil{filtered.length > 1 ? "s" : ""} réel{filtered.length > 1 ? "s" : ""}
          </p>
        </div>

        {filtered.length > 0 ? (
          <div className="similar-tools-grid">
            {filtered.map((tool, index) => (
              <SimilarToolCard key={tool.id} tool={tool} index={index} ideaTitle={item.title} />
            ))}
          </div>
        ) : (
          <EmptyState message="Aucun outil dans ce filtre." />
        )}

        {alternatives.length > 0 ? (
          <section className="similar-safechips-block" aria-labelledby="similar-safechips-title">
            <header>
              <p className="similar-safechips-eyebrow">Sur SafeChips</p>
              <h4 id="similar-safechips-title">Autres idées postées (pas les géants du marché)</h4>
              <p>Projets communautaires proches — distinct des vrais outils établis ci-dessus.</p>
            </header>
            <div className="project-mini-list">
              {alternatives.map((candidate, index) => (
                <RankedItem
                  key={candidate.id}
                  item={candidate}
                  rank={index + 1}
                  openProject={openProject}
                  voteItem={voteItem}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </ProjectSection>
  );
}
