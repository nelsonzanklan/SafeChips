import { DiscussionPost } from "@/features/forum/components/DiscussionPost";
import type { Post } from "@/shared/types";

type ForumFeedProps = {
  posts: Post[];
  votePost: (id: number) => void;
  requireAuth?: () => boolean;
  onOpenThread?: (postId: number) => void;
};

export function ForumFeed({ posts, votePost, requireAuth, onOpenThread }: ForumFeedProps) {
  return (
    <div className="forum-feed is-compact">
      {posts.map((post) => (
        <DiscussionPost
          key={post.id}
          post={post}
          votePost={votePost}
          requireAuth={requireAuth}
          onOpenThread={onOpenThread}
          compact
        />
      ))}
    </div>
  );
}
