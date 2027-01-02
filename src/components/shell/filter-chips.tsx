import { ListFilter, X } from "lucide-react";
import { forwardRef, type ComponentPropsWithoutRef } from "react";

import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { useI18n } from "@/i18n";
import { formatNumber, moneyText } from "@/lib/format";

import { FilterPanelBody } from "./filter-panel-facade";
import { preloadFilterPanel } from "./filter-panel-loader";
import { FailureNotice } from "./failure-notice";
import {
  choiceFailures,
  clearTableFilters,
  tableFilterChips,
  tableFilterState,
  type FilterChipWords,
  type TableFilter,
} from "./table-filters";

import { PressLabel } from "./press-label";
import { ToolbarPanel } from "./toolbar-panel";

/**
 * L5A1 (ruling 1, decision 2) — THE CHIPS' WORDS, built once from the reader's language: a range's
 * numbers through `formatNumber`, a price's through `moneyText`, the sentence through `tv`.
 */
function useFilterChipWords(): FilterChipWords {
  const { tv, language } = useI18n();
  // A range with no unit, and a price whose money text already names its currency, leave the
  // sentence's unit empty: its spare space is taken out, never drawn.
  const say = (name: string, min: string | undefined, max: string | undefined, unit: string) =>
    (min !== undefined && max !== undefined
      ? tv("find.chip.between", { name, min, max, unit })
      : min !== undefined
        ? tv("find.chip.from", { name, min, unit })
        : tv("find.chip.upTo", { name, max: max ?? "", unit })
    )
      .replace(/ {2,}/g, " ")
      .trim();
  const number = (value: number | undefined) =>
    value === undefined ? undefined : formatNumber(value, language);
  return {
    range: (name, min, max, unit) => say(name, number(min), number(max), unit),
    // The money formatter writes the amount with its currency once: on the highest when both are
    // given, else on the one given.
    price: (name, min, max, currency) => {
      const money = (value: number | undefined) =>
        value === undefined ? undefined : moneyText(value, currency, language);
      return say(name, max === undefined ? money(min) : number(min), money(max), "");
    },
  };
}

/**
 * L5A1 (ruling 1, decision 1) — THE FILTERS BUTTON AND ITS BADGE, apart from the panel it opens:
 * FiltersButton draws it as its panel's trigger, the marketplace's bar as its sheet's opener.
 */
export const FiltersTrigger = forwardRef<
  HTMLButtonElement,
  {
    testid: string;
    label: string;
    filters: readonly TableFilter[];
  } & ComponentPropsWithoutRef<"button">
>(function FiltersTrigger({ testid, label, filters, onPointerEnter, onFocus, ...props }, ref) {
  // The badge counts what the chips list: one for each active filter's chip.
  const count = tableFilterChips(filters, useFilterChipWords()).length;
  return (
    <Button
      {...props}
      ref={ref}
      type="button"
      variant="outline"
      data-testid={testid}
      onPointerEnter={(event) => {
        preloadFilterPanel();
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        preloadFilterPanel();
        onFocus?.(event);
      }}
      className="relative h-11 max-md:w-11 max-md:px-0 md:pointer-fine:h-9"
    >
      <ListFilter aria-hidden="true" />
      <span className="max-md:sr-only">{label}</span>
      {count > 0 ? (
        <span
          data-testid={`${testid}-count`}
          className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground max-md:absolute max-md:-end-1.5 max-md:-top-1.5 max-md:ring-2 max-md:ring-card"
        >
          {count}
        </span>
      ) : null}
    </Button>
  );
});

/**
 * BUNDLE 9 B5 — the active filters as removable chips, plus "Clear all".
 * Bundle 11 V2 (D132) — the chips are pills in the brand's light tint.
 */
export function FilterChips({
  testid,
  filters,
}: {
  testid: string;
  filters: readonly TableFilter[];
}) {
  const { t, tv } = useI18n();
  const chips = tableFilterChips(filters, useFilterChipWords());
  // INC-1346 — a failed choices read is said here once, even when no chip is drawn. INC-1827 — with
  // the filter's name: several that fail together were the same words, one under the other.
  const notices = choiceFailures(filters).map((read) => (
    <FailureNotice
      key={read.testid}
      error={read.failure}
      testid={read.testid}
      size="line"
      subject={tv("prim.table.filterFailed", { name: read.name })}
      onRetry={read.retry}
    />
  ));
  if (chips.length === 0) return notices.length === 0 ? null : <>{notices}</>;
  const removeLabel = t("prim.table.removeFilter");
  return (
    <>
      {notices}
      <div data-testid={testid} className="flex min-w-0 flex-wrap items-center gap-1.5">
        {chips.map((chip) => (
          <span
            key={chip.key}
            data-testid={`${testid}-chip-${chip.key}`}
            className="inline-flex min-w-0 items-center rounded-full border border-success-line bg-sidebar-accent ps-3 text-sm font-medium text-primary"
          >
            <span className="min-w-0 truncate">{chip.label}</span>
            <IconButton
              data-testid={`${testid}-chip-${chip.key}-remove`}
              label={`${removeLabel} — ${chip.label}`}
              tooltip={removeLabel}
              icon={<X />}
              className="rounded-full text-primary hover:bg-transparent hover:text-primary"
              onClick={() => chip.onRemove()}
            />
          </span>
        ))}
        <Button
          type="button"
          variant="link"
          className="h-11 px-1.5 text-muted-foreground underline md:pointer-fine:h-9"
          data-testid={`${testid}-clear`}
          onClick={() => clearTableFilters(filters)}
        >
          {t("prim.table.clearAll")}
        </Button>
      </div>
    </>
  );
}

/** DEC-419 replaces D132's pills: one declaration, compact rows fetched with the panel. */
export function FiltersButton({
  testid,
  filters,
  resultCount,
}: {
  testid: string;
  filters: readonly TableFilter[];
  resultCount?: number;
}) {
  const { t, tv } = useI18n();
  const label = t("prim.table.filters");
  const count = tableFilterChips(filters, useFilterChipWords()).length;
  const state = tableFilterState(filters);
  return (
    <PressLabel label={label}>
      <ToolbarPanel
        testid={testid}
        title={label}
        description={t("prim.table.filtersDescription")}
        state={state}
        trigger={<FiltersTrigger testid={testid} label={label} filters={filters} />}
        footer={(close, changed) => (
          <>
            {
              <Button
                type="button"
                variant="link"
                className="h-11 px-1 text-muted-foreground underline md:pointer-fine:h-9"
                data-testid={`${testid}-clear`}
                disabled={count === 0}
                onClick={() => clearTableFilters(filters)}
              >
                {t("prim.table.clearAll")}
              </Button>
            }
            <Button
              type="button"
              size="touch"
              className="ms-auto flex-1 md:pointer-fine:h-9 md:pointer-fine:min-h-9 md:flex-none"
              data-testid={`${testid}-done`}
              disabled={!changed}
              onClick={close}
            >
              {resultCount === undefined
                ? t("prim.table.done")
                : tv("prim.table.showResults", { count: resultCount })}
            </Button>
          </>
        )}
      >
        <FilterPanelBody
          filters={filters}
          words={{
            all: t("prim.table.all"),
            search: t("prim.filter.search"),
            none: t("prim.filter.none"),
            max: (n: number) => tv("prim.filter.max", { n }),
          }}
        />
      </ToolbarPanel>
    </PressLabel>
  );
}
