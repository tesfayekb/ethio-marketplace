import { ownValue } from "@/lib/own-key";
import {
  formatFilterParam,
  isParamWord,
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
export const FIND_Q_MAX = 80;
export const EMPTY_FIND: FindSpec = Object.freeze({
  sort: "best",
  here: false,
  photos: false,
  filters: Object.freeze([]),
});

/** A currency as the address carries it: data, 1..12 letters, digits, _ or -; its case is kept. */
const CURRENCY = /^[A-Za-z0-9_-]{1,12}$/;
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
    const value = readParamNumber(text);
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
  const curText = read("cur");
  const perText = read("per");
  let price: FindSpec["price"];
  // A price is an amount in a currency: an amount with no currency, a currency with no amount and
  // a period with no price say nothing, and are dropped by name.
  if (curText !== null && CURRENCY.test(curText) && (min !== undefined || max !== undefined)) {
    const period = perText !== null && isParamWord(perText) ? perText : undefined;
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
  const f = parseFilterParam(fText ?? "");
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
  if (price !== undefined && CURRENCY.test(price.currency)) {
    const min = price.min === undefined ? null : writeParamNumber(price.min);
    const max = price.max === undefined ? null : writeParamNumber(price.max);
    const ordered = price.min === undefined || price.max === undefined || price.min <= price.max;
    if (ordered && (min !== null || max !== null)) {
      if (min !== null) out["pmin"] = min;
      if (max !== null) out["pmax"] = max;
      out["cur"] = price.currency;
      if (price.period !== undefined && isParamWord(price.period)) out["per"] = price.period;
    }
  }
  const f = formatFilterParam([...spec.filters].sort(byKey));
  if (f !== "") out["f"] = f;
  return out;
}

export function findQuery(spec: FindSpec): string {
  return new URLSearchParams(findSearch(spec)).toString();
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
 * read's own error), or counted — `over` when the list holds more than the count's ceiling.
 */
export type FindCount =
  | { state: "loading" }
  | { state: "failed"; error: unknown }
  | { state: "ready"; count: number; over: boolean };
