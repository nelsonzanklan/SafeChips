import { useCallback, useMemo, useState } from "react";
import { buildNotifications } from "@/features/notifications/buildNotifications";
import type { BootstrapData } from "@/shared/types";

const READ_KEY = "safechipsNotifRead";

function loadReadIds(): Set<string> {
  try {
    const raw = localStorage.getItem(READ_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveReadIds(ids: Set<string>) {
  localStorage.setItem(READ_KEY, JSON.stringify([...ids]));
}

export function useNotifications(data: BootstrapData) {
  const [readIds, setReadIds] = useState<Set<string>>(loadReadIds);
  const userId = data.user?.id;

  const notifications = useMemo(() => {
    return buildNotifications(data, userId)
      .map((notif) => ({ ...notif, read: readIds.has(notif.id) }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [data, userId, readIds]);

  const unreadNotifications = useMemo(
    () => notifications.filter((notif) => !notif.read).length,
    [notifications],
  );

  const markNotificationRead = useCallback((id: string) => {
    setReadIds((current) => {
      const next = new Set(current);
      next.add(id);
      saveReadIds(next);
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setReadIds((current) => {
      const next = new Set(current);
      notifications.forEach((notif) => next.add(notif.id));
      saveReadIds(next);
      return next;
    });
  }, [notifications]);

  return {
    notifications,
    unreadNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  };
}
