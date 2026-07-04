import { Users } from "lucide-react";
import { initials, shortText } from "@/shared/lib/utils";
import { ForumPageShell } from "@/features/forum/components/ForumPageShell";
import type { User } from "@/shared/types";

type ForumLeaderboardProps = {
  people: User[];
  user?: User | null;
  followUser: (id: number) => void;
  openConversation: (id: number) => void;
  navigate: (view: string) => void;
};

export function ForumLeaderboard({ people, user, followUser, openConversation, navigate }: ForumLeaderboardProps) {
  const ranked = [...people]
    .filter((person) => person.id !== user?.id)
    .sort((a, b) => (b.followers || 0) - (a.followers || 0))
    .map((person, index) => ({ ...person, rank: index + 1 }));

  const podium = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  return (
    <ForumPageShell
      activeTab="forum-leaderboard"
      navigate={navigate}
      title="Classement"
      lead="Les membres les plus suivis et actifs de la communauté."
    >
      {podium.length > 0 ? (
        <div className="forum-podium">
          {podium.map((person) => (
            <article
              key={person.id}
              className={`forum-podium-card rank-${person.rank}`}
            >
              <span className="forum-podium-rank">{person.rank}</span>
              <span className="forum-podium-avatar">{initials(person)}</span>
              <strong>{person.name}</strong>
              <small>@{person.handle}</small>
              <span className="forum-podium-stat">
                <Users size={14} />
                {person.followers || 0}
              </span>
            </article>
          ))}
        </div>
      ) : null}

      <div className="forum-leaderboard-list">
        {rest.map((person) => (
          <article className="forum-leaderboard-row" key={person.id}>
            <span className="forum-leaderboard-rank">{person.rank}</span>
            <span className="forum-leaderboard-avatar">{initials(person)}</span>
            <div className="forum-leaderboard-main">
              <strong>{person.name}</strong>
              <small>@{person.handle}</small>
              <p>{shortText(person.headline || person.bio, 100)}</p>
            </div>
            <div className="forum-leaderboard-stat">
              <Users size={14} />
              {person.followers || 0}
            </div>
            <div className="forum-person-actions">
              <button className="forum-text-action" type="button" onClick={() => followUser(person.id)}>
                {person.is_following ? "Abonné" : "Suivre"}
              </button>
              <button className="forum-text-action is-primary" type="button" onClick={() => openConversation(person.id)}>
                Message
              </button>
            </div>
          </article>
        ))}
      </div>
    </ForumPageShell>
  );
}
