import type { LucideIcon } from "lucide-react";
import { Hammer, HelpCircle, Megaphone, Rocket, Target } from "lucide-react";

export type ForumKind = "question" | "build" | "update" | "launch" | "need";

export type ForumKindMeta = {
  id: ForumKind;
  label: string;
  tone: string;
  icon: LucideIcon;
};

export const FORUM_KINDS: ForumKindMeta[] = [
  { id: "question", label: "Question", tone: "violet", icon: HelpCircle },
  { id: "build", label: "Build in public", tone: "blue", icon: Hammer },
  { id: "update", label: "Mise à jour", tone: "green", icon: Megaphone },
  { id: "launch", label: "Lancement", tone: "orange", icon: Rocket },
  { id: "need", label: "Besoin", tone: "rose", icon: Target },
];

export function forumKindMeta(kind?: string): ForumKindMeta {
  return FORUM_KINDS.find((k) => k.id === kind) ?? FORUM_KINDS[0];
}

export type ForumSort = "hot" | "new";

export function sortForumPosts<T extends { score?: number; upvotes?: number; created_at?: string }>(
  posts: T[],
  sort: ForumSort,
): T[] {
  const copy = [...posts];
  if (sort === "new") {
    return copy.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
  }
  return copy.sort((a, b) => (b.score ?? b.upvotes ?? 0) - (a.score ?? a.upvotes ?? 0));
}

export function isForumPost(post: { kind?: string }): boolean {
  return post.kind !== "news";
}
