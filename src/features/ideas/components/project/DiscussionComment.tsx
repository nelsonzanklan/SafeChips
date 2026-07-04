import { useState } from "react";
import type { FormEvent } from "react";
import { ChevronUp, Flag, MessageCircle, Share2 } from "lucide-react";
import type { ThreadComment } from "@/features/ideas/lib/buildCommentTree";
import { formatCommentBody } from "@/features/ideas/lib/formatCommentBody";
import { initials, timeAgo } from "@/shared/lib/utils";
import type { Item } from "@/shared/types";

type ThreadProps = {
  comment: ThreadComment;
  item: Item;
  replyTo: number | null;
  setReplyTo: (id: number | null) => void;
  submitComment: (event: FormEvent<HTMLFormElement>) => void;
  voteComment: (commentId: number) => void;
  sectionKey?: string;
  openConversation?: (userId: number) => void;
};

export function DiscussionThread(props: ThreadProps) {
  return (
    <div className="ph-thread-block" data-test={`thread-${props.comment.id}`}>
      <CommentThreadNode {...props} depth={0} />
    </div>
  );
}

type CommentThreadNodeProps = ThreadProps & {
  depth: number;
};

function CommentThreadNode({ comment, depth, ...props }: CommentThreadNodeProps) {
  const [collapsed, setCollapsed] = useState(false);
  const hasReplies = comment.replies.length > 0;
  const isRoot = depth === 0;

  const body = (
    <>
      <CommentNode
        {...props}
        comment={comment}
        depth={depth}
        hasReplies={hasReplies}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((value) => !value)}
        hasSpine={false}
      />
      {hasReplies && !collapsed ? (
        <div className="ph-thread-children">
          {comment.replies.map((reply) => (
            <CommentThreadNode key={reply.id} {...props} comment={reply} depth={depth + 1} />
          ))}
        </div>
      ) : null}
    </>
  );

  return (
    <div className={`ph-thread-node ${isRoot ? "is-root" : "is-reply"} ${hasReplies && !collapsed ? "is-expanded" : ""}`}>
      {isRoot ? <div className="ph-thread-conversation">{body}</div> : body}
    </div>
  );
}

type CommentNodeProps = ThreadProps & {
  depth: number;
  hasReplies?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  hasSpine?: boolean;
};

function CommentNode({
  comment,
  item,
  replyTo,
  setReplyTo,
  submitComment,
  voteComment,
  sectionKey = "",
  openConversation,
  hasReplies = false,
  collapsed = false,
  onToggleCollapse,
  hasSpine,
}: CommentNodeProps) {
  const [draft, setDraft] = useState("");
  const creatorId = item.creator?.id;
  const authorId = comment.user_id ?? comment.user?.id;
  const isMaker = Boolean(creatorId && authorId === creatorId);
  const isReplyOpen = replyTo === comment.id;
  const displayName = comment.name || comment.handle || "Utilisateur";
  const resolvedSectionKey = sectionKey || comment.section_key || "";

  function handleReplySubmit(event: FormEvent<HTMLFormElement>) {
    submitComment(event);
    setDraft("");
    setReplyTo(null);
  }

  return (
    <article className={`ph-comment ${hasReplies ? "ph-comment--has-branch" : ""}`}>
      <div className="ph-comment-rail">
        <div className="ph-comment-avatar-row">
          {hasReplies && onToggleCollapse ? (
            <button
              type="button"
              className="ph-thread-collapse ph-thread-collapse--rail"
              aria-label={collapsed ? "Développer les réponses" : "Réduire les réponses"}
              onClick={onToggleCollapse}
            >
              {collapsed ? "+" : "−"}
            </button>
          ) : null}
          <span className="ph-comment-avatar">{initials(comment)}</span>
        </div>
        {hasSpine ? <span className="ph-comment-spine" aria-hidden="true" /> : null}
      </div>

      <div className="ph-comment-main">
        <div className="ph-comment-head">
          <strong className="ph-comment-name">{displayName}</strong>
          {isMaker ? (
            <>
              <span className="ph-comment-tag">{item.title}</span>
              <span className="ph-comment-maker">Maker</span>
            </>
          ) : comment.user?.role ? (
            <span className="ph-comment-tag muted">{comment.user.role}</span>
          ) : null}
        </div>

        <p className="ph-comment-body">{formatCommentBody(comment.body)}</p>

        <div className="ph-comment-foot">
          <button
            type="button"
            className={`ph-comment-action ${comment.has_voted ? "is-active" : ""}`}
            onClick={() => voteComment(comment.id)}
          >
            <ChevronUp size={15} strokeWidth={2.25} />
            Upvote ({comment.upvotes || 0})
          </button>
          <button
            type="button"
            className={`ph-comment-action ${isReplyOpen ? "is-active" : ""}`}
            onClick={() => setReplyTo(isReplyOpen ? null : comment.id)}
          >
            Répondre
          </button>
          {openConversation && authorId ? (
            <button type="button" className="ph-comment-action" onClick={() => openConversation(authorId)}>
              <MessageCircle size={14} strokeWidth={2} />
              Message
            </button>
          ) : null}
          <button type="button" className="ph-comment-action">
            <Flag size={14} strokeWidth={2} />
            Report
          </button>
          <button type="button" className="ph-comment-action">
            <Share2 size={14} strokeWidth={2} />
            Share
          </button>
          <span className="ph-comment-time">{timeAgo(comment.created_at)}</span>
        </div>

        {isReplyOpen ? (
          <form className="ph-comment-reply-box" onSubmit={handleReplySubmit}>
            <input type="hidden" name="parent_id" value={comment.id} />
            <input type="hidden" name="mode" value="discussion" />
            <input type="hidden" name="section_key" value={resolvedSectionKey} />
            <textarea
              name="body"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={`Répondre à @${comment.handle || "user"}…`}
              required
              minLength={4}
              rows={2}
              autoFocus
            />
            <div className="ph-comment-reply-actions">
              <button type="button" className="ph-comment-reply-cancel" onClick={() => setReplyTo(null)}>
                Annuler
              </button>
              <button type="submit" className="ph-comment-reply-post">
                Publier
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </article>
  );
}
