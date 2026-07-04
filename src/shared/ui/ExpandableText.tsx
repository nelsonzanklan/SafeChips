import { useLayoutEffect, useRef, useState } from "react";

type ExpandableTextProps = {
  text: string;
  maxLines?: number;
  className?: string;
};

export function ExpandableText({ text, maxLines = 3, className = "" }: ExpandableTextProps) {
  const contentRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [fullHeight, setFullHeight] = useState(0);
  const [collapsedHeight, setCollapsedHeight] = useState(0);
  const [canExpand, setCanExpand] = useState(false);

  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const measure = () => {
      const styles = getComputedStyle(el);
      const lineHeight = Number.parseFloat(styles.lineHeight);
      const safeLineHeight = Number.isFinite(lineHeight) ? lineHeight : 22;
      const full = el.scrollHeight;
      const collapsed = safeLineHeight * maxLines;

      setFullHeight(full);
      setCollapsedHeight(collapsed);
      setCanExpand(full > collapsed + 2);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, maxLines]);

  if (!text) return null;

  const showToggle = canExpand;
  const currentHeight = expanded || !showToggle ? fullHeight : collapsedHeight;

  return (
    <div className={`expandable-text ${expanded ? "is-expanded" : ""} ${showToggle ? "has-toggle" : ""}`}>
      <div
        className="expandable-text-viewport"
        style={{ maxHeight: currentHeight > 0 ? currentHeight : undefined }}
      >
        <p ref={contentRef} className={className}>
          {text}
        </p>
      </div>
      {showToggle && (
        <button
          type="button"
          className="expandable-text-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? "Voir moins" : "Voir plus"}
        </button>
      )}
    </div>
  );
}
