import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import type { AiMessage } from "@/shared/types";

export type CanvasLink = {
  id: string;
  from: string;
  to: string;
  label?: string;
  kind?: "flow" | "cluster" | "critique" | "message";
};

export type MessageAnchor = {
  index: number;
  label: string;
  role: "user" | "assistant";
  itemIds: string[];
};

const CARD_HEIGHT = 96;

export function estimateCardHeight(item: CanvasItem): number {
  return item.h ?? CARD_HEIGHT + Math.min(48, Math.ceil(item.preview.length / 42) * 14);
}

export function cardCenter(item: CanvasItem): { x: number; y: number } {
  const h = estimateCardHeight(item);
  return { x: item.x + item.w / 2, y: item.y + h / 2 };
}

export function deriveCanvasLinks(items: CanvasItem[]): CanvasLink[] {
  const ids = new Set(items.map((i) => i.id));
  const links: CanvasLink[] = [];
  const push = (from: string, to: string, label?: string, kind: CanvasLink["kind"] = "flow") => {
    if (ids.has(from) && ids.has(to)) links.push({ id: `link-${from}-${to}`, from, to, label, kind });
  };

  push("plan", "brief", "brief");
  push("brief", "mvp", "scope");
  push("brief", "icp", "cible");
  push("plan", "research", "analyse");
  push("research", "icp", "segment");
  push("research", "ultraplan", "action");
  push("mvp", "ultraplan", "bloqueur");
  push("persona-critic", "ultraplan", "challenge", "critique");
  push("persona-critic", "brief", "objection", "critique");
  push("reddit-scan", "research", "signaux");

  for (const item of items) {
    if (item.clusterId) push(item.clusterId, item.id, undefined, "cluster");
    for (const target of item.linkedTo ?? []) push(item.id, target);
  }

  return links;
}

export function buildMessageAnchors(messages: AiMessage[], items: CanvasItem[]): MessageAnchor[] {
  const anchors: MessageAnchor[] = [];
  messages.forEach((message, index) => {
    if (message.variant === "status") return;
    const fromMeta = message.meta?.canvasItemIds ?? [];
    const fromItems = items.filter((i) => i.messageIndex === index).map((i) => i.id);
    const itemIds = [...new Set([...fromMeta, ...fromItems])];
    if (!itemIds.length && message.role === "user") return;
    const label =
      message.role === "user"
        ? message.body.slice(0, 42) + (message.body.length > 42 ? "…" : "")
        : message.meta?.title || message.body.slice(0, 42) + (message.body.length > 42 ? "…" : "");
    anchors.push({ index, label, role: message.role, itemIds });
  });
  return anchors;
}

export function deriveMessageLinks(anchors: MessageAnchor[], spineX: number): Array<{
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  messageIndex: number;
  itemId: string;
}> {
  const lines: Array<{
    id: string;
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    messageIndex: number;
    itemId: string;
  }> = [];
  anchors.forEach((anchor, ai) => {
    const fromY = 48 + ai * 56;
    for (const itemId of anchor.itemIds) {
      lines.push({
        id: `msg-${anchor.index}-${itemId}`,
        fromX: spineX,
        fromY,
        toX: 0,
        toY: 0,
        messageIndex: anchor.index,
        itemId,
      });
    }
  });
  return lines;
}
