import { FileText, StickyNote } from "lucide-react";
import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";

type AiCofounderCanvasProps = {
  items: CanvasItem[];
};

export function AiCofounderCanvas({ items }: AiCofounderCanvasProps) {
  return (
    <section className="acf-canvas" aria-label="Canvas">
      <div className="acf-canvas-surface">
        {items.map((item) =>
          item.type === "note" ? (
            <article
              key={item.id}
              className={`acf-canvas-note tone-${item.color || "yellow"}`}
              style={{ left: item.x, top: item.y, width: item.w }}
            >
              <StickyNote size={14} />
              <strong>{item.title}</strong>
              <p>{item.preview}</p>
            </article>
          ) : (
            <article
              key={item.id}
              className="acf-canvas-doc"
              style={{ left: item.x, top: item.y, width: item.w }}
            >
              <header>
                <FileText size={14} />
                <strong>{item.title}</strong>
              </header>
              <p>{item.preview}</p>
            </article>
          ),
        )}
      </div>
    </section>
  );
}
