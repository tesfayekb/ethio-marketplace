import { FailedMark } from "@/components/shell/failed-mark";
import type { PanelDotState } from "@/components/shell/use-panel-dots";
import { cn } from "@/lib/utils";

/**
 * Stage 3 (LS3A, DEC-659) — A PANEL'S MARK, drawn on its name: the red dot while the panel holds
 * something unseen, the shared failed mark when its count could not be read, nothing otherwise.
 * It sits out of the flow (absolute, in a positioned control), so the control keeps its size. The
 * mark itself is hidden from assistive reading: its words are the name of the control that carries
 * it (`PanelDotState.name`, usePanelDots).
 */
export function PanelDot({
  dot,
  testId,
  failedTestId,
  className,
}: {
  dot: PanelDotState;
  testId: string;
  failedTestId: string;
  className?: string;
}) {
  if (dot.kind === "none") return null;
  if (dot.kind === "failed")
    return (
      <span className={cn("pointer-events-none absolute size-2", className)}>
        <FailedMark testId={failedTestId} reason={dot.reason} diagnostic={dot.diagnostic} />
      </span>
    );
  return (
    <span
      aria-hidden="true"
      data-testid={testId}
      className={cn("pointer-events-none absolute size-2 rounded-full bg-destructive", className)}
    />
  );
}

export default PanelDot;
