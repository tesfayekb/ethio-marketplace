import { useQuery } from "@tanstack/react-query";

import { nextDayStart, parseDay } from "@/components/shell/date-day";
import type { MessageKey } from "@/i18n";
import type { Json } from "@/integrations/supabase/types";
import { badValueWords } from "@/lib/bad-value-words";
import type { DoorFamily } from "@/lib/door-family";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { errorText } from "@/lib/error-text";
import { readRefusal, splitRefusal } from "@/lib/refusal";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";
import { rpc } from "@/lib/supabase-door";

/**
 * Stage 2 screens, part A — THE AI AND SAFETY AREA'S ONE SERVICE: each screening door's typed read
 * or write, the query keys and the refusal words, in the form of the pauses' service. Every screen
 * of the area calls doors through here and reads no table. A failed read, or one out of shape, is a
 * typed ReaderError made at the read, so each notice is handed that read's own failure (LS2).
 *
 * A private dial's numbers are read only when its own answer carries them. No private number enters
 * a query key, and the write answers carry no value.
 */

export const SAFETY_KEY = [AUTH_DERIVED_ROOT, "admin", "safety"] as const;
export const SAFETY_OVERVIEW_KEY = [...SAFETY_KEY, "overview"] as const;
export const SAFETY_DIALS_KEY = [...SAFETY_KEY, "dials"] as const;
export const SAFETY_POLICY_KEY = [...SAFETY_KEY, "policy"] as const;
export const SAFETY_EXCEPTIONS_KEY = [...SAFETY_KEY, "exceptions"] as const;
export const SAFETY_LOG_KEY = [...SAFETY_KEY, "log"] as const;
export const SAFETY_READINGS_KEY = [...SAFETY_KEY, "readings"] as const;

export type JobsWaitingRow = Readonly<{ stage: string; band: string; count: number }>;
export type FailedJob = Readonly<{
  jobId: string;
  stage: string;
  tries: number;
  /** The worker's closed set of failure codes, or null when it recorded no cause. */
  failure: string | null;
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

type DialBase = Readonly<{
  dial: string;
  country: string | null;
  isSwitch: boolean;
  sealed: boolean;
  private: boolean;
}>;
export type SafetyDial = DialBase &
  (
    | Readonly<{ numbers: true; value: number; floor: number; ceiling: number }>
    | Readonly<{ numbers: false; set: boolean }>
  );

/** The area's refusal words: the shared gate codes and every code its three write doors answer. */
export const SAFETY_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    required: "post.refusal.required",
    badType: "post.refusal.badType",
    badDialValue: "admin.safety.dials.error.badValue",
    noteRequired: "admin.safety.confirm.reasonRequired",
    noteTooLong: "admin.safety.confirm.reasonTooLong",
    dialUnsealed: "admin.safety.dials.error.dialUnsealed",
    switchByItsDoors: "admin.safety.dials.error.switchByItsDoors",
    unknownDial: "admin.safety.dials.error.unknownDial",
    unknownMarket: "admin.safety.dials.error.unknownMarket",
    alreadySealed: "admin.safety.dials.error.alreadySealed",
    badValue: "admin.safety.error.badFilter",
    notHeld: "admin.safety.exceptions.error.notHeld",
    staleAppeal: "admin.safety.exceptions.error.staleAppeal",
    appealNotForPerson: "admin.safety.exceptions.error.appealNotForPerson",
    ownListing: "admin.safety.exceptions.error.ownListing",
    listingNotFound: "admin.safety.exceptions.error.listingNotFound",
    notYourListing: "admin.safety.exceptions.error.listingNotFound",
    illegalTransition: "admin.safety.exceptions.error.illegal",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors:
    | "admin_screening_overview"
    | "admin_screening_dials"
    | "admin_set_screening_dial"
    | "admin_seal_screening_dial"
    | "admin_screening_exceptions"
    | "admin_screening_log"
    | "admin_decide_exception"
    | "admin_decide_appeal";
  also: {
    P0009: "raise";
    required: "formGate";
    badType: "parser";
    badDialValue: "parser";
  };
  unreachable: {
    ownerOnly: "transition_listing_core (20261204060100:137 and :215): closed/paused reopen and close branches, not held/rejected decisions";
    ownerDeleted: "transition_listing_core (20261204060100:178): removed-to-screening branch only";
    enforcementOnly: "transition_listing_core (20261204060100:186 and :238): restore/remove branches only";
    severeRestore: "transition_listing_core (20261204060100:194): removed-to-screening branch only";
    severeRemove: "transition_listing_core (20261204060100:232): removed branch only";
    serviceOnly: "transition_listing_core (20261204060100:224): paused branch only";
    reviewerOnly: "transition_listing_core (20261204060100:139-147): door_context verifies screening:decide and the decision doors check held/rejected before this branch";
  };
}>;

export const SAFETY_BAD_VALUES = {
  value: "admin.safety.dials.error.badValue",
  limits: "admin.safety.dials.error.badLimits",
} as const satisfies Record<string, MessageKey>;

/** A writer's refusal in the area's words, with badValue's two details kept distinct. */
export function safetyRefusalOf(error: unknown): MessageKey {
  return badValueWords(error, SAFETY_BAD_VALUES) ?? readRefusal(error, SAFETY_REFUSALS).key;
}

/** The longest reason every writer of the area takes (its doors' `noteTooLong`). */
export const REASON_MAX = 500;

type Raw = Record<string, unknown>;

export function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}

export function record(value: unknown, door: string): Raw {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw malformed(door);
  return value as Raw;
}

export function list(value: unknown, door: string): Raw[] {
  if (!Array.isArray(value)) throw malformed(door);
  return value.map((item) => record(item, door));
}

export function count(value: unknown, door: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) throw malformed(door);
  return value;
}

function numeric(value: unknown, door: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) throw malformed(door);
  return value;
}

export function text(value: unknown, door: string): string {
  if (typeof value !== "string") throw malformed(door);
  return value;
}

function boolean(value: unknown, door: string): boolean {
  if (typeof value !== "boolean") throw malformed(door);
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
      rows: list(failed["rows"], door).map((row) => {
        const rawFailure = row["failure"];
        if (rawFailure !== null && typeof rawFailure !== "string") throw malformed(door);
        if (rawFailure === "") throw malformed(door);
        return {
          jobId: text(row["job_id"], door),
          stage: text(row["stage"], door),
          tries: count(row["tries"], door),
          failure: rawFailure,
          at: text(row["at"], door),
        };
      }),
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

function safetyDialOf(raw: Raw, door: string): SafetyDial {
  const country = raw["country"];
  if (country !== null && typeof country !== "string") throw malformed(door);
  const base = {
    dial: text(raw["dial"], door),
    country,
    isSwitch: boolean(raw["is_switch"], door),
    sealed: boolean(raw["sealed"], door),
    private: boolean(raw["private"], door),
  };
  if (raw["set"] !== undefined) {
    if (raw["value"] !== undefined || raw["floor"] !== undefined || raw["ceiling"] !== undefined) {
      throw malformed(door);
    }
    return { ...base, numbers: false, set: boolean(raw["set"], door) };
  }
  return {
    ...base,
    numbers: true,
    value: numeric(raw["value"], door),
    floor: numeric(raw["floor"], door),
    ceiling: numeric(raw["ceiling"], door),
  };
}

export function safetyDialsOf(raw: unknown): SafetyDial[] {
  const door = "admin_screening_dials";
  return list(raw, door).map((row) => safetyDialOf(row, door));
}

export async function fetchSafetyDials(): Promise<SafetyDial[]> {
  const { data, error } = await rpc("admin_screening_dials");
  if (error) throw readFailed(error);
  return safetyDialsOf(data);
}

export function useSafetyDials(enabled: boolean) {
  return useQuery({ queryKey: SAFETY_DIALS_KEY, queryFn: fetchSafetyDials, enabled });
}

export type SetSafetyDialInput = Readonly<{
  dial: string;
  country: string | null;
  value: number;
  reason: string;
}>;

export async function setSafetyDial(input: SetSafetyDialInput): Promise<void> {
  const door = "admin_set_screening_dial";
  const { data, error } = await rpc(door, {
    p_dial: input.dial,
    p_country: input.country,
    p_value: input.value,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  if (record(data, door)["ok"] !== true) throw malformed(door);
}

export type SealSafetyDialInput = Readonly<{
  dial: string;
  value: number;
  floor: number;
  ceiling: number;
  reason: string;
}>;

export async function sealSafetyDial(input: SealSafetyDialInput): Promise<void> {
  const door = "admin_seal_screening_dial";
  const { data, error } = await rpc(door, {
    p_dial: input.dial,
    p_value: input.value,
    p_floor: input.floor,
    p_ceiling: input.ceiling,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  if (record(data, door)["ok"] !== true) throw malformed(door);
}

export type SafetyPolicyEntry = Readonly<{
  code: string;
  kind: "severe" | "rule" | "fixable";
  country: string | null;
  active: boolean;
  /** What the code refuses, staff's plain text; `''` when no meaning is set. */
  refuses: string;
  /** What stays allowed beside it; `''` when none. */
  allows: string;
  /** A pinned code stays severe, active and for every market; only its meaning is edited. */
  pinned: boolean;
  /** What people call the things it refuses, by market; `country` null is every market's list. */
  names: readonly Readonly<{ country: string | null; names: string }>[];
}>;

export const POLICY_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    required: "post.refusal.required",
    badType: "post.refusal.badType",
    codeShape: "admin.safety.policy.error.badCode",
    codeExists: "admin.safety.policy.error.codeExists",
    noteRequired: "admin.safety.confirm.reasonRequired",
    noteTooLong: "admin.safety.confirm.reasonTooLong",
    unknownMarket: "admin.safety.policy.error.unknownMarket",
    providerBlockIsSevere: "admin.safety.policy.error.providerBlockIsSevere",
    severeCodeRequired: "admin.safety.policy.error.severeCodeRequired",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_set_screening_policy";
  also: {
    P0009: "raise";
    required: "formGate";
    badType: "parser";
    codeShape: "parser";
    codeExists: "parser";
  };
  unreachable: {
    badValue: "badValue:code through POLICY_BAD_VALUES; kind and active cannot be reached from a select and switch";
  };
}>;

export const POLICY_BAD_VALUES = {
  code: "admin.safety.policy.error.badCode",
} as const satisfies Record<string, MessageKey>;

export function safetyPolicyOf(raw: unknown): SafetyPolicyEntry[] {
  const door = "admin_screening_policy";
  return list(raw, door).map((row) => {
    const kind = text(row["kind"], door);
    if (kind !== "severe" && kind !== "rule" && kind !== "fixable") throw malformed(door);
    const country = row["country"];
    if (country !== null && typeof country !== "string") throw malformed(door);
    return {
      code: text(row["code"], door),
      kind,
      country,
      active: boolean(row["active"], door),
      refuses: text(row["refuses"], door),
      allows: text(row["allows"], door),
      pinned: boolean(row["pinned"], door),
      names: list(row["names"], door).map((entry) => {
        const market = entry["country"];
        if (market !== null && typeof market !== "string") throw malformed(door);
        return { country: market, names: text(entry["names"], door) };
      }),
    };
  });
}

export async function fetchSafetyPolicy(): Promise<SafetyPolicyEntry[]> {
  const { data, error } = await rpc("admin_screening_policy");
  if (error) throw readFailed(error);
  return safetyPolicyOf(data);
}

export function useSafetyPolicy(enabled: boolean) {
  return useQuery({ queryKey: SAFETY_POLICY_KEY, queryFn: fetchSafetyPolicy, enabled });
}

export type SetSafetyPolicyInput = Readonly<{
  code: string;
  kind: SafetyPolicyEntry["kind"];
  country: string | null;
  active: boolean;
  reason: string;
}>;

export async function setSafetyPolicy(input: SetSafetyPolicyInput): Promise<void> {
  const door = "admin_set_screening_policy";
  const { data, error } = await rpc(door, {
    p_code: input.code,
    p_kind: input.kind,
    p_country: input.country,
    p_active: input.active,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] !== true || answer["code"] !== input.code) throw malformed(door);
}

/** Part D (D1): the meaning's door, `admin_set_screening_meaning`. */
export const MEANING_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    noteRequired: "admin.safety.confirm.reasonRequired",
    noteTooLong: "admin.safety.confirm.reasonTooLong",
    unknownCode: "admin.safety.meaning.error.unknownCode",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_set_screening_meaning";
  also: { P0009: "raise" };
  unreachable: {
    badValue: "badValue:refuses and badValue:allows are read through MEANING_BAD_VALUES";
  };
}>;

export const MEANING_BAD_VALUES = {
  refuses: "admin.safety.meaning.error.badRefuses",
  allows: "admin.safety.meaning.error.badAllows",
} as const satisfies Record<string, MessageKey>;

/** The door's own limit on each meaning text (admin_set_screening_meaning). */
export const MEANING_MAX = 600;

export type SetScreeningMeaningInput = Readonly<{
  code: string;
  refuses: string;
  allows: string;
  reason: string;
}>;

export async function setScreeningMeaning(input: SetScreeningMeaningInput): Promise<void> {
  const door = "admin_set_screening_meaning";
  const { data, error } = await rpc(door, {
    p_code: input.code,
    p_refuses: input.refuses,
    p_allows: input.allows,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] !== true || answer["code"] !== input.code) throw malformed(door);
}

/** INC-1959 (c): the door of the names people use, `admin_set_screening_names`. */
export const NAMES_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    noteRequired: "admin.safety.confirm.reasonRequired",
    noteTooLong: "admin.safety.confirm.reasonTooLong",
    unknownCode: "admin.safety.names.error.listChanged",
    unknownMarket: "admin.safety.names.error.listChanged",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_set_screening_names";
  also: { P0009: "raise" };
  unreachable: {
    badValue: "badValue:country and badValue:names are read through NAMES_BAD_VALUES";
  };
}>;

export const NAMES_BAD_VALUES = {
  country: "admin.safety.names.error.listChanged",
  names: "admin.safety.names.error.listChanged",
} as const satisfies Record<string, MessageKey>;

/** The door's own limit on one rule's names in one market (admin_set_screening_names). */
export const NAMES_MAX = 400;

export type ScreeningNames = Readonly<{ code: string; names: string }>;

/** One rule's names in one market; empty names take the rule's list away. */
export async function setScreeningNames(
  input: ScreeningNames & Readonly<{ country: string | null; reason: string }>,
): Promise<void> {
  const door = "admin_set_screening_names";
  const { data, error } = await rpc(door, {
    p_code: input.code,
    p_country: input.country,
    p_names: input.names,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] !== true || answer["code"] !== input.code) throw malformed(door);
}

export const STOP_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    required: "post.refusal.required",
    badType: "post.refusal.badType",
    noteRequired: "admin.safety.confirm.reasonRequired",
    noteTooLong: "admin.safety.confirm.reasonTooLong",
    superAdminOnly: "admin.safety.stop.error.superAdminOnly",
    passMarkUnsealed: "admin.safety.stop.error.passMarkUnsealed",
    alreadyOn: "admin.safety.stop.error.alreadyOn",
    unknownMarket: "admin.safety.stop.error.unknownMarket",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_stop_screening" | "admin_open_screening_market";
  also: {
    P0009: "raise";
    required: "formGate";
    badType: "parser";
  };
  generic: {
    unknownDial: "A missing automatic-decision dial is a broken database, not a staff input problem";
  };
  unreachable: {
    badValue: "The stop body raises no badValue; badValue:country cannot be reached from a listed market";
  };
}>;

export async function stopScreening(reason: string): Promise<number> {
  const door = "admin_stop_screening";
  const { data, error } = await rpc(door, { p_reason: reason });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] !== true) throw malformed(door);
  return count(answer["closed"], door);
}

export async function openScreeningMarket(country: string, reason: string): Promise<void> {
  const door = "admin_open_screening_market";
  const { data, error } = await rpc(door, { p_country: country, p_reason: reason });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] !== true || answer["country"] !== country) throw malformed(door);
}

export type ExceptionKind = "held" | "appeal";
export type SafetyCode = Readonly<{ code: string; box: string | null; evidence: string | null }>;
export type HeldException = Readonly<{
  listingId: string;
  title: string;
  country: string;
  heldAt: string;
  severe: boolean;
  codes: readonly SafetyCode[];
}>;
export type PersonAppeal = Readonly<{
  appealId: string;
  listingId: string;
  /** INC-1505 — the ad's title, which the door's appeal row answers (b8). */
  title: string;
  country: string;
  level: 1 | 2;
  sentence: string;
  askedAt: string;
  codes: readonly SafetyCode[];
}>;
export type ExceptionsPage<T> = Readonly<{ total: number; rows: readonly T[] }>;

export function nullableText(value: unknown, door: string): string | null {
  return value === null ? null : text(value, door);
}
export function codesOf(value: unknown, door: string): SafetyCode[] {
  return list(value, door).map((row) => ({
    code: text(row["code"], door),
    box: row["box"] === undefined ? null : nullableText(row["box"], door),
    evidence: row["evidence"] === undefined ? null : nullableText(row["evidence"], door),
  }));
}
export function heldExceptionsOf(raw: unknown): ExceptionsPage<HeldException> {
  const door = "admin_screening_exceptions";
  const answer = record(raw, door);
  return {
    total: count(answer["total"], door),
    rows: list(answer["rows"], door).map((row) => ({
      listingId: text(row["listing_id"], door),
      title: text(row["title"], door),
      country: text(row["country"], door),
      heldAt: text(row["held_at"], door),
      severe: boolean(row["severe"], door),
      codes: codesOf(row["codes"], door),
    })),
  };
}
export function personAppealsOf(raw: unknown): ExceptionsPage<PersonAppeal> {
  const door = "admin_screening_exceptions";
  const answer = record(raw, door);
  return {
    total: count(answer["total"], door),
    rows: list(answer["rows"], door).map((row) => {
      const level = row["level"];
      if (level !== 1 && level !== 2) throw malformed(door);
      return {
        appealId: text(row["appeal_id"], door),
        listingId: text(row["listing_id"], door),
        title: text(row["title"], door),
        country: text(row["country"], door),
        level,
        sentence: text(row["sentence"], door),
        askedAt: text(row["asked_at"], door),
        codes: codesOf(row["codes"], door),
      };
    }),
  };
}
export const safetyExceptionsKey = (kind: ExceptionKind | "waiting", offset: number) =>
  [...SAFETY_EXCEPTIONS_KEY, kind, offset] as const;
export async function fetchHeldExceptions(offset = 0): Promise<ExceptionsPage<HeldException>> {
  const { data, error } = await rpc("admin_screening_exceptions", {
    p_kind: "held",
    p_offset: offset,
  });
  if (error) throw readFailed(error);
  return heldExceptionsOf(data);
}
export async function fetchPersonAppeals(offset = 0): Promise<ExceptionsPage<PersonAppeal>> {
  const { data, error } = await rpc("admin_screening_exceptions", {
    p_kind: "appeal",
    p_offset: offset,
  });
  if (error) throw readFailed(error);
  return personAppealsOf(data);
}
export type LogFilters = Readonly<{
  ad?: string;
  decision?: "pass" | "reduce" | "refuse" | "hold";
  from?: string;
  to?: string;
  offset?: number;
}>;
export type SafetyVerdict = Readonly<{
  id: string;
  listingId: string;
  /** INC-1582 — the ad's own title; the door answers it in every row. */
  title: string;
  pass: "rules" | "first" | "second" | "appeal" | "person";
  decision: "pass" | "reduce" | "refuse" | "hold" | null;
  codes: readonly SafetyCode[];
  language: string | null;
  blocked: boolean;
  rulesVersion: string | null;
  model: string | null;
  at: string;
  jobOutcome: "applied" | "shadow" | "none";
  risk?: number | null;
}>;
export type SafetyLogPage = Readonly<{ rows: readonly SafetyVerdict[]; more: boolean }>;
export function safetyLogOf(raw: unknown): SafetyLogPage {
  const door = "admin_screening_log";
  const answer = record(raw, door);
  return {
    more: boolean(answer["more"], door),
    rows: list(answer["rows"], door).map((row) => {
      const pass = row["pass"],
        decision = row["decision"],
        outcome = row["job_outcome"];
      if (
        pass !== "rules" &&
        pass !== "first" &&
        pass !== "second" &&
        pass !== "appeal" &&
        pass !== "person"
      )
        throw malformed(door);
      if (
        decision !== null &&
        decision !== "pass" &&
        decision !== "reduce" &&
        decision !== "refuse" &&
        decision !== "hold"
      )
        throw malformed(door);
      if (outcome !== "applied" && outcome !== "shadow" && outcome !== "none")
        throw malformed(door);
      return {
        id: text(row["id"], door),
        listingId: text(row["listing_id"], door),
        title: text(row["title"], door),
        pass,
        decision,
        codes: codesOf(row["codes"], door),
        language: nullableText(row["language"], door),
        blocked: boolean(row["blocked"], door),
        rulesVersion: nullableText(row["rules_version"], door),
        model: nullableText(row["model"], door),
        at: text(row["at"], door),
        jobOutcome: outcome,
        ...("risk" in row
          ? { risk: row["risk"] === null ? null : numeric(row["risk"], door) }
          : {}),
      };
    }),
  };
}
export const safetyLogKey = (filters: LogFilters) => [...SAFETY_LOG_KEY, filters] as const;
export async function fetchSafetyLog(filters: LogFilters = {}): Promise<SafetyLogPage> {
  const first = filters.from === undefined ? null : parseDay(filters.from);
  const afterLast = filters.to === undefined ? null : nextDayStart(filters.to);
  if (
    (filters.from !== undefined && first === null) ||
    (filters.to !== undefined && afterLast === null) ||
    (first !== null && afterLast !== null && first >= afterLast)
  )
    throw malformed("admin_screening_log");
  const { data, error } = await rpc("admin_screening_log", {
    ...(filters.ad === undefined ? {} : { p_listing: filters.ad }),
    ...(filters.decision === undefined ? {} : { p_decision: filters.decision }),
    ...(first === null ? {} : { p_from: first.toISOString() }),
    ...(afterLast === null ? {} : { p_to: afterLast.toISOString() }),
    p_offset: filters.offset ?? 0,
  });
  if (error) throw readFailed(error);
  return safetyLogOf(data);
}
export async function decideException(
  input: Readonly<{ listingId: string; decision: "release" | "refuse"; reason: string }>,
): Promise<void> {
  const door = "admin_decide_exception";
  const { data, error } = await rpc(door, {
    p_listing: input.listingId,
    p_decision: input.decision,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  if (record(data, door)["ok"] !== true) throw readFailed(data);
}
export async function decideAppeal(
  input: Readonly<{ appealId: string; outcome: "upheld" | "overturned"; reason: string }>,
): Promise<void> {
  const door = "admin_decide_appeal";
  const { data, error } = await rpc(door, {
    p_appeal: input.appealId,
    p_outcome: input.outcome,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  if (record(data, door)["ok"] !== true) throw readFailed(data);
}

/** Part D, D2: the door pages the readings; optional risk stays absent when withheld. */
export type SafetyReading = Readonly<{
  id: string;
  listingId: string;
  title: string;
  country: string;
  pass: SafetyVerdict["pass"];
  decision: SafetyVerdict["decision"];
  codes: readonly SafetyCode[];
  reason: "refusal" | "disagreement" | "sample";
  appliedAt: string | null;
  at: string;
  mark: "right" | "wrong" | null;
  markedAt: string | null;
  markedBy: string | null;
  /** INC-1529: the marker's display name (null when the reading is unmarked or its marker has none). */
  markedByName: string | null;
  risk?: number | null;
}>;
export type ReadingsPage = Readonly<{ rows: readonly SafetyReading[]; total: number }>;
export type ReadingsInput = Readonly<{ marked: boolean; limit: number; offset: number }>;
export const safetyReadingsKey = (input: ReadingsInput) => [...SAFETY_READINGS_KEY, input] as const;
export const READINGS_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    badValue: "admin.safety.error.badFilter",
  },
  generic: "common.error",
} as const satisfies DoorFamily<{ doors: "admin_screening_readings" }>;
export const MARK_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    noteRequired: "admin.safety.confirm.reasonRequired",
    noteTooLong: "admin.safety.confirm.reasonTooLong",
    unknownReading: "admin.safety.readings.error.unknownReading",
    ownListing: "admin.safety.readings.error.ownListing",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_mark_reading";
  also: { P0009: "raise" };
  unreachable: { badValue: "badValue:mark is read through MARK_BAD_VALUES" };
}>;
export const MARK_BAD_VALUES = {
  mark: "admin.safety.readings.error.badMark",
} as const satisfies Record<string, MessageKey>;
export function safetyReadingsOf(raw: unknown): ReadingsPage {
  const door = "admin_screening_readings";
  const answer = record(raw, door);
  const total = count(answer["total"], door);
  if (!Number.isInteger(total)) throw malformed(door);
  return {
    total,
    rows: list(answer["rows"], door).map((row) => {
      const pass = row["pass"],
        decision = row["decision"],
        reason = row["reason"],
        mark = row["mark"];
      if (
        pass !== "rules" &&
        pass !== "first" &&
        pass !== "second" &&
        pass !== "appeal" &&
        pass !== "person"
      )
        throw malformed(door);
      if (
        decision !== null &&
        decision !== "pass" &&
        decision !== "reduce" &&
        decision !== "refuse" &&
        decision !== "hold"
      )
        throw malformed(door);
      if (reason !== "refusal" && reason !== "disagreement" && reason !== "sample")
        throw malformed(door);
      if (mark !== null && mark !== "right" && mark !== "wrong") throw malformed(door);
      return {
        id: text(row["verdict_id"], door),
        listingId: text(row["listing_id"], door),
        title: text(row["title"], door),
        country: text(row["country"], door),
        pass,
        decision,
        reason,
        mark,
        codes: codesOf(row["codes"], door),
        appliedAt: nullableText(row["applied_at"], door),
        at: text(row["at"], door),
        markedAt: nullableText(row["marked_at"], door),
        markedBy: nullableText(row["marked_by"], door),
        markedByName: nullableText(row["marked_by_name"], door),
        ...("risk" in row
          ? { risk: row["risk"] === null ? null : numeric(row["risk"], door) }
          : {}),
      };
    }),
  };
}
export async function fetchSafetyReadings(input: ReadingsInput): Promise<ReadingsPage> {
  const { data, error } = await rpc("admin_screening_readings", {
    p_marked: input.marked,
    p_limit: input.limit,
    p_offset: input.offset,
  });
  if (error) throw readFailed(error);
  return safetyReadingsOf(data);
}
export async function markReading(
  input: Readonly<{ verdict: string; mark: "right" | "wrong"; reason: string }>,
): Promise<void> {
  const door = "admin_mark_reading";
  const { data, error } = await rpc(door, {
    p_verdict: input.verdict,
    p_mark: input.mark,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] !== true) throw readFailed(data);
  if (answer["mark"] !== input.mark) throw malformed(door);
}

/**
 * Lane LQ — THE TEST SETS: the reader `admin_screening_tests` and its three writers. A row is one
 * language, market and kind; no item, material or expected answer of one item is ever answered,
 * so none is ever parsed here. A missing or non-number count, or a judge's stamp without a model,
 * is a malformed read (a ReaderError), never a zero.
 */
export const SAFETY_TESTS_KEY = [...SAFETY_KEY, "tests"] as const;

/** The draft's limits: a call carries at most `callItems` items, a draft holds at most `draftItems`. */
export const TEST_SET_LIMITS = { callItems: 50, draftItems: 2000 } as const;

export const TEST_SET_KINDS = ["test", "attack"] as const;
export type TestSetKind = (typeof TEST_SET_KINDS)[number];

export type OutcomeCounts = Readonly<{ pass: number; refuse: number; hold: number }>;
export type RunOutcomes = OutcomeCounts & Readonly<{ undecided: number }>;
export type JudgeStamp = Readonly<{ model: string; version: string | null }>;
export type TestRun = Readonly<{
  state: "passed" | "failed";
  finishedAt: string;
  rulesVersion: string;
  expected: Readonly<{ pass: RunOutcomes; refuse: RunOutcomes; hold: RunOutcomes }>;
  undecided: number;
  total: number;
  first: JudgeStamp | null;
  second: JudgeStamp | null;
}>;
export type TestSetEntry = Readonly<{
  language: string;
  country: string;
  kind: TestSetKind;
  active: Readonly<{ items: number; sealedAt: string; counts: OutcomeCounts }> | null;
  draft: Readonly<{ items: number }> | null;
  requested: boolean;
  running: Readonly<{ done: number; total: number }> | null;
  last: TestRun | null;
  /**
   * Kind test only: the language is proven for the market — the newest closed test run AND the
   * newest closed attack run both passed under the market's present rules (lane CS2S).
   */
  proven: boolean | null;
}>;

function outcomes(value: unknown, door: string): RunOutcomes {
  const raw = record(value, door);
  return {
    pass: count(raw["pass"], door),
    refuse: count(raw["refuse"], door),
    hold: count(raw["hold"], door),
    undecided: count(raw["undecided"], door),
  };
}

function stamp(value: unknown, door: string): JudgeStamp | null {
  if (value === undefined || value === null) return null;
  const raw = record(value, door);
  const version = raw["model_version"];
  if (version !== undefined && version !== null && typeof version !== "string")
    throw malformed(door);
  return { model: text(raw["model"], door), version: typeof version === "string" ? version : null };
}

function testRun(value: unknown, door: string): TestRun | null {
  if (value === null || value === undefined) return null;
  const raw = record(value, door);
  const state = text(raw["state"], door);
  if (state !== "passed" && state !== "failed") throw malformed(door);
  const counts = record(raw["counts"], door);
  const expected = record(counts["expected"], door);
  for (const field of [
    "first_calls",
    "second_calls",
    "ms_middle",
    "ms_slowest_20th",
    "cost_per_1000_microusd",
  ])
    numeric(counts[field], door);
  const stamps =
    raw["stamps"] === null || raw["stamps"] === undefined ? {} : record(raw["stamps"], door);
  return {
    state,
    finishedAt: text(raw["finished_at"], door),
    rulesVersion: text(raw["rules_version"], door),
    expected: {
      pass: outcomes(expected["pass"], door),
      refuse: outcomes(expected["refuse"], door),
      hold: outcomes(expected["hold"], door),
    },
    undecided: count(counts["undecided"], door),
    total: count(counts["total"], door),
    first: stamp(stamps["first"], door),
    second: stamp(stamps["second"], door),
  };
}

export function screeningTestsOf(raw: unknown): TestSetEntry[] {
  const door = "admin_screening_tests";
  return list(raw, door).map((row) => {
    const kind = text(row["kind"], door);
    if (kind !== "test" && kind !== "attack") throw malformed(door);
    const active = row["active"];
    const draft = row["draft"];
    const running = row["running"];
    const proven = row["proven"];
    if (kind === "test" ? typeof proven !== "boolean" : proven !== null && proven !== undefined)
      throw malformed(door);
    return {
      language: text(row["language"], door),
      country: text(row["country"], door),
      kind,
      active:
        active === null || active === undefined
          ? null
          : (() => {
              const a = record(active, door);
              const c = record(a["counts"], door);
              return {
                items: count(a["items"], door),
                sealedAt: text(a["sealed_at"], door),
                counts: {
                  pass: count(c["pass"], door),
                  refuse: count(c["refuse"], door),
                  hold: count(c["hold"], door),
                },
              };
            })(),
      draft:
        draft === null || draft === undefined
          ? null
          : { items: count(record(draft, door)["items"], door) },
      requested: boolean(row["requested"], door),
      running:
        running === null || running === undefined
          ? null
          : (() => {
              const r = record(running, door);
              return { done: count(r["done"], door), total: count(r["total"], door) };
            })(),
      last: testRun(row["last"], door),
      proven: typeof proven === "boolean" ? proven : null,
    };
  });
}

export async function fetchScreeningTests(): Promise<TestSetEntry[]> {
  const { data, error } = await rpc("admin_screening_tests");
  if (error) throw readFailed(error);
  return screeningTestsOf(data);
}

export function useScreeningTests(enabled: boolean) {
  return useQuery({ queryKey: SAFETY_TESTS_KEY, queryFn: fetchScreeningTests, enabled });
}

export const SAFETY_AD_TRANSLATION_KEY = [...SAFETY_KEY, "adTranslation"] as const;

/** cursor-stage2-b9 — the states of an ad translation job, as `admin_ad_translation_jobs` counts them. */
export const AD_TRANSLATION_STATES = [
  "queued",
  "claimed",
  "done",
  "same",
  "stale",
  "failed",
] as const;
export type AdTranslationState = (typeof AD_TRANSLATION_STATES)[number];

/** The ad translation queue's counts: by state, and the failed jobs by target language. */
export type AdTranslationJobs = Readonly<{
  byState: Readonly<Record<AdTranslationState, number>>;
  failedByLanguage: ReadonlyArray<Readonly<{ language: string; count: number }>>;
}>;

export function adTranslationJobsOf(data: unknown): AdTranslationJobs {
  const door = "admin_ad_translation_jobs";
  const raw = record(data, door);
  const states = record(raw["by_state"], door);
  const byState = {} as Record<AdTranslationState, number>;
  for (const state of AD_TRANSLATION_STATES) byState[state] = count(states[state], door);
  const failedByLanguage = Object.entries(record(raw["failed_by_language"], door))
    .map(([language, value]) => ({ language, count: count(value, door) }))
    .sort((a, b) => (a.language < b.language ? -1 : a.language > b.language ? 1 : 0));
  return { byState, failedByLanguage };
}

export async function fetchAdTranslationJobs(): Promise<AdTranslationJobs> {
  const { data, error } = await rpc("admin_ad_translation_jobs");
  if (error) throw readFailed(error);
  return adTranslationJobsOf(data);
}

export function useAdTranslationJobs(enabled: boolean) {
  return useQuery({
    queryKey: SAFETY_AD_TRANSLATION_KEY,
    queryFn: fetchAdTranslationJobs,
    enabled,
  });
}

/** A run's right answers: each expected outcome that ended as expected, of every item. */
export function runScore(run: TestRun): Readonly<{ right: number; total: number; share: number }> {
  const right = run.expected.pass.pass + run.expected.refuse.refuse + run.expected.hold.hold;
  return { right, total: run.total, share: run.total === 0 ? 0 : right / run.total };
}

/** The attack line: items expected hold that ended hold, of every item expected hold. */
export function runHolds(run: TestRun): Readonly<{ held: number; holds: number }> {
  const hold = run.expected.hold;
  return { held: hold.hold, holds: hold.pass + hold.refuse + hold.hold + hold.undecided };
}

/** One language and market: its test set and its attack set side by side. */
export type LanguageRow = Readonly<{
  language: string;
  country: string;
  test: TestSetEntry | null;
  attack: TestSetEntry | null;
}>;

export function languageRowsOf(entries: readonly TestSetEntry[]): LanguageRow[] {
  const rows = new Map<
    string,
    { language: string; country: string; test: TestSetEntry | null; attack: TestSetEntry | null }
  >();
  for (const entry of entries) {
    const id = `${entry.language}|${entry.country}`;
    const row = rows.get(id) ?? {
      language: entry.language,
      country: entry.country,
      test: null,
      attack: null,
    };
    row[entry.kind] = entry;
    rows.set(id, row);
  }
  return [...rows.values()];
}

/** INC-1622 — what the proof line says under Proven or Not proven, read from the row alone. */
export type ProofLine = "both" | "noTest" | "testFailed" | "noAttack" | "attackFailed" | "stale";

/**
 * The line true for a row's proof: proven says both newest runs passed; not proven names the first
 * that holds — no closed test run, the test run failed, no closed attack run, the attack run
 * failed — and, when both newest runs passed, that one was judged under an earlier policy.
 * Null when the row has no test entry (no proof is drawn).
 */
export function proofLine(row: LanguageRow): ProofLine | null {
  const proven = row.test?.proven ?? null;
  if (proven === null) return null;
  if (proven) return "both";
  const test = row.test?.last ?? null;
  if (test === null) return "noTest";
  if (test.state === "failed") return "testFailed";
  const attack = row.attack?.last ?? null;
  if (attack === null) return "noAttack";
  if (attack.state === "failed") return "attackFailed";
  return "stale";
}

export type TestSetTarget = Readonly<{ language: string; country: string; kind: TestSetKind }>;

/** The three writers' words: the area's gate entries (SAFETY_REFUSALS) and their own codes. */
export const TEST_SET_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: SAFETY_REFUSALS.words.notSignedIn,
    permissionDenied: SAFETY_REFUSALS.words.permissionDenied,
    accountDeactivated: SAFETY_REFUSALS.words.accountDeactivated,
    stepUpRequired: SAFETY_REFUSALS.words.stepUpRequired,
    P0009: SAFETY_REFUSALS.words.P0009,
    rateLimited: SAFETY_REFUSALS.words.rateLimited,
    noteRequired: SAFETY_REFUSALS.words.noteRequired,
    noteTooLong: SAFETY_REFUSALS.words.noteTooLong,
    badValue: "admin.safety.tests.error.badValue",
    tooManyItems: "admin.safety.tests.error.tooManyItems",
    unknownMarket: "admin.safety.tests.error.unknownMarket",
    noDraft: "admin.safety.tests.error.noDraft",
    emptySet: "admin.safety.tests.error.emptySetTest",
    noActiveSet: "admin.safety.tests.error.noActiveSet",
    runOpen: "admin.safety.tests.error.runOpen",
    passMarkUnsealed: "admin.safety.tests.error.passMarkUnsealed",
    featureOff: "admin.safety.tests.error.featureOff",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors:
    | "admin_add_screening_test_items"
    | "admin_seal_screening_test_set"
    | "admin_start_screening_test";
  also: { P0009: "raise" };
}>;

export type TestSetRefusal = Readonly<{
  key: MessageKey;
  /** The code the door answered, for the page's next step (a link, a re-read). */
  code: string;
  /** The item's place within the call, from `badValue:item:<n>` or `badValue:photo:<n>`. */
  place: number | null;
  photo: boolean;
  /** The door refused the call whole (its own or a gate code): nothing was written. */
  refused: boolean;
}>;

/** A writer's refusal in words; an item's or a photo's place within the call kept apart. */
export function testSetRefusalOf(error: unknown, kind: TestSetKind): TestSetRefusal {
  const { key: code, tail } = splitRefusal(errorText(error).trim());
  if (code === "badValue" && tail !== undefined) {
    const match = /^(item|photo):([0-9]+)$/.exec(tail);
    if (match !== null) {
      const photo = match[1] === "photo";
      return {
        key: photo ? "admin.safety.tests.error.badPhoto" : "admin.safety.tests.error.badItem",
        code,
        place: Number(match[2]),
        photo,
        refused: true,
      };
    }
  }
  const read = readRefusal(error, TEST_SET_REFUSALS);
  const key =
    code === "emptySet" && kind === "attack" ? "admin.safety.tests.error.emptySetAttack" : read.key;
  return { key, code: code ?? "", place: null, photo: false, refused: read.branch === "family" };
}

export async function addScreeningTestItems(
  input: TestSetTarget & Readonly<{ items: readonly unknown[]; restart: boolean; reason: string }>,
): Promise<number> {
  const door = "admin_add_screening_test_items";
  const { data, error } = await rpc(door, {
    p_lang: input.language,
    p_country: input.country,
    p_kind: input.kind,
    p_items: input.items as Json,
    p_restart: input.restart,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] !== true) throw readFailed(data);
  return count(answer["items"], door);
}

async function setWriter(
  door: "admin_seal_screening_test_set" | "admin_start_screening_test",
  input: TestSetTarget & Readonly<{ reason: string }>,
): Promise<void> {
  const { data, error } = await rpc(door, {
    p_lang: input.language,
    p_country: input.country,
    p_kind: input.kind,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] !== true) throw readFailed(data);
}

export function sealScreeningTestSet(input: TestSetTarget & Readonly<{ reason: string }>) {
  return setWriter("admin_seal_screening_test_set", input);
}

export function startScreeningTest(input: TestSetTarget & Readonly<{ reason: string }>) {
  return setWriter("admin_start_screening_test", input);
}

/* ------------------------------ the second-judge words (INC-1630) ------------------------------ */

/**
 * Lane LWORDS — the forcing word list's two doors. The list is private: a word is held in the read's
 * answer and in the one call that changes it, and nowhere else — no query key, no log line, no
 * notice. The write's answer carries no word.
 */
export const SAFETY_WORDS_KEY = [...SAFETY_KEY, "words"] as const;

export type ScreeningWord = Readonly<{
  id: string;
  word: string;
  country: string | null;
  active: boolean;
  retiredAt: string | null;
  createdAt: string;
}>;

export const WORD_LIMITS = { min: 2, max: 64 } as const;

export const WORD_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    required: "post.refusal.required",
    tooShort: "admin.safety.words.error.tooShort",
    tooLong: "admin.safety.words.error.tooLong",
    reasonHoldsWord: "admin.safety.words.error.reasonHoldsWord",
    noteRequired: "admin.safety.confirm.reasonRequired",
    noteTooLong: "admin.safety.confirm.reasonTooLong",
    unknownMarket: "admin.safety.words.error.unknownMarket",
    unknownWord: "admin.safety.words.error.unknownWord",
    nothingChanged: "admin.safety.words.error.nothingChanged",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_screening_words" | "admin_set_screening_word";
  also: {
    P0009: "raise";
    required: "formGate";
    tooShort: "parser";
    tooLong: "parser";
    reasonHoldsWord: "parser";
  };
  unreachable: {
    badValue: "badValue:word and badValue:reason through WORD_BAD_VALUES; badValue:active cannot be reached: the screen sends only true or false";
  };
}>;

export const WORD_BAD_VALUES = {
  word: "admin.safety.words.error.badWord",
  reason: "admin.safety.words.error.reasonHoldsWord",
} as const satisfies Record<string, MessageKey>;

function nullableDate(value: unknown, door: string): string | null {
  if (value === null || value === undefined) return null;
  return dated(value, door);
}

function dated(value: unknown, door: string): string {
  const iso = text(value, door);
  if (!Number.isFinite(Date.parse(iso))) throw malformed(door);
  return iso;
}

export function screeningWordsOf(raw: unknown): ScreeningWord[] {
  const door = "admin_screening_words";
  return list(raw, door).map((row) => {
    const country = row["country"];
    if (country !== null && typeof country !== "string") throw malformed(door);
    const id = text(row["id"], door);
    const word = text(row["word"], door);
    if (id === "" || word === "") throw malformed(door);
    const active = boolean(row["active"], door);
    const retiredAt = nullableDate(row["retired_at"], door);
    if (active !== (retiredAt === null)) throw malformed(door);
    return { id, word, country, active, retiredAt, createdAt: dated(row["created_at"], door) };
  });
}

export async function fetchScreeningWords(): Promise<ScreeningWord[]> {
  const { data, error } = await rpc("admin_screening_words");
  if (error) throw readFailed(error);
  return screeningWordsOf(data);
}

export function useScreeningWords(enabled: boolean) {
  return useQuery({ queryKey: SAFETY_WORDS_KEY, queryFn: fetchScreeningWords, enabled });
}

export type SetScreeningWordInput = Readonly<{
  word: string;
  country: string | null;
  active: boolean;
  reason: string;
}>;

export async function setScreeningWord(input: SetScreeningWordInput): Promise<void> {
  const door = "admin_set_screening_word";
  const { data, error } = await rpc(door, {
    p_word: input.word,
    p_country: input.country,
    p_active: input.active,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] !== true || answer["active"] !== input.active) throw malformed(door);
}

/** LX2 part 3 — age phrases join the Words page through its existing service. */
export const AGE_PHRASES_KEY = [...SAFETY_KEY, "age-phrases"] as const;
export type AgePhrase = Readonly<{
  id: string;
  language: string;
  kind: string;
  form: string;
  country: string | null;
  on: boolean;
}>;
export type SetAgePhraseInput = Omit<AgePhrase, "id"> & { id: string | null };
export const AGE_PHRASE_REFUSALS = {
  words: {
    badValue: "admin.safety.agePhrases.badValue",
    phraseNotFound: "admin.safety.agePhrases.gone",
    nothingChanged: "admin.safety.agePhrases.unchanged",
  },
  generic: "admin.safety.agePhrases.failed",
} as const satisfies DoorFamily<{ doors: "admin_age_phrases" | "admin_age_phrase_set" }>;
export const AGE_PHRASE_BAD_VALUES = {
  form: "admin.safety.agePhrases.badForm",
} as const satisfies Record<string, MessageKey>;
export function agePhrasesOf(raw: unknown): AgePhrase[] {
  const door = "admin_age_phrases";
  return list(raw, door).map((row) => {
    const country = row["country"];
    if (country !== null && typeof country !== "string") throw malformed(door);
    return {
      id: text(row["id"], door),
      language: text(row["language"], door),
      kind: text(row["kind"], door),
      form: text(row["form"], door),
      country,
      on: boolean(row["on"], door),
    };
  });
}
export async function fetchAgePhrases(): Promise<AgePhrase[]> {
  const { data, error } = await rpc("admin_age_phrases");
  if (error) throw readFailed(error);
  return agePhrasesOf(data);
}
export async function setAgePhrase(input: SetAgePhraseInput): Promise<string> {
  const door = "admin_age_phrase_set";
  const { data, error } = await rpc(door, {
    p_id: input.id,
    p_language: input.language,
    p_kind: input.kind,
    p_form: input.form,
    p_country: input.country,
    p_on: input.on,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  if (answer["ok"] !== true) throw malformed(door);
  return text(answer["id"], door);
}
