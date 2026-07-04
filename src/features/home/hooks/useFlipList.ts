import { useCallback, useLayoutEffect, useRef } from "react";

export function useFlipList(itemIds: number[]) {
  const tops = useRef(new Map<number, number>());
  const nodes = useRef(new Map<number, HTMLElement>());

  const setRowRef = useCallback(
    (id: number) => (node: HTMLElement | null) => {
      if (node) nodes.current.set(id, node);
      else nodes.current.delete(id);
    },
    [],
  );

  useLayoutEffect(() => {
    const nextTops = new Map<number, number>();
    nodes.current.forEach((node, id) => {
      nextTops.set(id, node.getBoundingClientRect().top);
    });

    nodes.current.forEach((node, id) => {
      const prevTop = tops.current.get(id);
      const nextTop = nextTops.get(id);
      if (prevTop == null || nextTop == null) return;
      const delta = prevTop - nextTop;
      if (Math.abs(delta) < 2) return;

      node.classList.add("is-flipping");
      node.style.transform = `translateY(${delta}px)`;
      requestAnimationFrame(() => {
        node.style.transition = "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)";
        node.style.transform = "";
      });

      const onEnd = () => {
        node.classList.remove("is-flipping");
        node.style.transition = "";
        node.removeEventListener("transitionend", onEnd);
      };
      node.addEventListener("transitionend", onEnd);
    });

    tops.current = nextTops;
  }, [itemIds.join(",")]);

  return setRowRef;
}
