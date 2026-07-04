import { DiscussionPost } from "@/features/forum/components/DiscussionPost";
import { RankedItem } from "@/features/ideas/components/RankedItem";
import { initials } from "@/shared/lib/utils";
import { EmptyState } from "@/shared/ui/EmptyState";

export function Profile({ user, items, posts, openSubmit, navigate, openProject, voteItem, votePost, openForumThread }) {
  const myItems = items.filter((item) => item.creator_id === user.id);
  const activity = posts.filter((post) => post.user_id === user.id).slice(0, 3);
  return (
    <>
      <section className="linkedin-profile">
        <div className="profile-cover" />
        <div className="profile-body">
          <span className="avatar profile-avatar">{initials(user)}</span>
          <div className="profile-topline">
            <div>
              <h1>{user.name || "SafeChips"}</h1>
              <p>{user.headline || user.role || ""}</p>
              <small>{user.location || "Paris"} - {user.website || "safechips.local"}</small>
            </div>
            <div className="profile-actions">
              <button className="primary-button" type="button" onClick={openSubmit}>Submit idea</button>
              <button className="secondary-button" type="button" onClick={() => navigate("inbox")}>Messages</button>
            </div>
          </div>
          <div className="profile-stats">
            <span><strong>{user.followers || 0}</strong> followers</span>
            <span><strong>{user.following || 0}</strong> following</span>
            <span><strong>{myItems.length}</strong> ideas</span>
          </div>
        </div>
      </section>
      <section className="profile-grid">
        <article className="detail-card">
          <h2>About</h2>
          <p>{user.bio || "Builder on SafeChips."}</p>
        </article>
        <article className="detail-card">
          <h2>Ideas and needs</h2>
          <div className="mini-feed">
            {myItems.length ? myItems.map((item, index) => <RankedItem key={item.id} item={item} rank={index + 1} openProject={openProject} voteItem={voteItem} />) : <EmptyState message="No ideas yet." />}
          </div>
        </article>
        <article className="detail-card">
          <h2>Recent activity</h2>
          <div className="mini-feed">
            {activity.length
              ? activity.map((post) => (
                  <DiscussionPost key={post.id} post={post} votePost={votePost} onOpenThread={openForumThread} compact />
                ))
              : <EmptyState message="No activity yet." />}
          </div>
        </article>
      </section>
    </>
  );
}
