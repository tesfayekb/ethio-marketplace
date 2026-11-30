import type { MessageKey } from "@/i18n";
import { ReaderError } from "@/lib/reader-failure";

/**
 * L5 (D4) — THE ONE READER OF A SCHEDULED JOB'S HEALTH, shared by the screening page's job line
 * (`admin_job_health`, one job) and the operations page and its menu mark (`admin_jobs_health`,
 * every registered job). It judges the door's answer alone: an answer out of shape is a typed
 * `ReaderError` (malformed), never a healthy line and never an empty table. The outcomes and pause
 * reasons are exactly the ones the `job_runs` and `job_pauses` CHECKs allow.
 * Guard: job-health.census.test.ts (no second copy of these words or readers under src/).
 */

export const JOB_OUTCOMES = [
  "dispatched",
  "not_configured",
  "ok",
  "busy",
  "paused",
  "switch_off",
  "budget_spent",
  "failed",
  "lost",
] as const;
export type JobOutcome = (typeof JOB_OUTCOMES)[number];
export const PAUSE_REASONS = ["credits", "policy", "rate_limit"] as const;
export type PauseReason = (typeof PAUSE_REASONS)[number];

/** The words for an outcome a finished or sent run carries (not_configured has its own line). */
export const OUTCOME_KEY: Record<Exclude<JobOutcome, "not_configured">, MessageKey> = {
  dispatched: "admin.screening.job.outcome.dispatched",
  ok: "admin.screening.job.outcome.ok",
  busy: "admin.screening.job.outcome.busy",
  paused: "admin.screening.job.outcome.paused",
  switch_off: "admin.screening.job.outcome.switch_off",
  budget_spent: "admin.screening.job.outcome.budget_spent",
  failed: "admin.screening.job.outcome.failed",
  lost: "admin.screening.job.outcome.lost",
};

export const PAUSE_KEY: Record<PauseReason, MessageKey> = {
  credits: "admin.screening.job.pause.credits",
  policy: "admin.screening.job.pause.policy",
  rate_limit: "admin.screening.job.pause.rate_limit",
};

/** The job the screening page's line reads. */
export const NAME_CHECK_JOB = "name-check-catchup";

/** One job's health, as the door answered it. */
export interface JobHealth {
  job: string;
  last: {
    outcome: JobOutcome;
    startedAt: string;
    finishedAt: string | null;
  } | null;
  dispatchedUnclaimed: boolean;
  paused: { reason: PauseReason; since: string } | null;
  overdue: boolean;
}

/** What the screening line says, decided from the door's answer alone. */
export type JobLine =
  | { kind: "paused"; reason: PauseReason; since: string }
  | { kind: "noAnswer"; sentAt: string }
  | { kind: "notConfigured" }
  | { kind: "lastRun"; outcome: Exclude<JobOutcome, "not_configured">; at: string };

const isDate = (value: unknown): value is string =>
  typeof value === "string" && Number.isFinite(Date.parse(value));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/** One entry; `withOverdue` asks the list door's `overdue` flag, which the one-job door does not carry. */
function entryOf(raw: unknown, door: string, withOverdue: boolean): JobHealth {
  const malformed = () =>
    new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
  if (!isRecord(raw)) throw malformed();
  const job = raw["job"];
  if (typeof job !== "string" || job === "") throw malformed();
  const unclaimed = raw["dispatched_unclaimed"];
  if (typeof unclaimed !== "boolean") throw malformed();
  const overdue = withOverdue ? raw["overdue"] : false;
  if (typeof overdue !== "boolean") throw malformed();
  const paused = raw["paused"] ?? null;
  const last = raw["last"] ?? null;

  let run: JobHealth["last"] = null;
  if (last !== null) {
    if (!isRecord(last)) throw malformed();
    const outcome = last["outcome"];
    const finished = last["finished_at"] ?? null;
    if (!JOB_OUTCOMES.includes(outcome as JobOutcome)) throw malformed();
    if (!isDate(last["started_at"])) throw malformed();
    if (finished !== null && !isDate(finished)) throw malformed();
    run = { outcome: outcome as JobOutcome, startedAt: last["started_at"], finishedAt: finished };
  }
  if (unclaimed && run?.outcome !== "dispatched") throw malformed();

  let pause: JobHealth["paused"] = null;
  if (paused !== null) {
    if (!isRecord(paused)) throw malformed();
    const reason = paused["reason"];
    const since = paused["since"];
    if (!PAUSE_REASONS.includes(reason as PauseReason) || !isDate(since)) throw malformed();
    pause = { reason: reason as PauseReason, since };
  }
  return { job, last: run, dispatchedUnclaimed: unclaimed, paused: pause, overdue };
}

/** The screening line's reading of `admin_job_health` for one job (the name re-check by default). */
export function jobLineOf(raw: unknown, job: string = NAME_CHECK_JOB): JobLine {
  const entry = entryOf(raw, "admin_job_health", false);
  if (entry.job !== job) {
    throw new ReaderError({ class: "malformed", message: "admin_job_health: answer out of shape" });
  }
  if (entry.paused !== null) return { kind: "paused", ...entry.paused };
  const run = entry.last;
  if (run === null || run.outcome === "not_configured") return { kind: "notConfigured" };
  if (entry.dispatchedUnclaimed) return { kind: "noAnswer", sentAt: run.startedAt };
  return { kind: "lastRun", outcome: run.outcome, at: run.finishedAt ?? run.startedAt };
}

/** `admin_jobs_health`: an array, one entry per registered job, in the door's order. */
export function jobsHealthOf(raw: unknown): JobHealth[] {
  if (!Array.isArray(raw)) {
    throw new ReaderError({
      class: "malformed",
      message: "admin_jobs_health: answer out of shape",
    });
  }
  return raw.map((entry) => entryOf(entry, "admin_jobs_health", true));
}

/** A job needs attention when it is late, sent but not answered, or paused (the menu's mark). */
export function jobNeedsAttention(entry: JobHealth): boolean {
  return entry.overdue || entry.dispatchedUnclaimed || entry.paused !== null;
}
