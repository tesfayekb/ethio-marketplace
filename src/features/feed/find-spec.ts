import { CURRENCY_CODE } from "@/lib/locale";
import { ownValue } from "@/lib/own-key";
import {
  formatFilterParam,
  parseFilterParam,
  readParamNumber,
  writeParamNumber,
  type FilterParamItem,
} from "@/lib/filter-param";

/**
 * L5A1 — A FIND: what a buyer asked a list of ads for, and its one address form. The address names:
 * `q` (trimmed, cut at 80 characters), `sort` (left out when best), `here=1`, `photos=1`, `pmin`,
 * `pmax`, `cur`, `per`, and `f` (src/lib/filter-param.ts). The address is untrusted: `parseFind`
 * never throws, keeps what parses, drops the rest and names each dropped part.
 *
 * L5A2 (ruling 1, decision 8) — WHAT PARSES IS WHAT THE SERVER TAKES (`FIND_PARAMS`,
 * src/routes/api/-find-query.ts): a currency is upper-cased and is then the one currency shape
 * (`CURRENCY_CODE`, src/lib/locale.ts, the constant the route reads too); a period is one of
 * `FIND_PERIODS`; an amount has at most twelve digits and two decimals; an `f` longer than
 * `FIND_F_MAX` is dropped whole. The route file is server code (it answers through
 * src/server/answer.ts) and exports its last three limits only inside its zod shapes, so they are
 * written here once more and FSPEC-8 holds each to the route's own shape.
 */
export type FindSort = "best" | "new" | "price_asc" | "price_desc";
export type FindFilter = FilterParamItem;
export type FindSpec = {
  q?: string;
  sort: FindSort;
  here: boolean;
  photos: boolean;
  price?: { min?: number; max?: number; currency: string; period?: string };
  filters: readonly FindFilter[];
};

export const FIND_SORTS: readonly FindSort[] = ["best", "new", "price_asc", "price_desc"];
/**
 * L5A2 — the find's own names in an address, in the order `findSearch` writes them. The one list:
 * what writes an address (find-address.ts) takes every other name through untouched.
 */
export const FIND_NAMES: readonly string[] = [
  "q",
  "sort",
  "here",
  "photos",
  "pmin",
  "pmax",
  "cur",
  "per",
  "f",
];
export const FIND_Q_MAX = 80;
/** The periods a price may name in the address: the route's own four. */
export const FIND_PERIODS: readonly string[] = ["once", "hour", "day", "month"];
/** The longest `f` the route reads. */
export const FIND_F_MAX = 600;
/** An amount as the route reads it: at most twelve digits, at most two decimals. */
const AMOUNT = /^\d{1,12}(\.\d{1,2})?$/;
export const EMPTY_FIND: FindSpec = Object.freeze({
  sort: "best",
  here: false,
  photos: false,
  filters: Object.freeze([]),
});

const byKey = (a: FindFilter, b: FindFilter) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);

/** An address value as text: the router hands a number for `pmin=5` and for `q=2012`. */
function textOf(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function cutQ(text: string): string {
  return [...text.trim()].slice(0, FIND_Q_MAX).join("").trim();
}

export function parseFind(search: Record<string, unknown>): { spec: FindSpec; dropped: string[] } {
  const dropped: string[] = [];
  const source: Record<string, unknown> =
    typeof search === "object" && search !== null && !Array.isArray(search) ? search : {};
  /** The named value as text; a value that is there and is no text is dropped by its name. */
  const read = (name: string): string | null => {
    const raw = ownValue(source, name);
    if (raw === undefined || raw === null) return null;
    const text = textOf(raw);
    if (text === null) dropped.push(name);
    return text;
  };
  const flag = (name: string): boolean => {
    const raw = ownValue(source, name);
    if (raw === undefined || raw === null) return false;
    if (raw === "1" || raw === 1) return true;
    dropped.push(name);
    return false;
  };

  const qText = read("q");
  const q = qText === null ? "" : cutQ(qText);

  const sortText = read("sort");
  const known = FIND_SORTS.find((sort) => sort === sortText);
  if (sortText !== null && known === undefined) dropped.push("sort");

  const here = flag("here");
  const photos = flag("photos");

  const amount = (name: string): number | undefined => {
    const text = read(name);
    if (text === null) return undefined;
    const value = AMOUNT.test(text) ? readParamNumber(text) : null;
    if (value === null) dropped.push(name);
    return value ?? undefined;
  };
  let min = amount("pmin");
  let max = amount("pmax");
  if (min !== undefined && max !== undefined && min > max) {
    dropped.push("pmin", "pmax");
    min = undefined;
    max = undefined;
  }
  const curText = read("cur")?.toUpperCase() ?? null;
  const perText = read("per");
  let price: FindSpec["price"];
  // A price is an amount in a currency: an amount with no currency, a currency with no amount and
  // a period with no price say nothing, and are dropped by name.
  if (curText !== null && CURRENCY_CODE.test(curText) && (min !== undefined || max !== undefined)) {
    const period = perText !== null && FIND_PERIODS.includes(perText) ? perText : undefined;
    if (perText !== null && period === undefined) dropped.push("per");
    price = {
      ...(min === undefined ? {} : { min }),
      ...(max === undefined ? {} : { max }),
      currency: curText,
      ...(period === undefined ? {} : { period }),
    };
  } else {
    if (min !== undefined) dropped.push("pmin");
    if (max !== undefined) dropped.push("pmax");
    if (curText !== null) dropped.push("cur");
    if (perText !== null) dropped.push("per");
  }

  const fText = read("f");
  const tooLong = fText !== null && fText.length > FIND_F_MAX;
  if (tooLong) dropped.push("f");
  const f = parseFilterParam(tooLong ? "" : (fText ?? ""));
  dropped.push(...f.dropped);

  return {
    spec: {
      ...(q === "" ? {} : { q }),
      sort: known ?? "best",
      here,
      photos,
      ...(price === undefined ? {} : { price }),
      filters: [...f.items].sort(byKey),
    },
    dropped: [...new Set(dropped)],
  };
}

/** The find's canonical address: defaults left out, the filters sorted by key. */
export function findSearch(spec: FindSpec): Record<string, string> {
  const out: Record<string, string> = {};
  const q = spec.q === undefined ? "" : cutQ(spec.q);
  if (q !== "") out["q"] = q;
  if (spec.sort !== "best" && FIND_SORTS.includes(spec.sort)) out["sort"] = spec.sort;
  if (spec.here) out["here"] = "1";
  if (spec.photos) out["photos"] = "1";
  const price = spec.price;
  const currency = price?.currency.toUpperCase() ?? "";
  if (price !== undefined && CURRENCY_CODE.test(currency)) {
    const min = price.min === undefined ? null : amountText(price.min);
    const max = price.max === undefined ? null : amountText(price.max);
    const ordered = price.min === undefined || price.max === undefined || price.min <= price.max;
    if (ordered && (min !== null || max !== null)) {
      if (min !== null) out["pmin"] = min;
      if (max !== null) out["pmax"] = max;
      out["cur"] = currency;
      if (price.period !== undefined && FIND_PERIODS.includes(price.period))
        out["per"] = price.period;
    }
  }
  const f = formatFilterParam([...spec.filters].sort(byKey));
  if (f !== "" && f.length <= FIND_F_MAX) out["f"] = f;
  return out;
}

/** An amount as the address writes it, or null when the route would not read it. */
function amountText(value: number): string | null {
  const text = writeParamNumber(value);
  return text !== null && AMOUNT.test(text) ? text : null;
}

export function findQuery(spec: FindSpec): string {
  return new URLSearchParams(findSearch(spec)).toString();
}

/**
 * L5A2 — what a list's readers send for a find: its address without `q` (the routes read no words:
 * the search box is another lane's). "" is the plain list's own address.
 */
export function findFeedQuery(spec: FindSpec): string {
  const { sort, here, photos, price, filters } = spec;
  return findQuery({ sort, here, photos, filters, ...(price === undefined ? {} : { price }) });
}

/** A plain find: no words, no filter (a price and photos-only are filters), best order, not here. */
export function isPlain(spec: FindSpec): boolean {
  return (
    (spec.q === undefined || cutQ(spec.q) === "") &&
    spec.sort === "best" &&
    !spec.here &&
    !spec.photos &&
    spec.price === undefined &&
    spec.filters.length === 0
  );
}

/**
 * How many ads a find answers, as a bar or a sheet is told it: still counting, failed (with the
 * read's own error), counted — `over` when the list holds more than the count's ceiling — or
 * answered with no number (`none`: the count was too slow to be worth waiting for).
 */
export type FindCount =
  | { state: "loading" }
  | { state: "failed"; error: unknown }
  | { state: "none" }
  | { state: "ready"; count: number; over: boolean };
