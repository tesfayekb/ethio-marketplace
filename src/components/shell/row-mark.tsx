import { FailedMark } from "@/components/shell/failed-mark";
import type { FailureKind } from "@/components/shell/failure-reason";

/**
 * INC-1502 (the admin menu by relation) — a menu row's mark, drawn on its icon tile: the red dot while
 * the server raises the row's alert (DEC-219), the grey marker with its reason when the alert's read
 * failed (INC-1407). ONE drawer for the rail's rows and the side panel's rows (submenu-impl.tsx), so a
 * mark looks the same wherever its row is drawn.
 */
export type RowMarkState = {
  readonly alert?: boolean;
  readonly alertFailed?: { readonly reason: FailureKind; readonly diagnostic: string };
};

export function RowMark({ alert, alertFailed }: RowMarkState) {
  return (
    <>
      {alert ? (
        <span
          aria-hidden="true"
          data-testid="rail-alert"
          className="absolute -end-0.5 -top-0.5 h-2 w-2 rounded-full bg-destructive"
        />
      ) : null}
      {alertFailed ? (
        <FailedMark
          testId="rail-alert-failed"
          reason={alertFailed.reason}
          diagnostic={alertFailed.diagnostic}
        />
      ) : null}
    </>
  );
}
