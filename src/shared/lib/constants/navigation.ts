import {
  Bot,
  Handshake,
  Home as HomeIcon,
  Lightbulb,
  MessageCircle,
  MessagesSquare,
  Rocket,
  Sparkles,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItemId =
  | "home"
  | "projects"
  | "needs"
  | "trending"
  | "network"
  | "inbox"
  | "ai"
  | "discussions"
  | "cofounder"
  | "forum-leaderboard";

export type NavItem = [NavItemId, string, LucideIcon];

export const NAV_ITEMS: NavItem[] = [
  ["home", "Accueil", HomeIcon],
  ["projects", "Idées", Lightbulb],
  ["needs", "Besoins", Sparkles],
  ["trending", "Trending", TrendingUp],
  ["network", "Réseau", Users],
  ["inbox", "Messages", MessageCircle],
  ["ai", "AI Lab", Bot],
];

export const FORUM_VIEWS = ["discussions", "cofounder", "forum-leaderboard"] as const;

export type ForumViewId = (typeof FORUM_VIEWS)[number];

export const FORUM_MENU = [
  {
    id: "discussions" as const,
    title: "Forum",
    description: "Posez des questions, trouvez du support et connectez-vous",
    icon: MessagesSquare,
    tone: "violet" as const,
  },
  {
    id: "cofounder" as const,
    title: "Co-founder",
    description: "Trouvez un co-fondateur technique ou business",
    icon: Handshake,
    tone: "green" as const,
  },
  {
    id: "forum-leaderboard" as const,
    title: "Classement",
    description: "Les membres les mieux notés de la communauté",
    icon: Rocket,
    tone: "orange" as const,
  },
];

export const PRIMARY_NAV_BEFORE_FORUM = NAV_ITEMS.filter(([id]) =>
  ["home", "projects", "needs"].includes(id),
);
export const PRIMARY_NAV_AFTER_FORUM = NAV_ITEMS.filter(([id]) =>
  ["trending", "network"].includes(id),
);
export const SECONDARY_NAV_ITEMS = NAV_ITEMS.filter(([id]) => ["inbox", "ai"].includes(id));
