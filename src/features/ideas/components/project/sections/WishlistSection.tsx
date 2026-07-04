import { useMemo, useState } from "react";
import { Heart, Rocket, Sparkles, Users } from "lucide-react";
import { WishlistMemberRow } from "@/features/ideas/components/project/wishlist/WishlistMemberRow";
import { WishlistRoleCard } from "@/features/ideas/components/project/wishlist/WishlistRoleCard";
import {
  WISHLIST_ROLES,
  type WishlistRoleId,
} from "@/features/ideas/lib/wishlistCatalog";
import { wishlistEntries, wishlistStats } from "@/features/ideas/lib/wishlistStats";
import { EmptyState } from "@/shared/ui/EmptyState";
import { ENTITY_SECTION_COPY } from "@/features/needs/lib/entitySectionCopy";
import type { ItemEntityKind } from "@/shared/types/entity";
import type { Item, User } from "@/shared/types";

type WishlistFilter = "all" | WishlistRoleId;

type WishlistSectionProps = {
  item: Item;
  user?: User;
  openSignal: (itemId: number, type: string) => void;
  entityKind?: ItemEntityKind;
};

export function WishlistSection({ item, user, openSignal, entityKind = "idea" }: WishlistSectionProps) {
  const copy = ENTITY_SECTION_COPY[entityKind];
  const [filter, setFilter] = useState<WishlistFilter>("all");
  const stats = useMemo(() => wishlistStats(item), [item]);

  const entries = useMemo(() => wishlistEntries(item, filter), [item, filter]);

  const userRoles = useMemo(() => {
    if (!user) return new Set<string>();
    return new Set(
      wishlistEntries(item)
        .filter((entry) => entry.user_id === user.id)
        .map((entry) => entry.type),
    );
  }, [item, user]);

  function handleJoin(type: WishlistRoleId) {
    openSignal(item.id, type);
  }

  return (
    <section className="wishlist-shell" id="wishlist">
      <header className="wishlist-hero">
        <div className="wishlist-hero-bg" aria-hidden="true" />
        <div className="wishlist-hero-copy">
          <p className="wishlist-hero-eyebrow">{copy.wishlist.heroEyebrow}</p>
          <h3>
            {copy.wishlist.heroTitle(item.title)}
          </h3>
          <p>{copy.wishlist.heroLead}</p>
        </div>
        <div className="wishlist-hero-stats">
          <div className="wishlist-hero-stat">
            <Users size={18} aria-hidden="true" />
            <strong>{stats.total}</strong>
            <span>participants</span>
          </div>
          <div className="wishlist-hero-stat is-accent">
            <Rocket size={18} aria-hidden="true" />
            <strong>{stats.readiness}%</strong>
            <span>élan launch</span>
          </div>
          <div className="wishlist-hero-stat">
            <Heart size={18} aria-hidden="true" />
            <strong>{stats.payers}</strong>
            <span>prêts à payer</span>
          </div>
        </div>
      </header>

      <div className="wishlist-launch-meter" aria-label="Momentum de lancement">
        <div className="wishlist-launch-meter-head">
          <Sparkles size={16} aria-hidden="true" />
          <span>Momentum wishlist</span>
          <strong>{stats.readiness}%</strong>
        </div>
        <div className="wishlist-launch-meter-track">
          <span style={{ width: `${stats.readiness}%` }} />
        </div>
        <p>
          {stats.total === 0
            ? "Recrute ta première vague — 5 testeurs + 2 intentions payantes = signal fort pour lancer."
            : `${stats.testers} testeur${stats.testers > 1 ? "s" : ""} · ${stats.payers} paiement${stats.payers > 1 ? "s" : ""} · ${stats.interviews} interview${stats.interviews > 1 ? "s" : ""} · ${stats.builders} co-build / intro`}
        </p>
      </div>

      <div className="wishlist-roles-grid">
        {WISHLIST_ROLES.map((role, index) => (
          <WishlistRoleCard
            key={role.id}
            item={item}
            roleId={role.id}
            index={index}
            onJoin={handleJoin}
          />
        ))}
      </div>

      {user && userRoles.size > 0 ? (
        <p className="wishlist-user-note">
          Tu participes déjà en tant que{" "}
          {[...userRoles]
            .map((id) => WISHLIST_ROLES.find((role) => role.id === id)?.label.toLowerCase())
            .filter(Boolean)
            .join(", ")}
          .
        </p>
      ) : null}

      <div className="wishlist-feed-shell">
        <header className="wishlist-feed-head">
          <div>
            <h4>Participants inscrits</h4>
            <p>Personnes engagées pour le lancement — commentaires et conditions inclus.</p>
          </div>
          <div className="wishlist-feed-filters" role="tablist" aria-label="Filtrer les participants">
            <button
              type="button"
              role="tab"
              aria-selected={filter === "all"}
              className={filter === "all" ? "is-active" : ""}
              onClick={() => setFilter("all")}
            >
              Tous ({stats.total})
            </button>
            {WISHLIST_ROLES.map((role) => {
              const count = stats.byRole[role.id];
              if (count === 0) return null;
              return (
                <button
                  key={role.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === role.id}
                  className={filter === role.id ? "is-active" : ""}
                  onClick={() => setFilter(role.id)}
                >
                  {role.label.split(" ")[0]} ({count})
                </button>
              );
            })}
          </div>
        </header>

        {entries.length > 0 ? (
          <div className="wishlist-feed">
            {entries.map((entry, index) => (
              <WishlistMemberRow key={`${entry.type}-${entry.user_id}-${index}`} entry={entry} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState message="Personne sur la wishlist pour l'instant. Sois le premier à t'engager pour le lancement." />
        )}
      </div>

      <footer className="wishlist-foot">
        <Rocket size={16} aria-hidden="true" />
        <p>
          La wishlist n&apos;est pas un like — c&apos;est un engagement. Chaque inscription aide le fondateur à
          décider quand lancer et avec quelle promesse.
        </p>
      </footer>
    </section>
  );
}
