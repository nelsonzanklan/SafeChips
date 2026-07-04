import { isSignalYes } from "@/features/ideas/lib/signalStance";
import { itemSignalEntries } from "@/features/ideas/lib/signalThreads";
import { WISHLIST_ROLE_IDS, type WishlistRoleId } from "@/features/ideas/lib/wishlistCatalog";
import type { Item, SignalEntry } from "@/shared/types";

export function wishlistEntries(item: Item, role?: WishlistRoleId | "all"): SignalEntry[] {
  const entries = itemSignalEntries(item).filter(
    (entry) => WISHLIST_ROLE_IDS.includes(entry.type as WishlistRoleId) && isSignalYes(entry.strength),
  );
  if (!role || role === "all") return entries;
  return entries.filter((entry) => entry.type === role);
}

export function wishlistStats(item: Item) {
  const yesEntries = wishlistEntries(item);
  const byRole = Object.fromEntries(
    WISHLIST_ROLE_IDS.map((id) => [id, yesEntries.filter((entry) => entry.type === id).length]),
  ) as Record<WishlistRoleId, number>;

  const testers = byRole.test;
  const payers = byRole.pay;
  const builders = byRole.cobuild + byRole.intro;
  const total = yesEntries.length;

  const readiness = Math.min(
    100,
    Math.round(testers * 12 + payers * 18 + byRole.interview * 8 + byRole.cobuild * 14 + byRole.intro * 10),
  );

  return {
    total,
    testers,
    payers,
    builders,
    interviews: byRole.interview,
    byRole,
    readiness: total > 0 ? Math.max(readiness, 18) : 0,
  };
}
