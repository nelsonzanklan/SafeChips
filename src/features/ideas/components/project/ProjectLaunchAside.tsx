import { Bookmark, ChevronLeft, ChevronRight, ChevronUp, MessageCircle, Share2, UserPlus } from "lucide-react";
import type { ItemEntityKind } from "@/shared/types/entity";
import type { Item } from "@/shared/types";

type ProjectLaunchAsideProps = {
  item: Item;
  rank: number;
  prevItem: Item | null;
  nextItem: Item | null;
  voteItem: (id: number) => void;
  followUser: (id: number) => void;
  openConversation: (id: number) => void;
  openProject: (id: number) => void;
  onShowDiscussion: () => void;
  entityKind?: ItemEntityKind;
};

export function ProjectLaunchAside({
  item,
  rank,
  prevItem,
  nextItem,
  voteItem,
  followUser,
  openConversation,
  openProject,
  onShowDiscussion,
  entityKind = "idea",
}: ProjectLaunchAsideProps) {
  const creator = item.creator || {};
  const votes = item.project_votes || 0;
  const followers = creator.followers || 0;
  const rankLabel = rank > 0 ? `#${rank}` : "—";
  const isNeed = entityKind === "need";
  const prevLabel = prevItem
    ? isNeed
      ? `Besoin précédent : ${prevItem.title}`
      : `Idée précédente : ${prevItem.title}`
    : isNeed
      ? "Pas de besoin précédent"
      : "Pas d'idée précédente";
  const nextLabel = nextItem
    ? isNeed
      ? `Besoin suivant : ${nextItem.title}`
      : `Idée suivante : ${nextItem.title}`
    : isNeed
      ? "Pas de besoin suivant"
      : "Pas d'idée suivante";

  return (
    <aside className="ph-launch-aside">
      <div className="ph-launch-card">
        <div className="ph-launch-rank">
          <div className="ph-launch-rank-row">
            <div>
              <strong>{rankLabel}</strong>
              <span>{isNeed ? "parmi les besoins" : "Classement"}</span>
            </div>
            <div className="ph-launch-rank-nav">
              <button
                type="button"
                className="ph-launch-rank-arrow"
                disabled={!prevItem}
                aria-label={prevLabel}
                title={prevItem?.title}
                onClick={() => prevItem && openProject(prevItem.id)}
              >
                <ChevronLeft size={16} strokeWidth={2.25} />
              </button>
              <button
                type="button"
                className="ph-launch-rank-arrow"
                disabled={!nextItem}
                aria-label={nextLabel}
                title={nextItem?.title}
                onClick={() => nextItem && openProject(nextItem.id)}
              >
                <ChevronRight size={16} strokeWidth={2.25} />
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`ph-launch-upvote ${item.has_voted ? "is-active" : ""}`}
          onClick={() => voteItem(item.id)}
        >
          <ChevronUp size={22} strokeWidth={2.5} />
          <span>
            {isNeed
              ? `${votes} soutien${votes > 1 ? "s" : ""}`
              : `Upvote · ${votes} point${votes > 1 ? "s" : ""}`}
          </span>
        </button>

        <ul className="ph-launch-actions">
          <li>
            <button type="button" onClick={() => followUser(creator.id)}>
              <UserPlus size={16} />
              {isNeed ? `Suivre @${creator.handle || "porteur"}` : `Suivre ${item.title}`}
            </button>
          </li>
          <li>
            <button type="button" onClick={onShowDiscussion}>
              <MessageCircle size={16} />
              {isNeed ? "Commenter" : "Discussion"}
            </button>
          </li>
          <li>
            <button type="button" aria-label="Ajouter à une collection">
              <Bookmark size={16} />
              Collection
            </button>
          </li>
          <li>
            <button type="button" aria-label="Partager">
              <Share2 size={16} />
              Partager
            </button>
          </li>
        </ul>
      </div>

      <div className="ph-launch-meta">
        <h3>{item.title}</h3>
        <p>
          {item.category || "General"} · {isNeed ? "Besoin ouvert" : "En validation"}
          <br />
          {followers} follower{followers > 1 ? "s" : ""}
        </p>
        <button type="button" className="ph-launch-contact" onClick={() => openConversation(creator.id)}>
          Contacter @{creator.handle || "creator"}
        </button>
      </div>
    </aside>
  );
}
