import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Brain,
  Check,
  Download,
  Layers,
  Lightbulb,
  Maximize2,
  Minus,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  StickyNote,
  Target,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import type { CanvasTemplateId } from "@/features/ai/lib/aiTemplates";
import { AiCanvasNode } from "@/features/ai/components/AiCanvasNode";
import { buildMessageAnchors } from "@/features/ai/lib/aiCanvasLinks";
import {
  CANVAS_CATEGORIES,
  CANVAS_CATEGORY_MAP,
  categoryForItem,
  sheetMaturity,
  type CanvasCategoryId,
} from "@/features/ai/lib/aiCanvasCategories";
import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import type { CanvasActionId } from "@/features/ai/lib/aiCanvasActions";
import type { AiMessage } from "@/shared/types";

type AiVisualizationBoardProps = {
  items: CanvasItem[];
  messages: AiMessage[];
  analyzing?: boolean;
  focusedMessageIndex: number | null;
  focusedItemId: string | null;
  onFocusMessage: (index: number | null) => void;
  onFocusItem: (id: string | null) => void;
  onMoveItem: (id: string, x: number, y: number) => void;
  onUpdateItem: (id: string, patch: Pick<CanvasItem, "title" | "preview">) => void;
  onDeleteItem: (id: string) => void;
  onToggleVerify: (id: string) => void;
  onVote: (itemId: string) => void;
  onBrainstorm: () => void;
  onGroup: () => void;
  onCanvasAction: (action: CanvasActionId) => void;
  onApplyTemplate: (template: CanvasTemplateId) => void;
  onExport: () => void;
  onAddNote: (category?: CanvasCategoryId) => void;
  onAddBoard: (category?: CanvasCategoryId) => void;
  onSynthesis: () => void;
  sheets: CanvasCategoryId[];
  activeSheet: FilterId;
  onSelectSheet: (id: FilterId) => void;
  onCapture: () => void;
  onAnalyzeSheet: () => void;
  activeSheetLabel: string;
  pendingRoadmapCount: number;
  onApproveRoadmap: () => void;
  onDismissRoadmap: () => void;
};

type FilterId = CanvasCategoryId | "all";

const LANE_W = 300;
const COL_GAP = 72;
const ROW_GAP = 28;
const CARD_H = 196;
const TOP = 70;
const LEFT = 48;

export function AiVisualizationBoard(props: AiVisualizationBoardProps) {
  const {
    items,
    messages,
    analyzing = false,
    focusedMessageIndex,
    focusedItemId,
    onFocusItem,
    onMoveItem,
    onUpdateItem,
    onDeleteItem,
    onToggleVerify,
    onVote,
    onBrainstorm,
    onGroup,
    onCanvasAction,
    onExport,
    onAddNote,
    onAddBoard,
    onSynthesis,
    sheets,
    activeSheet,
    onSelectSheet,
    onCapture,
    onAnalyzeSheet,
    activeSheetLabel,
    pendingRoadmapCount,
    onApproveRoadmap,
    onDismissRoadmap,
  } = props;

  const filter = activeSheet;
  const setFilter = onSelectSheet;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.92);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [overrides, setOverrides] = useState<Record<string, { x: number; y: number }>>({});
  const [panning, setPanning] = useState(false);
  const panRef = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);

  const cards = useMemo(() => items.filter((item) => item.type !== "cluster"), [items]);
  const anchors = useMemo(() => buildMessageAnchors(messages, items), [messages, items]);

  const grouped = useMemo(() => {
    const map = new Map<CanvasCategoryId, CanvasItem[]>();
    for (const card of cards) {
      const category = categoryForItem(card);
      const list = map.get(category) ?? [];
      list.push(card);
      map.set(category, list);
    }
    return map;
  }, [cards]);

  const presentCategories = useMemo(
    () => CANVAS_CATEGORIES.filter((category) => (grouped.get(category.id)?.length ?? 0) > 0),
    [grouped],
  );

  // Reset overrides + recadre quand on change de sujet
  useEffect(() => {
    setOverrides({});
    setOffset({ x: 0, y: 0 });
  }, [filter]);

  const linkedItemIds = useMemo(() => {
    const set = new Set<string>();
    if (focusedItemId) set.add(focusedItemId);
    if (focusedMessageIndex != null) {
      const anchor = anchors.find((a) => a.index === focusedMessageIndex);
      anchor?.itemIds.forEach((id) => set.add(id));
    }
    return set;
  }, [focusedItemId, focusedMessageIndex, anchors]);

  // Auto-layout déterministe par sujet → aucun chevauchement
  const layout = useMemo(() => {
    const positions: Record<string, { x: number; y: number }> = {};
    const frames: Array<{ id: string; label: string; tone: string; x: number; y: number; w: number; h: number }> = [];

    const lanes =
      filter === "all" ? presentCategories : presentCategories.filter((category) => category.id === filter);

    if (filter !== "all") {
      const list = grouped.get(filter as CanvasCategoryId) ?? [];
      const cols = Math.min(3, Math.max(1, list.length));
      list.forEach((item, index) => {
        const c = index % cols;
        const r = Math.floor(index / cols);
        positions[item.id] = { x: LEFT + c * (LANE_W + COL_GAP), y: TOP + r * (CARD_H + ROW_GAP) };
      });
      return { positions, frames };
    }

    let x = LEFT;
    for (const category of lanes) {
      const list = grouped.get(category.id) ?? [];
      list.forEach((item, index) => {
        positions[item.id] = { x, y: TOP + index * (CARD_H + ROW_GAP) };
      });
      frames.push({
        id: category.id,
        label: category.label,
        tone: category.tone,
        x: x - 20,
        y: 24,
        w: LANE_W + 40,
        h: TOP - 24 + Math.max(1, list.length) * (CARD_H + ROW_GAP),
      });
      x += LANE_W + COL_GAP;
    }
    return { positions, frames };
  }, [filter, grouped, presentCategories]);

  const visibleCards = useMemo(() => {
    const source = filter === "all" ? cards : grouped.get(filter as CanvasCategoryId) ?? [];
    return source.map((item) => {
      const pos = overrides[item.id] ?? layout.positions[item.id] ?? { x: item.x, y: item.y };
      return { ...item, x: pos.x, y: pos.y, w: LANE_W };
    });
  }, [cards, grouped, filter, overrides, layout]);

  const handleMove = useCallback(
    (id: string, x: number, y: number) => {
      setOverrides((prev) => ({ ...prev, [id]: { x, y } }));
      onMoveItem(id, x, y);
    },
    [onMoveItem],
  );

  const onCanvasPointerDown = (event: React.PointerEvent) => {
    if ((event.target as HTMLElement).closest("[data-canvas-id], button, input, textarea")) return;
    setSelectedId(null);
    onFocusItem(null);
    panRef.current = { sx: event.clientX, sy: event.clientY, ox: offset.x, oy: offset.y };
    setPanning(true);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  };

  const onCanvasPointerMove = (event: React.PointerEvent) => {
    if (!panRef.current) return;
    setOffset({ x: panRef.current.ox + (event.clientX - panRef.current.sx), y: panRef.current.oy + (event.clientY - panRef.current.sy) });
  };

  const onCanvasPointerUp = () => {
    panRef.current = null;
    setPanning(false);
  };

  const noteCategory: CanvasCategoryId = filter === "all" ? "brainstorm" : (filter as CanvasCategoryId);

  if (items.length === 0) {
    return (
      <section className="acf-viz-board" aria-label="Tableau de visualisation">
        <div className="acf-viz-empty">
          <p>Board vide — aucune analyse lancée pour l&apos;instant.</p>
          <p className="muted">Retourne en conversation et clique sur « Start analyse » pour décortiquer ton idée.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="acf-viz-board acf-board3" aria-label="Tableau de visualisation">
      {/* Étage 1 — feuilles (sous-conversations) ouvertes par l'IA */}
      <div className="acf-board3-subjects" role="tablist" aria-label="Feuilles ouvertes par l'IA">
        <span className="acf-board3-subjects-label">Feuilles</span>
        <button
          type="button"
          role="tab"
          aria-selected={filter === "all"}
          className={`acf-board3-subject acf-board3-subject--synth ${filter === "all" ? "is-active" : ""}`}
          onClick={() => setFilter("all")}
        >
          Synthèse
          <span className="acf-board3-subject-count">{cards.length}</span>
        </button>
        {sheets.map((id) => {
          const category = CANVAS_CATEGORY_MAP[id];
          if (!category) return null;
          const laneCards = grouped.get(id) ?? [];
          const maturity = sheetMaturity(laneCards);
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={filter === id}
              title={`${category.label} · maturité ${maturity}%`}
              className={`acf-board3-subject tone-${category.tone} ${filter === id ? "is-active" : ""}`}
              onClick={() => setFilter(id)}
            >
              {category.label}
              <span className="acf-board3-subject-count">{laneCards.length}</span>
              <span className="acf-board3-subject-bar" aria-hidden="true">
                <span style={{ width: `${maturity}%` }} />
              </span>
            </button>
          );
        })}
      </div>

      {/* Canvas visuel */}
      <div
        className={`acf-viz-canvas acf-board3-canvas ${panning ? "is-panning" : ""}`}
        onPointerDown={onCanvasPointerDown}
        onPointerMove={onCanvasPointerMove}
        onPointerUp={onCanvasPointerUp}
        onPointerCancel={onCanvasPointerUp}
      >
        <div
          className="acf-viz-surface"
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`, transformOrigin: "0 0" }}
        >
          {layout.frames.map((frame) => (
            <div
              key={frame.id}
              className={`acf-viz-cluster tone-${frame.tone}`}
              style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}
            >
              <strong>{frame.label}</strong>
              <span>{grouped.get(frame.id as CanvasCategoryId)?.length ?? 0} élément(s)</span>
            </div>
          ))}

          {visibleCards.map((card) => (
            <AiCanvasNode
              key={card.id}
              item={card}
              zoom={zoom}
              isSelected={selectedId === card.id}
              isLinked={linkedItemIds.has(card.id)}
              onSelect={() => {
                setSelectedId(card.id);
                onFocusItem(card.id);
              }}
              onDeselect={() => {
                setSelectedId(null);
                onFocusItem(null);
              }}
              onMove={handleMove}
              onUpdate={onUpdateItem}
              onDelete={(id) => {
                onDeleteItem(id);
                setSelectedId(null);
                onFocusItem(null);
              }}
              onToggleVerify={onToggleVerify}
              onVote={onVote}
            />
          ))}
        </div>

        <div className="acf-viz-zoom-bar" onPointerDown={(event) => event.stopPropagation()}>
          <button type="button" className="acf-canvas-bar-btn" title="Dézoomer" onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.1).toFixed(2)))}>
            <Minus size={14} />
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button type="button" className="acf-canvas-bar-btn" title="Zoomer" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.1).toFixed(2)))}>
            <Plus size={14} />
          </button>
          <button
            type="button"
            className="acf-canvas-bar-btn"
            title="Recentrer"
            onClick={() => {
              setZoom(0.92);
              setOffset({ x: 0, y: 0 });
              setOverrides({});
            }}
          >
            <Maximize2 size={14} />
          </button>
        </div>

        <p className="acf-viz-mode-hint">
          {analyzing
            ? "L'IA enrichit le board…"
            : filter === "all"
              ? "Glisse pour naviguer · double-clic sur une carte pour l'éditer"
              : `Sujet : ${CANVAS_CATEGORY_MAP[filter as CanvasCategoryId].label} — ${CANVAS_CATEGORY_MAP[filter as CanvasCategoryId].description}`}
        </p>
      </div>

      {/* Étage 2 — actions utilisateur sur le canvas */}
      <div className="acf-board3-actions">
        <div className="acf-board3-actions-group">
          <span className="acf-board3-actions-label">Mes actions</span>
          <button type="button" className="acf-board3-action acf-board3-action--primary" onClick={() => onAddNote(noteCategory)}>
            <StickyNote size={14} />
            Note{filter !== "all" ? ` · ${CANVAS_CATEGORY_MAP[filter as CanvasCategoryId].label}` : ""}
          </button>
          <button type="button" className="acf-board3-action" onClick={() => onAddBoard(noteCategory)}>
            <Square size={14} />
            Board
          </button>
          <button type="button" className="acf-board3-action" onClick={onGroup}>
            <Layers size={14} />
            Grouper
          </button>
          <button type="button" className="acf-board3-action" onClick={onExport}>
            <Download size={14} />
            Export
          </button>
        </div>

        <div className="acf-board3-actions-group">
          <span className="acf-board3-actions-label">Demander à l&apos;IA</span>
          <button type="button" className="acf-board3-action acf-board3-action--primary" onClick={onAnalyzeSheet}>
            <Brain size={14} />
            Analyser : {activeSheetLabel}
          </button>
          <button type="button" className="acf-board3-action acf-board3-action--synth" onClick={onSynthesis}>
            <Sparkles size={14} />
            Synthèse Final Plan
          </button>
          {pendingRoadmapCount > 0 ? (
            <>
              <button type="button" className="acf-board3-action acf-board3-action--approve" onClick={onApproveRoadmap}>
                <Check size={14} />
                Approuver la roadmap ({pendingRoadmapCount})
              </button>
              <button type="button" className="acf-board3-action" onClick={onDismissRoadmap}>
                <X size={14} />
                Rejeter
              </button>
            </>
          ) : null}
          <button type="button" className="acf-board3-action" onClick={onCapture}>
            <StickyNote size={14} />
            Capturer
          </button>
          <button type="button" className="acf-board3-action" onClick={() => onCanvasAction("market-study")}>
            <Search size={14} />
            Étude marché
          </button>
          <button type="button" className="acf-board3-action" onClick={() => onCanvasAction("challenge")}>
            <Zap size={14} />
            Challenger
          </button>
          <button type="button" className="acf-board3-action" onClick={() => onCanvasAction("refine")}>
            <Wand2 size={14} />
            Peaufiner
          </button>
          <button type="button" className="acf-board3-action" onClick={() => onCanvasAction("adapt")}>
            <RefreshCw size={14} />
            Adapter
          </button>
          <button type="button" className="acf-board3-action" onClick={() => onCanvasAction("competitors")}>
            <Target size={14} />
            Concurrents
          </button>
          <button type="button" className="acf-board3-action" onClick={onBrainstorm}>
            <Lightbulb size={14} />
            Brainstorm
          </button>
        </div>
      </div>
    </section>
  );
}
