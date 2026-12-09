import type { MessageKey } from "@/i18n/types";
import type { DoorFamily } from "@/lib/door-family";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { readRefusal, type RefusalRead } from "@/lib/refusal";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";
import { callRoute, routeFailure, type RouteAnswer } from "@/lib/route-client";
import { rpc } from "@/lib/supabase-door";

import {
  isTestState,
  testCountsOf,
  TRANSLATION_REFUSALS,
  type LanguageRow,
  type LanguageTestCounts,
  type LanguageTestState,
} from "./translations-service";

/**
 * Lane LTR-3 (ACT-037) — A LANGUAGE'S AI APPROVAL AND ITS TEST, the calls of the languages page:
 *  - `admin_set_language_ai_approval(p_lang, p_on)` (supabase/migrations/20261206020300_…sql :229)
 *    answers `{ ok, on }`; turning it on is refused `testNotPassed:<none|running|failed|abandoned|
 *    outdated>`, turning it off never for a test;
 *  - `POST /api/translate-test` (src/routes/api/translate-test.ts) with `TranslateTestBody`
 *    (src/lib/schemas/translate-test.ts): the first call (no run) starts a run through
 *    `admin_start_translation_test` (…20261206020100_…sql :43), every call does one part and answers
 *    `{ run, state, done, total, counts }`; each refusal carries the run once it exists.
 * The database decides passed or failed; nothing here computes it. Every failure is typed.
 */

export const TEST_ROUTE = "/api/translate-test" as const;

/** The page's words for these calls' codes, named code by code (`TRANSLATION_REFUSALS` unchanged). */
export const LANGUAGE_AI_REFUSALS = {
  generic: TRANSLATION_REFUSALS.generic,
  when: ADMIN_WHEN,
  words: {
    badLanguage: TRANSLATION_REFUSALS.words.badLanguage,
    baseLocked: TRANSLATION_REFUSALS.words.baseLocked,
    testNotPassed: "admin.translations.aiApproval.error.testNotPassed",
    sampleTooSmall: "admin.translations.aiTest.error.sampleTooSmall",
    unknownRun: "admin.translations.aiTest.error.unknownRun",
    runAbandoned: "admin.translations.aiTest.error.runAbandoned",
    featureOff: "admin.translations.error.featureOff",
    providerUnavailable: "admin.translations.aiTest.error.providerUnavailable",
    reviewUnavailable: "admin.translations.aiTest.error.reviewUnavailable",
    permissionDenied: TRANSLATION_REFUSALS.words.permissionDenied,
    notSignedIn: TRANSLATION_REFUSALS.words.notSignedIn,
    stepUpRequired: TRANSLATION_REFUSALS.words.stepUpRequired,
    rateLimited: RATE_LIMITED_KEY,
  },
} as const satisfies DoorFamily<{
  // The start door is the route's (door-words-allowlist): its codes arrive as the route's own.
  doors: "admin_set_language_ai_approval";
  also: {
    sampleTooSmall: "route";
    unknownRun: "route";
    runAbandoned: "route";
    featureOff: "route";
    providerUnavailable: "route";
    reviewUnavailable: "route";
  };
  unreachable: { badValue: "the screen always sends on or off; only a null value is badValue:on" };
}>;

/** `testNotPassed`'s detail, each with a next step that works. */
const NOT_PASSED_WORDS = {
  none: "admin.translations.aiApproval.error.testNotPassed.none",
  running: "admin.translations.aiApproval.error.testNotPassed.running",
  failed: "admin.translations.aiApproval.error.testNotPassed.failed",
  abandoned: "admin.translations.aiApproval.error.testNotPassed.abandoned",
  outdated: "admin.translations.aiApproval.error.testNotPassed.outdated",
} as const satisfies Record<string, MessageKey>;

/** The one reading of these calls' failures, with `testNotPassed` worded by its detail. */
export function languageAiRefusal(failure: unknown): RefusalRead {
  const read = readRefusal(failure, LANGUAGE_AI_REFUSALS);
  if (read.key !== LANGUAGE_AI_REFUSALS.words.testNotPassed) return read;
  const detail = read.tail?.trim();
  const words = detail === undefined ? undefined : ownValue(NOT_PASSED_WORDS, detail);
  return words === undefined ? read : { ...read, key: words };
}

/** The code a failure carries, for the screen's choice of what to offer next. */
export function languageAiCode(failure: unknown): string | null {
  const read = readRefusal(failure, LANGUAGE_AI_REFUSALS);
  if (read.branch !== "family") return null;
  const entry = Object.entries(LANGUAGE_AI_REFUSALS.words).find(([, key]) => key === read.key);
  return entry?.[0] ?? null;
}

export async function setLanguageAiApproval(lang: string, on: boolean): Promise<boolean> {
  const { data, error } = await rpc("admin_set_language_ai_approval", { p_lang: lang, p_on: on });
  if (error) throw readFailed(error);
  const answer = typeof data === "object" && data !== null && !Array.isArray(data) ? data : null;
  if (answer === null || answer["ok"] !== true || typeof answer["on"] !== "boolean")
    throw readFailed(new Error("admin_set_language_ai_approval: unexpected answer"));
  return answer["on"];
}

export interface TestStep {
  run: string;
  state: LanguageTestState;
  done: number;
  total: number;
  counts: LanguageTestCounts | null;
}

export type TestCall =
  | { kind: "step"; step: TestStep }
  /** A refused or failed call: the typed failure, and the run when one exists. */
  | { kind: "failed"; failure: Error; run: string | null }
  /** The page was left: nothing is said. */
  | { kind: "left" };

function runOf(answer: RouteAnswer): string | null {
  if (answer.kind !== "answered") return null;
  const run = answer.payload?.["run"];
  return typeof run === "string" ? run : null;
}

/** One call of the test: the first with no run starts it; later calls send the run. */
export async function callLanguageTest(input: {
  lang: string;
  run: string | null;
  signal: AbortSignal;
}): Promise<TestCall> {
  const answer = await callRoute(TEST_ROUTE, {
    method: "POST",
    json: input.run === null ? { lang: input.lang } : { lang: input.lang, run: input.run },
    auth: "required",
    signal: input.signal,
  });
  if (input.signal.aborted || (answer.kind === "unreachable" && answer.reason === "aborted"))
    return { kind: "left" };
  if (answer.kind === "answered" && answer.ok) {
    const payload = answer.payload;
    const run = payload?.["run"];
    const state = payload?.["state"];
    const done = payload?.["done"];
    const total = payload?.["total"];
    if (
      typeof run === "string" &&
      isTestState(state) &&
      typeof done === "number" &&
      typeof total === "number"
    )
      return {
        kind: "step",
        step: { run, state, done, total, counts: testCountsOf(payload?.["counts"]) },
      };
    return {
      kind: "failed",
      failure: readFailed(new Error("translate-test: unexpected answer")),
      run: input.run,
    };
  }
  // The dial's instant rides after the code (`rateLimited:<instant>`), so the shared words say when.
  const resetsAt = answer.kind === "answered" ? answer.payload?.["resetsAt"] : undefined;
  const heard =
    answer.kind === "answered" && answer.error === "rateLimited" && typeof resetsAt === "string"
      ? { ...answer, error: `rateLimited:${resetsAt}`, detail: null }
      : answer;
  return { kind: "failed", failure: await routeFailure(heard), run: runOf(answer) ?? input.run };
}

/** A passed test the switch's closing time has overtaken no longer stands. */
export function isOutdated(row: LanguageRow): boolean {
  const test = row.aiTest;
  const shut = row.aiApprovalShutAt ?? null;
  if (test?.state !== "passed" || test.finishedAt === null || shut === null) return false;
  return Date.parse(test.finishedAt) < Date.parse(shut);
}
