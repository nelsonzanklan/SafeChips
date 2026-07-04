import { initials, shortText } from "@/shared/lib/utils";
import { ForumPageShell } from "@/features/forum/components/ForumPageShell";
import type { Item, User } from "@/shared/types";

type CofounderMatchingProps = {
  people: User[];
  items: Item[];
  user?: User | null;
  filter: { role: string; skill: string };
  setFilter: (f: { role: string; skill: string }) => void;
  followUser: (id: number) => void;
  openConversation: (id: number) => void;
  navigate: (view: string) => void;
  openProject: (id: number) => void;
};

export function CofounderMatching({
  people,
  items,
  user,
  filter,
  setFilter,
  followUser,
  openConversation,
  navigate,
  openProject,
}: CofounderMatchingProps) {
  const openRoles = items.filter(
    (i) =>
      i.looking_for?.toLowerCase().includes("cofound") ||
      i.looking_for?.toLowerCase().includes("co-found") ||
      i.looking_for?.toLowerCase().includes("co-fondateur"),
  );

  const filtered = people.filter((person) => {
    if (person.id === user?.id) return false;
    if (filter.role !== "all" && person.role?.toLowerCase() !== filter.role.toLowerCase()) return false;
    if (filter.skill && !`${person.headline} ${person.bio}`.toLowerCase().includes(filter.skill.toLowerCase())) return false;
    return true;
  });

  return (
    <ForumPageShell
      activeTab="cofounder"
      navigate={navigate}
      title="Co-founder Matching"
      lead="Trouve un profil complémentaire ou une idée qui cherche un co-fondateur."
    >
      <div className="forum-cofounder-layout">
        <aside className="forum-cofounder-aside">
          <div className="forum-cofounder-aside-card">
            <h2>Filtres</h2>
            <label>
              Rôle
              <select value={filter.role} onChange={(e) => setFilter({ ...filter, role: e.target.value })}>
                <option value="all">Tous</option>
                <option value="founder">Founder</option>
                <option value="developer">Developer</option>
                <option value="designer">Designer</option>
                <option value="marketer">Marketer</option>
              </select>
            </label>
            <label>
              Compétence
              <input
                value={filter.skill}
                onChange={(e) => setFilter({ ...filter, skill: e.target.value })}
                placeholder="React, IA, growth…"
              />
            </label>
          </div>

          {openRoles.length > 0 ? (
            <div className="forum-cofounder-roles">
              <h3>{openRoles.length} idées cherchent un co-fondateur</h3>
              <ul>
                {openRoles.slice(0, 5).map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => openProject(item.id)}>
                      <strong>{item.title}</strong>
                      <span>{shortText(item.looking_for || item.summary, 80)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>

        <div className="forum-cofounder-grid">
          {filtered.map((person) => (
            <article className="forum-cofounder-card" key={person.id}>
              <span className="forum-cofounder-avatar">{initials(person)}</span>
              <div className="forum-cofounder-copy">
                <h3>{person.name}</h3>
                <p className="forum-cofounder-headline">{person.headline || person.role}</p>
                <p className="forum-cofounder-bio">{shortText(person.bio, 160)}</p>
                <div className="forum-cofounder-tags">
                  <span>{person.role || "Builder"}</span>
                  {person.location ? <span>{person.location}</span> : null}
                  {person.followers ? <span>{person.followers} abonnés</span> : null}
                </div>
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
      </div>
    </ForumPageShell>
  );
}
