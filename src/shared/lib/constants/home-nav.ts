import {
  Calendar,
  Clock,
  Flame,
  HelpCircle,
  LayoutGrid,
  Lightbulb,
  MessageCircle,
  MessagesSquare,
  Newspaper,
  Rocket,
  Star,
  Trophy,
  Wand2,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { HomeSection } from "@/shared/types";

export const TOP_IDEAS_PAGE_SIZE = 10;

export const NEWS_CATEGORIES = [
  "IA",
  "Startups",
  "Dev Tools",
  "Business",
  "Commerce",
  "Hardware",
  "Policy",
] as const;

type HomeNavItem = { id: HomeSection; label: string; icon: LucideIcon };
type HomeNavGroup = {
  group: string;
  groupId: string;
  icon: LucideIcon;
  items: HomeNavItem[];
};
type HomeNavSolo = { id: HomeSection; label: string; icon: LucideIcon };
export type HomeNavEntry = HomeNavGroup | HomeNavSolo;

export function isHomeNavGroup(entry: HomeNavEntry): entry is HomeNavGroup {
  return "group" in entry;
}

export const HOME_NAV: HomeNavEntry[] = [
  { id: "start", label: "Commencer", icon: Rocket },
  { id: "ideas-top", label: "Idées en validation", icon: Lightbulb },
  {
    group: "Explorer",
    groupId: "explore",
    icon: LayoutGrid,
    items: [
      { id: "ideas-week", label: "Idée de la semaine", icon: Calendar },
      { id: "ideas-all", label: "Toutes les idées", icon: LayoutGrid },
      { id: "ideas-yesterday", label: "Hier", icon: Clock },
      { id: "news", label: "Actualités", icon: Newspaper },
    ],
  },
  {
    group: "Besoins",
    groupId: "needs",
    icon: HelpCircle,
    items: [
      { id: "needs-top", label: "Meilleurs besoins", icon: Star },
      { id: "needs-questions", label: "Top questions", icon: MessageCircle },
    ],
  },
  {
    group: "Forum",
    groupId: "forum",
    icon: MessagesSquare,
    items: [
      { id: "forum-top", label: "Top commentés", icon: Flame },
      { id: "forum-challenge", label: "Top challenges", icon: Zap },
    ],
  },
];

export const SECTION_TITLES: Record<HomeSection, string> = {
  start: "Commencer",
  news: "Actualités innovation",
  "ideas-top": "Idées en validation",
  "ideas-week": "Idée de la semaine",
  "ideas-all": "Toutes les idées",
  "ideas-yesterday": "Hier",
  "needs-top": "Meilleurs besoins",
  "needs-questions": "Top questions",
  "forum-top": "Top commentés",
  "forum-challenge": "Top challenges",
};

export function resolveHomeContext(section: HomeSection) {
  for (const entry of HOME_NAV) {
    if (!isHomeNavGroup(entry) && entry.id === section) {
      return { mode: "solo" as const, entry, title: SECTION_TITLES[section] || entry.label };
    }
    if (isHomeNavGroup(entry)) {
      const item = entry.items.find((candidate) => candidate.id === section);
      if (item) {
        return { mode: "filter" as const, group: entry, item, title: SECTION_TITLES[section] || item.label };
      }
    }
  }
  const fallback = HOME_NAV[0];
  return {
    mode: "solo" as const,
    entry: fallback,
    title: "SafeChips",
  };
}

export function isGroupActive(groupEntry: HomeNavGroup, section: HomeSection) {
  return groupEntry.items.some((item) => item.id === section);
}
