import { Bell, ChevronUp, MessageCircle, UserRound } from "lucide-react";
import { timeAgo } from "@/shared/lib/utils";
import type { AppNotification } from "@/shared/types";

const ICONS = {
  vote: ChevronUp,
  rank: ChevronUp,
  comment: MessageCircle,
  message: MessageCircle,
  follow: UserRound,
};

export function NotificationRow({ notification, onOpen, compact = false }) {
  const Icon = ICONS[notification.kind] || Bell;

  return (
    <button
      className={`notif-row ${notification.read ? "" : "is-unread"} ${compact ? "compact" : ""}`}
      type="button"
      onClick={() => onOpen(notification)}
    >
      <span className={`notif-row-icon tone-${notification.kind}`} aria-hidden="true">
        <Icon size={compact ? 15 : 17} strokeWidth={1.75} />
      </span>
      <span className="notif-row-body">
        <strong>{notification.title}</strong>
        <span>{notification.body}</span>
        <small>{timeAgo(notification.created_at)}</small>
      </span>
      {!notification.read ? <span className="notif-row-dot" aria-hidden="true" /> : null}
    </button>
  );
}
