import { ReaderError } from "@/lib/reader-failure";
import type { TaskId } from "@/server/ai/tasks";
import type { RunCounts, RunOutcome, RunResult } from "@/server/jobs/name-check-catchup";
import type { RouteContext } from "@/server/route";
import { logRouteError } from "@/server/supabase/user-client";

/**
 * Stage 2 B8 (INC-1574) — ONE JOB CORE FOR EVERY ROUTE JOB THAT HOLDS A LEASE. A job of the
 * registry (src/server/jobs/route.ts) differs from another by its name, the path its lines carry,
 * whether it reads its stored pause first, and its work; the pause read, the lease, the release and
 * the one heartbeat (`job_run_finish`) are written once, here, and the census
 * (src/server/jobs/job-core.census.test.ts) refuses any other caller of `job_lease_take`,
 * `job_lease_release` or `job_run_finish` under src/.
 *
 *   1  the stored pause, when the job reads one (the circuit breaker) → 'paused', nothing leased
 *   2  the lease (single-flight; held longer than a run) → 'busy' when taken; any answer that is not
 *      a boolean fails the run (INC-1383), for every job
 *   3  the job's work, which counts into the run's four figures as it goes, so a thrown error keeps
 *      what was counted before it
 *   4  the lease is released and job_run_finish writes the figures once, whatever happened, the reason
 *      in the form its column takes (`heldReason`: `noSender` is held as `no_sender`)
 *
 * The answer is counts only (INC-981): no item's text leaves in it.
 */
export const LEASE_SECONDS = 120;
/** What `job_runs.reason` takes; a word outside it would leave the run unfinished. */
const REASON = /^[a-z][a-z0-9_]{0,47}$/;
/** A reason as the heartbeat holds it: the app's own codes are written `likeThis`, the column's `like_this`. */
function heldReason(reason: string | null, log: (line: string) => void): string | null {
  if (reason === null) return null;
  const held = reason.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  if (REASON.test(held)) return held;
  log("a reason no run can hold");
  return "reason_unlisted";
}

export type Admin = Awaited<ReturnType<RouteContext["service"]>>;

/** Whether a run has time left to claim work whose model calls are these tasks', one after another. */
export type MayClaim = (...tasks: TaskId[]) => boolean;

/** What a job's work is handed: the service client, its line writer, the clock and the figures. */
export type JobRun = {
  admin: Admin;
  /** Writes one line under the job's path. */
  log: (line: string) => void;
  now: () => number;
  /** The run's four figures; the work adds to them as it goes. */
  counts: RunCounts;
};

export type LeasedJob = {
  job: string;
  path: string;
  /** Read the job's stored pause before the lease (`job_pause_read`). */
  pause?: boolean;
  /** The work under the lease: its outcome and reason; the figures are in `run.counts`. */
  work: (run: JobRun) => Promise<{ outcome: RunOutcome; reason: string | null }>;
};

export async function runLeasedJob(
  spec: LeasedJob,
  admin: Admin,
  run: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  const counts: RunCounts = { asked: 0, clean: 0, imitates: 0, unavailable: 0 };
  let outcome: RunOutcome = "ok";
  let reason: string | null = null;
  let leased = false;
  const holder = deps.holder ?? crypto.randomUUID();

  try {
    if (spec.pause === true) {
      const pause = await admin.rpc("job_pause_read", { p_job: spec.job });
      if (pause.error) throw new Error(`job_pause_read: ${pause.error.message}`);
      const paused = pause.data as { paused?: unknown; reason?: unknown } | null;
      if (paused?.paused === true) {
        outcome = "paused";
        reason = typeof paused.reason === "string" ? paused.reason : "unknown";
        return { outcome, reason, ...counts };
      }
    }

    const lease = await admin.rpc("job_lease_take", {
      p_job: spec.job,
      p_holder: holder,
      p_seconds: LEASE_SECONDS,
    });
    if (lease.error) throw new Error(`job_lease_take: ${lease.error.message}`);
    // INC-1383: the lease door answers a boolean; any other answer fails the run, never reads as 'busy'.
    if (typeof lease.data !== "boolean")
      throw new ReaderError({ class: "malformed", message: "job_lease_take: answer out of shape" });
    if (!lease.data) {
      outcome = "busy";
      return { outcome, reason, ...counts };
    }
    leased = true;

    const done = await spec.work({
      admin,
      log: (line) => logRouteError(spec.path, line),
      now: deps.now ?? Date.now,
      counts,
    });
    outcome = done.outcome;
    reason = heldReason(done.reason, (line) => logRouteError(spec.path, line));
    return { outcome, reason, ...counts };
  } catch (error) {
    logRouteError(spec.path, error);
    outcome = "failed";
    reason = "server_error";
    return { outcome, reason, ...counts };
  } finally {
    if (leased) {
      const released = await admin
        .rpc("job_lease_release", { p_job: spec.job, p_holder: holder })
        .then(
          (r) => r.error,
          (error: unknown) => error,
        );
      if (released) logRouteError(spec.path, `job_lease_release failed`);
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
    if (finish) logRouteError(spec.path, `job_run_finish failed`);
  }
}
