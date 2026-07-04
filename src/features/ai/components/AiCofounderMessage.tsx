import { ArrowUpRight } from "lucide-react";
import { initials } from "@/shared/lib/utils";
import { CANVAS_CATEGORY_MAP, type CanvasCategoryId } from "@/features/ai/lib/aiCanvasCategories";
import type { AiCapture, AiMessage, User } from "@/shared/types";

type AiCofounderMessageProps = {
  message: AiMessage;
  user: User;
  messageIndex?: number;
  isFocused?: boolean;
  onFocus?: () => void;
  onOpenCanvasItem?: (id: string) => void;
};

function CaptureChips({
  captures,
  onOpenCanvasItem,
}: {
  captures: AiCapture[];
  onOpenCanvasItem?: (id: string) => void;
}) {
  if (!captures.length) return null;
  return (
    <div className="acf-captures">
      {captures.map((capture) => {
        const label = CANVAS_CATEGORY_MAP[capture.category as CanvasCategoryId]?.label ?? "Board";
        return (
          <div key={capture.id} className="acf-capture-chip">
            <span className="acf-capture-dot" />
            <span className="acf-capture-text">
              Ajouté à <strong>{label}</strong> · {capture.title}
            </span>
            {onOpenCanvasItem ? (
              <button type="button" className="acf-capture-see" onClick={() => onOpenCanvasItem(capture.id)}>
                Voir
                <ArrowUpRight size={12} />
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function CanvasRefPills({
  ids,
  onOpenCanvasItem,
}: {
  ids: string[];
  onOpenCanvasItem?: (id: string) => void;
}) {
  if (!ids.length || !onOpenCanvasItem) return null;
  return (
    <div className="acf-canvas-refs">
      {ids.map((id) => (
        <button key={id} type="button" className="acf-canvas-ref-pill" onClick={() => onOpenCanvasItem(id)}>
          {id.replace(/-/g, " ")}
        </button>
      ))}
    </div>
  );
}

export function AiCofounderMessage({
  message,
  user,
  messageIndex,
  isFocused,
  onFocus,
  onOpenCanvasItem,
}: AiCofounderMessageProps) {
  const canvasIds = message.meta?.canvasItemIds ?? [];

  if (message.role === "user") {
    return (
      <div
        className={`acf-msg acf-msg-user ${isFocused ? "is-focused" : ""}`}
        onClick={onFocus}
        data-message-index={messageIndex}
      >
        <span className="acf-msg-badge">You</span>
        <p>{message.body}</p>
        <CanvasRefPills ids={canvasIds} onOpenCanvasItem={onOpenCanvasItem} />
      </div>
    );
  }

  if (message.variant === "research" && message.meta) {
    return (
      <div
        className={`acf-msg acf-msg-ai ${isFocused ? "is-focused" : ""}`}
        onClick={onFocus}
        data-message-index={messageIndex}
      >
        <article className="acf-research-card">
          <header>
            <span className="acf-msg-badge">You</span>
            <h3>{message.meta.title || "Market research report"}</h3>
          </header>
          <p className="acf-research-lead">{message.body}</p>
          {message.meta.sources ? (
            <span className="acf-research-sources">{message.meta.sources} sources</span>
          ) : null}
        </article>
        {message.meta.insight ? (
          <div className="acf-insight-row">
            <span className="acf-ai-pill">AI</span>
            <p>
              <strong>Key insight:</strong> {message.meta.insight}
            </p>
          </div>
        ) : null}
        <CanvasRefPills ids={canvasIds} onOpenCanvasItem={onOpenCanvasItem} />
      </div>
    );
  }

  if (message.variant === "status") {
    return (
      <div className="acf-msg acf-msg-status" data-message-index={messageIndex}>
        <span className="acf-status-dot" />
        <p>{message.body}</p>
      </div>
    );
  }

  if (message.variant === "thinking") {
    return (
      <div className="acf-msg acf-msg-thinking" data-message-index={messageIndex}>
        <span className="acf-thinking-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <p>{message.body}</p>
      </div>
    );
  }

  if (message.variant === "copilot") {
    return (
      <div
        className={`acf-msg acf-msg-copilot ${isFocused ? "is-focused" : ""}`}
        onClick={onFocus}
        data-message-index={messageIndex}
      >
        <div className="acf-copilot-row">
          <span className="acf-copilot-pill">
            <span className="acf-copilot-pill-dot" />
            Copilot
          </span>
          <strong>{message.meta?.title || "Re-analyse du board"}</strong>
        </div>
        <p>{message.body}</p>
        <CanvasRefPills ids={canvasIds} onOpenCanvasItem={onOpenCanvasItem} />
      </div>
    );
  }

  return (
    <div
      className={`acf-msg acf-msg-ai ${isFocused ? "is-focused" : ""}`}
      onClick={onFocus}
      data-message-index={messageIndex}
    >
      <div className="acf-insight-row">
        <span className="acf-ai-pill">AI</span>
        <div className="acf-ai-text">
          <strong>SafeChips AI</strong>
          <p>{message.body}</p>
        </div>
      </div>
      <CaptureChips captures={message.meta?.captures ?? []} onOpenCanvasItem={onOpenCanvasItem} />
      {message.meta?.captures?.length ? null : (
        <CanvasRefPills ids={canvasIds} onOpenCanvasItem={onOpenCanvasItem} />
      )}
    </div>
  );
}

export function AiCofounderAvatar({ user }: { user: User }) {
  return <span className="acf-user-avatar">{initials(user)}</span>;
}
