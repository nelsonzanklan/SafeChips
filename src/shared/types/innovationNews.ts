export type InnovationArticle = {
  id: string;
  title: string;
  excerpt: string;
  url: string;
  source: string;
  category: string;
  published_at: string;
  points?: number;
};

export type InnovationNewsResponse = {
  articles: InnovationArticle[];
  provider: string;
};
