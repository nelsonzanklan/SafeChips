import { useState } from "react";
import type { FormEvent } from "react";
import { MessageCircle, Send } from "lucide-react";
import { DiscussionThread } from "@/features/ideas/components/project/DiscussionComment";
import { buildCommentTree } from "@/features/ideas/lib/buildCommentTree";
import { filterSectionComments } from "@/features/ideas/lib/commentSections";
import type { Item, User } from "@/shared/types";

type SectionCommentsProps = {
  item: Item;
  user: User;
  sectionKey: string;
  sectionLabel: string;
  submitComment: (event: FormEvent<HTMLFormElement>) => Promise<unknown>;
  voteComment: (commentId: number) => void;
  openConversation: (userId: number) => void;
  onPosted?: () => void;
};

export function sectionCommentCount(item: Item, sectionKey: string): number {
  return filterSectionComments(item.comments, sectionKey).length;
}

type SectionCommentTriggerProps = {
  count: number;
  open: boolean;
  onToggle: () => void;
};

export function SectionCommentTrigger({ count, open, onToggle }: SectionCommentTriggerProps) {
  return (
    <button
      type="button"
      className={`section-comment-trigger ${open ? "is-open" : ""}`}
      aria-expanded={open}
      aria-label={count > 0 ? `${count} commentaire${count > 1 ? "s" : ""}` : "Commenter"}
      onClick={onToggle}
    >
      <MessageCircle size={17} strokeWidth={2} />
      {count > 0 ? <span className="section-comment-count">{count}</span> : null}
    </button>
  );
}

export function SectionCommentsPanel({
  item,
  sectionKey,
  sectionLabel,
  submitComment,
  voteComment,
  openConversation,
  onPosted,
}: SectionCommentsProps) {
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const sectionComments = filterSectionComments(item.comments, sectionKey);
  const threads = buildCommentTree(sectionComments);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const posted = await submitComment(event);
    if (!posted) return;
    event.currentTarget.reset();
    setReplyTo(null);
    onPosted?.();
  }

  return (
    <div className="section-comments-panel" id={`comments-${sectionKey}`}>
      <div className="section-comments-zone">
        <form className="section-comments-composer" onSubmit={handleSubmit}>
          <input type="hidden" name="mode" value="discussion" />
          <input type="hidden" name="section_key" value={sectionKey} />
          <input
            name="body"
            required
            minLength={4}
            placeholder="Écrire quelque chose…"
            autoComplete="off"
          />
          <button type="submit" className="section-comments-send" aria-label="Envoyer">
            <Send size={16} strokeWidth={2.25} />
          </button>
        </form>

        {threads.length > 0 ? (
          <div className="ph-discussion-list section-comments-list">
            {threads.map((thread) => (
              <DiscussionThread
                key={thread.id}
                comment={thread}
                item={item}
                replyTo={replyTo}
                setReplyTo={setReplyTo}
                submitComment={submitComment}
                voteComment={voteComment}
                sectionKey={sectionKey}
                openConversation={openConversation}
              />
            ))}
          </div>
        ) : (
          <p className="section-comments-empty">Aucun commentaire sur cette section pour l&apos;instant.</p>
        )}
      </div>
    </div>
  );
}
