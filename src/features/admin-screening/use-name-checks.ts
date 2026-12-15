import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { MessageKey } from "@/i18n";
import { rpc } from "@/lib/supabase-door";
import { jobLineOf, type JobLine } from "@/lib/job-health";
import { ReaderError, readFailed } from "@/lib/reader-failure";

import { ADMIN_SCREENING_KEY } from "./use-screening";

/**
 * N1b-3c (INC-977) — THE STAFF QUEUE FOR HELD SELLER NAMES AND THE RE-CHECK'S
 * HEALTH, the browser's side of four doors (migrations 2673141c and 2a2066ed):
 *
 *   admin_name_check_list   the name, its checked text and the
 *                           model's `of` only with profiles:view (the door nulls
 *                           them otherwise and says `name_hidden`)
 *   admin_name_check_clear  its permission → step-up → the row FOR UPDATE; a
 *                           stale text answers `stale` and writes nothing
 *   admin_job_health        the job's newest run and its pause
 *   admin_job_resume        its permission → step-up → the pause FOR UPDATE;
 *                           no pause answers `notPaused` and writes nothing
 *
 * The calls go through the browser's one door to the client (DEC-261,
 * src/lib/supabase-door.ts), never the client module itself (DEC-250).
 *
 * F4 / INC-885: every read that fails, or answers out of shape, is a thrown
 * typed ReaderError — never an empty queue, never a healthy line.
 */

export const NAME_JOB = "name-check-catchup";
export const NAME_QUEUE_LIMIT = 50;

export type NameQueueCursor = { since: string; profileId: string };

export interface NameQueueRow {
  profileId: string;
  subject: "alias";
  /**
   * J-1 (INC-1002): 'imitates' (hidden from buyers) or 'needs_review' (the AI could not check it;
   * buyers still see it). A door from before J-1 names no state and lists only 'imitates'.
   */
  state: NameQueueState;
  /** null when the reader lacks profiles:view (`nameHidden`). */
  name: string | null;
  checkedText: string | null;
  of: string | null;
  nameHidden: boolean;
  since: string;
  attempts: number;
}

export const NAME_QUEUE_STATES = ["imitates", "needs_review"] as const;
export type NameQueueState = (typeof NAME_QUEUE_STATES)[number];

export interface NameQueuePage {
  rows: NameQueueRow[];
  next: NameQueueCursor | null;
}

const isDate = (value: unknown): value is string =>
  typeof value === "string" && Number.isFinite(Date.parse(value));
const optionalText = (value: unknown): value is string | null =>
  value === null || typeof value === "string";

export function nameQueuePageOf(raw: unknown): NameQueuePage {
  const malformed = () =>
    new ReaderError({ class: "malformed", message: "admin_name_check_list: answer out of shape" });
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) throw malformed();
  const page = raw as Record<string, unknown>;
  const list = page["rows"];
  if (!Array.isArray(list)) throw malformed();
  const rows = list.map((value): NameQueueRow => {
    if (value === null || typeof value !== "object" || Array.isArray(value)) throw malformed();
    const row = value as Record<string, unknown>;
    const profileId = row["profile_id"];
    const name = row["name"] ?? null;
    const checkedText = row["checked_text"] ?? null;
    const of = row["of"] ?? null;
    const hidden = row["name_hidden"];
    const attempts = row["attempts"];
    const state = row["state"] ?? "imitates";
    if (typeof profileId !== "string" || profileId === "") throw malformed();
    if (!(NAME_QUEUE_STATES as readonly unknown[]).includes(state)) throw malformed();
    if (row["subject"] !== "alias") throw malformed();
    if (!optionalText(name) || !optionalText(checkedText) || !optionalText(of)) throw malformed();
    if (typeof hidden !== "boolean") throw malformed();
    // A hidden row carries no name; a shown row always carries its checked text.
    if (hidden && (name !== null || checkedText !== null || of !== null)) throw malformed();
    if (!hidden && checkedText === null) throw malformed();
    if (!isDate(row["since"])) throw malformed();
    if (typeof attempts !== "number" || !Number.isInteger(attempts) || attempts < 0)
      throw malformed();
    return {
      profileId,
      subject: "alias",
      state: state as NameQueueState,
      name,
      checkedText,
      of,
      nameHidden: hidden,
      since: row["since"] as string,
      attempts,
    };
  });
  const next = page["next"] ?? null;
  if (next === null) return { rows, next: null };
  if (typeof next !== "object" || Array.isArray(next)) throw malformed();
  const cursor = next as Record<string, unknown>;
  if (!isDate(cursor["since"]) || typeof cursor["profile_id"] !== "string") throw malformed();
  return {
    rows,
    next: { since: cursor["since"] as string, profileId: cursor["profile_id"] as string },
  };
}

export async function fetchNameQueue(after: NameQueueCursor | null): Promise<NameQueuePage> {
  const { data, error } = await rpc("admin_name_check_list", {
    ...(after ? { p_after_since: after.since, p_after_profile: after.profileId } : {}),
    p_limit: NAME_QUEUE_LIMIT,
  });
  if (error) throw readFailed(error);
  return nameQueuePageOf(data);
}

export function useNameQueue(after: NameQueueCursor | null, enabled: boolean) {
  return useQuery({
    queryKey: [...ADMIN_SCREENING_KEY, "nameQueue", after],
    queryFn: () => fetchNameQueue(after),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });
}

export type ClearAnswer = "done" | "stale";

/** Allow (the door re-checks everything, F3). The reason is optional: trimmed, ≤500, null when empty. */
export async function clearNameCheck(row: NameQueueRow, reason: string): Promise<ClearAnswer> {
  if (row.checkedText === null) throw new Error("clearNameCheck: no checked text to match");
  const trimmed = reason.trim();
  const { data, error } = await rpc("admin_name_check_clear", {
    p_profile: row.profileId,
    p_subject: row.subject,
    p_text: row.checkedText,
    ...(trimmed === "" ? {} : { p_reason: trimmed.slice(0, 500) }),
  });
  if (error) throw readFailed(error);
  const answer = data as { ok?: unknown; reason?: unknown } | null;
  if (answer?.ok === true) return "done";
  if (answer?.ok === false && answer.reason === "stale") return "stale";
  throw new ReaderError({ class: "malformed", message: "admin_name_check_clear: out of shape" });
}

/* ------------------------------ the job's health ------------------------------ */

/** The key of one job's line; the name re-check's is the key it always had. */
export const jobLineKey = (job: string = NAME_JOB) =>
  [...ADMIN_SCREENING_KEY, "jobHealth", job] as const;

/** One job's line (INC-1627: any job the door knows; the name re-check by default). */
export async function fetchJobLine(job: string = NAME_JOB): Promise<JobLine> {
  const { data, error } = await rpc("admin_job_health", { p_job: job });
  if (error) throw readFailed(error);
  return jobLineOf(data, job);
}

export function useJobLine(enabled: boolean, job: string = NAME_JOB) {
  return useQuery({
    queryKey: jobLineKey(job),
    queryFn: () => fetchJobLine(job),
    enabled,
    staleTime: 30_000,
  });
}

export type ResumeAnswer = "done" | "notPaused";

export async function resumeJob(job: string = NAME_JOB): Promise<ResumeAnswer> {
  const { data, error } = await rpc("admin_job_resume", { p_job: job });
  if (error) throw readFailed(error);
  const answer = data as { ok?: unknown; reason?: unknown } | null;
  if (answer?.ok === true) return "done";
  if (answer?.ok === false && answer.reason === "notPaused") return "notPaused";
  throw new ReaderError({ class: "malformed", message: "admin_job_resume: out of shape" });
}
