import { wishlistRoleDef, type WishlistRoleId } from "@/features/ideas/lib/wishlistCatalog";
import { initials, shortText } from "@/shared/lib/utils";
import type { SignalEntry } from "@/shared/types";

type WishlistMemberRowProps = {
  entry: SignalEntry;
  index: number;
};

function formatWhen(created?: string): string {
  if (!created) return "";
  const date = new Date(created);
  if (Number.isNaN(date.getTime())) return "";
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / 86400000);
  if (days < 1) return "Aujourd'hui";
  if (days === 1) return "Hier";
  if (days < 14) return `Il y a ${days} j`;
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export function WishlistMemberRow({ entry, index }: WishlistMemberRowProps) {
  const role = wishlistRoleDef(entry.type as WishlistRoleId);
  const Icon = role.icon;
  const name = entry.name || entry.handle || "Membre";
  const when = formatWhen(entry.created_at);

  return (
    <article
      className={`wishlist-member-row is-${role.tone}`}
      style={{ "--wishlist-delay": `${index * 35}ms` } as React.CSSProperties}
    >
      <span className="wishlist-member-avatar">{initials({ name: entry.name, handle: entry.handle, avatar: entry.avatar })}</span>
      <div className="wishlist-member-body">
        <header>
          <strong>{name}</strong>
          {entry.handle ? <span>@{entry.handle}</span> : null}
          {when ? <time>{when}</time> : null}
        </header>
        <p>{shortText(entry.note || "Prêt à participer au lancement.", 160)}</p>
        {entry.type === "pay" && entry.price ? (
          <span className="wishlist-member-price">{entry.price}</span>
        ) : null}
      </div>
      <span className={`wishlist-member-badge is-${role.tone}`}>
        <Icon size={13} strokeWidth={2.25} aria-hidden="true" />
        {role.label}
      </span>
    </article>
  );
}
