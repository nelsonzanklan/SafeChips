import type { Comment } from "@/shared/types";

export type ThreadComment = Comment & {
  replies: ThreadComment[];
};

export function buildCommentTree(comments: Comment[] = []): ThreadComment[] {
  const byId = new Map<number, ThreadComment>();
  const roots: ThreadComment[] = [];

  for (const comment of comments) {
    byId.set(comment.id, { ...comment, replies: [] });
  }

  for (const comment of comments) {
    const node = byId.get(comment.id);
    if (!node) continue;
    const parentId = comment.parent_id;
    if (parentId && byId.has(parentId)) {
      byId.get(parentId)!.replies.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}
