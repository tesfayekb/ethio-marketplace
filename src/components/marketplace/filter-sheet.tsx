import { useEffect, useRef } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { useFilterDraft, type FilterDraftValues } from "@/components/shell/filter-draft";
import { FilterPanelBody } from "@/components/shell/filter-panel-facade";
import {
  tableFilterState,
  tableFiltersValid,
  type TableFilter,
  type TableSwitchFilter,
} from "@/components/shell/table-filters";
import { Button } from "@/components/ui/button";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { FindCount } from "@/features/feed/find-spec";
import { useIsMobile } from "@/hooks/use-mobile";
import { useI18n } from "@/i18n";

export interface FilterSheetProps {
  testid: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** "Only in <place>", the first row; a list with no place chosen draws none. */
  here?: TableSwitchFilter;
  /** The category's rows, in the order they are drawn. */
  rows: readonly TableFilter[];
  /** The price row, after the rows; a list with no price draws none. */
  price?: Extract<TableFilter, { kind: "price" }>;
  /** "With photos only", the last row. */
  photos: TableSwitchFilter;
  /** How many ads the draft would show. */
  count: FindCount;
  onRetryCount: () => void;
  /** Said at each change of the draft, so the page can count for it. */
  onDraft?: (values: FilterDraftValues) => void;
  /** Show: the draft, whole and at once. */
  onShow: (values: FilterDraftValues) => void;
}

/** A select of the sheet takes one value (the task's rule for a list of ads). */
function oneValue(filter: TableFilter): TableFilter {
  return filter.kind === "select"
    ? { ...filter, multiple: false, value: filter.value.slice(0, 1) }
    : filter;
}

/** A drafted choice its list no longer offers (another make's model) is drawn as no choice. */
function offeredValue(filter: TableFilter): TableFilter {
  return filter.kind === "select"
    ? {
        ...filter,
        value: filter.value.filter((value) => filter.options.some((o) => o.value === value)),
      }
    : filter;
}

/** The sheet's content: mounted with each opening, so a draft never outlives its sheet. */
function FilterSheetDraft({
  testid,
  here,
  rows,
  price,
  photos,
  count,
  onRetryCount,
  onDraft,
  onShow,
  close,
}: Omit<FilterSheetProps, "open" | "onOpenChange"> & { close: () => void }) {
  const { t, tv } = useI18n();
  const all = [
    ...(here === undefined ? [] : [here]),
    ...rows,
    ...(price === undefined ? [] : [price]),
    photos,
  ].map(oneValue);
  const draft = useFilterDraft(all);
  const state = tableFilterState(draft.filters);
  const said = useRef(state);
  const sayDraft = useRef(onDraft);
  const values = useRef(draft.values);
  useEffect(() => {
    sayDraft.current = onDraft;
    values.current = draft.values;
  });
  useEffect(() => {
    if (said.current === state) return;
    said.current = state;
    sayDraft.current?.(values.current());
  }, [state]);
  const show =
    count.state !== "ready"
      ? t("find.show.plain")
      : count.over
        ? tv("find.show.over", { count: count.count })
        : tv("find.show", { count: count.count });
  return (
    <>
      <PanelHeader>
        <SheetTitle>{t("prim.table.filters")}</SheetTitle>
        <SheetDescription>{t("prim.table.filtersDescription")}</SheetDescription>
      </PanelHeader>
      <PanelBody>
        <FilterPanelBody
          filters={draft.filters.map(offeredValue)}
          wrapNames
          words={{
            all: t("prim.table.all"),
            search: t("prim.filter.search"),
            none: t("prim.filter.none"),
            max: (n: number) => tv("prim.filter.max", { n }),
          }}
        />
        {count.state === "failed" ? (
          <div className="mt-3">
            <FailureNotice
              error={count.error}
              testid={`${testid}-count-failed`}
              size="line"
              subject={t("find.countFailed")}
              onRetry={onRetryCount}
            />
          </div>
        ) : null}
      </PanelBody>
      <PanelFooter>
        <Button
          type="button"
          variant="link"
          className="h-11 px-1 text-muted-foreground underline md:pointer-fine:h-9"
          data-testid={`${testid}-reset`}
          onClick={draft.reset}
        >
          {t("find.reset")}
        </Button>
        <Button
          type="button"
          size="touch"
          className="ms-auto flex-1 md:pointer-fine:h-9 md:pointer-fine:min-h-9 md:flex-none"
          data-testid={`${testid}-show`}
          aria-busy={count.state === "loading" ? true : undefined}
          disabled={!tableFiltersValid(draft.filters)}
          onClick={() => {
            onShow(draft.values());
            close();
          }}
        >
          {show}
        </Button>
      </PanelFooter>
    </>
  );
}

/**
 * L5A1 — THE FILTER SHEET of a list of ads: "Only in <place>" when a place is chosen (L5A2 ruling
 * 4), then the category's rows, then the price, then "With photos only", drawn by the shell's one panel body (fetched on demand, as a table's panel fetches it).
 * It edits a DRAFT and hands it over on Show; closing any other way changes nothing. Reset empties
 * the draft. A count that failed is said in the body's last row with Retry, and Show still works.
 * From the bottom on a phone, at the side from md.
 */
export function FilterSheet({ open, onOpenChange, ...rest }: FilterSheetProps) {
  const isMobile = useIsMobile();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isMobile ? "bottom" : "end"}
        bands
        data-testid={`${rest.testid}-panel`}
        closeTestId={`${rest.testid}-close`}
      >
        <FilterSheetDraft {...rest} close={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}
