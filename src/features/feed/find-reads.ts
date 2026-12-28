import { useCallback, useEffect, useRef, useState } from "react";

import { CALL_DEADLINES_MS } from "@/lib/call-deadline";
import { loadOnce } from "@/lib/load-once";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";
import { ownValue } from "@/lib/own-key";
import { callRoute, routeFailure, type RoutePath } from "@/lib/route-client";
import type { FindCountAnswer, FindFiltersAnswer, RatesAnswer } from "@/lib/schemas/find-reads";

import { findQuery, type FindCount, type FindSpec } from "./find-spec";

/**
 * L5A2 — THE FIND ENGINE'S THREE READERS beside the feed's own read (use-feed.ts): a category's
 * filter panel, the count of a find, and the exchange rates. Each asks its route through
 * `callRoute` with no session (no reader sends a person's identity) and parses the answer against
 * its shape (src/lib/schemas/find-reads.ts) before anything of it is used; an answer that does
 * not parse is a failed read. The three routes' paths are written here and nowhere else
 * (find-names.census.test.ts).
 *
 * The shapes are zod's, so they arrive on demand with the first read (SCI-1 keeps zod off a
 * page's first download); a download that fails is reported to the shell's one notice and the
 * read fails as the network kind.
 */

const FILTERS_PATH = "/api/feed/filters";
const COUNT_PATH = "/api/feed/count";
const RATES_PATH = "/api/rates";

/** How long the count waits after the last change of a find before it asks. */
export const FIND_COUNT_WAIT_MS = 300;
/** How long the rates are held: the route's own hour. */
export const RATES_HELD_MS = 3_600_000;
/** Rates older than this many days compare nothing. */
export const RATES_STALE_DAYS = 7;
const DAY_MS = 86_400_000;

export type FindFilters = FindFiltersAnswer;
export type Rates = RatesAnswer;

const shapes = loadOnce(() => import("@/lib/schemas/find-reads"));
type Shapes = Awaited<ReturnType<typeof shapes.load>>;
type Shape<T> = { safeParse: (value: unknown) => { success: true; data: T } | { success: false } };

/** One route's answer, parsed against its shape; any failure is thrown as what it was. */
async function readParsed<T>(
  path: RoutePath,
  pick: (module: Shapes) => Shape<T>,
  init: { timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<T> {
  const answer = await callRoute(path, { auth: "none", ...init });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  let module: Shapes;
  try {
    module = await shapes.load();
  } catch (error) {
    reportOnDemandFailure("find answers", error);
    throw new TypeError("find answers");
  }
  const parsed = pick(module).safeParse(answer.payload);
  if (!parsed.success) throw new Error(`malformed answer of ${path.split("?")[0]}`);
  return parsed.data;
}

/** A path with its query, or bare when the query is empty. */
function withQuery(path: RoutePath, params: URLSearchParams): RoutePath {
  const query = params.toString();
  return query === "" ? path : `${path}?${query}`;
}

/* ------------------------------- the filters ------------------------------ */

const filtersByCategory = new Map<string, Promise<FindFilters>>();
const filtersByVersion = new Map<string, FindFilters>();

/**
 * A category's filter panel (null: the list of every category). ONE function with one argument
 * list, so a market can join it in one place. Read once per category for the page's life, and
 * held by its version: two categories that answer the same version share one object, so what is
 * built from it is built once. A failed read is forgotten, and the next call asks again.
 */
export function readFindFilters(categoryId: string | null): Promise<FindFilters> {
  const key = categoryId ?? "";
  const held = filtersByCategory.get(key);
  if (held !== undefined) return held;
  const params = new URLSearchParams();
  if (categoryId !== null) params.set("category", categoryId);
  const reading = readParsed(withQuery(FILTERS_PATH, params), (module) => module.findFiltersAnswer)
    .then((answer) => {
      const same = filtersByVersion.get(answer.version);
      if (same !== undefined) return same;
      filtersByVersion.set(answer.version, answer);
      return answer;
    })
    .catch((error: unknown) => {
      filtersByCategory.delete(key);
      throw error;
    });
  filtersByCategory.set(key, reading);
  return reading;
}

/* -------------------------------- the count ------------------------------- */

/** The count of a find, as the bar is told it: a number, or none (`count: null`), and whether it was
 * counted past the place asked for. */
function countOf(answer: FindCountAnswer, placeId: string | null): FindCount {
  if (answer.count === null) return { state: "none" };
  const ready = { state: "ready", count: answer.count, over: answer.capped } as const;
  return answer.place === placeId ? ready : { ...ready, wider: true };
}

/** One count, within the count's own deadline (`CALL_DEADLINES_MS.count`). */
export async function readFindCount(
  categoryId: string | null,
  placeId: string | null,
  find: string,
  signal?: AbortSignal,
): Promise<FindCount> {
  const params = new URLSearchParams();
  if (categoryId !== null) params.set("category", categoryId);
  if (placeId !== null) params.set("place", placeId);
  for (const [name, value] of new URLSearchParams(find)) params.set(name, value);
  const answer = await readParsed(
    withQuery(COUNT_PATH, params),
    (module) => module.findCountAnswer,
    { timeoutMs: CALL_DEADLINES_MS.count, ...(signal === undefined ? {} : { signal }) },
  );
  return countOf(answer, placeId);
}

const COUNTING: FindCount = { state: "loading" };

/**
 * The count a filter panel shows on its Show button. Nothing is asked while `asked` is false (the
 * panel is closed). The first count of an opening is asked at once; after that, a change of the
 * find is counted `FIND_COUNT_WAIT_MS` after the LAST change, and an answer to an earlier find is
 * dropped. A failure is a state with its error and `retry` asks again; it never blocks Show.
 */
export function useFindCount({
  asked,
  categoryId,
  placeId,
  find,
}: {
  asked: boolean;
  categoryId: string | null;
  placeId: string | null;
  find: FindSpec;
}): { count: FindCount; retry: () => void } {
  const findText = findQuery(find);
  const [count, setCount] = useState<FindCount>(COUNTING);
  const [again, setAgain] = useState(0);
  /** True once this opening has asked: the next change waits. */
  const opened = useRef(false);

  useEffect(() => {
    if (!asked) {
      opened.current = false;
      setCount(COUNTING);
      return;
    }
    setCount(COUNTING);
    const controller = new AbortController();
    const ask = () => {
      readFindCount(categoryId, placeId, findText, controller.signal).then(
        (answer) => {
          if (!controller.signal.aborted) setCount(answer);
        },
        (error: unknown) => {
          if (!controller.signal.aborted) setCount({ state: "failed", error });
        },
      );
    };
    const wait = opened.current ? FIND_COUNT_WAIT_MS : 0;
    opened.current = true;
    const timer = setTimeout(ask, wait);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [asked, categoryId, placeId, findText, again]);

  const retry = useCallback(() => {
    // Retry is a person's press: it asks at once.
    opened.current = false;
    setAgain((n) => n + 1);
  }, []);
  return { count, retry };
}

/* -------------------------------- the rates ------------------------------- */

let ratesHeld: { at: number; reading: Promise<Rates> } | null = null;

/** The exchange rates, held an hour; a failed read is forgotten, and the next call asks again. */
export function readRates(now: number = Date.now()): Promise<Rates> {
  if (ratesHeld !== null && now - ratesHeld.at < RATES_HELD_MS) return ratesHeld.reading;
  const reading = readParsed(RATES_PATH, (module) => module.ratesAnswer).catch((error: unknown) => {
    if (ratesHeld?.reading === reading) ratesHeld = null;
    throw error;
  });
  ratesHeld = { at: now, reading };
  return reading;
}

/**
 * What the rates can do: `fresh` compares prices; `stale` (the day is older than
 * `RATES_STALE_DAYS`, or unreadable) and `none` (no rate at all) compare nothing — states with
 * their own words, never failures.
 */
export function ratesState(rates: Rates, now: number = Date.now()): "fresh" | "stale" | "none" {
  if (Object.keys(rates.rates).length === 0) return "none";
  const day = rates.day === null ? Number.NaN : Date.parse(rates.day);
  if (!Number.isFinite(day)) return "stale";
  return now - day > RATES_STALE_DAYS * DAY_MS ? "stale" : "fresh";
}

/** A currency's units for one reference unit, or null when the rates hold none for it. */
export function rateOf(rates: Rates, currency: string): number | null {
  return ownValue<number>(rates.rates, currency) ?? null;
}
