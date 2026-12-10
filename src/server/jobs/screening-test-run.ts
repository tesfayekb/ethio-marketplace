import { aiCall, taskStamp } from "@/server/ai/gateway";
import { aiGate } from "@/server/ai/meter";
import type { AiImage } from "@/server/ai/tasks";
import type { RunResult } from "@/server/jobs/name-check-catchup";
import { runQueueJob, type Admin, type QueueJob } from "@/server/jobs/screening-run";
import type { ClaimedJob } from "@/server/screening/claim-shape";
import { isRecord } from "@/server/screening/claim-shape";
import { screeningDoors, type DoorReply } from "@/server/screening/doors";
import { PHOTO_BYTES_MAX, photoLabel } from "@/server/screening/judge-fields";
import { doubtedPhotos } from "@/server/screening/judge-material";
import { codeRulesVersion } from "@/server/screening/rules-version";
import type { Judges, PhotosRead } from "@/server/screening/worker-types";
import { logRouteError } from "@/server/supabase/user-client";

/**
 * Stage 2 B7 — THE SCREENING TEST RUN, the scheduled job that works the TEST queue: the items of a
 * language's test set and attack set, judged by the same orchestrator, the same judges' definitions and
 * the same decision code as an ad (src/server/screening/worker.ts; the database's two cores), so the
 * record of a run is the record of the pipeline itself. Runs only after the jobs route verified the
 * signature and claimed the run (src/server/jobs/route.ts); the lease, the run and the heartbeat are the
 * one job core's (`runQueueJob`, src/server/jobs/screening-run.ts).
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
 *                 under the item's live claim (a test photo is never in storage)
 *
 * No test item reaches the stage `appeal` (the test record door refuses the pass), so a call of that
 * judge here is answered as a failed try and never reaches a model. The figures are the live job's:
 * asked, clean, unavailable. The answer is counts only (INC-981); no line carries an item's text.
 */
export const JOB = "screening-test-run";
const PATH = "/api/public/jobs/screening-test-run";

const MIME: readonly AiImage["mime"][] = ["image/jpeg", "image/png", "image/webp"];

/** One photo of the answer of `screening_test_photos`, narrowed: its display order and its image. */
function photoOf(entry: unknown): { order: number; image: AiImage } | null {
  if (!isRecord(entry)) return null;
  const order = entry["order"];
  const data = entry["data"];
  const mime = MIME.find((known) => known === entry["mime"]);
  if (typeof order !== "number" || !Number.isInteger(order)) return null;
  if (mime === undefined || typeof data !== "string" || data === "") return null;
  let binary: string;
  try {
    binary = atob(data);
  } catch {
    return null;
  }
  if (binary.length === 0 || binary.length > PHOTO_BYTES_MAX) return null;
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return { order, image: { bytes, mime } };
}

/**
 * The test queue's photos reader: the images of a claimed item's doubted photos, one for each, in the
 * order `doubtedPhotos` lists them (the worker's labels are made from the same list). Any difference
 * between what the claim's material names and what the database answers — a refusal, a missing or extra
 * photo, another order, a type outside the three, an empty or oversized image — is a failed read, never a
 * call with fewer images. The log gets the item, a place and a word: never a byte.
 */
export function testPhotos(
  read: (args: { p_job: string; p_claim: string }) => PromiseLike<DoorReply>,
  log: (line: string) => void,
): (job: ClaimedJob) => Promise<PhotosRead> {
  return async (job) => {
    if (job.judge === null) return { ok: false };
    const doubted = doubtedPhotos(job.judge);
    if (doubted === null) return { ok: false };
    // An item with no doubted photo reads nothing, as the live reader does.
    if (doubted.length === 0) return { ok: true, images: [] };
    const reply = await read({ p_job: job.job, p_claim: job.claim });
    const data = reply.error === null ? reply.data : null;
    const listed = isRecord(data) && data["ok"] === true ? data["photos"] : null;
    if (!Array.isArray(listed) || listed.length !== doubted.length) {
      log(`screening test item ${job.job} doubted photos not read: answer`);
      return { ok: false };
    }
    const images: AiImage[] = [];
    for (const [index, entry] of listed.entries()) {
      const photo = photoOf(entry);
      if (photo === null || photoLabel(photo.order) !== doubted[index]?.label) {
        log(`screening test item ${job.job} doubted photo ${index + 1} not read: shape`);
        return { ok: false };
      }
      images.push(photo.image);
    }
    return { ok: true, images };
  };
}

export const testJudges: Judges = {
  stamp: (judge) => {
    // The live task whose definition the twin is: its model and version are what a record names.
    const stamp = taskStamp(judge === "first" ? "screening_first" : "screening_second");
    return { model: stamp.model, modelVersion: `${stamp.task}:${stamp.version}` };
  },
  call: async (judge, material, images) => {
    // No test item is read at the appeal: a call of it is a failed try, never a model's.
    if (judge === "appeal") return { kind: "failed", reason: "unavailable", gate: false };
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
  return runQueueJob(TEST, admin, run, deps);
}
