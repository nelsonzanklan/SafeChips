import { initials } from "@/shared/lib/utils";

export function CommentRow({ comment }) {
  return (
    <article className="comment-row">
      <span className="avatar">{initials(comment)}</span>
      <div>
        <strong>@{comment.handle || "user"} <small>{comment.mode || "challenge"}</small></strong>
        <p>{comment.body}</p>
      </div>
    </article>
  );
}
