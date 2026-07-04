import type { User } from "@/shared/types";

export function initials(user?: User | null): string {
  const source = user?.avatar || user?.name || "SC";
  return source
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function shortText(value = "", size = 130): string {
  if (value.length <= size) return value;
  return `${value.slice(0, size).trim()}…`;
}

export function formatFrenchDate(date = new Date()): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function timeAgo(iso?: string): string {
  if (!iso) return "récemment";
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `il y a ${Math.max(1, mins)} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  return `il y a ${days}j`;
}

export function newsImageFallback(category = ""): string {
  const map: Record<string, string> = {
    IA: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80",
    Startups: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1200&q=80",
    "Dev Tools": "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&q=80",
    EdTech: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80",
    "AI Ops": "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&q=80",
    Commerce: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80",
  };
  return map[category] || "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80";
}

export function projectMediaFallback(item?: { category?: string; image_url?: string }): string {
  if (item?.image_url) return item.image_url;
  return newsImageFallback(item?.category || "");
}

export function decodeList(value: unknown): string[] {
  if (Array.isArray(value)) return value as string[];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

/** Mélange et retourne `count` éléments (ordre aléatoire à chaque appel). */
export function pickRandom<T>(items: T[], count: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}
