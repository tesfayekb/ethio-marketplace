import { ReaderError } from "@/lib/reader-failure";
import { aiCall, taskStamp } from "@/server/ai/gateway";
import { aiGate } from "@/server/ai/meter";
import type { RunCounts, RunOutcome, RunResult } from "@/server/jobs/name-check-catchup";
import { log } from "@/server/log";
import type { RouteContext } from "@/server/route";
import { screeningPhotos } from "@/server/jobs/screening-photos";
import { screeningDoors } from "@/server/screening/doors";
import { codeRulesVersion } from "@/server/screening/rules-version";
import { runScreening } from "@/server/screening/worker";
import type { Judges, ScreeningDeps } from "@/server/screening/worker-types";
import { logRouteError } from "@/server/supabase/user-client";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — THE SCREENING RUN, the scheduled job that works
 * the screening queue in the shadow. Runs only after the jobs route verified the signature and
 * claimed the run (src/server/jobs/route.ts). This file is the worker's only contact with the
 * outside: it wires the orchestrator's doors to the registry's own three service-only functions
 * (`screening_claim`, `screening_record`, `screening_apply`) and its judges to `aiCall`; the
 * orchestrator (src/server/screening/worker.ts) touches neither, and CF-SCW-1 judges that.
 *
 *   1  the lease (single-flight; held longer than a run) → 'busy' when taken
 *   2  the orchestrator's run (claim, rules, first judge, second judge, apply, per job)
 *   3  the lease is released and job_run_finish writes the figures once
 *
 * The run's four figures: `asked` the jobs claimed, `clean` the jobs closed through the apply door
 * (applied, or closed as a shadow), `unavailable` the jobs left with a failed try or a refusal,
 * `imitates` none. The answer is counts only (INC-981). Every model call is `aiCall` with no
 * acting person (`actorId: null`): the gateway meters it under the task and writes its audit row.
 */
export const JOB = "screening-run";
export const LEASE_SECONDS = 120;
const PATH = "/api/public/jobs/screening-run";
/** The name the start's failure lines carry (no route of its own: the publish and screen routes call it). */
const START_PATH = "screening-start";

export type Admin = Awaited<ReturnType<RouteContext["service"]>>;

/** The three registry doors, over the service client: the worker's folder holds what reads their answers. */
const doors = (admin: Admin) =>
  screeningDoors({
    claim: (args) => admin.rpc("screening_claim", args),
    record: (args) => admin.rpc("screening_record", args),
    apply: (args) => admin.rpc("screening_apply", args),
  });

/** The task each judge is: the appeal's is the second judge's feature and model, with the sentence (Part B). */
const TASK_OF = {
  first: "screening_first",
  second: "screening_second",
  appeal: "screening_appeal",
} as const;

export const screeningJudges: Judges = {
  stamp: (judge) => {
    const stamp = taskStamp(TASK_OF[judge]);
    return { model: stamp.model, modelVersion: `${stamp.task}:${stamp.version}` };
  },
  call: async (judge, material, images) => {
    const via = { actorId: null, path: PATH };
    // The first judge reads no photo: the images travel with the second judge and the appeal only.
    const answer =
      judge === "first"
        ? await aiCall("screening_first", material, via)
        : judge === "second"
          ? await aiCall("screening_second", material, via, images)
          : await aiCall("screening_appeal", material, via, images);
    if (answer.ok) return { kind: "answer", value: answer.value };
    if (answer.reason === "providerBlocked") return { kind: "blocked" };
    return {
      kind: "failed",
      reason: answer.reason,
      gate: "gate" in answer && answer.gate === true,
    };
  },
};

/** The two judges' gates, read as the minute job reads them (aiGate: the feature's switch and its budget). */
const gates = async () => ({
  first: await aiGate("screening_first", (line) => logRouteError(PATH, line)),
  second: await aiGate("screening_second", (line) => logRouteError(PATH, line)),
});

/**
 * Stage 2 B3, Part A — THE START: the orchestrator's run with its one claim aimed at one item, for the ad
 * just published (or edited or renewed). Called by `afterAnswer` (src/server/after-answer.ts) from the
 * publish route and the screen route, after the caller has been answered: nothing waits for it.
 *
 * It is the minute job's own orchestrator over the same real doors and judges, with the gates read the
 * same way (a gate that is off claims nothing, law 21), the claim aimed at the item (`p_item`: only the
 * open job of that item is considered, claimed exactly when the unaimed door would claim it, and recorded
 * as `claim_source` start) and BATCH 1 with no second claim. It takes no registry lease and writes no
 * `job_runs` row: the lease is the scheduled run's single flight, and a per-ad run is bounded by the
 * claim's own row lease (120 seconds, `lease_until` in the claim door) and the judges' deadlines. Its figures are one log line: the item's id, the outcome and the counts — never a person's
 * text (INC-981). Nothing it does throws past it: an error is a line, and the job waits for the minute job.
 */
export async function startScreening(admin: Admin, item: string): Promise<void> {
  try {
    const result = await runScreening({
      doors: doors(admin),
      judges: screeningJudges,
      photos: screeningPhotos(admin, (line) => logRouteError(START_PATH, line)),
      gates,
      codeVersion: codeRulesVersion,
      now: Date.now,
      log: (line) => logRouteError(START_PATH, line),
      aim: { item },
    });
    log.info(
      `[screening-start] ${item} ${result.outcome} asked ${result.asked} clean ${result.clean} unavailable ${result.unavailable}`,
    );
  } catch (error) {
    logRouteError(START_PATH, error);
  }
}

/**
 * Stage 2 B7 — ONE JOB CORE FOR EVERY QUEUE THE ORCHESTRATOR WORKS. The live queue's job and the test
 * queue's (src/server/jobs/screening-test-run.ts) differ by their name, the path their lines carry and
 * how the orchestrator is wired (its doors, judges, gates and photos reader): each hands those three
 * here, and the lease, the run and the one heartbeat are written once, below.
 */
export type QueueJob = {
  job: string;
  path: string;
  /** The orchestrator's dependencies over this run's service client; `log` writes one line under `path`. */
  wire: (admin: Admin, log: (line: string) => void, now: () => number) => ScreeningDeps;
};

const LIVE: QueueJob = {
  job: JOB,
  path: PATH,
  wire: (admin, line, now) => ({
    doors: doors(admin),
    judges: screeningJudges,
    photos: screeningPhotos(admin, line),
    gates,
    codeVersion: codeRulesVersion,
    now,
    log: line,
  }),
};

export async function runScreeningJob(
  admin: Admin,
  run: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  return runQueueJob(LIVE, admin, run, deps);
}

export async function runQueueJob(
  queue: QueueJob,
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
    const lease = await admin.rpc("job_lease_take", {
      p_job: queue.job,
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

    const result = await runScreening(
      queue.wire(admin, (line) => logRouteError(queue.path, line), deps.now ?? Date.now),
    );
    outcome = result.outcome;
    reason = result.reason;
    counts.asked = result.asked;
    counts.clean = result.clean;
    counts.imitates = result.imitates;
    counts.unavailable = result.unavailable;
    return { outcome, reason, ...counts };
  } catch (error) {
    logRouteError(queue.path, error);
    outcome = "failed";
    reason = "server_error";
    return { outcome, reason, ...counts };
  } finally {
    if (leased) {
      const released = await admin
        .rpc("job_lease_release", { p_job: queue.job, p_holder: holder })
        .then(
          (r) => r.error,
          (error: unknown) => error,
        );
      if (released) logRouteError(queue.path, `job_lease_release failed`);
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
    if (finish) logRouteError(queue.path, `job_run_finish failed`);
  }
}
