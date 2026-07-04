import type { AppNotification, BootstrapData } from "@/shared/types";

function sortByDate(notifs: AppNotification[]): AppNotification[] {
  return [...notifs].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export function buildNotifications(data: BootstrapData, userId?: number): AppNotification[] {
  if (!userId) return [];
  const notifs: AppNotification[] = [];

  for (const convo of data.conversations || []) {
    if (!convo.unread) continue;
    const other = (convo.members || []).find((member) => member.id !== userId);
    notifs.push({
      id: `message-${convo.id}`,
      kind: "message",
      title: other?.name ? `Message de ${other.name}` : "Nouveau message",
      body: convo.last_message?.body || "Ouvre la conversation pour lire.",
      created_at: convo.last_message?.created_at || new Date().toISOString(),
      read: false,
      targetView: "inbox",
    });
  }

  for (const item of data.items) {
    if (item.creator?.id !== userId) continue;
    const votes = item.project_votes || 0;
    if (votes > 0) {
      notifs.push({
        id: `vote-${item.id}`,
        kind: "vote",
        title: `${votes} vote${votes > 1 ? "s" : ""} sur ${item.title}`,
        body: "Ton idée gagne en visibilité dans le classement.",
        created_at: item.updated_at || new Date().toISOString(),
        read: false,
        targetView: "project",
        itemId: item.id,
      });
    }
    for (const comment of item.comments || []) {
      const authorId = comment.user?.id ?? comment.user_id;
      if (authorId === userId) continue;
      notifs.push({
        id: `comment-${item.id}-${comment.id}`,
        kind: "comment",
        title: `Commentaire sur ${item.title}`,
        body: comment.body,
        created_at: comment.created_at || new Date().toISOString(),
        read: false,
        targetView: "project",
        itemId: item.id,
      });
    }
  }

  for (const person of data.people || []) {
    if (!person.is_following || person.id === userId) continue;
    notifs.push({
      id: `follow-${person.id}`,
      kind: "follow",
      title: `${person.name} est dans ton réseau`,
      body: person.headline || person.bio || "Découvre son profil builder.",
      created_at: person.created_at || new Date().toISOString(),
      read: false,
      targetView: "network",
    });
  }

  return sortByDate(notifs);
}
