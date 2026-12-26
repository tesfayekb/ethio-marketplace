import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";

import {
  FIND_NAMES,
  findQuery,
  findSearch,
  parseFind,
  type FindFilter,
  type FindSpec,
} from "./find-spec";

/**
 * L5A2 (ruling 2, step 7) — THE ONE HOME OF A FIND'S ADDRESS on a list page. It READS the find
 * from the page's address through the router's state and `parseFind`, and WRITES it through the
 * router's navigate to the same page with `findSearch`. No page declares a search check for it: a
 * check in a route file puts the find description into every page's first download.
 *
 * A write keeps every parameter that is not a find name (`FIND_NAMES`) exactly as it came — the
 * language, the sign-in callback and the service worker's parameters ride on these addresses.
 * `show` adds a history entry (Back returns to the find before); `rewrite` replaces the entry
 * with the find's canonical address (a dropped parameter leaves no entry of its own).
 */

/**
 * A find value as the router writes it bare: the router quotes a text that reads as a number
 * (an amount, a year typed as words), so such a text is handed over as the number it reads as, and `parseFind` takes
 * both alike.
 */
function routerValue(text: string): string | number {
  const number = Number(text);
  return text.trim() !== "" && Number.isFinite(number) && String(number) === text ? number : text;
}

/** The address's parameters with the find replaced: every other name as it came. */
export function addressWithFind(
  search: Readonly<Record<string, unknown>>,
  find: FindSpec,
): Record<string, unknown> {
  const kept = Object.entries(search).filter(([name]) => !FIND_NAMES.includes(name));
  const own = Object.entries(findSearch(find)).map(([name, text]) => [name, routerValue(text)]);
  return Object.fromEntries([...kept, ...own]);
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const filterOf = (find: FindSpec, key: string): FindFilter | undefined =>
  find.filters.find((filter) => filter.key === key);

/**
 * `onto` with what `next` changed against `base`: each part of a find (the words, the order, only
 * here, photos, the price, each filter by its key) that differs between `base` and `next` is
 * taken from `next`; every other part stays `onto`'s. So several changes made against one drawn
 * find (Clear all empties each row in turn) add up instead of the last one winning.
 */
export function mergeFind(base: FindSpec, next: FindSpec, onto: FindSpec): FindSpec {
  const take = <T>(before: T, after: T, held: T): T => (same(before, after) ? held : after);
  const q = take(base.q, next.q, onto.q);
  const price = take(base.price, next.price, onto.price);
  const keys = new Set([...base.filters, ...next.filters, ...onto.filters].map((f) => f.key));
  const filters = [...keys].flatMap((key) => {
    const filter = take(filterOf(base, key), filterOf(next, key), filterOf(onto, key));
    return filter === undefined ? [] : [filter];
  });
  return {
    ...(q === undefined ? {} : { q }),
    sort: take(base.sort, next.sort, onto.sort),
    here: take(base.here, next.here, onto.here),
    photos: take(base.photos, next.photos, onto.photos),
    ...(price === undefined ? {} : { price }),
    filters,
  };
}

/**
 * How many filters the address holds: each filter, the price and photos-only count one, and
 * "only here" counts one when a place is chosen (ruling 4: Only here is a filter of the panel;
 * ruling 5: with no place it is no filter, has no row and no chip, and counts nothing). The
 * Filters button's badge reads this, from the address and the chosen place alone, before
 * anything else has loaded.
 */
export function activeCount(find: FindSpec, placed: boolean): number {
  return (
    find.filters.length +
    (find.price === undefined ? 0 : 1) +
    (find.photos ? 1 : 0) +
    (find.here && placed ? 1 : 0)
  );
}

/**
 * True when the address holds a find name: one the find kept (its words, order, area, a filter)
 * or one it dropped. A list page loads the rest of its bar for such an address at once.
 */
export function holdsFind(address: Pick<FindAddress, "find" | "dropped">): boolean {
  return findQuery(address.find) !== "" || address.dropped.length > 0;
}

/**
 * True when the find narrows what the chosen area holds: a filter, a price or photos-only. The
 * order never does, and "only here" sets the area the list covers, not what matches in it: an
 * empty place keeps its invitation.
 */
export function narrows(find: FindSpec): boolean {
  return find.photos || find.price !== undefined || find.filters.length > 0;
}

/**
 * The find with no filter: its words and its order are kept. "Only here" is a filter of the panel
 * (ruling 4) and goes with the others, as the chips' Clear all takes it; the chosen place is not
 * the find's and stays.
 */
export function withoutFilters(find: FindSpec): FindSpec {
  return {
    ...(find.q === undefined ? {} : { q: find.q }),
    sort: find.sort,
    here: false,
    photos: false,
    filters: [],
  };
}

/**
 * The find without its last filter, in the order the chips are drawn (the category's filters, then
 * the price, then photos-only): photos-only first, else the price, else the last filter.
 */
export function withoutLastFilter(find: FindSpec): FindSpec {
  if (find.photos) return { ...find, photos: false };
  if (find.price !== undefined) {
    const { price: _price, ...rest } = find;
    return rest;
  }
  return { ...find, filters: find.filters.slice(0, -1) };
}

export interface FindAddress {
  /** The find the address holds; the same object for as long as its canonical text is the same. */
  find: FindSpec;
  /** The find names the address held and `parseFind` dropped. */
  dropped: readonly string[];
  /** Writes the find as a new history entry. */
  show: (next: FindSpec) => void;
  /** Replaces the entry with the held find's canonical address. */
  rewrite: () => void;
}

export function useFindAddress(): FindAddress {
  // One text for the address's parameters, so a new object for the same address reads nothing again.
  // INC-2000 — the router sets its location the moment a navigation starts and commits the next page
  // later (INC-581): once the location is another page's, the list still drawn keeps its own page's.
  const searchText = useRouterState({
    select: (state) => {
      const leaf = state.matches[state.matches.length - 1];
      const leaving =
        leaf !== undefined &&
        leaf.routeId !== "__root__" &&
        leaf.pathname !== state.location.pathname;
      return JSON.stringify((leaving ? leaf.search : state.location.search) ?? {});
    },
  });
  const navigate = useNavigate();
  const read = useMemo(
    () => parseFind(JSON.parse(searchText) as Record<string, unknown>),
    [searchText],
  );
  const findText = findQuery(read.spec);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the find is its canonical text (I3).
  const find = useMemo(() => read.spec, [findText]);
  const droppedText = read.dropped.join(",");
  const dropped = useMemo(() => (droppedText === "" ? [] : droppedText.split(",")), [droppedText]);

  const write = useCallback(
    (next: FindSpec, replace: boolean) => {
      void navigate({
        to: ".",
        search: (current) => addressWithFind(current, next),
        hash: true,
        replace,
        ...(replace ? { resetScroll: false } : {}),
      });
    },
    [navigate],
  );
  const show = useCallback((next: FindSpec) => write(next, false), [write]);
  const rewrite = useCallback(() => write(find, true), [write, find]);
  return { find, dropped, show, rewrite };
}
