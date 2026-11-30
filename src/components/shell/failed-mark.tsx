import type { FailureKind } from "@/components/shell/failure-reason";
import { ALERT_FAILED_MARK } from "@/components/shell/admin-nav-layer";

/**
 * INC-1407 — THE FAILED MARK: the one marker a menu mark whose read failed draws, a hollow grey
 * diamond (`ALERT_FAILED_MARK`), never the raised mark's red dot. It draws no words: it is
 * `aria-hidden`, and its words are the entry's own name or the line the ☰ names by
 * `aria-describedby`. It carries the read's reason as `data-failure-reason` (the failure crawl's
 * contract) and its class as `data-failure-class`. The rail's tile, the phone menu's row and the ☰
 * draw only this; the failure notice's census counts it as an outlet (FNC-7).
 */
export function FailedMark({
  testId,
  reason,
  diagnostic,
}: {
  testId: string;
  reason: FailureKind;
  diagnostic: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-testid={testId}
      data-failure-reason={reason}
      data-failure-class={diagnostic}
      className={ALERT_FAILED_MARK}
    />
  );
}
