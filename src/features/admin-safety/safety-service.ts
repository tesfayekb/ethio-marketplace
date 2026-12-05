import { useQuery } from "@tanstack/react-query";

import type { DoorFamily } from "@/lib/door-family";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";
import { rpc } from "@/lib/supabase-door";

/**
 * Stage 2 screens, part A — THE AI AND SAFETY AREA'S ONE SERVICE: each screening door's typed read
 * or write, the query keys and the refusal words, in the form of the pauses' service. Every screen
 * of the area calls doors through here and reads no table. A failed read, or one out of shape, is a
 * typed ReaderError made at the read, so each notice is handed that read's own failure (LS2).
 *
 *   admin_screening_overview()  screening:view → the overview below; no number of a pass mark
 *
 * Turn 2 adds the dials' read and writes, turn 3 the policy's and the emergency's.
 */

export const SAFETY_KEY = [AUTH_DERIVED_ROOT, "admin", "safety"] as const;
export const SAFETY_OVERVIEW_KEY = [...SAFETY_KEY, "overview"] as const;

export type JobsWaitingRow = Readonly<{ stage: string; band: string; count: number }>;
export type FailedJob = Readonly<{
  jobId: string;
  stage: string;
  tries: number;
  /** What the worker wrote down: drawn as plain text only, never HTML or a link. */
  failure: string;
  at: string;
}>;
export type DecisionCount = Readonly<{ decision: string; count: number }>;
export type Waiting = Readonly<{ count: number; oldestSeconds: number | null }>;
export type MarketSwitch = Readonly<{ country: string; on: boolean }>;

export type SafetyOverview = Readonly<{
  jobsWaiting: readonly JobsWaitingRow[];
  jobsFailed: Readonly<{ count: number; rows: readonly FailedJob[] }>;
  decided1d: readonly DecisionCount[];
  decided7d: readonly DecisionCount[];
  automatic7d: number;
  person7d: number;
  /** 0..1, or null when nothing was decided in the seven days. */
  automaticShare7d: number | null;
  held: Waiting;
  appealsForPerson: Waiting;
  blocked1d: number;
  /** The site's own switch; null when the site has no switch row. */
  siteSwitch: boolean | null;
  markets: readonly MarketSwitch[];
  passMarksSet: boolean;
}>;

/** The area's refusal words: the shell's codes now; each screen's doors and codes join as it lands. */
export const SAFETY_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_screening_overview";
  also: { P0009: "raise" };
  generic: {
    unknownDial: "the overview reads the site's switch dial by name; a missing row is a broken database, said by the generic words";
  };
}>;

/** The longest reason every writer of the area takes (its doors' `noteTooLong`). */
export const REASON_MAX = 500;

type Raw = Record<string, unknown>;

function record(value: unknown, door: string): Raw {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw malformed(door);
  return value as Raw;
}

function list(value: unknown, door: string): Raw[] {
  if (!Array.isArray(value)) throw malformed(door);
  return value.map((item) => record(item, door));
}

function count(value: unknown, door: string): number {
  const number = typeof value === "string" ? Number(value) : value;
  if (typeof number !== "number" || !Number.isFinite(number) || number < 0) throw malformed(door);
  return number;
}

function text(value: unknown, door: string): string {
  if (typeof value !== "string") throw malformed(door);
  return value;
}

function nullableCount(value: unknown, door: string): number | null {
  return value === null || value === undefined ? null : count(value, door);
}

function waiting(value: unknown, door: string): Waiting {
  const raw = record(value, door);
  return {
    count: count(raw["count"], door),
    oldestSeconds: nullableCount(raw["oldest_seconds"], door),
  };
}

function decisions(value: unknown, door: string): DecisionCount[] {
  return list(value, door).map((row) => ({
    decision: text(row["decision"], door),
    count: count(row["count"], door),
  }));
}

export function safetyOverviewOf(raw: unknown): SafetyOverview {
  const door = "admin_screening_overview";
  const answer = record(raw, door);
  const failed = record(answer["jobs_failed"], door);
  const switches = record(answer["switches"], door);
  const site = switches["site"];
  if (site !== null && site !== undefined && typeof site !== "boolean") throw malformed(door);
  const share = nullableCount(answer["automatic_share_7d"], door);
  if (share !== null && share > 1) throw malformed(door);
  const passMarksSet = answer["pass_marks_set"];
  if (typeof passMarksSet !== "boolean") throw malformed(door);
  return {
    jobsWaiting: list(answer["jobs_waiting"], door).map((row) => ({
      stage: text(row["stage"], door),
      band: text(row["band"], door),
      count: count(row["count"], door),
    })),
    jobsFailed: {
      count: count(failed["count"], door),
      rows: list(failed["rows"], door).map((row) => ({
        jobId: text(row["job_id"], door),
        stage: text(row["stage"], door),
        tries: count(row["tries"], door),
        failure: typeof row["failure"] === "string" ? row["failure"] : "",
        at: text(row["at"], door),
      })),
    },
    decided1d: decisions(answer["decided_1d"], door),
    decided7d: decisions(answer["decided_7d"], door),
    automatic7d: count(answer["automatic_7d"], door),
    person7d: count(answer["person_7d"], door),
    automaticShare7d: share,
    held: waiting(answer["held"], door),
    appealsForPerson: waiting(answer["appeals_for_person"], door),
    blocked1d: count(answer["blocked_1d"], door),
    siteSwitch: typeof site === "boolean" ? site : null,
    markets: list(switches["markets"], door).map((row) => {
      const on = row["on"];
      if (typeof on !== "boolean") throw malformed(door);
      return { country: text(row["country"], door), on };
    }),
    passMarksSet,
  };
}

export async function fetchSafetyOverview(): Promise<SafetyOverview> {
  const { data, error } = await rpc("admin_screening_overview");
  if (error) throw readFailed(error);
  return safetyOverviewOf(data);
}

export function useSafetyOverview(enabled: boolean) {
  return useQuery({ queryKey: SAFETY_OVERVIEW_KEY, queryFn: fetchSafetyOverview, enabled });
}

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}
