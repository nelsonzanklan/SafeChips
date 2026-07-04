import { useState } from "react";
import { ChevronUp, MessageCircle, Tag } from "lucide-react";
import type { OpenProjectOptions } from "@/features/ideas/lib/projectTabs";
import { initials, shortText } from "@/shared/lib/utils";
import type { Item } from "@/shared/types";

function makerNote(item: Item): string {
  const creatorId = item.creator?.id;
  const fromCreator = item.comments?.find(
    (comment) => comment.user?.id === creatorId || (comment as { user_id?: number }).user_id === creatorId
  );
  if (fromCreator?.body) return fromCreator.body;
  if (item.looking_for?.trim()) return item.looking_for.trim();
  if (item.problem?.trim()) return item.problem.trim();
  return item.summary;
}

function buildTags(item: Item): string {
  const parts = [item.category, item.target ? shortText(item.target, 32) : "", item.kind === "idea" ? "Idée" : "Besoin"].filter(
    Boolean
  );
  return parts.join(" · ");
}

type RankedItemProps = {
  item: Item;
  rank: number;
  openProject: (id: number, options?: OpenProjectOptions) => void | Promise<void>;
  voteItem: (id: number) => void | Promise<void>;
  rowRef?: React.Ref<HTMLElement>;
};

export function RankedItem({ item, rank, openProject, voteItem, rowRef }: RankedItemProps) {
  const comments = item.comment_count || item.comments?.length || 0;
  const creator = item.creator;
  const note = makerNote(item);
  const [votePulse, setVotePulse] = useState(false);

  return (
    <article ref={rowRef} className={`ph-product-row ${votePulse ? "is-vote-pulse" : ""}`}>
      <div className="product-icon sm" aria-hidden="true">
        {item.title.slice(0, 1).toUpperCase()}
      </div>
      <div className="ph-product-main">
        <h2>
          <button
            className="ph-product-title-btn"
            type="button"
            onClick={() => void openProject(item.id)}
          >
            <span className="ph-rank">{rank}.</span> {item.title}
          </button>
        </h2>
        <p className="ph-product-desc">{item.summary}</p>
        <p className="ph-product-tags">
          <Tag size={13} strokeWidth={2} aria-hidden="true" />
          <span>{buildTags(item)}</span>
        </p>
        {creator ? (
          <div className="ph-maker-line">
            <span className="avatar xs">{initials(creator)}</span>
            <p>
              <strong>{creator.name}</strong> {shortText(note, 96)}
            </p>
          </div>
        ) : null}
      </div>
      <div className="ph-product-actions">
        <button
          className="ph-stat-btn"
          type="button"
          aria-label={`Voir les commentaires de ${item.title}`}
          onClick={() => void openProject(item.id, { tab: "discussion" })}
        >
          <MessageCircle size={18} strokeWidth={1.75} />
          <strong>{comments}</strong>
        </button>
        <button
          className={`ph-stat-btn ph-upvote ${item.has_voted ? "is-active" : ""}`}
          type="button"
          aria-label="Voter"
          onClick={(event) => {
            event.stopPropagation();
            setVotePulse(true);
            window.setTimeout(() => setVotePulse(false), 550);
            void voteItem(item.id);
          }}
        >
          <ChevronUp size={20} strokeWidth={2.5} />
          <strong>{item.project_votes || 0}</strong>
        </button>
      </div>
    </article>
  );
}
