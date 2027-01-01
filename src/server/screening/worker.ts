import type { AiImage } from "@/server/ai/tasks";
import type { ClaimedJob, JudgePart, PolicyLine } from "./claim-shape";
import { READINGS, readTogether } from "./first-readings";
import { appealMaterial, doubtedPhotos, judgeMaterial, type JudgeMaterial } from "./judge-material";
import { reportMaterial } from "./report-judge";
import { rulesCheck } from "./rules-check";
import type {
  DoorRefusal,
  FailureReason,
  JudgeName,
  JudgeOutcome,
  Judges,
  RecordPass,
  ScreeningDeps,
  ScreeningResult,
} from "./worker-types";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — THE SCREENING WORKER, PURE. A run claims due
 * jobs through the claim door, walks each one stage by stage — the rules check, the first judge,
 * the second judge when the door sends it there — and closes it through the apply door. Every
 * stage's answer goes back through the record door, which decides the next stage; this file never
 * decides a verdict, never reads the database and never calls a model except through what it is
 * given (worker-types.ts). At the passes second and appeal it also asks its photos reader for the images
 * of the ad's doubted photos (Stage 2 B6) and gives them to the judge beside the material; it never
 * calls a judge without one it was to show, and the first judge reads none. A job's kind names its judges
 * (cursor-stage3-b2): a message is read by `messageJudges` and an ad by `judges`; the walk is the same. The
 * judge at once of a message (`aim: {job}`, `firstOnly`) stops at the first pass. Its figures, kept once per
 * run by the job's heartbeat:
 *
 *   asked        jobs claimed
 *   clean        jobs that closed through the apply door (applied, or closed as a shadow)
 *   imitates     0 (the seller-name catch-up's figure; this job has no such answer)
 *   unavailable  jobs that ended with a failed try or a refused door, left to retry after the lease
 *
 * A job that the door says changed under the run (`staleJob`, or an apply that answered stale) is
 * counted in none of them: it is already queued again.
 */
export const BATCH = 4;
/** No new claim starts after this many milliseconds of a run (the call has 60 s; M6). */
export const STOP_NEW_AFTER_MS = 30_000;
/** A job has four stages, so more steps than this means the door loops: the job is left. */
const MAX_STEPS = 6;

type JobEnd = "closed" | "stale" | "failed" | "left";
/** `gate` is the gateway's word when a judge's gate answered instead of a model. */
type StageResult = { end: JobEnd | null; gate: FailureReason | null };

const STALE = "staleJob";

function refused(deps: ScreeningDeps, job: string, stage: string, door: DoorRefusal): JobEnd {
  deps.log(`screening job ${job} ${stage} refused ${door.code}`);
  return door.code === STALE ? "stale" : "left";
}

async function recordFailure(
  deps: ScreeningDeps,
  job: ClaimedJob,
  pass: RecordPass,
  reason: FailureReason,
): Promise<JobEnd> {
  const recorded = await deps.doors.record(job.job, job.claim, job.fingerprint, pass, {
    failed: reason,
  });
  if (!recorded.ok) return refused(deps, job.job, pass, recorded);
  return "failed";
}

/** The photos one call is given: their labels (the material's `photos`) and their images, one for each. */
type Shown = { labels: readonly string[]; images: readonly AiImage[] };
const NO_PHOTOS: Shown = { labels: [], images: [] };

/**
 * The doubted photos of a job at the second judge or the appeal (Stage 2 B6, DEC-611), or `null` when the
 * try cannot be made: a doubted photo with no card variant, more of them than a call carries, a read that
 * failed, or fewer images than photos. A photo the judge did not see stays hidden: a failed try, never a
 * call without it. An ad with no doubted photo is called as before.
 */
async function shownPhotos(
  deps: ScreeningDeps,
  job: ClaimedJob,
  judge: JudgePart,
  pass: JudgeName,
): Promise<Shown | null> {
  const doubted = doubtedPhotos(judge);
  if (doubted === null) {
    deps.log(`screening job ${job.job} ${pass} doubted photos cannot be shown`);
    return null;
  }
  if (doubted.length === 0) return NO_PHOTOS;
  const read = await deps.photos(job);
  if (!read.ok || read.images.length !== doubted.length) {
    deps.log(`screening job ${job.job} ${pass} doubted photos not read`);
    return null;
  }
  return { labels: doubted.map((photo) => photo.label), images: read.images };
}

/**
 * INC-1973 — one call of the first judge. An answer that failed its check is asked for once more at once, so
 * the ad does not wait a minute in the queue for it; a second one is the failed try it was before.
 */
async function askFirst(judges: Judges, material: JudgeMaterial): Promise<JudgeOutcome> {
  const outcome = await judges.call("first", material);
  return outcome.kind === "failed" && outcome.reason === "unusableAnswer"
    ? judges.call("first", material)
    : outcome;
}

/**
 * INC-1959 — the first judge's pass: an ad is read twice, side by side, under the two wordings of `READINGS`, and
 * both must clear it. A message or a question is read once, under its own judges' one wording; the judge at once
 * of a message asks no second time, for the send waits for it.
 */
async function firstOutcome(
  deps: ScreeningDeps,
  judges: Judges,
  kind: ClaimedJob["kind"],
  material: JudgeMaterial,
): Promise<JudgeOutcome> {
  if (deps.firstOnly === true) return judges.call("first", material);
  if (kind === "message" || kind === "question") return askFirst(judges, material);
  return readTogether(
    await Promise.all(READINGS.map((wording) => askFirst(judges, { ...material, ...wording }))),
  );
}

/** One stage of one job: its answer goes to the record door; the next stage is read from the door. */
async function stage(
  deps: ScreeningDeps,
  job: ClaimedJob,
  policy: readonly PolicyLine[] | undefined,
  words: readonly string[] | undefined,
): Promise<{ result: StageResult; next: ClaimedJob["stage"] | "retry" | null }> {
  const none: StageResult = { end: null, gate: null };
  if (job.stage === "apply") {
    const applied = await deps.doors.apply(job.job, job.claim);
    if (!applied.ok)
      return { result: { end: refused(deps, job.job, "apply", applied), gate: null }, next: null };
    return { result: { end: applied.value.closed ? "closed" : "stale", gate: null }, next: null };
  }
  const pass = job.stage;
  // A claim that names no material or no rulebook cannot be judged: a failed try, never a guess.
  if (job.judge === null || policy === undefined) {
    return {
      result: { end: await recordFailure(deps, job, pass, "unavailable"), gate: null },
      next: null,
    };
  }
  if (pass === "rules") {
    // A rules stage with no word list cannot be decided either (a missing list is never an empty one).
    if (words === undefined) {
      return {
        result: { end: await recordFailure(deps, job, pass, "unavailable"), gate: null },
        next: null,
      };
    }
    const answer = rulesCheck(
      job.judge,
      policy.map((line) => line.code),
      words,
    );
    const recorded = await deps.doors.record(job.job, job.claim, job.fingerprint, "rules", {
      codes: answer.codes,
      forced_second: answer.forced_second,
      rules_version: job.rulesVersion,
    });
    if (!recorded.ok)
      return { result: { end: refused(deps, job.job, "rules", recorded), gate: null }, next: null };
    return { result: none, next: recorded.value.next };
  }
  // A first appeal's job is read at stage `appeal`: the judge's material and, last, the seller's sentence as
  // quoted material (Stage 2 B3, Part B). A claim that names no sentence for it cannot be judged.
  if (pass === "appeal" && job.appeal === null) {
    return {
      result: { end: await recordFailure(deps, job, pass, "unavailable"), gate: null },
      next: null,
    };
  }
  // The judges of the job's kind: a message, and a public question or its answer (plain words between
  // people, claimed in the message's form), are read by the message judges (their own instruction), never
  // by the ad's; a run given none for its kind records a failed try (cursor-stage3-b2, x1).
  const judges =
    job.kind === "message" || job.kind === "question" ? deps.messageJudges : deps.judges;
  if (judges === undefined) {
    deps.log(`screening job ${job.job} ${pass} has no judges for its kind`);
    return {
      result: { end: await recordFailure(deps, job, pass, "unavailable"), gate: null },
      next: null,
    };
  }
  // The photos the upload check doubted are read by the second judge and the appeal, never by the first.
  const shown = pass === "first" ? NO_PHOTOS : await shownPhotos(deps, job, job.judge, pass);
  if (shown === null) {
    return {
      result: { end: await recordFailure(deps, job, pass, "unavailable"), gate: null },
      next: null,
    };
  }
  // cursor-s2f1: a reported ad's second pass is the report's judge, given the reasons beside the ad
  const reports = job.reports ?? [];
  const judge: JudgeName = pass === "second" && reports.length > 0 ? "report" : pass;
  const material =
    pass === "appeal" && job.appeal !== null
      ? appealMaterial(job.judge, policy, job.appeal, shown.labels)
      : judge === "report"
        ? reportMaterial(judgeMaterial(job.judge, policy, shown.labels), reports)
        : judgeMaterial(job.judge, policy, shown.labels, pass === "first");
  const outcome =
    judge === "first"
      ? await firstOutcome(deps, judges, job.kind, material)
      : await judges.call(judge, material, shown.images.length === 0 ? undefined : shown.images);
  const stamp = judges.stamp(judge);
  const named = {
    model: stamp.model,
    model_version: stamp.modelVersion,
    rules_version: job.rulesVersion,
  };
  if (outcome.kind === "failed") {
    const end = await recordFailure(deps, job, pass, outcome.reason);
    return { result: { end, gate: outcome.gate ? outcome.reason : null }, next: null };
  }
  // An answer to a call that carried images holds the photos word, and one to a call that carried none
  // holds none (the task's own check says the same): a verdict that fails it is a failed try, never a
  // pass — the photos word is the record that the judge saw them (the apply door shows photos by it).
  const sentImages = shown.images.length > 0;
  if (outcome.kind === "answer" && sentImages !== (outcome.value.fit.photos !== undefined)) {
    const end = await recordFailure(deps, job, pass, "unusableAnswer");
    return { result: { end, gate: null }, next: null };
  }
  const answer =
    outcome.kind === "blocked"
      ? { blocked: true, ...named }
      : {
          codes: outcome.value.codes,
          risk: outcome.value.risk,
          language: outcome.value.language,
          fit: outcome.value.fit,
          ...named,
        };
  const recorded = await deps.doors.record(job.job, job.claim, job.fingerprint, pass, answer);
  if (!recorded.ok)
    return { result: { end: refused(deps, job.job, pass, recorded), gate: null }, next: null };
  return { result: none, next: recorded.value.next };
}

/** A claimed job, walked to its end. `gate` is set when a judge's gate answered instead of a model. */
async function walk(
  deps: ScreeningDeps,
  first: ClaimedJob,
  policies: ReadonlyMap<string, readonly PolicyLine[]>,
  words: ReadonlyMap<string, readonly string[]>,
): Promise<{ end: JobEnd; gate: FailureReason | null }> {
  let job = first;
  let gate: FailureReason | null = null;
  for (let step = 0; step < MAX_STEPS; step += 1) {
    const done = await stage(
      deps,
      job,
      policies.get(job.rulesVersion),
      words.get(job.rulesVersion),
    );
    gate = gate ?? done.result.gate;
    if (done.result.end !== null) return { end: done.result.end, gate };
    if (done.next === null || done.next === "retry") return { end: "failed", gate };
    // The judge at once reads the first pass alone: a job the door sends on to a later judge is left, with
    // its lease and no failed try, for the minute run.
    if (deps.firstOnly === true && (done.next === "second" || done.next === "appeal")) {
      return { end: "left", gate };
    }
    job = { ...job, stage: done.next };
  }
  deps.log(`screening job ${first.job} left after ${MAX_STEPS} steps`);
  return { end: "left", gate };
}

function held(
  reason: "staff" | "budget" | "unavailable",
  judge: string,
): Pick<ScreeningResult, "outcome" | "reason"> {
  if (reason === "staff") return { outcome: "switch_off", reason: judge };
  if (reason === "budget") return { outcome: "budget_spent", reason: judge };
  return { outcome: "failed", reason: `${judge}_unreadable` };
}

export async function runScreening(deps: ScreeningDeps): Promise<ScreeningResult> {
  const counts = { asked: 0, clean: 0, imitates: 0, unavailable: 0 };
  const started = deps.now();
  // The gates answer before any claim: a run with a judge switched off or spent claims nothing, so
  // no job is held by a lease for a call that cannot be made.
  const gates = await deps.gates();
  if (!gates.first.on) return { ...held(gates.first.reason, "screening_first"), ...counts };
  if (!gates.second.on) return { ...held(gates.second.reason, "screening_second"), ...counts };

  const codeVersion = deps.codeVersion();
  let outcome: ScreeningResult["outcome"] = "ok";
  let reason: string | null = null;
  while (deps.now() - started < STOP_NEW_AFTER_MS) {
    // The start at publish aims its one claim at an item's open job and asks for no more than that one.
    const claimed = await deps.doors.claim(
      deps.aim === undefined ? BATCH : 1,
      codeVersion,
      deps.aim,
    );
    if (!claimed.ok) {
      deps.log(`screening claim refused ${claimed.code}`);
      outcome = "failed";
      reason = "claim_refused";
      break;
    }
    const jobs = claimed.value.jobs;
    if (jobs.length === 0) break;
    counts.asked += jobs.length;
    const { policies, words } = claimed.value;
    const ends = await Promise.all(jobs.map((job) => walk(deps, job, policies, words)));
    for (const done of ends) {
      if (done.end === "closed") counts.clean += 1;
      else if (done.end !== "stale") counts.unavailable += 1;
    }
    // A gate's answer in the middle of a run (the budget spent by this very batch) ends the run
    // with its reason: the jobs it touched were recorded as failed tries and wait their turn.
    const gate = ends.find((done) => done.gate !== null)?.gate ?? null;
    if (gate !== null) {
      outcome =
        gate === "featureOff" ? "switch_off" : gate === "budget" ? "budget_spent" : "failed";
      reason = gate === "featureOff" || gate === "budget" ? "mid_run" : "gate_unreadable";
      break;
    }
    if (deps.aim !== undefined || jobs.length < BATCH) break;
  }
  return { outcome, reason, ...counts };
}
