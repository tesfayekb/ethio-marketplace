import { Suspense, useState } from "react";
import { createPortal } from "react-dom";

import { FilterChips } from "@/components/shell/filter-chips";
import type { FilterDraftValues } from "@/components/shell/filter-draft";
import type { TableFilter, TableSwitchFilter } from "@/components/shell/table-filters";
import type { FindCount, FindSort } from "@/features/feed/find-spec";
import { useI18n } from "@/i18n";
import { resilientLazy } from "@/lib/resilient-lazy";

import type { FilterSheetProps } from "./filter-sheet";
import type { SortSheet as SortSheetPart } from "./sort-sheet";

/** Which of the bar's two sheets is open; the bar's two buttons say it (find-buttons.tsx). */
export type FindSheet = "filters" | "sort" | null;

// The two sheets arrive at a person's first press: an overlay has no box to hold, so each waits
// as nothing (INC-1200).
const FilterSheet = resilientLazy<FilterSheetProps>(
  () => import("./filter-sheet").then((module) => module.FilterSheet),
  "filter sheet",
  () => null,
);
const SortSheet = resilientLazy<Parameters<typeof SortSheetPart>[0]>(
  () => import("./sort-sheet").then((module) => module.SortSheet),
  "sort sheet",
  () => null,
);

/**
 * L5A1 / L5A2 (ruling 3) — WHAT A FIND BAR DRAWS BESIDE ITS TWO BUTTONS: the results line, the
 * active filters as chips with Clear all, and the two sheets. It arrives with the bar's on-demand
 * part (feed-find.tsx), inside the member layer's gate, so its words are that layer's. It holds
 * nothing but which sheet it has met: the filters, the sort, the count, the open sheet and every
 * handler are the page's.
 *
 * `countSlot` is the place the bar's first paint keeps beside its buttons for the results line
 * (find-buttons.tsx); with none the line is drawn here, before the chips.
 */
export function FindParts({
  testid,
  here,
  rows,
  sheetRows = rows,
  price,
  photos,
  sort,
  onSort,
  count,
  onRetryCount,
  onDraft,
  onShow,
  place,
  sheet,
  onSheet,
  countSlot,
}: {
  testid: string;
  /** "Only in <place>": the sheet's first row and, when on, the first chip; absent with no place. */
  here?: TableSwitchFilter;
  rows: readonly TableFilter[];
  /** The rows the open sheet draws when its draft asks for others than the chips' (INC-1938). */
  sheetRows?: readonly TableFilter[];
  price?: Extract<TableFilter, { kind: "price" }>;
  photos: TableSwitchFilter;
  sort: FindSort;
  onSort: (sort: FindSort) => void;
  count: FindCount;
  onRetryCount: () => void;
  onDraft?: (values: FilterDraftValues) => void;
  onShow: (values: FilterDraftValues) => void;
  /** The place the list covers, named in the results line; absent or null: the line names none. */
  place?: string | null;
  sheet: FindSheet;
  onSheet: (sheet: FindSheet) => void;
  countSlot?: HTMLElement | null;
}) {
  const { tv } = useI18n();
  // A sheet is drawn from its first opening on, so its closing can play out.
  const [met, setMet] = useState({ filters: sheet === "filters", sort: sheet === "sort" });
  if (sheet !== null && !met[sheet]) setMet({ ...met, [sheet]: true });
  // INC-2012 — a number counted past the chosen place is not said of it.
  const named =
    place !== undefined && place !== null && !(count.state === "ready" && count.wider === true);
  const filters = [
    ...(here === undefined ? [] : [here]),
    ...rows,
    ...(price === undefined ? [] : [price]),
    photos,
  ];
  const line =
    count.state === "ready" ? (
      <p data-testid={`${testid}-count`} className="ms-auto text-sm text-muted-foreground">
        {named
          ? count.over
            ? tv("find.countIn.over", { count: count.count, place })
            : tv("find.countIn", { count: count.count, place })
          : count.over
            ? tv("find.count.over", { count: count.count })
            : tv("find.count", { count: count.count })}
      </p>
    ) : null;
  return (
    <>
      {line === null || countSlot === undefined || countSlot === null
        ? line
        : createPortal(line, countSlot)}
      {/* A row of its own under the buttons; with no chip and no notice it takes no room. */}
      <div className="mt-2 flex min-w-0 flex-col gap-2 empty:hidden">
        <FilterChips testid={`${testid}-chips`} filters={filters} />
      </div>
      {met.filters ? (
        <Suspense fallback={null}>
          <FilterSheet
            testid={`${testid}-filter-sheet`}
            open={sheet === "filters"}
            onOpenChange={(open) => onSheet(open ? "filters" : null)}
            {...(here === undefined ? {} : { here })}
            rows={sheetRows}
            {...(price === undefined ? {} : { price })}
            photos={photos}
            count={count}
            onRetryCount={onRetryCount}
            {...(onDraft === undefined ? {} : { onDraft })}
            onShow={onShow}
          />
        </Suspense>
      ) : null}
      {met.sort ? (
        <Suspense fallback={null}>
          <SortSheet
            testid={`${testid}-sort-sheet`}
            open={sheet === "sort"}
            onOpenChange={(open) => onSheet(open ? "sort" : null)}
            sort={sort}
            onSort={onSort}
          />
        </Suspense>
      ) : null}
    </>
  );
}
