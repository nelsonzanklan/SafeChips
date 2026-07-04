import { useMemo } from "react";
import { ChevronUp, MessageCircle } from "lucide-react";
import { initials, pickRandom, shortText } from "@/shared/lib/utils";

function TrendingThreadRow({ post, votePost }) {
  const upvotes = post.upvotes || 0;
  const replies = post.reply_count || 0;
  const voted = (post.my_vote || 0) > 0;

  return (
    <article className="thread-row">
      <div className="thread-row-main">
        <small>p/{post.kind || "general"}</small>
        <strong>{shortText(post.body, 56)}</strong>
      </div>
      <div className="thread-row-actions">
        <div className="forum-stat-btn thread-stat-btn" aria-label={`${replies} réponses`}>
          <MessageCircle size={12} strokeWidth={1.75} />
          <strong>{replies}</strong>
        </div>
        <button
          className={`forum-stat-btn thread-stat-btn forum-upvote ${voted ? "is-active" : ""}`}
          type="button"
          aria-label={`Upvote (${upvotes})`}
          onClick={() => votePost(post.id)}
        >
          <ChevronUp size={14} strokeWidth={2.5} />
          <strong>{upvotes}</strong>
        </button>
      </div>
    </article>
  );
}

export function RightRail({ posts, people, user, navigate, followUser, votePost }) {
  const peopleKey = people.map((person) => person.id).join(",");
  const suggestedIds = useMemo(() => {
    const candidates = people.filter((person) => person.id !== user?.id);
    return pickRandom(candidates, 3).map((person) => person.id);
  }, [peopleKey, user?.id]);

  const suggestedBuilders = suggestedIds
    .map((id) => people.find((person) => person.id === id))
    .filter(Boolean);

  return (
    <aside className="right-rail">
      <section className="right-block right-block-threads">
        <h2>Trending Forum Threads</h2>
        {posts.slice(0, 3).map((post) => (
          <TrendingThreadRow key={post.id} post={post} votePost={votePost} />
        ))}
        <button className="secondary-button thread-view-all" type="button" onClick={() => navigate("discussions")}>
          View all
        </button>
      </section>
      <section className="right-block">
        <h2>Builders to follow</h2>
        {suggestedBuilders.map((person) => (
          <article className="person-mini" key={person.id}>
            <span className="avatar">{initials(person)}</span>
            <div>
              <strong>{person.name}</strong>
              <small>@{person.handle}</small>
            </div>
            <button className="mini-button" type="button" onClick={() => followUser(person.id)}>
              {person.is_following ? "Following" : "Follow"}
            </button>
          </article>
        ))}
      </section>
    </aside>
  );
}
