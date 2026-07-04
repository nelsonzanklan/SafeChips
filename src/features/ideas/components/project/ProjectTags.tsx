import { Tag } from "lucide-react";

export function ProjectTags({ item }) {
  const tags = [
    item.category,
    item.kind === "idea" ? "Idée" : "Besoin",
    item.price_hint || "Prix à valider",
    "Pas encore construit",
  ].filter(Boolean);

  return (
    <div className="project-tags">
      <Tag size={14} strokeWidth={2} aria-hidden="true" />
      <p>{tags.join(" · ")}</p>
    </div>
  );
}
