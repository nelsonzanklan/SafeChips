import { ArrowRight } from "lucide-react";
import { wishlistRoleDef, type WishlistRoleId } from "@/features/ideas/lib/wishlistCatalog";
import { signalsForType } from "@/features/ideas/lib/signalThreads";
import { isSignalYes } from "@/features/ideas/lib/signalStance";
import { initials } from "@/shared/lib/utils";
import type { Item } from "@/shared/types";

type WishlistRoleCardProps = {
  item: Item;
  roleId: WishlistRoleId;
  index: number;
  onJoin: (type: WishlistRoleId) => void;
};

export function WishlistRoleCard({ item, roleId, index, onJoin }: WishlistRoleCardProps) {
  const role = wishlistRoleDef(roleId);
  const Icon = role.icon;
  const supporters = signalsForType(item, roleId).filter((entry) => isSignalYes(entry.strength));
  const preview = supporters.slice(0, 4);

  return (
    <button
      type="button"
      className={`wishlist-role-card is-${role.tone}`}
      style={{ "--wishlist-delay": `${index * 50}ms` } as React.CSSProperties}
      onClick={() => onJoin(roleId)}
    >
      <div className="wishlist-role-card-top">
        <span className="wishlist-role-icon" aria-hidden="true">
          <Icon size={20} strokeWidth={2.25} />
        </span>
        <span className="wishlist-role-count">
          <strong>{supporters.length}</strong>
          <span>inscrit{supporters.length > 1 ? "s" : ""}</span>
        </span>
      </div>
      <h4>{role.label}</h4>
      <p>{role.hint}</p>
      <span className="wishlist-role-launch">{role.launchCopy}</span>
      {preview.length > 0 ? (
        <div className="wishlist-role-avatars" aria-hidden="true">
          {preview.map((entry, i) => (
            <span key={`${entry.user_id}-${i}`} className="wishlist-role-avatar">
              {initials({ name: entry.name, handle: entry.handle, avatar: entry.avatar })}
            </span>
          ))}
          {supporters.length > preview.length ? (
            <span className="wishlist-role-avatar is-more">+{supporters.length - preview.length}</span>
          ) : null}
        </div>
      ) : (
        <span className="wishlist-role-empty">Sois le premier</span>
      )}
      <span className="wishlist-role-cta">
        Rejoindre <ArrowRight size={14} strokeWidth={2.5} aria-hidden="true" />
      </span>
    </button>
  );
}
