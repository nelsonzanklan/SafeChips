import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { SimilarHonestPanel } from "@/features/ideas/components/project/alternatives/SimilarHonestPanel";
import { SimilarToolCard } from "@/features/ideas/components/project/alternatives/SimilarToolCard";
import { ProjectSection } from "@/features/ideas/components/project/ProjectSection";
import {
  filterSimilarTools,
  resolveSimilarLandscape,
  resolveSimilarTools,
  type SimilarToolFilter,
} from "@/features/ideas/lib/similarTools";
import { NeedSolutionProposals } from "@/features/needs/components/NeedSolutionProposals";
import { ENTITY_SECTION_COPY } from "@/features/needs/lib/entitySectionCopy";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { Item, User } from "@/shared/types";

const FILTERS: { id: SimilarToolFilter; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "leaders", label: "Leaders" },
  { id: "manual", label: "Manuels" },
];

type NeedSolutionsSectionProps = {
  item: Item;
  user: User;
  submitNeedProposal: (event: FormEvent<HTMLFormElement>, itemId: number) => Promise<void>;
};

export function NeedSolutionsSection({ item, user, submitNeedProposal }: NeedSolutionsSectionProps) {
  const proposals = item.need_solutions?.proposals ?? [];
  const [filter, setFilter] = useState<SimilarToolFilter>("all");
  const landscape = useMemo(() => resolveSimilarLandscape(item), [item]);
  const tools = useMemo(() => resolveSimilarTools(item), [item]);
  const filtered = useMemo(() => filterSimilarTools(tools, filter), [tools, filter]);
  const marketCopy = ENTITY_SECTION_COPY.need.alternatives;

  return (
    <div className="need-solutions-stack" id="need-solutions">
      <NeedSolutionProposals
        proposals={proposals}
        user={user}
        onSubmit={(event) => submitNeedProposal(event, item.id)}
      />

      <ProjectSection id="need-market" title={marketCopy.title} eyebrow={marketCopy.eyebrow}>
        <div className="similar-tools-shell similar-tools-shell--embedded">
          <SimilarHonestPanel landscape={landscape} />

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

          {filtered.length > 0 ? (
            <div className="similar-tools-grid">
              {filtered.map((tool, index) => (
                <SimilarToolCard key={tool.id} tool={tool} index={index} ideaTitle={item.title} />
              ))}
            </div>
          ) : (
            <EmptyState message="Aucun outil dans ce filtre." />
          )}
        </div>
      </ProjectSection>
    </div>
  );
}
