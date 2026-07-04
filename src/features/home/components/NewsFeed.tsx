import { NewsPostCard } from "@/features/home/components/NewsPostCard";
import { EmptyState } from "@/shared/ui/EmptyState";

export function NewsFeed({ posts, newsLoadState = "ready", newsLoadError, expandedId, setExpandedId, votePost, submitPostReply, requireAuth }) {
  if (newsLoadState === "loading") {
    return <EmptyState message="Chargement des actualités innovation…" />;
  }
  if (newsLoadState === "error") {
    return (
      <EmptyState
        message={
          newsLoadError ||
          "Actualités indisponibles. Redémarre le serveur (python3 server.py) et vérifie NEWS_API_KEY dans .env."
        }
      />
    );
  }
  if (!posts.length) return <EmptyState message="Aucune actualité pour ces filtres." />;
  return (
    <div className="news-feed">
      {posts.map((post) => (
        <NewsPostCard
          key={post.id}
          post={post}
          commentsOpen={expandedId === post.id}
          onToggleComments={() => setExpandedId(expandedId === post.id ? null : post.id)}
          onLike={() => { if (requireAuth()) votePost(post.id); }}
          onReply={(body) => submitPostReply(post.id, body)}
          requireAuth={requireAuth}
        />
      ))}
    </div>
  );
}
