import type { MouseEvent } from "react";
import { ArrowBigUp, MessageCircle } from "lucide-react";
import { forumKindMeta } from "@/features/forum/lib/forumKinds";
import type { Post } from "@/shared/types";
import { initials, timeAgo } from "@/shared/lib/utils";
import { ExpandableText } from "@/shared/ui/ExpandableText";

type DiscussionPostProps = {
  post: Post;
  votePost: (id: number) => void;
  requireAuth?: () => boolean;
  openProject?: (id: number) => void;
  onOpenThread?: (postId: number) => void;
  compact?: boolean;
};

export function DiscussionPost({
  post,
  votePost,
  requireAuth,
  openProject,
  onOpenThread,
  compact,
}: DiscussionPostProps) {
  const kind = forumKindMeta(post.kind);
  const KindIcon = kind.icon;
  const upvotes = post.upvotes || 0;
  const replies = post.reply_count || 0;
  const voted = (post.my_vote || 0) > 0;

  function handleVote(event: MouseEvent) {
    event.stopPropagation();
    if (requireAuth && !requireAuth()) return;
    votePost(post.id);
  }

  function openThread() {
    onOpenThread?.(post.id);
  }

  function handleLinked(event: MouseEvent) {
    event.stopPropagation();
    openProject?.(post.item!.id);
  }

  return (
    <article
      className={`forum-post ${compact ? "is-compact" : ""} ${onOpenThread ? "is-clickable" : ""}`}
      onClick={onOpenThread ? openThread : undefined}
      onKeyDown={
        onOpenThread
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openThread();
              }
            }
          : undefined
      }
      role={onOpenThread ? "button" : undefined}
      tabIndex={onOpenThread ? 0 : undefined}
    >
      <div className="forum-post-vote-col">
        <button
          type="button"
          className={`forum-post-vote ${voted ? "is-active" : ""}`}
          aria-label={`Voter (${upvotes})`}
          aria-pressed={voted}
          onClick={handleVote}
        >
          <ArrowBigUp size={22} strokeWidth={voted ? 0 : 1.75} fill={voted ? "currentColor" : "none"} />
          <strong>{upvotes}</strong>
        </button>
      </div>

      <div className="forum-post-body">
        <header className="forum-post-meta">
          <span className={`forum-post-kind tone-${kind.tone}`}>
            <KindIcon size={12} strokeWidth={2} />
            {kind.label}
          </span>
          <span className="forum-post-author">
            <span className="forum-post-avatar">{initials(post.user)}</span>
            @{post.user?.handle || "membre"}
          </span>
          <span className="forum-post-time">{timeAgo(post.created_at)}</span>
        </header>

        {post.item ? (
          <button type="button" className="forum-post-linked" onClick={handleLinked}>
            Lié à · {post.item.title}
          </button>
        ) : null}

        <ExpandableText text={post.body} className="forum-post-text" maxLines={compact ? 2 : 3} />

        <footer className="forum-post-bar">
          <button
            type="button"
            className="forum-post-action"
            onClick={(e) => {
              e.stopPropagation();
              openThread();
            }}
          >
            <MessageCircle size={18} strokeWidth={1.75} />
            <span>{replies}</span>
            <span className="forum-post-action-label">{replies === 1 ? "réponse" : "réponses"}</span>
          </button>
        </footer>
      </div>
    </article>
  );
}
