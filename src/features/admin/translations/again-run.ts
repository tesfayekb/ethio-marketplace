import type { AgainLeftWhy } from "./translation-codes";
import { AGAIN_LEFT_WHYS } from "./translation-codes";
import { addToTally, emptyTally, type PressTally } from "./press-outcomes";
import { AgainWaits, type AiAgainResult } from "./translations-service";

/**
 * Lane LRT, item 2 — TRANSLATE AGAIN, THE RUN.
 *
 * One run asks every text of its scope again, a page after the last key read, one press a page. The
 * server decides text by text (src/server/translation-again.ts): a text that stands is replaced only
 * by a better one. This module knows no screen and no service: it is handed the page reader, the press
 * and the sleep, and it answers why it stopped.
 *
 * NOTHING IS SKIPPED AND NOTHING IS LOST: the place moves only when a press has answered for its whole
 * page. A run that stops says why, and going on starts at the texts still to be asked:
 *   - `stopped`    the person stopped it, or left the page
 *   - `stepUp`     the second sign-in is no longer fresh: the texts it refused are asked first
 *   - `provider`   every text of a press failed, so the next one would too (and cost as much)
 *   - `failed`     a read or a press failed whole; its typed failure travels
 *   - `catalogue`  the language's names are written by the catalogue's own files: nothing to ask
 *   - `done`       every text was asked
 * The hour's limit is not a stop: the run waits until the instant the route named and goes on.
 */
export interface AgainPage<I, P> {
  items: I[];
  /** Rows read, those with no English included: what the count moves by. */
  read: number;
  last: P | null;
  more: boolean;
}

export interface AgainPlace<P> {
  after: P | null;
  asked: number;
}

export type AgainStop =
  | { kind: "done" | "stopped" | "stepUp" | "provider" | "catalogue" }
  | { kind: "failed"; error: unknown };

/** What a run has done so far, over every press since it was started on this page. */
export interface AgainTally {
  written: number;
  /** Texts the press could not write: a count, never a failed load. */
  missed: number;
  outcomes: PressTally;
  left: Readonly<Record<AgainLeftWhy, number>>;
}

export function emptyAgainTally(): AgainTally {
  const left: Record<AgainLeftWhy, number> = {
    kept: 0,
    held: 0,
    person: 0,
    approvalOff: 0,
    changed: 0,
    catalogue: 0,
    outside: 0,
  };
  return { written: 0, missed: 0, outcomes: emptyTally(), left };
}

export function addToAgainTally(
  tally: AgainTally,
  result: Pick<AiAgainResult, "done" | "failed" | "outcomes" | "unshaped" | "left">,
): AgainTally {
  const left = { ...tally.left };
  for (const entry of result.left) left[entry.why] += 1;
  return {
    written: tally.written + result.done,
    missed: tally.missed + result.failed.length,
    outcomes: addToTally(tally.outcomes, result),
    left,
  };
}

/** The reasons that happened, in the list's order. */
export function leftOf(tally: AgainTally): { why: AgainLeftWhy; count: number }[] {
  return AGAIN_LEFT_WHYS.filter((why) => tally.left[why] > 0).map((why) => ({
    why,
    count: tally.left[why],
  }));
}

export interface AgainDeps<I, P> {
  readPage: (after: P | null) => Promise<AgainPage<I, P>>;
  press: (items: I[]) => Promise<AiAgainResult>;
  /** The instant the run waits for; null when it goes on. */
  onWait: (until: string | null) => void;
  onResult: (result: AiAgainResult) => void;
  onPlace: (place: AgainPlace<P>) => void;
  /** Resolves after `ms`, or at once when the signal is raised. */
  sleep: (ms: number, signal: AbortSignal) => Promise<void>;
  signal: AbortSignal;
}

/** Why the server leaves a text without asking a model for it. */
const LEFT_UNASKED: ReadonlySet<AgainLeftWhy> = new Set([
  "person",
  "approvalOff",
  "changed",
  "catalogue",
]);

/** The shortest wait: an instant already past is asked again no faster than this. */
const WAIT_LEAST_MS = 5_000;

export async function runAgain<I extends { key: string }, P>(
  from: AgainPlace<P>,
  rest: AgainPage<I, P> | null,
  deps: AgainDeps<I, P>,
): Promise<{ stop: AgainStop; rest: AgainPage<I, P> | null }> {
  let place = from;
  let page = rest;
  for (;;) {
    if (deps.signal.aborted) return { stop: { kind: "stopped" }, rest: page };
    if (page === null) {
      try {
        page = await deps.readPage(place.after);
      } catch (error: unknown) {
        return { stop: { kind: "failed", error }, rest: null };
      }
      continue;
    }
    if (page.items.length > 0) {
      let result: AiAgainResult;
      try {
        result = await deps.press(page.items);
      } catch (error: unknown) {
        if (!(error instanceof AgainWaits)) return { stop: { kind: "failed", error }, rest: page };
        deps.onWait(error.until);
        await deps.sleep(
          Math.max(WAIT_LEAST_MS, Date.parse(error.until) - Date.now()),
          deps.signal,
        );
        deps.onWait(null);
        continue;
      }
      const refused = result.failed.some((entry) => entry.reason === "stepUp");
      // The texts the server left before it asked a model; when every other one failed, the AI answers none.
      const unasked = result.left.filter((entry) => LEFT_UNASKED.has(entry.why)).length;
      const none = result.failed.length > 0 && result.failed.length + unasked === page.items.length;
      if (refused || none) {
        // The texts that failed stay to be asked; the others are counted now, once.
        const again = new Set(result.failed.map((entry) => entry.key));
        deps.onResult({ ...result, failed: [] });
        return {
          stop: { kind: refused ? "stepUp" : "provider" },
          rest: { ...page, items: page.items.filter((item) => again.has(item.key)) },
        };
      }
      deps.onResult(result);
      if (
        result.left.length === page.items.length &&
        result.left.every((entry) => entry.why === "catalogue")
      )
        return { stop: { kind: "catalogue" }, rest: null };
    }
    place = { after: page.last ?? place.after, asked: place.asked + page.read };
    deps.onPlace(place);
    if (!page.more) return { stop: { kind: "done" }, rest: null };
    page = null;
  }
}

/** A wait the signal ends at once. */
export function sleepUntil(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) return resolve();
    const end = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", end);
      resolve();
    };
    const timer = setTimeout(end, Math.min(ms, 2 ** 31 - 1));
    signal.addEventListener("abort", end, { once: true });
  });
}
