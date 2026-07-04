import type { ReactNode } from "react";

export function formatCommentBody(body: string): ReactNode[] {
  return body.split(/(@[\w.]+)/g).map((part, index) =>
    part.startsWith("@") ? (
      <span className="ph-mention" key={`${part}-${index}`}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
