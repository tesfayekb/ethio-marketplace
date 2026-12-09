import type { AiImage } from "../../src/server/ai/tasks";
import { screeningDoors } from "../../src/server/screening/doors";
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

/** An answer that flags `code` in the title. */
export function flagAnswer(code: string): JudgeOutcome {
  return {
    kind: "answer",
    value: {
      codes: [{ code, box: "title", evidence: SCRATCH_PREFIXES.stem }],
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
  const open = { on: true } as const;
  const result = await runScreening({
    doors: screeningDoors({
      claim: (args) => admin.rpc("screening_claim", { ...args, p_job: jobId }),
      record: (args) => admin.rpc("screening_record", args),
      apply: (args) => admin.rpc("screening_apply", args),
    }),
    judges: {
      call: async (judge, material, images) => {
        calls.push({ judge, material, images: images ?? [] });
        return script(judge, material);
      },
      stamp: (judge) => ({ model: `${SCRATCH_PREFIXES.dash}model`, modelVersion: `e2e:${judge}` }),
    },
    photos,
    gates: async () => ({ first: open, second: open }),
    codeVersion: () => JUDGE_RULES_VERSION,
    now: Date.now,
    log: (line) => logs.push(line),
  });
  return { result, calls, logs };
}
