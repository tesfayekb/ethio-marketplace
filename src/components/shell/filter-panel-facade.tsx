import { useEffect, useState } from "react";
import { loadFilterPanel, readyFilterPanel } from "./filter-panel-loader";
import type { TableFilter, TableFilterWords } from "./table-filters";

/**
 * The box a filter's row holds while the rows download: one row's height, by its kind. The dates
 * hold two labelled boxes; a range holds a second row when it offers another unit; a price holds
 * its range, its currency and, when the list offers one, its period.
 */
function filterPlaceholderClass(filter: TableFilter): string | null {
  const one = "h-11 md:pointer-fine:h-9";
  const two = "h-25 md:pointer-fine:h-21";
  const three = "h-39 md:pointer-fine:h-33";
  if (filter.kind === "select" || filter.kind === "switch" || filter.kind === "text") return one;
  if (filter.kind === "dates") return "h-24 md:pointer-fine:h-22";
  if (filter.kind === "range") return filter.otherUnit === undefined ? one : two;
  if (filter.kind === "price") return filter.periods === undefined ? two : three;
  // A kind no branch names holds no box; filter-kinds.test.ts fails on it by name.
  filter satisfies never;
  return null;
}

/** The overlay preload evaluates neither the calendar nor the failure reporter. */
export function FilterPanelBody(props: {
  filters: readonly TableFilter[];
  words: TableFilterWords;
  /** L5A2 (ruling 5) — every row's name is shown whole, wrapped; the default cuts it to one line. */
  wrapNames?: boolean;
}) {
  const [implementation, setImplementation] = useState(readyFilterPanel);
  useEffect(() => {
    if (implementation !== null) return;
    let mounted = true;
    void loadFilterPanel().then((loaded) => {
      if (mounted) setImplementation(loaded);
    });
    return () => {
      mounted = false;
    };
  }, [implementation]);
  return implementation === null ? (
    <div aria-busy="true" data-filter-loading="" className="flex min-w-0 flex-col gap-3">
      {props.filters.map((filter) => (
        <div
          key={filter.id}
          data-filter-placeholder={filter.id}
          aria-hidden="true"
          className={filterPlaceholderClass(filter) ?? undefined}
        />
      ))}
    </div>
  ) : (
    <implementation.FilterPanelBody {...props} />
  );
}
