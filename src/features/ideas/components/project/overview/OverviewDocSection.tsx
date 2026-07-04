import type { ReactNode } from "react";

type OverviewDocSectionProps = {
  index: string;
  title: string;
  lead?: string;
  children: ReactNode;
  variant?: "default" | "accent" | "warn";
  headerAction?: ReactNode;
  footer?: ReactNode;
};

export function OverviewDocSection({
  index,
  title,
  lead,
  children,
  variant = "default",
  headerAction,
  footer,
}: OverviewDocSectionProps) {
  return (
    <section className={`brainstorm-section ${variant} ${footer ? "has-comments-open" : ""}`} id={`brainstorm-${index}`}>
      <header className="brainstorm-section-head">
        <span className="brainstorm-index">{index}</span>
        <div className="brainstorm-section-titles">
          <h3>{title}</h3>
          {lead ? <p className="brainstorm-section-lead">{lead}</p> : null}
        </div>
        {headerAction ? <div className="brainstorm-section-head-action">{headerAction}</div> : null}
      </header>
      <div className="brainstorm-section-body">{children}</div>
      {footer ? <div className="brainstorm-section-footer">{footer}</div> : null}
    </section>
  );
}
