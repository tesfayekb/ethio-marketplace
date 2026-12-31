/**
 * LPOLL (INC-1790) — THE PACE OF A POLL, one function. A conversation that moves is asked quickly;
 * the longer nothing comes, the slower it is asked, so an open and quiet conversation costs the
 * server a read a minute, not twelve. `quiet` counts the reads in a row that brought nothing; any
 * message, a key press, a tap or the page shown again sets it back to 0 (use-conversation-poll.ts).
 * The census poll-pace.census.test.ts refuses a poll in this feature that sets its own pace.
 */
export const POLL_STEPS_MS = [5_000, 15_000, 60_000] as const;

/** The quiet reads made at one step before the next, slower one. */
export const QUIET_READS_PER_STEP = 6;

/** The wait before the next read, after `quiet` reads in a row that brought nothing. */
export function pollPace(quiet: number): number {
  const reads = Number.isFinite(quiet) && quiet > 0 ? Math.floor(quiet) : 0;
  const step = Math.min(Math.floor(reads / QUIET_READS_PER_STEP), POLL_STEPS_MS.length - 1);
  return POLL_STEPS_MS[step] ?? POLL_STEPS_MS[0];
}
