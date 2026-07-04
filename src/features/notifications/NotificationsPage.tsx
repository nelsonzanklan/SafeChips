import { Bell } from "lucide-react";
import { NotificationRow } from "@/features/notifications/components/NotificationRow";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { AppNotification } from "@/shared/types";

export function NotificationsPage({ notifications, unreadCount, onOpen, markAllRead }) {
  return (
    <>
      <section className="ph-section-head inbox-heading">
        <div>
          <p className="eyebrow">Activité</p>
          <h1>Notifications</h1>
        </div>
        {unreadCount > 0 ? (
          <button className="secondary-button" type="button" onClick={markAllRead}>
            Tout marquer comme lu
          </button>
        ) : null}
      </section>

      <section className="ph-list-block notifications-panel">
        <div className="notifications-panel-head">
          <span className="notifications-panel-icon" aria-hidden="true">
            <Bell size={18} />
          </span>
          <div>
            <strong>Ton fil d&apos;activité</strong>
            <p>Votes, commentaires, messages et mouvements de classement.</p>
          </div>
        </div>

        <div className="notif-list">
          {notifications.length ? (
            notifications.map((notif: AppNotification) => (
              <NotificationRow key={notif.id} notification={notif} onOpen={onOpen} />
            ))
          ) : (
            <EmptyState message="Rien à signaler pour le moment." />
          )}
        </div>
      </section>
    </>
  );
}
