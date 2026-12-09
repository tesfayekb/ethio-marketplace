import type { RunCounts, RunOutcome } from "@/server/jobs/name-check-catchup";
import type { ClaimAnswer, StageName } from "./claim-shape";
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

/** What a claim may be aimed at: the one open job of an item (the start at publish, Stage 2 B3, Part A). */
export type ClaimAim = { item: string };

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

export type JudgeName = "first" | "second" | "appeal";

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

export type Judges = {
  call: (
    judge: JudgeName,
    material: Record<string, string | readonly string[]>,
  ) => Promise<JudgeOutcome>;
  /** The model and the version a call made now records: the task's model, and its identifier and version. */
  stamp: (judge: JudgeName) => { model: string; modelVersion: string };
};

export type Gate = { on: true } | { on: false; reason: "staff" | "budget" | "unavailable" };

export type ScreeningDeps = {
  doors: Doors;
  judges: Judges;
  /** Both judges' gates, read once at the start of a run. */
  gates: () => Promise<{ first: Gate; second: Gate }>;
  /** The code's half of the rules version (one function: rules-version.ts). */
  codeVersion: () => string;
  now: () => number;
  /**
   * Aim the run's one claim at an item's open job (the start at publish): the claim asks for one job, and the
   * run makes no second claim. Absent, the run is the minute job's: batches of due jobs until none is left.
   */
  aim?: ClaimAim;
  /** A job's identifier, a stage and a code: never a person's text, a rule or a risk. */
  log: (line: string) => void;
};

export type ScreeningResult = { outcome: RunOutcome; reason: string | null } & RunCounts;
