import { useCallback, useEffect, useRef, useState } from "react";

import { useShell } from "@/components/shell-context";
import { FailureNotice } from "@/components/shell/failure-notice";
import type { FilterDraftValues } from "@/components/shell/filter-draft";
import { Button } from "@/components/ui/button";
import type { SearchReading } from "@/features/feed/feed-page";
import {
  asks,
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
import { findOfDraft, findRows, type FindRowsInput } from "@/features/feed/find-rows";
import { findQuery, type FindSpec } from "@/features/feed/find-spec";
import { useI18n, type MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { refusalCode } from "@/lib/refusal";

import { AreaLine } from "./area-line";
import { FindParts, type FindSheet } from "./find-parts";
import { SearchLines } from "./search-lines";

/** What the find bar's first paint hands its on-demand part (feed-find-bar.tsx). */
export interface FeedFindProps {
  address: FindAddress;
  categoryId: string | null;
  placeId: string | null;
  /** The name of the place the list covers, or null for everywhere. */
  place: string | null;
  /** The feed's first read's failure, or null. */
  failure: unknown;
  isLoading: boolean;
  /** No card in the chosen place itself (the list may still hold wider areas' cards). */
  noneHere: boolean;
  /** L5B — what the search did with the address's words, or null. */
  searched: SearchReading | null;
  /** The sheet the bar's buttons opened, and its closing. */
  sheet: FindSheet;
  onSheet: (sheet: FindSheet) => void;
  /** The results line's place beside the buttons. */
  countSlot: HTMLElement | null;
  /** A person has reached for a button (pointer, focus or press). */
  approached: boolean;
}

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
 * L5A2 — THE FIND BAR'S ON-DEMAND PART on a list page (ruling 3): everything of the bar but its
 * two buttons. The find from the address (find-address.ts), the category's filters, the count
 * and the rates through the feed's readers (find-reads.ts), the rows through find-rows.ts with
 * the viewing market's currency first; FindParts draws the chips, the results line and the two
 * sheets, then come this part's notices, the area line (for a find in the address) and what a
 * find's list says when it is not its cards. Show, a chip, the sort and Clear all write the
 * address; Back and reload restore from it alone.
 *
 * WHEN IT READS: the filters and the rates at a person's first approach to a button (pointer,
 * focus or press) or when the address already holds a filter or a price (their chips need the
 * names); the count while the filter sheet is open (for its draft) and for an address that
 * narrows the list (the results line). An address that holds only an order or Only here reads
 * nothing: its chip's name is the page's own.
 */
export function FeedFind({
  address,
  categoryId,
  placeId,
  place,
  failure,
  isLoading,
  noneHere,
  searched,
  sheet,
  onSheet,
  countSlot,
  approached,
}: FeedFindProps) {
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
  const drawn: FindRowsInput = {
    panel: answer,
    find,
    language,
    currencies,
    labels: {
      price: t("find.price"),
      currency: t("find.currency"),
      period: t("find.period"),
      photos: t("find.photosOnly"),
      here: place === null ? null : tv("find.area.onlyHereRow", { place }),
      periodName: (period) => {
        const key = ownValue(PERIOD_NAME, period);
        return key === undefined ? period : t(key);
      },
    },
    onFind: (next) => {
      setSaidDropped(false);
      change(next);
    },
  };
  const parts = findRows(drawn);

  const open = sheet === "filters";
  const [draft, setDraft] = useState<FindSpec | null>(null);
  // The open sheet's rows follow its draft: a make chosen there brings that make's models.
  const sheetParts = open && draft !== null ? findRows({ ...drawn, draft }) : parts;
  // A draft never outlives its sheet.
  useEffect(() => {
    if (!open) setDraft(null);
  }, [open]);
  const counted = open && draft !== null ? draft : find;
  const { count, retry } = useFindCount({
    asked: open || asks(find),
    categoryId,
    placeId,
    // A search no ad answered whole lists the ads of fewer words: those are the ones counted.
    find: searched?.relaxed === true ? { ...counted, q: searched.usedQuery } : counted,
  });

  const ownOnly = find.price !== undefined && rates !== null && ratesState(rates) !== "fresh";
  return (
    <>
      <FindParts
        testid="find"
        {...(parts.here === undefined ? {} : { here: parts.here })}
        rows={parts.rows}
        sheetRows={sheetParts.rows}
        {...(parts.price === undefined ? {} : { price: parts.price })}
        photos={parts.photos}
        sort={find.sort}
        onSort={(sort) => {
          setSaidDropped(false);
          change({ ...find, sort });
        }}
        count={count}
        onRetryCount={retry}
        onDraft={(values: FilterDraftValues) => setDraft(findOfDraft(values, sheetParts, find))}
        onShow={(values: FilterDraftValues) => {
          setSaidDropped(false);
          change(findOfDraft(values, sheetParts, find));
        }}
        place={place}
        sheet={sheet}
        onSheet={onSheet}
        countSlot={countSlot}
      />
      {readFailure !== null ? (
        <div className="mt-2">
          <FailureNotice
            error={readFailure}
            testid="find-read-failed"
            size="line"
            onRetry={() => setAgain((n) => n + 1)}
          />
        </div>
      ) : null}
      {ownOnly ? (
        <p data-testid="find-own-only" className="mt-2 text-sm text-muted-foreground">
          {t("find.price.ownOnly")}
        </p>
      ) : null}
      {saidDropped ? (
        <p role="status" data-testid="find-dropped" className="mt-2 text-sm text-muted-foreground">
          {t("find.dropped")}
        </p>
      ) : null}
      {find.q === undefined ? null : (
        <SearchLines
          words={find.q}
          searched={searched}
          categoryId={categoryId}
          none={noneHere && !isLoading}
        />
      )}
      {/* Only for a find in the address: a plain list draws no area line, so nothing moves when a
          button is first touched (ruling 4). */}
      {findQuery(find) === "" ? null : <AreaLine place={place} here={find.here} />}
      <FindStates
        address={address}
        place={place}
        failure={failure}
        isLoading={isLoading}
        noneHere={noneHere}
      />
    </>
  );
}

/**
 * L5A2 — WHAT A FIND'S LIST SAYS when it is not its cards, drawn above the feed's own body
 * (ruling 3: with the on-demand part; the feed draws no invitation and no empty body under it):
 *  - nothing matches in the chosen place: the sentence and three actions — Fewer filters, Clear
 *    all, Change area; the wider areas' rows the feed drew (if any) follow;
 *  - the list failed: Clear filters, above the feed's own notice with Retry (its words for too
 *    many requests are the one failure notice's);
 *  - no rate for the price's currency: the sentence, the market's currency offered, Clear
 *    filters; the feed draws no notice of its own for it.
 * L5B — a search that finds nothing names its words, and says what else to try.
 * For a list that asks nothing of the buyer's own (`asks`) it draws nothing.
 */
export function FindStates({
  address,
  place,
  failure,
  isLoading,
  noneHere,
}: Pick<FeedFindProps, "address" | "place" | "failure" | "isLoading" | "noneHere">) {
  const { t, tv } = useI18n();
  const { marketCurrency } = useShell();
  const { find, show } = address;
  if (!asks(find)) return null;
  const filtered = narrows(find);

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
        <div role="alert" data-testid="find-no-rate" className="mt-4 flex min-w-0 flex-col gap-3">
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
    return filtered ? <div className="mt-4 flex min-w-0 flex-wrap gap-2">{clear}</div> : null;
  }
  if (isLoading || !noneHere) return null;
  return (
    <div data-testid="find-none" className="mt-4 flex min-w-0 flex-col gap-3">
      <p role="status" className="min-w-0 text-sm text-foreground">
        {find.q !== undefined
          ? place === null
            ? tv("search.none.everywhere", { words: find.q })
            : tv("search.none", { words: find.q, place })
          : place === null
            ? t("find.none.everywhere")
            : tv("find.none", { place })}
      </p>
      {find.q === undefined ? null : (
        <p data-testid="search-none-hint" className="min-w-0 text-sm text-muted-foreground">
          {t("search.none.hint")}
        </p>
      )}
      <div className="flex min-w-0 flex-wrap gap-2">
        {filtered ? (
          <>
            <Button
              type="button"
              variant="outline"
              className={ACTION}
              data-testid="find-remove-last"
              onClick={() => show(withoutLastFilter(find))}
            >
              {t("find.none.fewer")}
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
          </>
        ) : null}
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
  );
}
