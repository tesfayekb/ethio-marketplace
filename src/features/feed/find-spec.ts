import { CURRENCY_CODE } from "@/lib/locale";
import { cutWords, ownValue, SEARCH_WORDS_MAX, textOf } from "@/lib/own-key";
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
 * `pmax`, `cur`, `pany=1`, `per`, and `f` (src/lib/filter-param.ts). The address is untrusted: `parseFind`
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
  /**
   * The ads priced in one currency, and an amount in it when one is asked (DEC-944); with `any`, an
   * amount read in that currency and asked of every ad, whatever it is priced in (INC-2030).
   */
  price?: { min?: number; max?: number; currency: string; any?: true; period?: string };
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
  "pany",
  "per",
  "f",
];
export const FIND_Q_MAX = SEARCH_WORDS_MAX;
/** The periods a price may name in the address: the six an ad may be priced by (FSPEC-8, INC-1945). */
export const FIND_PERIODS: readonly string[] = ["once", "hour", "day", "week", "month", "year"];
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
  const q = qText === null ? "" : cutWords(qText);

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
  const any = flag("pany");
  const perText = read("per");
  let price: FindSpec["price"];
  // DEC-944: a currency asks for the ads priced in it, with an amount or alone; an amount and a
  // period with no currency say nothing here, and are dropped by name. Every currency asks by an
  // amount alone: with none, `pany` and what stands beside it say nothing (find_normalise's rule).
  const bounded = min !== undefined || max !== undefined;
  if (curText !== null && CURRENCY_CODE.test(curText) && (!any || bounded)) {
    const period = perText !== null && FIND_PERIODS.includes(perText) ? perText : undefined;
    if (perText !== null && period === undefined) dropped.push("per");
    price = {
      ...(min === undefined ? {} : { min }),
      ...(max === undefined ? {} : { max }),
      currency: curText,
      ...(any ? { any } : {}),
      ...(period === undefined ? {} : { period }),
    };
  } else {
    if (min !== undefined) dropped.push("pmin");
    if (max !== undefined) dropped.push("pmax");
    if (curText !== null) dropped.push("cur");
    if (any) dropped.push("pany");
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
  const q = spec.q === undefined ? "" : cutWords(spec.q);
  if (q !== "") out["q"] = q;
  if (spec.sort !== "best" && FIND_SORTS.includes(spec.sort)) out["sort"] = spec.sort;
  if (spec.here) out["here"] = "1";
  if (spec.photos) out["photos"] = "1";
  const price = spec.price;
  const currency = price?.currency.toUpperCase() ?? "";
  const ordered = price?.min === undefined || price.max === undefined || price.min <= price.max;
  const min = !ordered || price?.min === undefined ? null : amountText(price.min);
  const max = !ordered || price?.max === undefined ? null : amountText(price.max);
  if (
    price !== undefined &&
    CURRENCY_CODE.test(currency) &&
    (price.any !== true || min !== null || max !== null)
  ) {
    if (min !== null) out["pmin"] = min;
    if (max !== null) out["pmax"] = max;
    out["cur"] = currency;
    if (price.any === true) out["pany"] = "1";
    if (price.period !== undefined && FIND_PERIODS.includes(price.period))
      out["per"] = price.period;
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

/**
 * The find's address text: what a list page writes, and what the list's readers send with its words
 * (`feedPath` asks the search for them). "" is the plain list's own address.
 */
export function findQuery(spec: FindSpec): string {
  return new URLSearchParams(findSearch(spec)).toString();
}

/** A plain find: no words, no filter (a price and photos-only are filters), best order, not here. */
export function isPlain(spec: FindSpec): boolean {
  return (
    (spec.q === undefined || cutWords(spec.q) === "") &&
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
 * answered with no number (`none`: the count was too slow to be worth waiting for). `wider`: it was
 * counted past the chosen place, so no line may say its number of that place (INC-2012).
 */
export type FindCount =
  | { state: "loading" }
  | { state: "failed"; error: unknown }
  | { state: "none" }
  | { state: "ready"; count: number; over: boolean; wider?: true };
