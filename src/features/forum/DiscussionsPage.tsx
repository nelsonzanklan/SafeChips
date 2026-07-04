import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { DiscussionPost } from "@/features/forum/components/DiscussionPost";
import { ForumComposer } from "@/features/forum/components/ForumComposer";
import { ForumPageShell } from "@/features/forum/components/ForumPageShell";
import { FORUM_KINDS, isForumPost, sortForumPosts, type ForumSort } from "@/features/forum/lib/forumKinds";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { Post, User } from "@/shared/types";

type DiscussionsProps = {
  posts: Post[];
  user?: User | null;
  peopleCount: number;
  submitPost: (event: FormEvent<HTMLFormElement>) => void;
  votePost: (id: number) => void;
  requireAuth: () => boolean;
  navigate: (view: string) => void;
  openForumThread: (postId: number) => void;
  openProject?: (id: number) => void;
};

export function Discussions({
  posts,
  user,
  peopleCount,
  submitPost,
  votePost,
  requireAuth,
  navigate,
  openForumThread,
  openProject,
}: DiscussionsProps) {
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [sort, setSort] = useState<ForumSort>("hot");

  const forumPosts = useMemo(() => posts.filter(isForumPost), [posts]);

  const filtered = useMemo(() => {
    const base = kindFilter === "all" ? forumPosts : forumPosts.filter((p) => p.kind === kindFilter);
    return sortForumPosts(base, sort);
  }, [forumPosts, kindFilter, sort]);

  const stats = useMemo(
    () => ({
      posts: forumPosts.length,
      replies: forumPosts.reduce((a, p) => a + (p.reply_count || 0), 0),
      members: peopleCount,
    }),
    [forumPosts, peopleCount],
  );

  return (
    <ForumPageShell
      activeTab="discussions"
      navigate={navigate}
      stats={stats}
      title="Forum"
      lead="Posez des questions, partagez vos avancées et obtenez des retours avant de construire."
    >
      <ForumComposer user={user} onSubmit={submitPost} requireAuth={requireAuth} />

      <div className="forum-toolbar">
        <div className="forum-filter-pills" role="group" aria-label="Filtrer par type">
          <button
            type="button"
            className={kindFilter === "all" ? "is-active" : ""}
            onClick={() => setKindFilter("all")}
          >
            Tout
          </button>
          {FORUM_KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              className={`tone-${k.tone} ${kindFilter === k.id ? "is-active" : ""}`}
              onClick={() => setKindFilter(k.id)}
            >
              {k.label}
            </button>
          ))}
        </div>
        <div className="forum-sort">
          <button type="button" className={sort === "hot" ? "is-active" : ""} onClick={() => setSort("hot")}>
            Populaire
          </button>
          <button type="button" className={sort === "new" ? "is-active" : ""} onClick={() => setSort("new")}>
            Récent
          </button>
        </div>
      </div>

      <div className="forum-feed">
        {filtered.length ? (
          filtered.map((post) => (
            <DiscussionPost
              key={post.id}
              post={post}
              votePost={votePost}
              requireAuth={requireAuth}
              openProject={openProject}
              onOpenThread={openForumThread}
            />
          ))
        ) : (
          <EmptyState message="Aucune discussion pour ce filtre. Lance la première conversation." />
        )}
      </div>
    </ForumPageShell>
  );
}
