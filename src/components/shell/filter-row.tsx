import type { ReactNode } from "react";

/**
 * Bundle 2 (INC-1146) — a table filter's ROW: its name and its control beside it at every width. Presentational: a page wires it in a later bundle.
 */
export function FilterRow({
  label,
  htmlFor,
  labelId,
  children,
  testId,
  dates = false,
  wrapName = false,
}: {
  label: string;
  /** The control's id, so the name labels it. */
  htmlFor?: string;
  labelId?: string;
  children: ReactNode;
  testId?: string;
  /** Only the date pair may occupy a second row. */
  dates?: boolean;
  /**
   * L5A2 (ruling 5) — the name is shown whole: it wraps onto further lines and is never cut. The
   * default keeps one line, cut with the whole name as its title (every table's panel).
   */
  wrapName?: boolean;
}) {
  return (
    <div
      data-filter-row=""
      data-testid={testId}
      className="flex min-h-11 min-w-0 flex-wrap items-center gap-3 md:pointer-fine:min-h-9"
    >
      <label
        id={labelId}
        htmlFor={htmlFor}
        {...(wrapName ? {} : { title: label })}
        className={
          wrapName
            ? "w-1/3 min-w-0 text-sm font-medium break-words text-foreground"
            : "w-1/3 min-w-0 truncate text-sm font-medium text-foreground"
        }
      >
        {label}
      </label>
      <div className={dates ? "w-full min-w-0" : "min-w-0 flex-1"}>{children}</div>
    </div>
  );
}
