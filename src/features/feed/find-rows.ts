import type { FilterDraftValues } from "@/components/shell/filter-draft";
import {
  readRange,
  type TableFilter,
  type TableFilterOption,
  type TablePriceValue,
  type TableRangeValue,
  type TableSwitchFilter,
} from "@/components/shell/table-filters";
import { isParamWord } from "@/lib/filter-param";
import { FALLBACK_LANGUAGE } from "@/lib/locale";
import { ownValue } from "@/lib/own-key";
import type { FindFilterAnswer, FindFiltersAnswer } from "@/lib/schemas/find-reads";

import { filterOpen, filterOptions, settleFind } from "./find-dependence";
import { FIND_PERIODS, type FindFilter, type FindSpec } from "./find-spec";

/**
 * L5A2 — FROM THE FILTERS' ANSWER TO THE PANEL'S ROWS, AND FROM THE PANEL'S DRAFT TO A FIND.
 * Pure functions (no React, no read): the page hands in the answer (`readFindFilters`), the find
 * the address holds, the currencies it offers and its words, and gets the rows the find bar and
 * its sheet draw, each holding the find's value and writing a whole new find. On Show the
 * sheet's draft becomes a find here; the page writes its address (`findSearch`).
 *
 * Nothing here names a language, a currency, a unit or a market: names and labels are the
 * answer's own (`findWord`), currencies are the answer's codes named by the page's reader, a unit
 * is the answer's text.
 */

/**
 * THE ONE READER OF A NAME OR A LABEL in a filters' answer (ruling 1, decision 6). The answer
 * carries a word per language as `<field>_<language>` (`name_en`, `label_am`, …) and a unit as
 * the bare field with its further languages beside it (`unit`, `unit_am`): the reader's language
 * first, then the fallback language, then the bare field, then `fallback`. A word that is empty
 * is no word. When the server names words another way (INC-1924), this function alone changes.
 */
export function findWord(
  record: Readonly<Record<string, unknown>>,
  field: string,
  language: string,
  fallback: string,
): string {
  for (const name of [`${field}_${language}`, `${field}_${FALLBACK_LANGUAGE}`, field]) {
    const value = ownValue<unknown>(record, name);
    if (typeof value === "string" && value.trim() !== "") return value;
  }
  return fallback;
}

type PriceRow = Extract<TableFilter, { kind: "price" }>;
/** A row a filters' answer can ask for: a choice, a yes/no or a number range. */
export type FindRow = Extract<TableFilter, { kind: "select" | "switch" | "range" }>;

/** The parts a find bar takes, as the find holds them. */
export interface FindRows {
  /** "Only in <place>": the panel's first row; absent while no place is chosen. */
  here?: TableSwitchFilter;
  rows: FindRow[];
  /** Absent when the category has no price or no currency is offered (the answer is not in yet). */
  price?: PriceRow;
  photos: TableSwitchFilter;
  /** The answer the rows were drawn from: what a draft is settled against (find-dependence.ts). */
  panel: FindFiltersAnswer;
}

export interface FindRowsInput {
  /** The category's panel as the filters' route answered it. */
  panel: FindFiltersAnswer;
  /** The find the address holds. */
  find: FindSpec;
  /**
   * The find an open sheet is drafting: which rows are drawn and what a dependent list offers
   * follow it, while every row still holds the address's value. Absent: they follow the address.
   */
  draft?: FindSpec;
  language: string;
  /** The viewing market's own currency, offered first; null when no market is known (DEC-944). */
  marketCurrency: string | null;
  /** The page's labels: the three fixed rows' names and a period's name. */
  labels: {
    price: string;
    currency: string;
    /** "All currencies": the currency list's first choice, and what it says while none is chosen. */
    allCurrencies: string;
    /** Said under the amounts asked of every currency: by which rate (DEC-874). */
    anyNote: string;
    /** A currency as its list names it. */
    currencyText: (code: string) => string;
    period: string;
    photos: string;
    /** "Only in <place>", the chosen place already in it; null while no place is chosen. */
    here: string | null;
    periodName: (period: string) => string;
  };
  /** Said with the whole new find when a row or a chip changes it. */
  onFind: (next: FindSpec) => void;
}

/** The select, yes/no and number types a panel draws; any other type draws no row. */
const SELECTS = new Set(["single_select", "multi_select"]);
/** A yes/no filter's one value in the address (the database's own word). */
const YES = "yes";

const PRICE_ID = "find-price";
const PHOTOS_ID = "find-photos";
/** The "Only here" switch's id, kept from the area line it first stood in (C9). */
const HERE_ID = "find-area-here";
const rowId = (key: string) => `find-f-${key}`;

/** A number as a box holds it. */
const boxText = (value: number | undefined) => (value === undefined ? "" : String(value));

/** The find with one filter replaced (null: removed), its other parts kept. */
function withFilter(find: FindSpec, key: string, next: FindFilter | null): FindSpec {
  const others = find.filters.filter((filter) => filter.key !== key);
  return { ...find, filters: next === null ? others : [...others, next] };
}

/** A range's boxes as a filter, or null when they are empty or do not read. */
function rangeFilter(key: string, value: TableRangeValue): FindFilter | null {
  const read = readRange(value);
  if (read.fault !== "none" || (read.min === undefined && read.max === undefined)) return null;
  return {
    key,
    kind: "range",
    ...(read.min === undefined ? {} : { min: read.min }),
    ...(read.max === undefined ? {} : { max: read.max }),
  };
}

/**
 * A price row's value as the find's price: the chosen currency with the amounts that read; for every
 * currency the amounts read in `anyCurrency` and asked of every ad (L5N, INC-2030), or undefined when
 * there is none, for every currency alone asks nothing (DEC-944).
 */
function priceOf(
  value: TablePriceValue,
  { periods, anyCurrency }: { periods: boolean; anyCurrency: string },
): FindSpec["price"] {
  const read = readRange(value);
  const amounts: { min?: number; max?: number } = read.fault === "none" ? read : {};
  const every = value.currency === "";
  if (every && amounts.min === undefined && amounts.max === undefined) return undefined;
  return {
    ...(amounts.min === undefined ? {} : { min: amounts.min }),
    ...(amounts.max === undefined ? {} : { max: amounts.max }),
    currency: every ? anyCurrency : value.currency,
    ...(every ? { any: true as const } : {}),
    ...(periods && value.period !== undefined && value.period !== ""
      ? { period: value.period }
      : {}),
  };
}

function withPrice(find: FindSpec, price: FindSpec["price"]): FindSpec {
  const { price: _old, ...rest } = find;
  return price === undefined ? rest : { ...rest, price };
}

/** One filter of the answer as a row, or null when the panel cannot draw or address it. */
function rowOf(
  filter: FindFilterAnswer,
  { panel, find, draft, language, onFind }: FindRowsInput,
): FindRow | null {
  // A key the address cannot write is a filter nobody can ask for.
  if (!isParamWord(filter.key)) return null;
  const key = filter.key;
  // A filter its own answers hold back is not drawn, unless the find holds it (its chip).
  const judged = draft ?? find;
  if (!filterOpen(panel, judged, filter) && !judged.filters.some((entry) => entry.key === key))
    return null;
  const held = find.filters.find((entry) => entry.key === key);
  const base = { id: rowId(key), chipKey: key, name: findWord(filter, "name", language, key) };
  const changed = () => {};
  const clear = () => onFind(withFilter(find, key, null));
  if (SELECTS.has(filter.type)) {
    const options: TableFilterOption[] = filterOptions(panel, judged, filter)
      .filter((option) => isParamWord(option.value))
      .map((option) => ({
        value: option.value,
        label: findWord(option, "label", language, option.value),
      }));
    if (options.length === 0) return null;
    return {
      ...base,
      kind: "select",
      options,
      multiple: false,
      choices: { fixed: true },
      kept: false,
      value: held?.kind === "is" ? [held.value] : [],
      onChange: (next) => {
        const value = next[0];
        onFind(withFilter(find, key, value === undefined ? null : { key, kind: "is", value }));
      },
      clear,
      changed,
    };
  }
  if (filter.type === "boolean") {
    return {
      ...base,
      kind: "switch",
      kept: false,
      value: held?.kind === "is" && held.value === YES,
      onChange: (on) => onFind(withFilter(find, key, on ? { key, kind: "is", value: YES } : null)),
      clear,
      changed,
    };
  }
  if (filter.type === "number") {
    return {
      ...base,
      kind: "range",
      unit: findWord(filter, "unit", language, ""),
      kept: false,
      value:
        held?.kind === "range"
          ? { min: boxText(held.min), max: boxText(held.max) }
          : { min: "", max: "" },
      onChange: (next) => onFind(withFilter(find, key, rangeFilter(key, next))),
      clear,
      changed,
    };
  }
  return null;
}

/**
 * The currencies a price row offers (DEC-944): the viewing market's own first, then the answer's in
 * its curated order, each once. The address's own currency stays offered, so a shared find shows
 * what it asks.
 */
function currenciesOf({ panel, find, marketCurrency }: FindRowsInput): string[] {
  return [
    ...new Set([
      ...(marketCurrency === null ? [] : [marketCurrency]),
      ...(panel.price.currencies ?? []),
      ...(find.price === undefined ? [] : [find.price.currency]),
    ]),
  ];
}

/** The periods a price row offers: none unless the answer leaves the period open. */
function periodsOpen(panel: FindFiltersAnswer): boolean {
  return panel.price.periodLocked === false;
}

/**
 * The rows of a find's bar and panel: "Only in <place>" first when a place is chosen (ruling 4),
 * then the answer's filters in the answer's order, then the price when the answer's price is
 * enabled and a currency is offered, then "With photos only". A category with no curated filter
 * draws the price and photos alone.
 */
export function findRows(input: FindRowsInput): FindRows {
  const { panel, find, labels, onFind } = input;
  const changed = () => {};
  // A chip or a row that changes an answer takes with it the answers that hung under it.
  const settled = { ...input, onFind: (next: FindSpec) => onFind(settleFind(panel, next)) };
  const rows = panel.filters.flatMap((filter) => {
    const row = rowOf(filter, settled);
    return row === null ? [] : [row];
  });
  const here: TableSwitchFilter | undefined =
    labels.here === null
      ? undefined
      : {
          id: HERE_ID,
          chipKey: "here",
          name: labels.here,
          kind: "switch",
          kept: false,
          value: find.here,
          onChange: (on) => onFind({ ...find, here: on }),
          clear: () => onFind({ ...find, here: false }),
          changed,
        };
  const area = here === undefined ? {} : { here };
  const photos: TableSwitchFilter = {
    id: PHOTOS_ID,
    chipKey: "photos",
    name: labels.photos,
    kind: "switch",
    kept: false,
    value: find.photos,
    onChange: (on) => onFind({ ...find, photos: on }),
    clear: () => onFind({ ...find, photos: false }),
    changed,
  };
  const offered = currenciesOf(input);
  if (!panel.price.enabled || offered.length === 0) return { ...area, rows, photos, panel };
  const periods = periodsOpen(panel);
  const everyCurrency = find.price === undefined || find.price.any === true;
  // The address's own reading currency holds; a new amount is read in the viewing market's.
  const anyCurrency = (find.price?.any === true ? find.price.currency : offered[0]) ?? "";
  const value: TablePriceValue = {
    min: boxText(find.price?.min),
    max: boxText(find.price?.max),
    currency: everyCurrency ? "" : (find.price?.currency ?? ""),
    ...(periods && find.price?.period !== undefined ? { period: find.price.period } : {}),
  };
  const price: PriceRow = {
    id: PRICE_ID,
    chipKey: "price",
    name: labels.price,
    kind: "price",
    currencies: offered.map((code) => ({ value: code, label: labels.currencyText(code) })),
    currencyName: labels.currency,
    allCurrencies: labels.allCurrencies,
    anyCurrency,
    anyNote: labels.anyNote,
    ...(periods
      ? {
          periods: FIND_PERIODS.map((period) => ({
            value: period,
            label: labels.periodName(period),
          })),
          periodName: labels.period,
        }
      : {}),
    kept: false,
    value,
    onChange: (next) => onFind(withPrice(find, priceOf(next, { periods, anyCurrency }))),
    clear: () => onFind(withPrice(find, undefined)),
    changed,
  };
  return { ...area, rows, price, photos, panel };
}

/** The parts' rows in the order they are drawn: the area's, the category's, the price, photos. */
export function findRowList(parts: FindRows): TableFilter[] {
  return [
    ...(parts.here === undefined ? [] : [parts.here]),
    ...parts.rows,
    ...(parts.price === undefined ? [] : [parts.price]),
    parts.photos,
  ];
}

/** The rows' values by row id: the draft a sheet opens with. */
export function findDraft(parts: FindRows): FilterDraftValues {
  return Object.fromEntries(findRowList(parts).map((row) => [row.id, row.value]));
}

const isList = (value: unknown): value is readonly string[] => Array.isArray(value);
const isBoxes = (value: unknown): value is TableRangeValue =>
  typeof value === "object" && value !== null && !Array.isArray(value) && "min" in value;
const isPrice = (value: unknown): value is TablePriceValue => isBoxes(value) && "currency" in value;

/**
 * A sheet's draft as a find: the rows' values by row id (what Show hands over), read against the
 * rows the sheet drew. The find's words and order are not the panel's and are kept; a row the
 * draft does not hold keeps the find's own value; a box that does not read asks nothing. What the
 * draft's own answers rule out (another make's model) is not asked (find-dependence.ts).
 */
export function findOfDraft(values: FilterDraftValues, parts: FindRows, find: FindSpec): FindSpec {
  let next = find;
  for (const row of parts.rows) {
    const value = ownValue<unknown>(values, row.id);
    if (value === undefined) continue;
    const key = row.chipKey;
    if (row.kind === "select" && isList(value)) {
      const chosen = value[0];
      next = withFilter(
        next,
        key,
        chosen === undefined ? null : { key, kind: "is", value: chosen },
      );
    } else if (row.kind === "switch" && typeof value === "boolean") {
      next = withFilter(next, key, value ? { key, kind: "is", value: YES } : null);
    } else if (row.kind === "range" && isBoxes(value)) {
      next = withFilter(next, key, rangeFilter(key, value));
    }
  }
  const price = parts.price === undefined ? undefined : ownValue<unknown>(values, parts.price.id);
  if (parts.price !== undefined && isPrice(price)) {
    next = withPrice(
      next,
      priceOf(price, {
        periods: parts.price.periods !== undefined,
        anyCurrency: parts.price.anyCurrency,
      }),
    );
  }
  const photos = ownValue<unknown>(values, parts.photos.id);
  if (typeof photos === "boolean") next = { ...next, photos };
  const here = parts.here === undefined ? undefined : ownValue<unknown>(values, parts.here.id);
  if (typeof here === "boolean") next = { ...next, here };
  return settleFind(parts.panel, next);
}
