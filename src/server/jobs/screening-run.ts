import { aiCall, taskStamp, type AiAnswer } from "@/server/ai/gateway";
import { aiGate } from "@/server/ai/meter";
import {
  LEASE_SECONDS,
  runLeasedJob,
  type Admin,
  type JobRun,
  type LeasedJob,
} from "@/server/jobs/job-core";
import { messageMinuteWork } from "@/server/jobs/message-minute";
import type { RunResult } from "@/server/jobs/name-check-catchup";
import { log } from "@/server/log";
import { screeningPhotos } from "@/server/jobs/screening-photos";
import { screeningDoors } from "@/server/screening/doors";
import { codeRulesVersion } from "@/server/screening/rules-version";
import { runScreening } from "@/server/screening/worker";
import type { JudgeAnswer } from "@/server/screening/judge-answer";
import type { JudgeOutcome, Judges, ScreeningDeps } from "@/server/screening/worker-types";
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
const PATH = "/api/public/jobs/screening-run";
/** The name the start's failure lines carry (no route of its own: the publish and screen routes call it). */
const START_PATH = "screening-start";

export type { Admin };

/** The three registry doors, over the service client: the worker's folder holds what reads their answers. */
const doors = (admin: Admin) =>
  screeningDoors({
    claim: (args) => admin.rpc("screening_claim", args),
    record: (args) => admin.rpc("screening_record", args),
    apply: (args) => admin.rpc("screening_apply", args),
  });

/**
 * The task each judge is: the appeal's is the second judge's feature and model, with the sentence (Part B),
 * and the report's is the same two with the reasons of the reports (cursor-s2f1, contract 4).
 */
const TASK_OF = {
  first: "screening_first",
  second: "screening_second",
  appeal: "screening_appeal",
  report: "screening_report",
} as const;

/** A gateway answer as the worker reads it: an answer, the provider's block, or a failed try with its reason. */
function outcomeOf(answer: AiAnswer<JudgeAnswer>): JudgeOutcome {
  if (answer.ok) return { kind: "answer", value: answer.value };
  if (answer.reason === "providerBlocked") return { kind: "blocked" };
  return {
    kind: "failed",
    reason: answer.reason,
    gate: "gate" in answer && answer.gate === true,
  };
}

export const screeningJudges: Judges = {
  stamp: (judge) => {
    const stamp = taskStamp(TASK_OF[judge]);
    return { model: stamp.model, modelVersion: `${stamp.task}:${stamp.version}` };
  },
  call: async (judge, material, images) => {
    const via = { actorId: null, path: PATH };
    // The first judge reads no photo: the images travel with the second judge and the appeal only.
    return outcomeOf(
      judge === "first"
        ? await aiCall("screening_first", material, via)
        : judge === "second"
          ? await aiCall("screening_second", material, via, images)
          : judge === "report"
            ? await aiCall("screening_report", material, via, images)
            : await aiCall("screening_appeal", material, via, images),
    );
  },
};

/**
 * Cursor stage 3 b2 (contract 3) — THE JUDGES OF A MESSAGE: the same two passes under the message tasks' own
 * instruction (src/server/screening/message-judge.ts), on the screening judges' features. A message has no
 * photo and no appeal (phase 2's): a call of the appeal is a failed try, never a model's. `limit` shortens
 * the first judge's call (the judge at once waits for it `AT_ONCE_MS`); the minute run gives none.
 */
const MESSAGE_TASK_OF = {
  first: "screening_message_first",
  second: "screening_message_second",
} as const;

function messageJudgesWith(limit: number | undefined): Judges {
  return {
    stamp: (judge) => {
      const stamp = taskStamp(
        judge === "appeal" || judge === "report" ? TASK_OF[judge] : MESSAGE_TASK_OF[judge],
      );
      return { model: stamp.model, modelVersion: `${stamp.task}:${stamp.version}` };
    },
    call: async (judge, material) => {
      // a message has no appeal and no report of an ad: neither call reaches a model
      if (judge === "appeal" || judge === "report")
        return { kind: "failed", reason: "unavailable", gate: false };
      const via = {
        actorId: null,
        path: PATH,
        ...(limit === undefined ? {} : { timeoutMs: limit }),
      };
      return outcomeOf(await aiCall(MESSAGE_TASK_OF[judge], material, via));
    },
  };
}

export const messageJudges: Judges = messageJudgesWith(undefined);

/** How long the judge at once waits for the first judge of a message: contract 3's three seconds. */
export const AT_ONCE_MS = 3_000;

/** The name the judge at once's failure lines carry (no route of its own: the send route calls it). */
const AT_ONCE_PATH = "screening-at-once";

/**
 * Cursor stage 3 b2 (contract 3) — THE JUDGE AT ONCE: the orchestrator's run over one message's job, called
 * by the send route (src/server/messages/send.ts) with the job `message_store` answered. It is the start's
 * own shape (the real doors, the same gates, no registry lease, no `job_runs` row, one claim and no second)
 * aimed at the job (`p_job`), with the first judge's call held to `AT_ONCE_MS` and the run ended after the
 * first pass (`firstOnly`): a job the door sends on to the second judge, a failed or timed-out call, a stale
 * job, a switch that is off — each leaves the job to the minute run, and the route reads what became of the
 * message. Never throws: an error is a line and the job waits for the minute run.
 */
export async function screenMessageNow(admin: Admin, job: string): Promise<void> {
  try {
    const result = await runScreening({
      doors: doors(admin),
      judges: screeningJudges,
      messageJudges: messageJudgesWith(AT_ONCE_MS),
      firstOnly: true,
      photos: screeningPhotos(admin, (line) => logRouteError(AT_ONCE_PATH, line)),
      gates,
      codeVersion: codeRulesVersion,
      now: Date.now,
      log: (line) => logRouteError(AT_ONCE_PATH, line),
      aim: { job },
    });
    log.info(
      `[screening-at-once] ${job} ${result.outcome} asked ${result.asked} clean ${result.clean} unavailable ${result.unavailable}`,
    );
  } catch (error) {
    logRouteError(AT_ONCE_PATH, error);
  }
}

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
 * Stage 2 B7, B8 — every queue the orchestrator works is a job of the one job core
 * (`runLeasedJob`, src/server/jobs/job-core.ts): the live queue's job and the test queue's
 * (src/server/jobs/screening-test-run.ts) differ by their name, the path their lines carry and how the
 * orchestrator is wired (its doors, judges, gates and photos reader).
 */
export type QueueJob = {
  job: string;
  path: string;
  /**
   * Work the same lease runs before the orchestrator claims (cursor-s2f1): the live queue's only, the
   * ads that wait in review with no job (`queueUnreadAds`). A failure is kept: the orchestrator and the
   * work after it run as they would, and the run then ends failed.
   */
  before?: (run: JobRun) => Promise<void>;
  /** The orchestrator's dependencies over this run's service client; `log` writes one line under `path`. */
  wire: (admin: Admin, log: (line: string) => void, now: () => number) => ScreeningDeps;
  /**
   * Work the same lease runs after the orchestrator's (cursor-stage3-x1): the live queue's only, the
   * messages' minute work. It is given whether the judges were open (the run's outcome `ok`; a judge
   * switched off or spent ends the run as `switch_off` or `budget_spent`, claiming nothing), and it
   * does not run after a run that failed. It throws on a failure and the run fails with the figures
   * counted before it.
   */
  after?: (run: JobRun, judges: { open: boolean; leaseEndsAt: number }) => Promise<void>;
};

/** A queue of the orchestrator, as a job of the one core: the orchestrator's figures become the run's. */
export function screeningQueue(queue: QueueJob): LeasedJob {
  return {
    job: queue.job,
    path: queue.path,
    work: async (run) => {
      // The lease was taken just before the work: what is left of it is read against this.
      const leaseEndsAt = run.now() + LEASE_SECONDS * 1000;
      // cursor-s2f1: one bad answer before the claim must not stop the judging of every ad and message, so
      // it is written here, at once, and the run is answered as failed at its end.
      const heldBack = await (queue.before?.(run) ?? Promise.resolve()).then(
        () => false,
        (error: unknown) => {
          logRouteError(queue.path, error);
          return true;
        },
      );
      const result = await runScreening(queue.wire(run.admin, run.log, run.now));
      run.counts.asked = result.asked;
      run.counts.clean = result.clean;
      run.counts.imitates = result.imitates;
      run.counts.unavailable = result.unavailable;
      if (queue.after !== undefined && result.outcome !== "failed")
        await queue.after(run, { open: result.outcome === "ok", leaseEndsAt });
      if (heldBack) return { outcome: "failed", reason: "server_error" };
      return { outcome: result.outcome, reason: result.reason };
    },
  };
}

/**
 * cursor-s2f1 (contract 8, INC-1976) — NO AD IS LEFT BEHIND: every ad in review whose market decides by
 * itself and that no job reads is queued before the claim, and staff are told once of each. The door
 * answers a count; anything else fails the run. The line is the count only.
 */
async function queueUnreadAds(run: JobRun): Promise<void> {
  const { data, error } = await run.admin.rpc("screening_unread_enqueue", {});
  if (error) throw new Error(`screening_unread_enqueue: ${error.message}`);
  if (typeof data !== "number" || !Number.isInteger(data) || data < 0)
    throw new Error("screening_unread_enqueue: answer out of shape");
  if (data > 0) log.info(`[screening-run] unread queued ${data}`);
}

const LIVE: QueueJob = {
  job: JOB,
  path: PATH,
  before: queueUnreadAds,
  wire: (admin, line, now) => ({
    doors: doors(admin),
    judges: screeningJudges,
    messageJudges,
    photos: screeningPhotos(admin, line),
    gates,
    codeVersion: codeRulesVersion,
    now,
    log: line,
  }),
  after: messageMinuteWork,
};

export async function runScreeningJob(
  admin: Admin,
  run: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  return runLeasedJob(screeningQueue(LIVE), admin, run, deps);
}
