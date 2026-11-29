import { Spinner } from "@/components/brand/spinner";
import { cn } from "@/lib/utils";

/**
 * ONE LOADING STATE (L2 Part 2; C-rules: every screen has a translated loading state). A screen
 * waiting for its data draws this, never its own words, pulse or spinner: a status region whose
 * translated label is read by screen readers, and a box sized like what it will show.
 *
 * - `line` (the default): one line of text's height (`1lh` of the caller's own text size), so the
 *   line that replaces it lands in the same box.
 * - `rows`: `rows` such lines, for a list or a table's body.
 * - `block`: a card-sized block (`h-24`), for a panel whose content arrives whole.
 * - `spinner`: the woven-diamond spinner with its label shown, for a wait whose shape is unknown
 *   (a lazy piece, the strings layer, the next page of a feed).
 *
 * The shaped callers that draw a known shape of their own (FeedFallback, DetailPanel, StatCard,
 * ChartFrame) keep their Skeletons and their screen-reader label; the census beside this file
 * names them.
 */
/**
 * The placeholder pulse every loading shape draws, and the shaped callers' own boxes (FeedFallback,
 * DetailPanel, StatCard, ChartFrame) draw too. It lives here, beside the one loading state, so it
 * rides in the entry every page already downloads and never in a chunk of its own (DEC-362).
 */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("animate-pulse rounded-md bg-primary/10", className)} {...props} />;
}

export type LoadingShape = "line" | "rows" | "block" | "spinner";

export function LoadingState({
  label,
  shape = "line",
  rows = 3,
  className,
  testid,
}: {
  /** The translated words a screen reader hears (and the spinner shows). */
  label: string;
  shape?: LoadingShape;
  /** `rows` only: how many lines. */
  rows?: number;
  className?: string;
  testid?: string;
}) {
  if (shape === "spinner") {
    return (
      <span data-testid={testid} className={cn("inline-flex", className)}>
        <Spinner label={label} />
      </span>
    );
  }
  const count = shape === "rows" ? Math.max(1, rows) : 1;
  return (
    <div
      aria-busy="true"
      data-testid={testid}
      data-loading-shape={shape}
      className={cn("min-w-0", shape === "rows" && "space-y-2", className)}
    >
      <span role="status" aria-live="polite" className="sr-only">
        {label}
      </span>
      {shape === "block" ? (
        <Skeleton aria-hidden="true" className="h-24 w-full" />
      ) : (
        Array.from({ length: count }, (_, index) => (
          <Skeleton
            key={index}
            aria-hidden="true"
            className={cn(
              "h-[1lh] max-w-full",
              index === count - 1 ? "w-1/2" : "w-full",
              count === 1 && "w-40",
            )}
          />
        ))
      )}
    </div>
  );
}

export default LoadingState;
