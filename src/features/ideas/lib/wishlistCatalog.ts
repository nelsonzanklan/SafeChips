import type { LucideIcon } from "lucide-react";
import { CreditCard, FlaskConical, Handshake, Phone, UserPlus } from "lucide-react";
import { SIGNAL_HINTS, SIGNAL_LABELS } from "@/shared/lib/constants/signals";

export type WishlistRoleId = "test" | "pay" | "interview" | "cobuild" | "intro";

export type WishlistRoleDef = {
  id: WishlistRoleId;
  label: string;
  hint: string;
  icon: LucideIcon;
  tone: "brand" | "success" | "warm" | "purple" | "neutral";
  launchCopy: string;
};

export const WISHLIST_ROLES: WishlistRoleDef[] = [
  {
    id: "test",
    label: SIGNAL_LABELS.test,
    hint: SIGNAL_HINTS.test,
    icon: FlaskConical,
    tone: "success",
    launchCopy: "Beta testeur — première vague au lancement",
  },
  {
    id: "pay",
    label: SIGNAL_LABELS.pay,
    hint: SIGNAL_HINTS.pay,
    icon: CreditCard,
    tone: "warm",
    launchCopy: "Early adopter payant — prêt à encaisser jour J",
  },
  {
    id: "interview",
    label: SIGNAL_LABELS.interview,
    hint: SIGNAL_HINTS.interview,
    icon: Phone,
    tone: "brand",
    launchCopy: "Feedback fondateur — 15 min avant / après launch",
  },
  {
    id: "cobuild",
    label: SIGNAL_LABELS.cobuild,
    hint: SIGNAL_HINTS.cobuild,
    icon: Handshake,
    tone: "purple",
    launchCopy: "Co-construction — design, code, GTM, ops",
  },
  {
    id: "intro",
    label: SIGNAL_LABELS.intro,
    hint: SIGNAL_HINTS.intro,
    icon: UserPlus,
    tone: "neutral",
    launchCopy: "Intro réseau — ouvre des portes vers l'ICP",
  },
];

export const WISHLIST_ROLE_IDS = WISHLIST_ROLES.map((role) => role.id);

export function wishlistRoleDef(id: WishlistRoleId): WishlistRoleDef {
  return WISHLIST_ROLES.find((role) => role.id === id) ?? WISHLIST_ROLES[0];
}
