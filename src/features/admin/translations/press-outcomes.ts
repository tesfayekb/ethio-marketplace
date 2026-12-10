import { UNRECORDED, type PressOutcome } from "./translation-codes";
import type { AiTranslateResult, TranslationReasons } from "./translations-service";

/**
 * Lane LTR-4 — WHAT A PRESS'S TEXTS BECAME, ADDED UP OVER ITS CHUNKS.
 *
 * Each chunk's answer names, per written text, what the database did with it (the console's closed
 * list, translation-codes.ts). The tally counts each outcome, counts an entry of another shape as
 * unrecorded, and keeps the held texts by key with why they are held. It holds nothing a model wrote.
 */
export interface HeldText {
  key: string;
  reasons: TranslationReasons;
}

export interface PressTally {
  counts: Readonly<Record<PressOutcome, number>>;
  held: readonly HeldText[];
}

export function emptyTally(): PressTally {
  const counts: Record<PressOutcome, number> = {
    approved: 0,
    passed: 0,
    held: 0,
    stale: 0,
    gone: 0,
    unrecorded: 0,
  };
  return { counts, held: [] };
}

/** The tally with one chunk's answer added. */
export function addToTally(
  tally: PressTally,
  result: Pick<AiTranslateResult, "outcomes" | "unshaped">,
): PressTally {
  const counts = { ...tally.counts };
  const held = [...tally.held];
  for (const entry of result.outcomes) {
    counts[entry.outcome] += 1;
    if (entry.outcome === "held")
      held.push({
        key: entry.key,
        reasons: { passed: false, codes: entry.codes, review: entry.review },
      });
  }
  counts[UNRECORDED] += result.unshaped;
  return { counts, held };
}
