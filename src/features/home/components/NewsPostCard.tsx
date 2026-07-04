import { ChevronUp, ExternalLink, Heart, MessageCircle } from "lucide-react";
import { initials, newsImageFallback, timeAgo } from "@/shared/lib/utils";
import { ExpandableText } from "@/shared/ui/ExpandableText";

export function NewsPostCard({ post, commentsOpen, onToggleComments, onLike, onReply, requireAuth }) {
  const isLive = Boolean(post.is_live && post.external_url);
  const liked = post.my_vote > 0;
  const imageSrc = post.image_url || newsImageFallback(post.category);
  const commentCount = post.reply_count || 0;
  const likeCount = post.upvotes || 0;

  return (
    <article className={`news-post${isLive ? " is-live" : ""}`}>
      <div className="news-post-media">
        <img src={imageSrc} alt="" loading="lazy" decoding="async" />
        <span className="news-post-cat">{post.category}</span>
        {isLive && <span className="news-post-live">Live</span>}
      </div>
      <div className="news-post-body">
        <header className="news-post-author">
          <span className="news-source-avatar">{(post.source || "N").slice(0, 1)}</span>
          <div className="news-post-author-text">
            <strong>{post.source || "SafeChips"}</strong>
            <span>{timeAgo(post.created_at)}</span>
          </div>
        </header>
        {isLive ? (
          <h2 className="news-post-title">
            <a href={post.external_url} target="_blank" rel="noopener noreferrer">
              {post.title}
            </a>
          </h2>
        ) : (
          <h2 className="news-post-title">{post.title}</h2>
        )}
        <p className="news-post-excerpt">{post.excerpt}</p>
        <ExpandableText text={post.body} className="news-post-description" maxLines={3} />
        <footer className="news-post-bar">
          {isLive ? (
            <a
              className="news-action news-action--external"
              href={post.external_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={20} strokeWidth={1.75} />
              <span>Lire la source</span>
              {likeCount > 0 && <span className="news-action-count">{likeCount}</span>}
            </a>
          ) : (
            <>
              <button
                className={`news-action like ${liked ? "is-active" : ""}`}
                type="button"
                aria-label={`J'aime (${likeCount})`}
                aria-pressed={liked}
                onClick={onLike}
              >
                <Heart size={22} strokeWidth={liked ? 0 : 1.75} fill={liked ? "currentColor" : "none"} />
                {likeCount > 0 && <span className="news-action-count">{likeCount}</span>}
              </button>
              <button
                className={`news-action comment ${commentsOpen ? "is-active" : ""}`}
                type="button"
                aria-label={`Commentaires (${commentCount})`}
                aria-expanded={commentsOpen}
                onClick={onToggleComments}
              >
                <MessageCircle size={22} strokeWidth={1.75} />
                {commentCount > 0 && <span className="news-action-count">{commentCount}</span>}
              </button>
            </>
          )}
        </footer>
        {!isLive && (
        <div className={`news-post-thread ${commentsOpen ? "is-open" : ""}`}>
          <div className="news-post-thread-inner">
            {(post.replies || []).map((reply) => (
              <div className="news-thread-item" key={reply.id}>
                <span className="avatar sm">{initials(reply)}</span>
                <div className="news-thread-bubble">
                  <strong>@{reply.handle}</strong>
                  <p>{reply.body}</p>
                </div>
              </div>
            ))}
            <form
              className="news-compose"
              onSubmit={(e) => {
                e.preventDefault();
                if (!requireAuth()) return;
                const body = e.currentTarget.body.value.trim();
                if (!body) return;
                onReply(body);
                e.currentTarget.reset();
              }}
            >
              <input name="body" placeholder="Ajouter un commentaire..." autoComplete="off" required />
              <button type="submit" aria-label="Envoyer">
                <ChevronUp size={20} />
              </button>
            </form>
          </div>
        </div>
        )}
      </div>
    </article>
  );
}
