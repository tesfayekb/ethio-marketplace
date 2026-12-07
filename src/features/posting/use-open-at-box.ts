import { useEffect, useRef } from "react";

import { boxStep, boxTarget } from "./edit-box";
import type { EditBox } from "./edit-box-search";
import { focusField } from "./field-refusals";

/**
 * Stage 2 part C — open the edit wizard at the box a screening reason names: once the ad
 * has loaded, move to the step that holds the box (once per mount), and after that step has
 * drawn, move to the control through the one move, `focusField`.
 */
export function useOpenAtBox(
  box: EditBox | null,
  draft: { loading: boolean; step: number; goTo: (step: number) => void },
): void {
  const target = box === null ? null : boxStep(box);
  const moved = useRef(false);
  const focused = useRef(false);
  const { loading, step, goTo } = draft;
  useEffect(() => {
    if (target === null || loading || moved.current) return;
    moved.current = true;
    goTo(target);
  }, [target, loading, goTo]);
  useEffect(() => {
    if (box === null || target === null || !moved.current || focused.current) return;
    if (step !== target) return;
    focused.current = true;
    const frame = requestAnimationFrame(() => focusField(boxTarget(box)));
    return () => cancelAnimationFrame(frame);
  }, [box, target, step]);
}
