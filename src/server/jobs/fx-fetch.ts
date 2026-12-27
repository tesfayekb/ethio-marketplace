import { z } from "zod";

import { runLeasedJob, type Admin, type LeasedJob } from "@/server/jobs/job-core";
import type { RunResult } from "@/server/jobs/name-check-catchup";
import { fetchRates } from "@/server/rates/fetch";

/**
 * Stage 5 (DEC-857, INC-2006) — THE DAILY RATES FETCH. Under the one job core's lease it reads the
 * day's rates (src/server/rates/fetch.ts) and hands them to `fx_store`; `fx_apply`, a job of the
 * database, then applies them. No key, a refusal or an unusable answer fails the run with its reason, so
 * the operations page shows it; the rates already stored stay in force.
 *
 * The run's four figures: `asked` the rates kept or held back, `clean` the rates kept, `unavailable` the
 * rates `fx_store` held back, `imitates` none.
 */
export const JOB = "fx-fetch";
const stored = z.object({ stored: z.number().int().min(0), suspect: z.array(z.string()) });

export async function runFxFetch(
  admin: Admin,
  run: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  return runLeasedJob(FETCH, admin, run, deps);
}

const FETCH: LeasedJob = {
  job: JOB,
  path: "/api/public/jobs/fx-fetch",
  work: async ({ admin, log, counts }) => {
    const read = await fetchRates();
    if (read.kind === "not_configured") return { outcome: "failed", reason: "not_configured" };
    if (read.kind === "failed") return { outcome: "failed", reason: read.why };
    const kept = await admin.rpc("fx_store", { p_day: read.day, p_rates: read.rates });
    if (kept.error) {
      log(`fx_store: ${kept.error.message}`);
      return { outcome: "failed", reason: "store_failed" };
    }
    const figures = stored.safeParse(kept.data);
    if (!figures.success) return { outcome: "failed", reason: "store_failed" };
    counts.clean = figures.data.stored;
    counts.unavailable = figures.data.suspect.length;
    counts.asked = counts.clean + counts.unavailable;
    if (counts.unavailable > 0) log(`held back: ${figures.data.suspect.join(", ")}`);
    if (counts.clean === 0) return { outcome: "failed", reason: "nothing_stored" };
    return { outcome: "ok", reason: counts.unavailable > 0 ? "held_back" : null };
  },
};
