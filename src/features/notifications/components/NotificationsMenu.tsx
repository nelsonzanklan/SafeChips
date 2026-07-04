import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { NotificationRow } from "@/features/notifications/components/NotificationRow";
import type { AppNotification } from "@/shared/types";

export function NotificationsMenu({
  notifications,
  unreadCount,
  onOpen,
  onViewAll,
  markRead,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const preview = notifications.slice(0, 5);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  function handleOpen(notif: AppNotification) {
    markRead(notif.id);
    setOpen(false);
    onOpen(notif);
  }

  return (
    <div
      className={`notif-menu ${open ? "is-open" : ""}`}
      ref={rootRef}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        className="notif-trigger"
        type="button"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} non lue${unreadCount > 1 ? "s" : ""}` : ""}`}
        aria-expanded={open}
        onClick={() => {
          if (open) onViewAll();
          else setOpen(true);
        }}
      >
        <Bell size={18} strokeWidth={1.75} />
        {unreadCount > 0 ? (
          <span className="notif-trigger-count">{unreadCount > 9 ? "9+" : unreadCount}</span>
        ) : null}
      </button>

      <div className="notif-dropdown" role="region" aria-label="Aperçu des notifications">
        <div className="notif-dropdown-head">
          <strong>Notifications</strong>
          {unreadCount > 0 ? <span className="notif-dropdown-badge">{unreadCount} nouvelle{unreadCount > 1 ? "s" : ""}</span> : null}
        </div>
        <div className="notif-dropdown-list">
          {preview.length ? (
            preview.map((notif) => (
              <NotificationRow key={notif.id} notification={notif} compact onOpen={handleOpen} />
            ))
          ) : (
            <p className="notif-dropdown-empty">Aucune notification pour l&apos;instant.</p>
          )}
        </div>
        <button className="notif-dropdown-all" type="button" onClick={onViewAll}>
          Voir tout
        </button>
      </div>
    </div>
  );
}
