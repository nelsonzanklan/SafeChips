import type { ReactNode } from "react";

type ProjectSectionProps = {
  id: string;
  title: string;
  eyebrow?: string;
  children: ReactNode;
};

export function ProjectSection({ id, title, eyebrow, children }: ProjectSectionProps) {
  return (
    <section className="project-section" id={id}>
      <header className="project-section-head">
        {eyebrow ? <p className="project-eyebrow">{eyebrow}</p> : null}
        <h2>{title}</h2>
      </header>
      <div className="project-section-body">{children}</div>
    </section>
  );
}
