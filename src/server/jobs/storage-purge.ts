import { errorText } from "@/lib/error-text";
import { deleteObject } from "@/server/media/storage";
import { logRouteError } from "@/server/supabase/user-client";
import { runLeasedJob, type Admin, type LeasedJob } from "@/server/jobs/job-core";
import type { RunResult } from "@/server/jobs/name-check-catchup";

/**
 * C2b (Part F, INC-1167) — THE STORAGE PURGE: the one deleter of stored photo files. Runs only
 * after the jobs route verified the signature and claimed the run (src/server/jobs/route.ts).
 *
 *   1  the lease, the release and the heartbeat are the one job core's (`runLeasedJob`,
 *      src/server/jobs/job-core.ts, INC-1574)
 *   2  the batch: at most BATCH queued files, the fewest attempts first, then the oldest —
 *      so a few files that keep failing never block the rest
 *   3  each file through `deleteObject` (a missing file counts as deleted: the adapter answers
 *      success for a file that is not there); a failure keeps its row with the attempt counted
 *      and its code (`status_<n>` or `delete_failed`, never the provider's text or the key)
 *   4  the rows of the files that were deleted are removed
 *   5  no new file starts after STOP_NEW_AFTER_MS (pg_net waits 60 s)
 *
 * The run's four figures: `asked` the files tried, `clean` the files deleted, `unavailable` the
 * files that failed, `imitates` none. The answer is counts only (INC-981).
 */
export const JOB = "storage-purge";
export const BATCH = 100;
export const STOP_NEW_AFTER_MS = 40_000;
const PATH = "/api/public/jobs/storage-purge";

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
  return runLeasedJob(PURGE, admin, run, deps);
}

const PURGE: LeasedJob = {
  job: JOB,
  path: PATH,
  work: async ({ admin, now, counts }) => {
    const started = now();
    let reason: string | null = null;
    const batch = await admin
      .from("storage_purges")
      .select("id, partition, key, attempts")
      .order("attempts", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(BATCH);
    if (batch.error) {
      logRouteError(PATH, `storage_purges read: ${batch.error.message}`);
      return { outcome: "failed", reason: "read_failed" };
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
        logRouteError(PATH, `storage_purges delete: ${removed.error.message}`);
        return { outcome: "failed", reason: "queue_delete_failed" };
      }
    }
    return { outcome: "ok", reason };
  },
};
