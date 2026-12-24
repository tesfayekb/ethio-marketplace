import { ArrowUpDown } from "lucide-react";
import { Suspense, useState } from "react";

import { FilterChips, FiltersTrigger } from "@/components/shell/filter-chips";
import type { FilterDraftValues } from "@/components/shell/filter-draft";
import { PressLabel } from "@/components/shell/press-label";
import { StringsLayerGate } from "@/components/shell/strings-layer-gate";
import type { TableFilter, TableSwitchFilter } from "@/components/shell/table-filters";
import { Button } from "@/components/ui/button";
import type { FindCount, FindSort } from "@/features/feed/find-spec";
import { useI18n } from "@/i18n";
import { resilientLazy } from "@/lib/resilient-lazy";

import type { FilterSheetProps } from "./filter-sheet";
import type { SortSheet as SortSheetPart } from "./sort-sheet";

// The two sheets arrive on a person's first press (or their pointer's or focus's arrival): an
// overlay has no box to hold, so each waits as nothing (INC-1200).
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

const SORT_NAME = {
  best: "find.sort.best",
  new: "find.sort.new",
  price_asc: "find.sort.priceAsc",
  price_desc: "find.sort.priceDesc",
} as const satisfies Record<FindSort, string>;

/**
 * L5A1 — THE FIND BAR over a list of ads: the Filters button with its badge, the Sort button
 * naming the current order, the active filters as chips with Clear all, and the count line. It
 * holds nothing but which sheet is open: the filters, the sort, the count and every handler are
 * the page's.
 *
 * L5A2 (ruling 1, decision 11) — the bar's own words ride in every page's first download; the two
 * sheets' words stay in the member layer, which this bar's gate loads around each sheet at its
 * first opening (DEC-718: a layer is code, loaded for a visitor who is not signed in too).
 * `place` makes the count line name the place the list covers; `onFiltersOpen` says when the
 * filter sheet opens and closes, so the page reads and counts only then.
 */
export function FindBar({
  testid,
  rows,
  price,
  photos,
  sort,
  onSort,
  count,
  onRetryCount,
  onDraft,
  onShow,
  place,
  onFiltersOpen,
}: {
  testid: string;
  rows: readonly TableFilter[];
  price?: Extract<TableFilter, { kind: "price" }>;
  photos: TableSwitchFilter;
  sort: FindSort;
  onSort: (sort: FindSort) => void;
  count: FindCount;
  onRetryCount: () => void;
  onDraft?: (values: FilterDraftValues) => void;
  onShow: (values: FilterDraftValues) => void;
  /** The place the list covers, named in the count line; absent or null: the line names none. */
  place?: string | null;
  onFiltersOpen?: (open: boolean) => void;
}) {
  const { t, tv } = useI18n();
  const [sheet, setSheet] = useState<"filters" | "sort" | null>(null);
  // A sheet is drawn from its first opening on, so its closing can play out.
  const [met, setMet] = useState({ filters: false, sort: false });
  const openSheet = (which: "filters" | "sort") => {
    setMet((current) => ({ ...current, [which]: true }));
    setSheet(which);
    if (which === "filters") onFiltersOpen?.(true);
  };
  const named = place !== undefined && place !== null;
  const filters = [...rows, ...(price === undefined ? [] : [price]), photos];
  const label = t("prim.table.filters");
  const sortLabel = tv("find.sort.button", { order: t(SORT_NAME[sort]) });
  return (
    <div data-testid={testid} className="relative flex min-w-0 flex-col gap-2">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <PressLabel label={label}>
          <FiltersTrigger
            testid={`${testid}-filters`}
            label={label}
            filters={filters}
            aria-haspopup="dialog"
            onClick={() => openSheet("filters")}
          />
        </PressLabel>
        <Button
          type="button"
          variant="outline"
          data-testid={`${testid}-sort`}
          aria-haspopup="dialog"
          className="h-11 min-w-0 md:pointer-fine:h-9"
          onClick={() => openSheet("sort")}
        >
          <ArrowUpDown aria-hidden="true" />
          <span className="min-w-0 truncate">{sortLabel}</span>
        </Button>
        {count.state === "ready" ? (
          <p data-testid={`${testid}-count`} className="ms-auto text-sm text-muted-foreground">
            {named
              ? count.over
                ? tv("find.countIn.over", { count: count.count, place })
                : tv("find.countIn", { count: count.count, place })
              : count.over
                ? tv("find.count.over", { count: count.count })
                : tv("find.count", { count: count.count })}
          </p>
        ) : null}
      </div>
      <FilterChips testid={`${testid}-chips`} filters={filters} />
      {met.filters || met.sort ? (
        // Out of the bar's flow: the gate's waiting line and its failure line take no room of the
        // page's, and the sheets themselves draw on the top layer.
        <div className="pointer-events-none absolute inset-x-0 top-full z-10 [&>*]:pointer-events-auto [&>*]:bg-background">
          <StringsLayerGate layers={["member"]}>
            {met.filters ? (
              <Suspense fallback={null}>
                <FilterSheet
                  testid={`${testid}-filter-sheet`}
                  open={sheet === "filters"}
                  onOpenChange={(open) => {
                    setSheet(open ? "filters" : null);
                    onFiltersOpen?.(open);
                  }}
                  rows={rows}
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
                  onOpenChange={(open) => setSheet(open ? "sort" : null)}
                  sort={sort}
                  onSort={onSort}
                />
              </Suspense>
            ) : null}
          </StringsLayerGate>
        </div>
      ) : null}
    </div>
  );
}
