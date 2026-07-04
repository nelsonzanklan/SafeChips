import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { RankedItem } from "@/features/ideas/components/RankedItem";
import { useFlipList } from "@/features/home/hooks/useFlipList";
import { TOP_IDEAS_PAGE_SIZE } from "@/shared/lib/constants/home-nav";
import type { Item } from "@/shared/types";
import { EmptyState } from "@/shared/ui/EmptyState";

function sortByVotes(items: Item[]): Item[] {
  return [...items].sort(
    (a, b) => (b.project_votes || 0) - (a.project_votes || 0) || b.score - a.score,
  );
}

export function IdeaFeedList({ items, openProject, voteItem, paginate = false, animateRanks = false }) {
  const [page, setPage] = useState(1);
  const feedItems = useMemo(() => sortByVotes(items), [items]);

  const totalPages = Math.max(1, Math.ceil(feedItems.length / TOP_IDEAS_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visibleItems = useMemo(() => {
    if (!paginate) return feedItems;
    const start = (safePage - 1) * TOP_IDEAS_PAGE_SIZE;
    return feedItems.slice(start, start + TOP_IDEAS_PAGE_SIZE);
  }, [feedItems, paginate, safePage]);

  const rankOffset = paginate ? (safePage - 1) * TOP_IDEAS_PAGE_SIZE : 0;
  const setRowRef = useFlipList(animateRanks ? visibleItems.map((item) => item.id) : []);

  return (
    <section className="ph-list-block inner">
      <div className="ph-list">
        {visibleItems.length ? (
          visibleItems.map((item, index) => (
            <RankedItem
              key={item.id}
              item={item}
              rank={rankOffset + index + 1}
              openProject={openProject}
              voteItem={voteItem}
              rowRef={animateRanks ? setRowRef(item.id) : undefined}
            />
          ))
        ) : (
          <EmptyState message="Rien ici pour l'instant." />
        )}
      </div>
      {paginate && feedItems.length > TOP_IDEAS_PAGE_SIZE ? (
        <nav className="feed-pagination" aria-label="Pagination du top idées">
          <button
            className="feed-pagination-btn"
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            <ChevronLeft size={16} />
            Précédent
          </button>
          <div className="feed-pagination-pages">
            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1;
              return (
                <button
                  key={pageNumber}
                  className={`feed-pagination-page ${safePage === pageNumber ? "is-active" : ""}`}
                  type="button"
                  aria-current={safePage === pageNumber ? "page" : undefined}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              );
            })}
          </div>
          <button
            className="feed-pagination-btn"
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          >
            Suivant
            <ChevronRight size={16} />
          </button>
        </nav>
      ) : null}
    </section>
  );
}
