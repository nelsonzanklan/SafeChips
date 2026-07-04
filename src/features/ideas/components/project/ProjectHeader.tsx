import { Tag } from "lucide-react";
import { ProjectMediaCarousel } from "@/features/ideas/components/project/ProjectMediaCarousel";
import { descriptionLead, resolveItemOverview } from "@/features/ideas/lib/itemOverview";
import type { Item } from "@/shared/types";

export function ProjectHeader({ item }: { item: Item }) {
  const overview = resolveItemOverview(item);
  const tags = [item.category, "Idée", item.price_hint || "Prix à valider"].filter(Boolean);
  const headline = overview?.pitch || item.summary;
  const description = descriptionLead(overview?.description || item.summary);

  return (
    <header className="project-header project-header-profile">
      <div className="project-header-top">
        <div className="project-header-identity">
          <div className="project-icon-lg" aria-hidden="true">
            {item.title.slice(0, 1).toUpperCase()}
          </div>
          <div className="project-header-copy">
            <span className="project-status-badge">
              {item.publish_status === "draft" ? "Privé" : "Public (optionnel)"}
            </span>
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
