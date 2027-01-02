import { useLayoutEffect, useRef, type ReactNode } from "react";

import { VIEW_AS_BAR_CLASS } from "./view-as-bar-look";

/**
 * INC-1811 — THE VIEW-AS BAR MAKES ITS OWN ROOM. Both view-as bars (the banner, and the notice that
 * stands in when the banner could not load) are drawn here. The bar stands at the foot of the
 * screen, on the phone's own bar, and tells the page its height in `--view-as-bar` for as long as it
 * is drawn: `--bottom-bar` (styles.css) holds it, and everything that keeps clear of the foot reads
 * that one property. So no line of the page and no control is ever under it, however many rows its
 * words take.
 */
export function ViewAsBar({
  testid,
  role,
  children,
}: {
  testid?: string;
  role?: "status";
  children: ReactNode;
}) {
  const bar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = bar.current;
    if (node === null) return;
    const page = document.documentElement.style;
    const tell = () => page.setProperty("--view-as-bar", `${node.offsetHeight}px`);
    tell();
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(tell);
    watch?.observe(node);
    return () => {
      watch?.disconnect();
      page.removeProperty("--view-as-bar");
    };
  }, []);
  return (
    <div
      ref={bar}
      data-testid={testid}
      data-chrome="bottom"
      role={role}
      className={VIEW_AS_BAR_CLASS}
    >
      {children}
    </div>
  );
}
