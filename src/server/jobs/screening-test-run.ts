import { aiCall, taskStamp } from "@/server/ai/gateway";
import { aiGate } from "@/server/ai/meter";
import type { RunResult } from "@/server/jobs/name-check-catchup";
import { runLeasedJob } from "@/server/jobs/job-core";
import { screeningQueue, type Admin, type QueueJob } from "@/server/jobs/screening-run";
import { screeningDoors } from "@/server/screening/doors";
import { codeRulesVersion } from "@/server/screening/rules-version";
import { testPhotos } from "@/server/screening/test-photos";
import type { Judges } from "@/server/screening/worker-types";
import { logRouteError } from "@/server/supabase/user-client";

/**
 * Stage 2 B7 — THE SCREENING TEST RUN, the scheduled job that works the TEST queue: the items of a
 * language's test set and attack set, judged by the same orchestrator, the same judges' definitions and
 * the same decision code as an ad (src/server/screening/worker.ts; the database's two cores), so the
 * record of a run is the record of the pipeline itself. Runs only after the jobs route verified the
 * signature and claimed the run (src/server/jobs/route.ts); the lease, the run and the heartbeat are the
 * one job core's (`runLeasedJob`, src/server/jobs/job-core.ts).
 *
 * What differs from the live queue's job, and nothing else:
 *   the doors     the three service-only test doors (`screening_test_claim`, `screening_test_record`,
 *                 `screening_test_apply`), which take and answer what the live three do. The claim
 *                 opens the runs that are due and the apply closes a run and applies the frozen bars:
 *                 this file decides nothing
 *   the judges    the live judges' twins (`screening_test_first`, `screening_test_second`: the same
 *                 definition under its own feature), so a run never spends the live judges' budgets;
 *                 the model and the version a record names are the LIVE task's (what was measured)
 *   the gates     the two test features' own switches and budgets
 *   the photos    a test item's doubted photos, read from the database through `screening_test_photos`
 *                 under the item's live claim (a test photo is never in storage); the reader is
 *                 `testPhotos` (src/server/screening/test-photos.ts), which the browser tests run too
 *
 * No test item reaches the stage `appeal` (the test record door refuses the pass), so a call of that
 * judge here is answered as a failed try and never reaches a model. The figures are the live job's:
 * asked, clean, unavailable. The answer is counts only (INC-981); no line carries an item's text.
 */
export const JOB = "screening-test-run";
const PATH = "/api/public/jobs/screening-test-run";

export const testJudges: Judges = {
  stamp: (judge) => {
    // The live task whose definition the twin is: its model and version are what a record names.
    const stamp = taskStamp(judge === "first" ? "screening_first" : "screening_second");
    return { model: stamp.model, modelVersion: `${stamp.task}:${stamp.version}` };
  },
  call: async (judge, material, images) => {
    // No test item is read at the appeal or has a report: either call is a failed try, never a model's.
    if (judge === "appeal" || judge === "report")
      return { kind: "failed", reason: "unavailable", gate: false };
    const via = { actorId: null, path: PATH };
    const answer =
      judge === "first"
        ? await aiCall("screening_test_first", material, via)
        : await aiCall("screening_test_second", material, via, images);
    if (answer.ok) return { kind: "answer", value: answer.value };
    if (answer.reason === "providerBlocked") return { kind: "blocked" };
    return {
      kind: "failed",
      reason: answer.reason,
      gate: "gate" in answer && answer.gate === true,
    };
  },
};

const TEST: QueueJob = {
  job: JOB,
  path: PATH,
  wire: (admin, line, now) => ({
    doors: screeningDoors({
      claim: (args) =>
        admin.rpc("screening_test_claim", {
          p_limit: args.p_limit,
          p_rules_version: args.p_rules_version,
        }),
      record: (args) => admin.rpc("screening_test_record", args),
      apply: (args) => admin.rpc("screening_test_apply", args),
    }),
    judges: testJudges,
    photos: testPhotos((args) => admin.rpc("screening_test_photos", args), line),
    gates: async () => ({
      first: await aiGate("screening_test_first", (text) => logRouteError(PATH, text)),
      second: await aiGate("screening_test_second", (text) => logRouteError(PATH, text)),
    }),
    codeVersion: codeRulesVersion,
    now,
    log: line,
  }),
};

export async function runScreeningTestJob(
  admin: Admin,
  run: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  return runLeasedJob(screeningQueue(TEST), admin, run, deps);
}
