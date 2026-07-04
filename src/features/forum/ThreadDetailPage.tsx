import { useMemo } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, ArrowBigUp, Send } from "lucide-react";
import { ForumSubNav } from "@/features/forum/components/ForumSubNav";
import { forumKindMeta } from "@/features/forum/lib/forumKinds";
import type { Post, User } from "@/shared/types";
import { initials, timeAgo } from "@/shared/lib/utils";
import { EmptyState } from "@/shared/ui/EmptyState";

type ThreadDetailProps = {
  post: Post | null;
  user?: User | null;
  votePost: (id: number) => void;
  submitPostReply: (postId: number, body: string) => void;
  requireAuth: () => boolean;
  navigate: (view: string) => void;
  openProject?: (id: number) => void;
};

export function ThreadDetail({
  post,
  user,
  votePost,
  submitPostReply,
  requireAuth,
  navigate,
  openProject,
}: ThreadDetailProps) {
  const kind = post ? forumKindMeta(post.kind) : null;
  const KindIcon = kind?.icon;
  const voted = (post?.my_vote || 0) > 0;
  const replies = useMemo(() => post?.replies || [], [post?.replies]);

  function handleVote() {
    if (!post || (requireAuth && !requireAuth())) return;
    votePost(post.id);
  }

  function handleReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!post || !requireAuth()) return;
    const body = (event.currentTarget.elements.namedItem("body") as HTMLInputElement)?.value?.trim();
    if (!body) return;
    submitPostReply(post.id, body);
    event.currentTarget.reset();
  }

  if (!post) {
    return (
      <div className="forum-page">
        <EmptyState message="Discussion introuvable." />
        <button className="forum-thread-back" type="button" onClick={() => navigate("discussions")}>
          <ArrowLeft size={16} />
          Retour au forum
        </button>
      </div>
    );
  }

  return (
    <div className="forum-page">
      <header className="forum-thread-header">
        <button className="forum-thread-back" type="button" onClick={() => navigate("discussions")}>
          <ArrowLeft size={16} />
          Discussions
        </button>
        <ForumSubNav active="discussions" onNavigate={navigate} />
      </header>

      <article className="forum-thread-main">
        <div className="forum-post-vote-col">
          <button
            type="button"
            className={`forum-post-vote ${voted ? "is-active" : ""}`}
            aria-label={`Voter (${post.upvotes || 0})`}
            onClick={handleVote}
          >
            <ArrowBigUp size={24} strokeWidth={voted ? 0 : 1.75} fill={voted ? "currentColor" : "none"} />
            <strong>{post.upvotes || 0}</strong>
          </button>
        </div>

        <div className="forum-thread-content">
          <header className="forum-post-meta">
            {kind && KindIcon ? (
              <span className={`forum-post-kind tone-${kind.tone}`}>
                <KindIcon size={12} strokeWidth={2} />
                {kind.label}
              </span>
            ) : null}
            <span className="forum-post-author">
              <span className="forum-post-avatar">{initials(post.user)}</span>
              @{post.user?.handle || "membre"}
            </span>
            <span className="forum-post-time">{timeAgo(post.created_at)}</span>
          </header>

          {post.item ? (
            <button type="button" className="forum-post-linked" onClick={() => openProject?.(post.item!.id)}>
              Lié à · {post.item.title}
            </button>
          ) : null}

          <h1 className="forum-thread-title">{post.body}</h1>

          <div className="forum-thread-replies-head">
            <strong>{replies.length}</strong>
            <span>{replies.length === 1 ? "réponse" : "réponses"}</span>
          </div>

          <div className="forum-thread-replies">
            {replies.map((reply) => (
              <div className="forum-reply forum-reply-thread" key={reply.id}>
                <span className="forum-post-avatar sm">{initials(reply.user ?? { name: reply.handle })}</span>
                <div className="forum-reply-bubble">
                  <div className="forum-reply-meta">
                    <strong>@{reply.handle || reply.user?.handle}</strong>
                    <span>{timeAgo(reply.created_at)}</span>
                  </div>
                  <p>{reply.body}</p>
                </div>
              </div>
            ))}
          </div>

          <form className="forum-thread-compose" onSubmit={handleReply}>
            <span className="forum-composer-avatar">{initials(user)}</span>
            <input name="body" placeholder={user ? "Ajouter une réponse…" : "Connecte-toi pour répondre"} disabled={!user} required />
            <button type="submit" aria-label="Envoyer" disabled={!user}>
              <Send size={16} />
            </button>
          </form>
        </div>
      </article>
    </div>
  );
}
