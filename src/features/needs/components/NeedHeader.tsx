import { Tag } from "lucide-react";
import { ProjectMediaCarousel } from "@/features/ideas/components/project/ProjectMediaCarousel";
import { resolveNeedOverview } from "@/features/needs/lib/resolveNeedOverview";
import type { Item } from "@/shared/types";

export function NeedHeader({ item }: { item: Item }) {
  const overview = resolveNeedOverview(item);
  const tags = [item.category, "Besoin", item.price_hint || "Budget à préciser"].filter(Boolean);
  const headline = overview.raw_need || item.summary;
  const description = item.problem || overview.refined || item.summary;

  return (
    <header className="project-header project-header-profile">
      <div className="project-header-top">
        <div className="project-header-identity">
          <div className="project-icon-lg" aria-hidden="true">
            {item.title.slice(0, 1).toUpperCase()}
          </div>
          <div className="project-header-copy">
            <span className="project-status-badge is-need">Besoin ouvert</span>
            <h1>{item.title}</h1>
            <p className="project-headline">{headline}</p>
            <p className="project-description">{description}</p>
          </div>
        </div>
      </div>

      <ProjectMediaCarousel item={item} />

      <div className="project-tags">
        <Tag size={14} strokeWidth={2} aria-hidden="true" />
        <p>{tags.join(" · ")}</p>
      </div>
    </header>
  );
}
