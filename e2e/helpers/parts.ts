/**
 * INC-1556 — A WALK OF A GROWING LIST, IN BOUNDED PARTS. A browser test that walks the admin
 * sections registry, a list of covered routes or any list that grows with the product walks it one
 * part per test: the spec declares its tests at file level, one for each part `parts()` gives, so a
 * new entry joins a part and no test outgrows the suite's per-test limit (OLS-10 walked every
 * section added since it was written, in one 60-second test, and timed out). The failure crawl's
 * one test per page is the size-1 case of the same form. The census
 * `scripts/conformance/registry-walks.test.ts` refuses a walk of a registry outside `parts()` and a
 * literal walk of more than `MOST_PAGES` routes in one test.
 */

/** The most pages one browser test walks: the bound `parts()` and the census both judge by. */
export const MOST_PAGES = 6;

/**
 * `items` cut into consecutive parts of at most `size` items, in order, each item once; the last
 * part is shorter when the list does not divide. A size below 1 or above `MOST_PAGES` throws.
 */
export function parts<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size < 1 || size > MOST_PAGES)
    throw new Error(
      `parts(): a part's size is a whole number from 1 to ${MOST_PAGES}, not ${size}`,
    );
  const out: T[][] = [];
  for (let start = 0; start < items.length; start += size)
    out.push(items.slice(start, start + size));
  return out;
}
