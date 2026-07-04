import { RankedItem } from "@/features/ideas/components/RankedItem";
import { EmptyState } from "@/shared/ui/EmptyState";

export function ListView({ kind, items, openProject, voteItem }) {
  return (
    <section className="ph-list-block">
      <div className="ph-section-head">
        <div>
          <p className="eyebrow">{kind === "idea" ? "Idées" : "Besoins"}</p>
          <h1>{kind === "idea" ? "Idées à construire" : "Besoins à résoudre"}</h1>
        </div>
      </div>
      <div className="ph-list">
        {items.length ? (
          items.map((item, index) => (
            <RankedItem key={item.id} item={item} rank={index + 1} openProject={openProject} voteItem={voteItem} />
          ))
        ) : (
          <EmptyState message={kind === "idea" ? "Aucune idée pour l'instant." : "Aucun besoin pour l'instant."} />
        )}
      </div>
    </section>
  );
}
