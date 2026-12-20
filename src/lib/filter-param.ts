/**
 * L5A1 — THE ADDRESS FORM OF A LIST'S FILTERS: the one parameter `f`. A plain module (no React, no
 * browser, no server mechanism): the page and the server route read the same grammar from here.
 *
 *   f     = item *7( ";" item )           at most 8 items
 *   item  = key ":" value                 the answer is this value
 *         | key ":" [min] ".." [max]      a number range; either side may be empty, never both
 *   key, value = 1..40 of a-z 0-9 _ -
 *   min, max   = digits, optionally "." and digits; finite, not negative, min never above max
 *
 * The text is untrusted. `parseFilterParam` never throws: it keeps what parses, drops the rest and
 * names each dropped part by its place (`f#3`) or, when its key is well formed, by its key
 * (`f:colour`) — never by the text itself.
 */
export type FilterParamItem =
  | { key: string; kind: "is"; value: string }
  | { key: string; kind: "range"; min?: number; max?: number };

export const FILTER_PARAM_MAX_ITEMS = 8;
const MAX_WORD = 40;
/** Longer than eight full items can be: such a text is dropped whole, unread. */
const MAX_TEXT = FILTER_PARAM_MAX_ITEMS * (2 * MAX_WORD + 2) + 64;
const WORD = /^[a-z0-9_-]+$/;
const NUMBER = /^\d+(?:\.\d+)?$/;

/** A key or a value of the address: 1..40 of a-z 0-9 _ -. */
export function isParamWord(text: string): boolean {
  return text.length <= MAX_WORD && WORD.test(text);
}

/** A number of the address, or null: digits with an optional fraction, finite, never negative. */
export function readParamNumber(text: string): number | null {
  if (text.length > MAX_WORD || !NUMBER.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

/** A number as the address writes it, or null when it has no such form (an exponent, a negative). */
export function writeParamNumber(value: number): string | null {
  if (!Number.isFinite(value) || value < 0) return null;
  const text = String(value);
  return readParamNumber(text) === value ? text : null;
}

function readItem(text: string): FilterParamItem | { bad: string | null } {
  const colon = text.indexOf(":");
  if (colon < 0) return { bad: null };
  const key = text.slice(0, colon);
  if (!isParamWord(key)) return { bad: null };
  const rest = text.slice(colon + 1);
  const dots = rest.indexOf("..");
  if (dots < 0) return isParamWord(rest) ? { key, kind: "is", value: rest } : { bad: key };
  const low = rest.slice(0, dots);
  const high = rest.slice(dots + 2);
  const min = low === "" ? undefined : readParamNumber(low);
  const max = high === "" ? undefined : readParamNumber(high);
  if (min === null || max === null) return { bad: key };
  if (min === undefined && max === undefined) return { bad: key };
  if (min !== undefined && max !== undefined && min > max) return { bad: key };
  return {
    key,
    kind: "range",
    ...(min === undefined ? {} : { min }),
    ...(max === undefined ? {} : { max }),
  };
}

export function parseFilterParam(text: string): { items: FilterParamItem[]; dropped: string[] } {
  const items: FilterParamItem[] = [];
  const dropped: string[] = [];
  if (typeof text !== "string" || text === "") return { items, dropped };
  if (text.length > MAX_TEXT) return { items, dropped: ["f"] };
  const seen = new Set<string>();
  text.split(";").forEach((part, index) => {
    const place = `f#${index + 1}`;
    const read = readItem(part);
    if ("bad" in read) {
      dropped.push(read.bad === null ? place : `f:${read.bad}`);
      return;
    }
    // A repeated key: the first stands. Past the eighth item: the first eight stand.
    if (seen.has(read.key) || items.length >= FILTER_PARAM_MAX_ITEMS) {
      dropped.push(`f:${read.key}`);
      return;
    }
    seen.add(read.key);
    items.push(read);
  });
  return { items, dropped };
}

/** The items as the address writes them, in the order given; an item with no address form is left out. */
export function formatFilterParam(items: readonly FilterParamItem[]): string {
  const parts: string[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    if (parts.length >= FILTER_PARAM_MAX_ITEMS) break;
    if (!isParamWord(item.key) || seen.has(item.key)) continue;
    if (item.kind === "is") {
      if (!isParamWord(item.value)) continue;
      seen.add(item.key);
      parts.push(`${item.key}:${item.value}`);
      continue;
    }
    const min = item.min === undefined ? "" : writeParamNumber(item.min);
    const max = item.max === undefined ? "" : writeParamNumber(item.max);
    if (min === null || max === null || (min === "" && max === "")) continue;
    if (item.min !== undefined && item.max !== undefined && item.min > item.max) continue;
    seen.add(item.key);
    parts.push(`${item.key}:${min}..${max}`);
  }
  return parts.join(";");
}
