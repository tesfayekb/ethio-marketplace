import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { useShell } from "@/components/shell-context";
import { FailureNotice } from "@/components/shell/failure-notice";
import type { FilterDraftValues } from "@/components/shell/filter-draft";
import { Button } from "@/components/ui/button";
import {
  mergeFind,
  narrows,
  withoutFilters,
  withoutLastFilter,
  type FindAddress,
} from "@/features/feed/find-address";
import {
  ratedCurrencies,
  ratesState,
  readFindFilters,
  readRates,
  useFindCount,
  type FindFilters,
  type Rates,
} from "@/features/feed/find-reads";
import { findOfDraft, findRows } from "@/features/feed/find-rows";
import type { FindSpec } from "@/features/feed/find-spec";
import { useI18n, type MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { refusalCode } from "@/lib/refusal";

import { FindBar } from "./find-bar";

/** The panel before the filters' answer arrives: no row and no price, photos-only alone. */
const NO_PANEL: FindFilters = { filters: [], price: { enabled: false }, version: "none" };
/** A price period's name, by the period the address writes. */
const PERIOD_NAME: Readonly<Record<string, MessageKey>> = {
  once: "post.price.period.once",
  hour: "post.price.period.hour",
  day: "post.price.period.day",
  month: "post.price.period.month",
};
const ACTION = "h-11 md:pointer-fine:h-9";

/** The area picker of the shell's location row: brought into view, its first control focused. */
function goToAreaPicker(): void {
  const control = document.querySelector<HTMLElement>(
    '[aria-labelledby~="location-row-label"] button',
  );
  control?.scrollIntoView({ block: "center" });
  control?.focus();
}

/**
 * The find's changes as ONE write: several changes made against the drawn find in one press
 * (Clear all empties each row in turn) are merged and written together, after the press.
 */
function useFindChange(address: FindAddress): (next: FindSpec) => void {
  const { find, show } = address;
  const pending = useRef<FindSpec | null>(null);
  return useCallback(
    (next: FindSpec) => {
      const first = pending.current === null;
      pending.current = mergeFind(find, next, pending.current ?? find);
      if (!first) return;
      queueMicrotask(() => {
        const whole = pending.current;
        pending.current = null;
        if (whole !== null) show(whole);
      });
    },
    [find, show],
  );
}

/**
 * L5A2 — THE FIND BAR'S WIRING on a list page: the find from the address (find-address.ts), the
 * category's filters, the count and the rates through the feed's readers (find-reads.ts), the
 * rows through find-rows.ts with the viewing market's currency first, and FindBar drawing them.
 * Show, a chip, the sort and Clear all write the address; Back and reload restore from it alone.
 *
 * WHEN IT READS: nothing for a plain list. The filters and the rates are read at a person's
 * first approach to the bar (pointer or focus) or when the address already holds a filter or a
 * price (their chips need the names); the count is asked while the filter sheet is open (for its
 * draft) and for an address that narrows the list (the results line).
 */
export function FeedFind({
  address,
  categoryId,
  placeId,
  place,
}: {
  address: FindAddress;
  categoryId: string | null;
  placeId: string | null;
  /** The name of the place the list covers, or null for everywhere. */
  place: string | null;
}) {
  const { t, tv, language } = useI18n();
  const { marketCurrency } = useShell();
  const { find, dropped, rewrite } = address;
  const change = useFindChange(address);

  // A dropped parameter: the address is replaced by the find's own, and it is said once.
  const droppedText = dropped.join(",");
  const [saidDropped, setSaidDropped] = useState(false);
  useEffect(() => {
    if (droppedText === "") return;
    setSaidDropped(true);
    rewrite();
  }, [droppedText, rewrite]);

  const [approached, setApproached] = useState(false);
  const approach = useCallback(() => setApproached(true), []);
  const wanted = approached || find.filters.length > 0 || find.price !== undefined;
  const [panel, setPanel] = useState<{ of: string | null; answer: FindFilters } | null>(null);
  const [rates, setRates] = useState<Rates | null>(null);
  const [readFailure, setReadFailure] = useState<unknown>(null);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (!wanted) return;
    let left = false;
    setReadFailure(null);
    const failed = (failure: unknown) => {
      if (!left) setReadFailure(failure);
    };
    readFindFilters(categoryId).then((answer) => {
      if (!left) setPanel({ of: categoryId, answer });
    }, failed);
    readRates().then((answer) => {
      if (!left) setRates(answer);
    }, failed);
    return () => {
      left = true;
    };
  }, [wanted, categoryId, again]);
  // Another category's panel is never drawn for this one.
  const answer = panel !== null && panel.of === categoryId ? panel.answer : NO_PANEL;

  // The viewing market's currency first, then the rates' own, each once.
  const currencies = [
    ...new Set([
      ...(marketCurrency === null ? [] : [marketCurrency]),
      ...(rates === null ? [] : ratedCurrencies(rates)),
    ]),
  ];
  const parts = findRows({
    panel: answer,
    find,
    language,
    currencies,
    words: {
      price: t("find.price"),
      currency: t("find.currency"),
      period: t("find.period"),
      photos: t("find.photosOnly"),
      periodName: (period) => {
        const key = ownValue(PERIOD_NAME, period);
        return key === undefined ? period : t(key);
      },
    },
    onFind: (next) => {
      setSaidDropped(false);
      change(next);
    },
  });

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<FindSpec | null>(null);
  const { count, retry } = useFindCount({
    asked: open || narrows(find),
    categoryId,
    placeId,
    find: open && draft !== null ? draft : find,
  });

  const ownOnly = find.price !== undefined && rates !== null && ratesState(rates) !== "fresh";
  return (
    <div
      data-testid="feed-find"
      className="mt-3 flex min-w-0 flex-col gap-2"
      onPointerEnter={approach}
      onFocusCapture={approach}
    >
      <FindBar
        testid="find"
        rows={parts.rows}
        {...(parts.price === undefined ? {} : { price: parts.price })}
        photos={parts.photos}
        sort={find.sort}
        onSort={(sort) => {
          setSaidDropped(false);
          change({ ...find, sort });
        }}
        count={count}
        onRetryCount={retry}
        onDraft={(values: FilterDraftValues) => setDraft(findOfDraft(values, parts, find))}
        onShow={(values: FilterDraftValues) => {
          setSaidDropped(false);
          change(findOfDraft(values, parts, find));
        }}
        place={place}
        onFiltersOpen={(next) => {
          approach();
          setOpen(next);
          if (!next) setDraft(null);
        }}
      />
      {readFailure !== null ? (
        <FailureNotice
          error={readFailure}
          testid="find-read-failed"
          size="line"
          onRetry={() => setAgain((n) => n + 1)}
        />
      ) : null}
      {ownOnly ? (
        <p data-testid="find-own-only" className="text-sm text-muted-foreground">
          {t("find.price.ownOnly")}
        </p>
      ) : null}
      {saidDropped ? (
        <p role="status" data-testid="find-dropped" className="text-sm text-muted-foreground">
          {t("find.dropped")}
        </p>
      ) : null}
    </div>
  );
}

/**
 * L5A2 — WHAT A FIND'S LIST SAYS when it is not its cards. Around the feed's own body:
 *  - nothing matches in the chosen place: the sentence, then the wider areas' rows the feed drew
 *    (if any), and three actions — Remove last filter, Clear all, Change area;
 *  - the list failed: the feed's own notice with Retry (its words for too many requests are the
 *    one failure notice's), and Clear filters;
 *  - no rate for the price's currency: the sentence, the market's currency offered, Clear filters.
 * A list no filter narrows is the feed's own, unchanged.
 */
export function FindResults({
  address,
  place,
  failure,
  isLoading,
  noneHere,
  empty,
  children,
}: {
  address: FindAddress;
  /** The name of the place the list covers, or null for everywhere. */
  place: string | null;
  /** The feed's first read's failure, or null. */
  failure: unknown;
  isLoading: boolean;
  /** No card in the chosen place itself (the list may still hold wider areas' cards). */
  noneHere: boolean;
  /** No card at all. */
  empty: boolean;
  children: ReactNode;
}) {
  const { t, tv } = useI18n();
  const { marketCurrency } = useShell();
  const { find, show } = address;
  if (!narrows(find)) return <>{children}</>;

  const clear = (
    <Button
      type="button"
      variant="outline"
      className={ACTION}
      data-testid="find-clear"
      onClick={() => show(withoutFilters(find))}
    >
      {t("find.clear")}
    </Button>
  );
  const price = find.price;
  if (failure !== null && failure !== undefined && failure !== false) {
    if (refusalCode(failure) === "noRate" && price !== undefined) {
      const offer = marketCurrency !== null && marketCurrency !== price.currency;
      return (
        <div role="alert" data-testid="find-no-rate" className="flex min-w-0 flex-col gap-3">
          <p className="min-w-0 text-sm text-foreground">
            {tv("find.price.noRate", { currency: price.currency })}
          </p>
          <div className="flex min-w-0 flex-wrap gap-2">
            {offer ? (
              <Button
                type="button"
                className={ACTION}
                data-testid="find-use-market"
                onClick={() => show({ ...find, price: { ...price, currency: marketCurrency } })}
              >
                {tv("find.price.useMarket", { currency: marketCurrency })}
              </Button>
            ) : null}
            {clear}
          </div>
        </div>
      );
    }
    return (
      <>
        {children}
        <div className="mt-3 flex min-w-0 flex-wrap gap-2">{clear}</div>
      </>
    );
  }
  if (isLoading || !noneHere) return <>{children}</>;
  return (
    <>
      <div data-testid="find-none" className="mb-4 flex min-w-0 flex-col gap-3">
        <p role="status" className="min-w-0 text-sm text-foreground">
          {place === null ? t("find.none.everywhere") : tv("find.none", { place })}
        </p>
        <div className="flex min-w-0 flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className={ACTION}
            data-testid="find-remove-last"
            onClick={() => show(withoutLastFilter(find))}
          >
            {t("find.none.removeLast")}
          </Button>
          <Button
            type="button"
            variant="outline"
            className={ACTION}
            data-testid="find-clear-all"
            onClick={() => show(withoutFilters(find))}
          >
            {t("prim.table.clearAll")}
          </Button>
          {place === null ? null : (
            <Button
              type="button"
              variant="outline"
              className={ACTION}
              data-testid="find-change-area"
              onClick={goToAreaPicker}
            >
              {t("find.none.changeArea")}
            </Button>
          )}
        </div>
      </div>
      {empty ? null : children}
    </>
  );
}
