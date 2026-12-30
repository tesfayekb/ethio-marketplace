import { z } from "zod";

import { DIALS, type Dial } from "@/lib/dials";
import { readFailed } from "@/lib/reader-failure";
import { dialLimit } from "@/server/dials";
import type { Admin } from "@/server/jobs/job-core";

/**
 * Stage 5 (lane R5D, DEC-880) — WHO REACHED A LIMIT. For each limit counted in `rate_limits`, the
 * keys counted in the last hours, how many reached the limit, how many went over it, and the
 * highest count (`limits_reached_read`, service role only; no key is answered). The registry's
 * dials go to the database with the deploy's own numbers (`dialLimit`), so an env override is read
 * as the limit it is; a door's dial (`rate_dials`) is read there. A limit whose window is longer
 * than a day is a budget, not a rate, and is not read.
 */
export const LONGEST_WINDOW_SECONDS = 86400;
export const HOURS_MAX = 744;

const Row = z.object({
  action: z.string().min(1),
  limit: z.number().int().positive(),
  window: z.number().int().positive(),
  keys: z.number().int().nonnegative(),
  reached: z.number().int().nonnegative(),
  over: z.number().int().nonnegative(),
  busiest: z.number().int().nonnegative(),
});
const Rows = z.array(Row);
export type LimitReached = z.infer<typeof Row>;

/** The registry as the reader takes it: `{action: {limit, window}}`, a day's window at most. */
export function registryLimits(
  dials: Record<string, Dial> = DIALS,
): Record<string, { limit: number; window: number }> {
  return Object.fromEntries(
    Object.values(dials)
      .filter((dial) => dial.windowSeconds <= LONGEST_WINDOW_SECONDS)
      .map((dial) => [dial.action, { limit: dialLimit(dial), window: dial.windowSeconds }]),
  );
}

export async function readLimitsReached(admin: Admin, hours: number): Promise<LimitReached[]> {
  const read = await admin.rpc("limits_reached_read", {
    p_limits: registryLimits(),
    p_hours: hours,
  });
  if (read.error) throw readFailed(read.error, read.status);
  return Rows.parse(read.data);
}
