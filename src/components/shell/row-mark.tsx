import { FailedMark } from "@/components/shell/failed-mark";
import type { FailureKind } from "@/components/shell/failure-reason";
import { cn } from "@/lib/utils";

/**
 * INC-1502 (the admin menu by relation) — a menu row's mark, drawn on its icon tile: the red dot while
 * the server raises the row's alert (DEC-219), the grey marker with its reason when the alert's read
 * failed (INC-1407). ONE drawer for the rail's rows and the side panel's rows (submenu-impl.tsx), so a
 * mark looks the same wherever its row is drawn.
 *
 * INC-1598 — a mark is never colour or shape alone: whoever builds one gives its `reason`, the
 * translated words of the one reader (`navMarkWords`, admin-nav-layer.ts), and the row draws them
 * beside its name (`RowMarkReason`). Guard: src/features/admin/nav-alerts.census.test.ts (NAR-3).
 */
export type RowMarkState = {
  readonly alert?: boolean;
  readonly alertFailed?: { readonly reason: FailureKind; readonly diagnostic: string };
  /** The mark's reason in words a sighted reader sees: which check, or that it could not be checked. */
  readonly reason?: string;
};

/**
 * INC-1598 — the mark's reason, drawn beside the row's name. The row's accessible name already
 * carries the same words, so the line itself is hidden from assistive technology.
 */
function RowMarkReason({
  reason,
  failed,
  className,
}: {
  reason: string;
  failed: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-testid="rail-alert-reason"
      className={cn(
        "ms-auto min-w-0 truncate ps-2 text-xs font-medium",
        failed ? "text-muted-foreground" : "text-destructive",
        className,
      )}
    >
      {reason}
    </span>
  );
}

/**
 * INC-1655 — what stands beside a row's name: its mark's reason, or how many are new. ONE drawer for
 * the rail's rows and a side panel's rows, so neither ever joins them into the name itself. The
 * row's accessible name already carries the same words.
 */
export function RowBeside({
  row: { reason, alertFailed, count },
  className,
}: {
  row: RowMarkState & { readonly count?: string };
  className?: string;
}) {
  return (
    <>
      {reason !== undefined ? (
        <RowMarkReason reason={reason} failed={alertFailed !== undefined} className={className} />
      ) : null}
      {count !== undefined ? (
        <span
          aria-hidden="true"
          data-testid="rail-count"
          className={cn(
            className,
            "ms-auto shrink-0 rounded-full bg-destructive px-1.5 text-xs font-semibold leading-5 text-destructive-foreground",
          )}
        >
          {count}
        </span>
      ) : null}
    </>
  );
}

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
