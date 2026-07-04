import { useMemo, useState } from "react";
import { MapPin, MessageCircle, Search, UserPlus } from "lucide-react";
import { initials } from "@/shared/lib/utils";
import type { User } from "@/shared/types";

const ROLES = ["all", "founder", "developer", "designer", "marketer"] as const;

type NetworkProps = {
  people: User[];
  user?: User | null;
  followUser: (id: number) => void;
  openConversation: (id: number) => void;
};

export function Network({ people, user, followUser, openConversation }: NetworkProps) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<string>("all");

  const filtered = useMemo(() => {
    return people.filter((person) => {
      if (person.id === user?.id) return false;
      if (role !== "all" && person.role?.toLowerCase() !== role) return false;
      if (!query.trim()) return true;
      const hay = `${person.name} ${person.handle} ${person.headline} ${person.bio}`.toLowerCase();
      return hay.includes(query.toLowerCase());
    });
  }, [people, user?.id, role, query]);

  return (
    <div className="xp-page network-page">
      <header className="xp-hero compact">
        <div className="xp-hero-icon">
          <UserPlus size={22} strokeWidth={1.75} />
        </div>
        <div>
          <p className="xp-eyebrow">Réseau</p>
          <h1>Builders</h1>
          <p className="xp-lead">{filtered.length} profils à explorer</p>
        </div>
      </header>

      <div className="network-toolbar">
        <label className="network-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nom, skill, bio…"
          />
        </label>
        <div className="xp-filter-row">
          {ROLES.map((r) => (
            <button
              key={r}
              type="button"
              className={`xp-filter-pill ${role === r ? "is-active" : ""}`}
              onClick={() => setRole(r)}
            >
              {r === "all" ? "Tous" : r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="network-grid">
        {filtered.map((person) => (
          <article className="network-card" key={person.id}>
            <span className="network-avatar">{initials(person)}</span>
            <div className="network-card-main">
              <strong>{person.name}</strong>
              <span className="network-handle">@{person.handle}</span>
              <p>{person.headline || person.role}</p>
              {person.location ? (
                <span className="network-meta">
                  <MapPin size={12} />
                  {person.location}
                </span>
              ) : null}
            </div>
            <div className="forum-person-actions">
              <button className="forum-text-action" type="button" onClick={() => followUser(person.id)}>
                {person.is_following ? "Abonné" : "Suivre"}
              </button>
              <button className="forum-text-action is-primary" type="button" onClick={() => openConversation(person.id)}>
                <MessageCircle size={14} />
                Message
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
