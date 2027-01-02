import { useEffect, type RefObject } from "react";

import { loadOnce } from "@/lib/load-once";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";

// Fetched only where a part stands under the page's bands, never on first paint (CF-AREA-1).
const VISIBLE_AREA = loadOnce(() => import("@/lib/visible-area"));

/**
 * INC-1825 — THE EDGE A PART STANDS UNDER. A part that stays in view while its page scrolls (the
 * comparison's heads, the ad page's section bar, a conversation's head) stands at the lower edge
 * of the page's own bands, however many rows those have now. This is the one place that asks the
 * visible-area reader for that edge and writes it, in pixels, into the part's own property; until
 * it has answered, or when its download fails (the shell says so), the part keeps its stylesheet's offset.
 */
export function useBandEdge(
  part: RefObject<HTMLElement | null>,
  property: `--${string}`,
  on = true,
): void {
  useEffect(() => {
    const held = part.current;
    if (!on || held === null) return;
    let stop: (() => void) | null = null;
    let active = true;
    VISIBLE_AREA.load().then(
      ({ watchChromeTop }) => {
        if (!active) return;
        stop = watchChromeTop((top) => held.style.setProperty(property, `${top}px`));
      },
      (error: unknown) => reportOnDemandFailure(`the offset ${property}`, error),
    );
    return () => {
      active = false;
      stop?.();
    };
  }, [part, property, on]);
}
