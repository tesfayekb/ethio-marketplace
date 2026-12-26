/**
 * The own-key rule (bundle 7 Part H1): a lookup whose key arrives from outside
 * the code — a URL, storage, a request body, a row — reads only the members the
 * map was written with, never one every object inherits ("constructor",
 * "toString", "__proto__" …). A miss answers undefined, as for an unlisted key.
 */
export function ownValue<V>(map: Readonly<Partial<Record<string, V>>>, key: string): V | undefined {
  return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : undefined;
}

/**
 * L5B — WHAT AN ADDRESS HOLDS, READ AND WRITTEN ONE WAY. The words of a search (`q`) are trimmed and
 * at most eighty characters, the search route's own bound (`WORDS`, src/routes/api/-find-query.ts).
 * They stand here and not in the find's description (src/features/feed/find-spec.ts), which only a
 * list page loads and which reads them too: the header's box is on every page.
 */
export const SEARCH_WORDS_MAX = 80;

/** A typed text as a search asks it: trimmed and cut, "" when nothing is left. */
export function cutWords(text: string): string {
  return [...text.trim()].slice(0, SEARCH_WORDS_MAX).join("").trim();
}

/** An address value as text: the router hands a number for `q=2012`. */
export function textOf(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

/**
 * A value as the router writes it bare: the router quotes a text that reads as a number (an
 * amount, a year typed as words), so such a text is handed over as the number it reads as, and
 * `textOf` takes both alike.
 */
export function routerValue(text: string): string | number {
  const number = Number(text);
  return text.trim() !== "" && Number.isFinite(number) && String(number) === text ? number : text;
}

/** The words an address's parameters hold, or "". */
export function wordsOf(search: unknown): string {
  if (typeof search !== "object" || search === null) return "";
  return cutWords(textOf(ownValue(search as Record<string, unknown>, "q")) ?? "");
}
