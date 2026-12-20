import type { AiImage } from "../../src/server/ai/tasks";
import { screeningDoors } from "../../src/server/screening/doors";
import { testPhotos } from "../../src/server/screening/test-photos";
import { runScreening } from "../../src/server/screening/worker";
import type {
  JudgeName,
  JudgeOutcome,
  ScreeningDeps,
  ScreeningResult,
} from "../../src/server/screening/worker-types";
import { jobFirst } from "./screening-moves";
import { SCRATCH_PREFIXES } from "./scratch";
import { adminClient } from "./users";

/**
 * CURSOR STAGE 2, PULL REQUEST B, PART 2 (Part F) — THE WORKER ON THE REAL DOORS, THE JUDGE GIVEN BY THE
 * TEST (SJB-1 to SJB-4).
 *
 * The orchestrator of the screening worker (src/server/screening/worker.ts) is pure: it is given its
 * three doors and its two judges as functions. This file gives it the registry's own three doors over
 * the service client — through the SAME reader the job's core uses (src/server/screening/doors.ts) —
 * and a judge that answers what the test scripts, so a scratch ad walks the real doors with no model
 * and no provider key. The claim is aimed at the one scratch job (`p_job`, INC-1518): a claim with no
 * aim would take whatever job is due on the database, and this file runs on a shared one.
 *
 * What a test scripts is the judge's outcome only: the answer's codes, risk and language, a provider's
 * block, or a failure. The rules check, the cleaning, the material and the doors' own routing are the
 * real ones.
 */

/** The code half of the rules version this file claims under; the claim door adds the market's policy half. */
export const JUDGE_RULES_VERSION = `${SCRATCH_PREFIXES.dash}judge`;

/** What a judge is handed: the material the worker built. */
export type JudgeMaterial = Readonly<Record<string, string | readonly string[]>>;

/** The test's judge: the outcome it gives for a call. */
export type JudgeScript = (
  judge: JudgeName,
  material: JudgeMaterial,
) => JudgeOutcome | Promise<JudgeOutcome>;

/** A call the judges were given: the material, and the images beside it (none unless the photos reader gave some). */
export type JudgeCall = {
  judge: JudgeName;
  material: JudgeMaterial;
  images: readonly AiImage[];
};

/** A clean answer: no code, a low risk, a language the door accepts, the category fitting. */
export function cleanAnswer(over: { risk?: number } = {}): JudgeOutcome {
  return {
    kind: "answer",
    value: { codes: [], risk: over.risk ?? 0.2, language: "en", fit: { category: "yes" } },
  };
}

/** An answer that flags `code` in the title (an ad's box) or in `box` (a message's is `description`). */
export function flagAnswer(code: string, box = "title"): JudgeOutcome {
  return {
    kind: "answer",
    value: {
      codes: [{ code, box, evidence: SCRATCH_PREFIXES.stem }],
      risk: 0.9,
      language: "en",
      fit: { category: "yes" },
    },
  };
}

/**
 * One run of the worker for one scratch ad: its job is made first in line and claimed by id, then the
 * orchestrator walks it with `script` as both judges. Answers the run's figures, the calls the judges
 * were given, and the worker's log lines. `photos` is the test's reader of the ad's doubted photos (Stage 2
 * B6): left out, it answers a failed read, which the worker records as a failed try.
 *
 * Cursor stage 3 x1: `listingId` may be a scratch MESSAGE's or QUESTION's id as well (the job is read by
 * its item's id alone, `jobFirst`): the script is then the message judges' too (`scripted`), so a scratch
 * message walks the real doors to its verdict and its state with no model and no provider key.
 */
export async function runWorkerOn(
  listingId: string,
  script: JudgeScript,
  photos: ScreeningDeps["photos"] = async () => ({ ok: false }),
): Promise<{ result: ScreeningResult; calls: JudgeCall[]; logs: string[] }> {
  const admin = adminClient();
  const jobId = await jobFirst(listingId);
  const calls: JudgeCall[] = [];
  const logs: string[] = [];
  const result = await runScreening({
    doors: screeningDoors({
      claim: (args) => admin.rpc("screening_claim", { ...args, p_job: jobId }),
      record: (args) => admin.rpc("screening_record", args),
      apply: (args) => admin.rpc("screening_apply", args),
    }),
    ...scripted(script, calls, logs),
    photos,
  });
  return { result, calls, logs };
}

/**
 * Stage 2 B7 — ONE ROUND OF THE WORKER ON THE TEST QUEUE: the same orchestrator over the three TEST doors
 * (`screening_test_claim`, `screening_test_record`, `screening_test_apply`), the test's own judge, and the
 * REAL photos reader of the test queue (src/server/screening/test-photos.ts: the job runs the same one),
 * so a doubted test photo reaches the second judge as the image the database holds. The claim takes
 * an optional `set` (`p_set`, C1): given, it opens and takes only that set's runs and items, so a test
 * that makes its own set is not a `@global-state` test; left out, it opens the runs that are due and
 * takes whatever test item is due on the database, which a shared one holds for other tests too, and a
 * test that calls it so is `@global-state`. The script answers by the item's own text (the scratch
 * tag), never by the order of the calls. A round claims until the claim answers fewer jobs than it
 * asked for; an item of another market under the same rules version waits for the next round
 * (`screening_test_claim`), so a test that waits for a run's end runs rounds (`runTestWorkerUntil`).
 */
export async function runTestWorker(
  script: JudgeScript,
  set?: string,
): Promise<{ result: ScreeningResult; calls: JudgeCall[]; logs: string[] }> {
  const admin = adminClient();
  const calls: JudgeCall[] = [];
  const logs: string[] = [];
  const result = await runScreening({
    doors: screeningDoors({
      claim: (args) =>
        admin.rpc("screening_test_claim", {
          p_limit: args.p_limit,
          p_rules_version: args.p_rules_version,
          ...(set === undefined ? {} : { p_set: set }),
        }),
      record: (args) => admin.rpc("screening_test_record", args),
      apply: (args) => admin.rpc("screening_test_apply", args),
    }),
    ...scripted(script, calls, logs),
    photos: testPhotos(
      (args) => admin.rpc("screening_test_photos", args),
      (line) => logs.push(line),
    ),
  });
  return { result, calls, logs };
}

/**
 * Rounds of `runTestWorker` until `done` says the run has ended (read from the database, never from a
 * round's figures), at most `rounds` of them (eight when not given): the calls and the log lines of
 * every round, and whether it ended. `set` aims every round's claim at one set (`runTestWorker`). A run
 * that has not ended is answered, never waited for beyond the rounds.
 */
export async function runTestWorkerUntil(
  script: JudgeScript,
  done: () => Promise<boolean>,
  options: { rounds?: number; set?: string } = {},
): Promise<{ ended: boolean; calls: JudgeCall[]; logs: string[] }> {
  const calls: JudgeCall[] = [];
  const logs: string[] = [];
  for (let round = 0; round < (options.rounds ?? 8); round += 1) {
    const one = await runTestWorker(script, options.set);
    calls.push(...one.calls);
    logs.push(...one.logs);
    if (await done()) return { ended: true, calls, logs };
  }
  return { ended: await done(), calls, logs };
}

/** The judges, the gates, the code's half of the rules version and the clock the two runners share. */
function scripted(
  script: JudgeScript,
  calls: JudgeCall[],
  logs: string[],
): Pick<ScreeningDeps, "judges" | "messageJudges" | "gates" | "codeVersion" | "now" | "log"> {
  const open = { on: true } as const;
  const judges = {
    call: async (
      judge: JudgeName,
      material: JudgeMaterial,
      images?: readonly AiImage[],
    ): Promise<JudgeOutcome> => {
      calls.push({ judge, material, images: images ?? [] });
      return script(judge, material);
    },
    stamp: (judge: JudgeName) => ({
      model: `${SCRATCH_PREFIXES.dash}model`,
      modelVersion: `e2e:${judge}`,
    }),
  };
  return {
    judges,
    messageJudges: judges,
    gates: async () => ({ first: open, second: open }),
    codeVersion: () => JUDGE_RULES_VERSION,
    now: Date.now,
    log: (line) => logs.push(line),
  };
}
