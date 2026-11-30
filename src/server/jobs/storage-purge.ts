import type { RouteContext } from "@/server/route";
import { errorText } from "@/lib/error-text";
import { deleteObject } from "@/server/media/storage";
import { logRouteError } from "@/server/supabase/user-client";
import type { RunCounts, RunOutcome, RunResult } from "@/server/jobs/name-check-catchup";

/**
 * C2b (Part F, INC-1167) — THE STORAGE PURGE: the one deleter of stored photo files. Runs only
 * after the jobs route verified the signature and claimed the run (src/server/jobs/route.ts).
 *
 *   1  the lease (single-flight; held longer than a run) → 'busy' when taken
 *   2  the batch: at most BATCH queued files, the fewest attempts first, then the oldest —
 *      so a few files that keep failing never block the rest
 *   3  each file through `deleteObject` (a missing file counts as deleted: the adapter answers
 *      success for a file that is not there); a failure keeps its row with the attempt counted
 *      and its code (`status_<n>` or `delete_failed`, never the provider's text or the key)
 *   4  the rows of the files that were deleted are removed
 *   5  no new file starts after STOP_NEW_AFTER_MS (pg_net waits 60 s)
 *   6  the lease is released and job_run_finish writes the counts once
 *
 * The run's four figures: `asked` the files tried, `clean` the files deleted, `unavailable` the
 * files that failed, `imitates` none. The answer is counts only (INC-981).
 */
export const JOB = "storage-purge";
export const BATCH = 100;
export const STOP_NEW_AFTER_MS = 40_000;
export const LEASE_SECONDS = 120;
const PATH = "/api/public/jobs/storage-purge";

type Admin = Awaited<ReturnType<RouteContext["service"]>>;

/** `last_error`'s form: a provider status when the failure names one, else a fixed word. */
export function failureCode(error: unknown): string {
  const status = /\b([1-5]\d\d)\b/.exec(errorText(error))?.[1];
  return status === undefined ? "delete_failed" : `status_${status}`;
}

export async function runStoragePurge(
  admin: Admin,
  run: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  const now = deps.now ?? Date.now;
  const started = now();
  const counts: RunCounts = { asked: 0, clean: 0, imitates: 0, unavailable: 0 };
  let outcome: RunOutcome = "ok";
  let reason: string | null = null;
  let leased = false;
  const holder = deps.holder ?? crypto.randomUUID();

  try {
    const lease = await admin.rpc("job_lease_take", {
      p_job: JOB,
      p_holder: holder,
      p_seconds: LEASE_SECONDS,
    });
    if (lease.error) throw new Error(`job_lease_take: ${lease.error.message}`);
    if (lease.data !== true) {
      outcome = "busy";
      return { outcome, reason, ...counts };
    }
    leased = true;

    const batch = await admin
      .from("storage_purges")
      .select("id, partition, key, attempts")
      .order("attempts", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(BATCH);
    if (batch.error) {
      outcome = "failed";
      reason = "read_failed";
      logRouteError(PATH, `storage_purges read: ${batch.error.message}`);
      return { outcome, reason, ...counts };
    }

    const deleted: string[] = [];
    for (const row of batch.data ?? []) {
      if (now() - started > STOP_NEW_AFTER_MS) {
        reason = "time_cap";
        break;
      }
      counts.asked += 1;
      try {
        await deleteObject(admin, row.partition, row.key);
        deleted.push(row.id);
        counts.clean += 1;
      } catch (error) {
        counts.unavailable += 1;
        const kept = await admin
          .from("storage_purges")
          .update({ attempts: row.attempts + 1, last_error: failureCode(error) })
          .eq("id", row.id);
        if (kept.error) logRouteError(PATH, `storage_purges attempt: ${kept.error.message}`);
      }
    }
    if (deleted.length > 0) {
      const removed = await admin.from("storage_purges").delete().in("id", deleted);
      if (removed.error) {
        outcome = "failed";
        reason = "queue_delete_failed";
        logRouteError(PATH, `storage_purges delete: ${removed.error.message}`);
      }
    }
    return { outcome, reason, ...counts };
  } catch (error) {
    logRouteError(PATH, error);
    outcome = "failed";
    reason = "server_error";
    return { outcome, reason, ...counts };
  } finally {
    if (leased) {
      const released = await admin.rpc("job_lease_release", { p_job: JOB, p_holder: holder }).then(
        (r) => r.error,
        (error: unknown) => error,
      );
      if (released) logRouteError(PATH, `job_lease_release failed`);
    }
    const finish = await admin
      .rpc("job_run_finish", {
        p_run: run,
        p_outcome: outcome,
        p_reason: reason as string,
        p_asked: counts.asked,
        p_clean: counts.clean,
        p_imitates: counts.imitates,
        p_unavailable: counts.unavailable,
      })
      .then(
        (r) => r.error,
        (error: unknown) => error,
      );
    if (finish) logRouteError(PATH, `job_run_finish failed`);
  }
}
