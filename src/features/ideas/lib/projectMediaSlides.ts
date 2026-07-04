import { newsImageFallback, projectMediaFallback } from "@/shared/lib/utils";
import type { Item } from "@/shared/types";

export type ProjectMediaSlide =
  | { kind: "image"; src: string; alt: string }
  | { kind: "video"; src: string; poster?: string };

const CATEGORY_GALLERY: Record<string, string[]> = {
  EdTech: [
    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80",
    "https://images.unsplash.com/photo-1434030216441-b6bb5285a427?w=1200&q=80",
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&q=80",
  ],
  "AI Ops": [
    "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&q=80",
    "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80",
    "https://images.unsplash.com/photo-1555255707-c07966088b7b?w=1200&q=80",
  ],
  "Developer Tools": [
    "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&q=80",
    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=80",
  ],
  Commerce: [
    "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80",
    "https://images.unsplash.com/photo-1556740758-90de374c12d4?w=1200&q=80",
    "https://images.unsplash.com/photo-1555421689-d6847e189544?w=1200&q=80",
  ],
  Marketing: [
    "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1200&q=80",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80",
    "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&q=80",
  ],
};

export function buildProjectMediaSlides(item: Item): ProjectMediaSlide[] {
  const slides: ProjectMediaSlide[] = [];
  const galleryFromOverview = item.overview?.media_gallery?.filter(Boolean) ?? [];
  const primary = projectMediaFallback(item);
  const gallery =
    galleryFromOverview.length > 0
      ? galleryFromOverview
      : CATEGORY_GALLERY[item.category || ""] || [
          primary,
          newsImageFallback(item.category),
          "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80",
        ];

  if (item.video_url) {
    slides.push({ kind: "video", src: item.video_url, poster: primary });
  }

  const seen = new Set<string>();
  for (const src of [primary, ...gallery]) {
    if (!src || seen.has(src)) continue;
    seen.add(src);
    slides.push({ kind: "image", src, alt: item.title });
    if (slides.length >= 4) break;
  }

  if (!slides.length) {
    slides.push({ kind: "image", src: newsImageFallback(), alt: item.title });
  }

  return slides;
}
