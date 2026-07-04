import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import type { InnovationArticle } from "@/shared/types/innovationNews";
import type { Post } from "@/shared/types";

export function articleToPost(article: InnovationArticle, index: number): Post {
  return {
    id: -(index + 1),
    kind: "news",
    title: article.title,
    excerpt: article.excerpt,
    body: `${article.excerpt}\n\nSource : ${article.source}`,
    category: article.category,
    source: article.source,
    external_url: article.url,
    is_live: true,
    upvotes: article.points ?? 0,
    created_at: article.published_at,
  };
}

export function articlesToCanvasBlocks(
  articles: InnovationArticle[],
  prefix: string,
  startIndex = 0,
): CanvasItem[] {
  const ts = Date.now();
  const colors: CanvasItem["color"][] = ["blue", "green", "yellow", "purple"];

  return articles.slice(0, 4).map((article, i) => {
    const idx = startIndex + i;
    return {
      id: `${prefix}-${ts}-${i}`,
      type: "document",
      title: article.title.slice(0, 72),
      preview: `${article.source} · ${article.excerpt.slice(0, 140)}${article.excerpt.length > 140 ? "…" : ""}\n→ ${article.url}`,
      x: 48 + (idx % 2) * 340,
      y: 420 + Math.floor(idx / 2) * 130,
      w: 300,
      color: colors[i % colors.length],
    };
  });
}

export function buildNewsInsight(articles: InnovationArticle[], topic: string): string {
  if (!articles.length) {
    return `Aucune actualité récente trouvée pour « ${topic} » — affine les mots-clés ou élargis le segment.`;
  }
  const headlines = articles
    .slice(0, 3)
    .map((a) => `• ${a.title} (${a.source})`)
    .join("\n");
  return `Tendances live autour de « ${topic} » :\n${headlines}\n\nCroise ces signaux avec ton wedge et ton ICP.`;
}

export function newsSearchQueryFromItem(title: string, category?: string, target?: string): string {
  const bits = [title, category, target].filter(Boolean).join(" ");
  return bits.slice(0, 80);
}
