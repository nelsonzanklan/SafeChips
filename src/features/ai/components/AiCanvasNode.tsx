import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  CheckSquare,
  FileText,
  Globe,
  MessagesSquare,
  StickyNote,
  ThumbsUp,
  Trash2,
  UserCircle,
  X,
} from "lucide-react";
import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";

const DRAG_THRESHOLD = 4;

type AiCanvasNodeProps = {
  item: CanvasItem;
  zoom: number;
  isSelected: boolean;
  isLinked: boolean;
  onSelect: () => void;
  onDeselect: () => void;
  onMove: (id: string, x: number, y: number) => void;
  onUpdate: (id: string, patch: Pick<CanvasItem, "title" | "preview">) => void;
  onDelete: (id: string) => void;
  onToggleVerify: (id: string) => void;
  onVote?: (id: string) => void;
};

export function AiCanvasNode({
  item,
  zoom,
  isSelected,
  isLinked,
  onSelect,
  onDeselect,
  onMove,
  onUpdate,
  onDelete,
  onToggleVerify,
  onVote,
}: AiCanvasNodeProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [preview, setPreview] = useState(item.preview);
  const [pos, setPos] = useState({ x: item.x, y: item.y });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);

  useEffect(() => {
    if (!dragging) setPos({ x: item.x, y: item.y });
    setTitle(item.title);
    setPreview(item.preview);
  }, [item.x, item.y, item.title, item.preview, dragging]);

  const finishEdit = useCallback(() => {
    setEditing(false);
    if (title !== item.title || preview !== item.preview) {
      onUpdate(item.id, { title, preview });
    }
  }, [item.id, item.title, item.preview, onUpdate, preview, title]);

  const onCardPointerDown = (event: React.PointerEvent) => {
    if ((event.target as HTMLElement).closest("button, input, textarea")) return;
    event.stopPropagation();
    onSelect();
    dragRef.current = { sx: event.clientX, sy: event.clientY, ox: pos.x, oy: pos.y, moved: false };
    setDragging(true);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  };

  const onCardPointerMove = (event: React.PointerEvent) => {
    if (!dragRef.current) return;
    const dx = (event.clientX - dragRef.current.sx) / zoom;
    const dy = (event.clientY - dragRef.current.sy) / zoom;
    if (!dragRef.current.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    dragRef.current.moved = true;
    setPos({ x: dragRef.current.ox + dx, y: dragRef.current.oy + dy });
  };

  const onCardPointerUp = (event: React.PointerEvent) => {
    if (!dragRef.current) return;
    const start = dragRef.current;
    const dx = (event.clientX - start.sx) / zoom;
    const dy = (event.clientY - start.sy) / zoom;
    const moved = start.moved || Math.hypot(dx, dy) >= DRAG_THRESHOLD;
    dragRef.current = null;
    setDragging(false);
    if (moved) {
      const next = { x: start.ox + dx, y: start.oy + dy };
      setPos(next);
      onMove(item.id, next.x, next.y);
    }
  };

  const canVerify = item.type === "document" || item.type === "task" || item.type === "note";

  const className = [
    "acf-viz-card",
    "acf-viz-node",
    item.type === "persona" ? "acf-viz-persona" : "",
    item.type === "task" ? "acf-viz-task" : "",
    item.type === "note" ? "acf-canvas-note" : "",
    item.type === "document" || item.type === "section" || item.type === "interview" || item.type === "website"
      ? "acf-canvas-doc"
      : "",
    item.color ? `tone-${item.color}` : "",
    isSelected ? "is-selected" : "",
    isLinked ? "is-linked" : "",
    editing ? "is-editing" : "",
    dragging ? "is-dragging" : "",
    item.verified ? "is-verified" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="acf-viz-node-wrap" style={{ left: pos.x, top: pos.y, width: item.w }}>
      <article
        className={className}
        style={{ width: "100%" }}
        data-canvas-id={item.id}
        onPointerDown={onCardPointerDown}
        onPointerMove={onCardPointerMove}
        onPointerUp={onCardPointerUp}
        onPointerCancel={onCardPointerUp}
        onDoubleClick={(event) => {
          event.stopPropagation();
          setEditing(true);
        }}
      >
      {item.verified ? <span className="acf-viz-verified-badge">Validé</span> : null}

      {item.type === "persona" || item.type === "task" ? (
        <header>
          {item.type === "persona" ? <UserCircle size={14} /> : <CheckSquare size={14} />}
          {editing ? (
            <input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={finishEdit} autoFocus />
          ) : (
            <strong>{title}</strong>
          )}
        </header>
      ) : item.type === "note" ? (
        <>
          <StickyNote size={14} />
          {editing ? (
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="acf-viz-edit-title" />
          ) : (
            <strong>{title}</strong>
          )}
        </>
      ) : item.type === "interview" || item.type === "website" ? (
        <header>
          {item.type === "interview" ? <MessagesSquare size={14} /> : <Globe size={14} />}
          {editing ? (
            <input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={finishEdit} autoFocus />
          ) : (
            <strong>{title}</strong>
          )}
        </header>
      ) : (
        <header>
          <FileText size={14} />
          {editing ? (
            <input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={finishEdit} autoFocus />
          ) : (
            <strong>{title}</strong>
          )}
        </header>
      )}

      {editing ? (
        <textarea
          value={preview}
          onChange={(e) => setPreview(e.target.value)}
          onBlur={finishEdit}
          rows={3}
          className="acf-viz-edit-body"
        />
      ) : (
        <p>{preview}</p>
      )}

      {isSelected && !editing ? (
        <p className="acf-viz-node-hint">Glisser pour déplacer · double-clic pour éditer</p>
      ) : null}

      {item.type === "note" && onVote ? (
        <button
          type="button"
          className="acf-viz-vote"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onVote(item.id);
          }}
        >
          <ThumbsUp size={12} />
          {item.votes ?? 0}
        </button>
      ) : null}
      </article>

      {isSelected && !editing ? (
        <div className="acf-viz-selection-bar" onPointerDown={(event) => event.stopPropagation()}>
          <div className="acf-viz-selection-actions">
            {canVerify ? (
              <button type="button" className="acf-viz-selection-btn" onClick={() => onToggleVerify(item.id)}>
                <Check size={14} />
                {item.verified ? "À revoir" : "Valider"}
              </button>
            ) : null}
            <button
              type="button"
              className="acf-viz-selection-btn acf-viz-selection-btn--danger"
              onClick={() => onDelete(item.id)}
            >
              <Trash2 size={14} />
              Supprimer
            </button>
            <button type="button" className="acf-viz-selection-btn" onClick={onDeselect}>
              <X size={14} />
              Fermer
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
