import type { AiImage } from "@/server/ai/tasks";
import type { RunCounts, RunOutcome } from "@/server/jobs/name-check-catchup";
import type { ClaimAnswer, ClaimedJob, StageName } from "./claim-shape";
import type { JudgeAnswer } from "./judge-answer";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — WHAT THE ORCHESTRATOR IS GIVEN. The worker reaches
 * the database through three doors and nothing else, and reaches a model through two judges and
 * nothing else: all five, with its clock and its log, arrive as functions. The unit tests give it
 * fakes and the browser harness the real doors (the job's core wires them).
 */

/** A refusal read from a door: its code alone, never its text. */
export type DoorRefusal = { ok: false; code: string };
export type DoorResult<T> = { ok: true; value: T } | DoorRefusal;

/** A record door's answer: JSON, written here so the worker's folder imports no database type. */
export type AnswerValue =
  | string
  | number
  | boolean
  | null
  | AnswerValue[]
  | { [key: string]: AnswerValue };
export type Answer = { [key: string]: AnswerValue };

export type RecordPass = "rules" | "first" | "second" | "appeal";

/**
 * What a claim may be aimed at: the one open job of an ad (the start at publish, Stage 2 B3, Part A), or one
 * job by its own identifier (the judge at once of a message, cursor-stage3-b2: its store answered the job).
 */
export type ClaimAim = { item: string } | { job: string };

export type Doors = {
  /** `screening_claim`: up to `limit` due jobs, under the code's half of the rules version. */
  claim: (limit: number, codeVersion: string, aim?: ClaimAim) => Promise<DoorResult<ClaimAnswer>>;
  /** `screening_record`: one pass of a claimed job, under the claim's token; answers the next stage, or `retry` after a failure. */
  record: (
    job: string,
    claim: string,
    fingerprint: string,
    pass: RecordPass,
    answer: Answer,
  ) => Promise<DoorResult<{ next: StageName | "retry" }>>;
  /** `screening_apply`: whether the job closed (applied, or as a shadow), as the door answered. */
  apply: (job: string, claim: string) => Promise<DoorResult<{ closed: boolean }>>;
};

/**
 * The judges a run calls. `report` is the second judge reading a reported ad (cursor-s2f1, contract 4):
 * its pass is recorded as `second`.
 */
export type JudgeName = "first" | "second" | "appeal" | "report";

/** The gateway's own failure words, as a record's `failed` accepts them. */
export type FailureReason =
  | "reserved"
  | "featureOff"
  | "budget"
  | "unavailable"
  | "timeout"
  | "providerError"
  | "unusableAnswer";

export type JudgeOutcome =
  | { kind: "answer"; value: JudgeAnswer }
  | { kind: "blocked" }
  /** `gate` is set on an answer built from the gate: the feature is off, its budget is spent, or it could not be read. */
  | { kind: "failed"; reason: FailureReason; gate: boolean };

/**
 * What the job's photo reader answers (Stage 2 B6): the images of a job's doubted photos, one for each,
 * in the order `doubtedPhotos` lists them, or a failure. The reason of a failure is the reader's own log;
 * the worker records a failed try and never makes a call without a photo.
 */
export type PhotosRead = { ok: true; images: readonly AiImage[] } | { ok: false };

export type Judges = {
  /** `images` are the doubted photos of the call: given at the passes second and appeal only, never to the first judge. */
  call: (
    judge: JudgeName,
    material: Record<string, string | readonly string[]>,
    images?: readonly AiImage[],
  ) => Promise<JudgeOutcome>;
  /** The model and the version a call made now records: the task's model, and its identifier and version. */
  stamp: (judge: JudgeName) => { model: string; modelVersion: string };
};

export type Gate = { on: true } | { on: false; reason: "staff" | "budget" | "unavailable" };

export type ScreeningDeps = {
  doors: Doors;
  judges: Judges;
  /**
   * The judges of a job of kind `message` (cursor-stage3-b2): the same two passes under the message's own
   * instructions. A run given none that claims a message job records a failed try for it, never a call to
   * the ad's judges: an ad's instruction does not read a message.
   */
  messageJudges?: Judges;
  /**
   * The judge at once (cursor-stage3-b2, contract 3): the run walks a job as far as the first judge's pass and
   * leaves one that the door sends on to a later judge, with no call and no failed try. Its lease runs out
   * and the minute run takes it.
   */
  firstOnly?: boolean;
  /**
   * The reader of a job's doubted photos (`doubtedPhotos`): their card variants as images, all of them or
   * a failure. Asked at the passes second and appeal, when the claim's material holds a doubted photo.
   */
  photos: (job: ClaimedJob) => Promise<PhotosRead>;
  /** Both judges' gates, read once at the start of a run. */
  gates: () => Promise<{ first: Gate; second: Gate }>;
  /** The code's half of the rules version (one function: rules-version.ts). */
  codeVersion: () => string;
  now: () => number;
  /**
   * Aim the run's one claim at an item's open job (the start at publish) or at one job (the judge at once of a
   * message): the claim asks for one job, and the run makes no second claim. Absent, the run is the minute
   * job's: batches of due jobs until none is left.
   */
  aim?: ClaimAim;
  /** A job's identifier, a stage and a code: never a person's text, a rule or a risk. */
  log: (line: string) => void;
};

export type ScreeningResult = { outcome: RunOutcome; reason: string | null } & RunCounts;
