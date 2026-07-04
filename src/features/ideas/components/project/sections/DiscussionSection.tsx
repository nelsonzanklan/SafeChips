import { useState } from "react";
import type { FormEvent } from "react";
import { DiscussionThread } from "@/features/ideas/components/project/DiscussionComment";
import { buildCommentTree } from "@/features/ideas/lib/buildCommentTree";
import { DISCUSSION_SECTION_KEY, filterDiscussionComments } from "@/features/ideas/lib/commentSections";
import { initials } from "@/shared/lib/utils";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { Item, User } from "@/shared/types";

type DiscussionSectionProps = {
  item: Item;
  user: User;
  submitComment: (event: FormEvent<HTMLFormElement>) => Promise<unknown>;
  voteComment: (commentId: number) => void;
  openConversation: (userId: number) => void;
};

export function DiscussionSection({
  item,
  user,
  submitComment,
  voteComment,
  openConversation,
}: DiscussionSectionProps) {
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const discussionComments = filterDiscussionComments(item.comments);
  const threads = buildCommentTree(discussionComments);

  async function handleTopSubmit(event: FormEvent<HTMLFormElement>) {
    const posted = await submitComment(event);
    if (!posted) return;
    event.currentTarget.reset();
    setReplyTo(null);
  }

  return (
    <section className="ph-discussion" id="comments">
      <form className="ph-discussion-composer" onSubmit={handleTopSubmit}>
        <span className="ph-comment-avatar">{initials(user)}</span>
        <div className="ph-discussion-composer-inner">
          <input type="hidden" name="mode" value="discussion" />
          <input type="hidden" name="section_key" value={DISCUSSION_SECTION_KEY} />
          <input
            name="body"
            required
            minLength={4}
            placeholder="What do you think?"
            autoComplete="off"
          />
        </div>
      </form>

      <div className="ph-discussion-list">
        {threads.length ? (
          threads.map((thread) => (
            <DiscussionThread
              key={thread.id}
              comment={thread}
              item={item}
              replyTo={replyTo}
              setReplyTo={setReplyTo}
              submitComment={submitComment}
              voteComment={voteComment}
              sectionKey={DISCUSSION_SECTION_KEY}
              openConversation={openConversation}
            />
          ))
        ) : (
          <EmptyState message="No comments yet. Start the discussion." />
        )}
      </div>
    </section>
  );
}
