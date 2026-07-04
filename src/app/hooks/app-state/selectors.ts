import type { AppView } from "@/app/navigation";
import { articleToPost } from "@/features/ai/lib/innovationNews";
import type { BootstrapData, Item, Post } from "@/shared/types";
import type { InnovationArticle } from "@/shared/types/innovationNews";

export function buildVisibleItems(items: Item[], search: string, view: AppView): Item[] {
  const term = search.trim().toLowerCase();
  const kind = view === "projects" ? "idea" : view === "needs" ? "need" : null;
  return items
    .filter((item) => !kind || item.kind === kind)
    .filter((item) => {
      if (!term) return true;
      return [item.title, item.summary, item.category, item.target, item.problem, item.looking_for]
        .join(" ")
        .toLowerCase()
        .includes(term);
    })
    .sort((a, b) => (b.project_votes || 0) - (a.project_votes || 0) || b.score - a.score);
}

export function buildHomeFeed(
  items: Item[],
  posts: Post[],
  newsCategories: string[],
  liveArticles: InnovationArticle[] = [],
): Record<string, unknown> {
  const ideas = items.filter((i) => i.kind === "idea");
  const needs = items.filter((i) => i.kind === "need");
  const livePosts = liveArticles.map(articleToPost);
  const seedNews = posts.filter((p) => p.kind === "news");
  const seenTitles = new Set(livePosts.map((p) => (p.title || "").toLowerCase()));
  const mergedNews = [
    ...livePosts,
    ...seedNews.filter((p) => !seenTitles.has((p.title || "").toLowerCase())),
  ].filter((p) => !newsCategories.length || newsCategories.includes(p.category ?? ""));
  const forumPosts = posts.filter((p) => p.kind !== "news");
  const byVotes = (a: Item, b: Item) => (b.project_votes || 0) - (a.project_votes || 0) || b.score - a.score;
  const byComments = (a: Item, b: Item) => (b.comment_count || 0) - (a.comment_count || 0);
  const byPostEngagement = (a: Post, b: Post) =>
    (b.reply_count || 0) + (b.upvotes || 0) - ((a.reply_count || 0) + (a.upvotes || 0));

  return {
    news: mergedNews,
    ideasTop: [...ideas].sort(byVotes),
    ideasAll: [...ideas].sort(byVotes),
    ideasWeek: [...ideas].sort(byVotes).slice(0, 5),
    ideasYesterday: [...ideas].reverse().slice(0, 4),
    needsTop: [...needs].sort(byVotes),
    needsQuestions: [...needs].sort(byComments),
    forumTop: [...forumPosts].sort(byPostEngagement),
    forumChallenge: [...forumPosts]
      .filter((p) => ["build", "question", "challenge"].includes(p.kind ?? ""))
      .sort(byPostEngagement),
  };
}

export function countUnreadMessages(conversations: BootstrapData["conversations"]): number {
  return conversations?.filter((c) => c.unread).length ?? 0;
}
