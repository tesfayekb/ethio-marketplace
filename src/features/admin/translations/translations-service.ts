import { answeredRows } from "@/lib/answered-rows";
import { noteFailure } from "@/components/shell/failure-reason";
import type { MessageKey } from "@/i18n/types";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { ownValue } from "@/lib/own-key";
import { PAGE_ROWS, readAllPages } from "@/lib/read-all-pages";
import type { DoorFamily } from "@/lib/door-family";
import { readRefusal, type RefusalFamily } from "@/lib/refusal";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { callRoute, routeFailure, type RouteAnswer } from "@/lib/route-client";
import type { TranslateReason } from "@/lib/schemas/translate";

import {
  checkReasonOf,
  leftWhyOf,
  pressOutcomeOf,
  reviewReasonOf,
  type AgainLeftWhy,
  type CheckReason,
  type PressOutcome,
  type ReviewReason,
} from "./translation-codes";
import { PSEUDO_LANG, PSEUDO_LANG_NAME_EN, PSEUDO_LANG_NAME_NATIVE } from "./pseudo";

/**
 * U4b — the Translations console's client seam.
 *
 * Every read and write is a definer RPC registered by the U4a foundation
 * migration (20260829050332) and its U4b read companion (20260829060103).
 * The browser never touches `ui_translations`, `languages` or
 * `translator_languages` directly.
 *
 * Law F3 — these results decide what RENDERS; `has_permission` →
 * `require_step_up_if_needed` → `translation_scope_ok` on the server is the
 * only authorization authority.
 * Law F4 — every failure is thrown, never swallowed.
 */

export interface LanguageRow {
  code: string;
  nameEn: string;
  nameNative: string;
  rtl: boolean;
  isBase: boolean;
  enabledAdmin: boolean;
  enabledPublic: boolean;
  sort: number;
  /** Where it is spoken (LWM part 2). */
  countryCodes: string[];
  /**
   * LTR-3 — whether the AI may approve the language's texts (`admin_list_languages` :212), when
   * evidence last closed that switch, and the newest test (:213; null with no run). Required: a
   * field a reader may forget is a state the screen can get wrong.
   */
  aiApproval: boolean;
  aiApprovalShutAt: string | null;
  aiTest: LanguageAiTest | null;
}

export type LanguageTestState = "running" | "passed" | "failed" | "abandoned";

/** A finished run's counts by name (the two maps, codes and reviews, are not read here). */
export interface LanguageTestCounts {
  total: number | null;
  clean: number | null;
  reviewOk: number | null;
  sameOk: number | null;
  aiBetter: number | null;
  sameAsPerson: number | null;
  personBetter: number | null;
}

/** One line of a finished run's two maps: a code or review word as the console says it, and its count. */
export interface ReasonCount<Reason extends string> {
  reason: Reason;
  count: number;
}

/** A finished run's two maps (counts' `codes` and `reviews`), narrowed to the console's lists. */
export interface LanguageTestMaps {
  codes: readonly ReasonCount<CheckReason>[];
  reviews: readonly ReasonCount<ReviewReason>[];
}

export interface LanguageAiTest {
  run: string;
  state: LanguageTestState;
  startedAt: string;
  finishedAt: string | null;
  done: number;
  total: number;
  counts: LanguageTestCounts | null;
  maps: LanguageTestMaps | null;
}

function fieldOf(value: object, name: string): unknown {
  return Object.entries(value).find(([key]) => key === name)?.[1];
}

function countOf(value: object, name: string): number | null {
  const found = fieldOf(value, name);
  return typeof found === "number" ? found : null;
}

/** One map of the counts, narrowed: codes outside the console's list add up on its fixed line. */
function reasonCountsOf<Reason extends string>(
  value: unknown,
  narrow: (code: string) => Reason,
): ReasonCount<Reason>[] {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return [];
  const merged = new Map<Reason, number>();
  for (const [code, count] of Object.entries(value))
    if (typeof count === "number") {
      const reason = narrow(code);
      merged.set(reason, (merged.get(reason) ?? 0) + count);
    }
  return [...merged].map(([reason, count]) => ({ reason, count }));
}

/** The two maps of the counts (null while a run has no counts). */
export function testMapsOf(value: unknown): LanguageTestMaps | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  return {
    codes: reasonCountsOf(fieldOf(value, "codes"), checkReasonOf),
    reviews: reasonCountsOf(fieldOf(value, "reviews"), reviewReasonOf),
  };
}

/** The counts as the database wrote them (null while a run has none). */
export function testCountsOf(value: unknown): LanguageTestCounts | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  return {
    total: countOf(value, "total"),
    clean: countOf(value, "clean"),
    reviewOk: countOf(value, "review_ok"),
    sameOk: countOf(value, "same_ok"),
    aiBetter: countOf(value, "ai_better"),
    sameAsPerson: countOf(value, "same_as_person"),
    personBetter: countOf(value, "person_better"),
  };
}

const TEST_STATES: readonly string[] = ["running", "passed", "failed", "abandoned"];

export function isTestState(value: unknown): value is LanguageTestState {
  return typeof value === "string" && TEST_STATES.includes(value);
}

/** The newest test as the list gives it; an answer of another shape is a typed failure. */
function aiTestOf(value: unknown): LanguageAiTest | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "object" && !Array.isArray(value)) {
    const run = fieldOf(value, "run");
    const state = fieldOf(value, "state");
    const startedAt = fieldOf(value, "started_at");
    const finishedAt = fieldOf(value, "finished_at") ?? null;
    const done = fieldOf(value, "done");
    const total = fieldOf(value, "total");
    if (
      typeof run === "string" &&
      isTestState(state) &&
      typeof startedAt === "string" &&
      (finishedAt === null || typeof finishedAt === "string") &&
      typeof done === "number" &&
      typeof total === "number"
    )
      return {
        run,
        state,
        startedAt,
        finishedAt,
        done,
        total,
        counts: testCountsOf(fieldOf(value, "counts")),
        maps: testMapsOf(fieldOf(value, "counts")),
      };
  }
  throw readFailed(new Error("admin_list_languages: unexpected ai_test"));
}

export interface TranslationStats {
  langCode: string;
  total: number;
  untranslated: number;
  machineCount: number;
  edited: number;
  approved: number;
  flagged: number;
  /** U4g — keys the code no longer ships; excluded from every other count. */
  orphaned: number;
  /** U4g — machine+edited, unflagged, live: exactly what approve-all touches. */
  reviewable: number;
}

/**
 * INC-790 — a language's completeness, judged as the door judges it.
 * `admin_set_language_flags` refuses the public switch unless every live key
 * of the BASE catalogue holds an approved row in that language; a language's
 * own rows are not the universe, so a language with no rows reads 0 of N,
 * never a complete 0 of 0. The base language keeps its own counts.
 * A stats read that has not answered gives no coverage (INC-1591).
 */
export function coverageAgainstBase(
  stats: TranslationStats | undefined,
  baseTotal: number | undefined,
  isBase: boolean,
): { total: number; approved: number; remaining: number } | undefined {
  // INC-1591 — `stats` undefined is a read that has not answered (or failed): no coverage, no
  // meter. An answered read with no row for the language arrives as `statsOf`'s zero row.
  if (stats === undefined) return undefined;
  if (isBase) {
    const { total, approved } = stats;
    return { total, approved, remaining: Math.max(0, total - approved) };
  }
  if (baseTotal === undefined) return undefined;
  const approved = Math.min(stats.approved, baseTotal);
  return { total: baseTotal, approved, remaining: Math.max(0, baseTotal - approved) };
}

/**
 * INC-1591 — the ONE place an answered stats read's missing row becomes a real zero. `byLang`
 * undefined is a read that has not answered, or failed: the language's stats are undefined.
 */
export function statsOf(
  byLang: ReadonlyMap<string, TranslationStats> | undefined,
  langCode: string,
): TranslationStats | undefined {
  if (byLang === undefined) return undefined;
  const row = byLang.get(langCode);
  if (row !== undefined) return row;
  return {
    langCode,
    total: 0,
    untranslated: 0,
    machineCount: 0,
    edited: 0,
    approved: 0,
    flagged: 0,
    orphaned: 0,
    reviewable: 0,
  };
}

/**
 * INC-1143 — the base catalogue's size: the total of the roster's one `isBase` language, never a
 * language code written in the code. No single base row reads 0, as an empty catalogue;
 * an unanswered read reads undefined (INC-1591).
 */
export function baseTotalOf(
  roster: readonly LanguageRow[] | undefined,
  statsByLang: ReadonlyMap<string, TranslationStats> | undefined,
): number | undefined {
  // INC-1591 — an unanswered roster or stats read has no catalogue size.
  if (roster === undefined || statsByLang === undefined) return undefined;
  const bases = roster.filter((language) => language.isBase);
  const base = bases.length === 1 ? bases[0] : undefined;
  if (base === undefined) return 0;
  const stats = statsOf(statsByLang, base.code);
  return stats === undefined ? undefined : stats.total;
}

export type TranslationStatus = "untranslated" | "machine" | "edited" | "approved";

export interface TranslationRow {
  key: string;
  langCode: string;
  value: string | null;
  sourceValue: string | null;
  status: TranslationStatus;
  machine: boolean;
  flagged: boolean;
  flagNote: string | null;
  updatedBy: string | null;
  updatedAt: string;
  approvedBy: string | null;
  approvedAt: string | null;
  /** U4g — the key is absent from the compiled catalog the console last synced. */
  orphaned: boolean;
  /** U4i ① — the translator note, stored once on the BASE row of the key. */
  context: string;
}

/**
 * Lane LTR-2 — who approved a text: a person, the AI, nobody yet (`none`), or a value the console
 * does not know (`unknown`, said as such, never hidden).
 */
export type TranslationMark = "person" | "ai" | "none" | "unknown";

/**
 * Lane LTR-2 — the AI's own record of its last verdict on a text, narrowed to the console's closed
 * lists (translation-codes.ts): whether it passed, the checks' codes, and the review word (null when
 * the review gave none). A text whose verdict did not pass and whose status is still machine is
 * held, and these are why.
 */
export interface TranslationReasons {
  passed: boolean;
  codes: readonly CheckReason[];
  review: ReviewReason | null;
}

/** The marks the list readers add to each row; the export's rows carry none. */
export interface TranslationMarks {
  mark: TranslationMark;
  /** Null when the text has no verdict. */
  reasons: TranslationReasons | null;
}

/** A row of the interface list: the text and its marks. */
export type ListedTranslationRow = TranslationRow & TranslationMarks;

export interface TranslationPage {
  rows: ListedTranslationRow[];
  totalCount: number;
}

export interface SyncResult {
  inserted: number;
  seeded: number;
  languages: number;
}

export async function listLanguages(): Promise<LanguageRow[]> {
  const { data, error } = await supabase.rpc("admin_list_languages");
  if (error) throw readFailed(error);
  return answeredRows(data, "admin_list_languages").map((row) => ({
    code: row.code,
    nameEn: row.name_en,
    nameNative: row.name_native,
    rtl: row.rtl,
    isBase: row.is_base,
    enabledAdmin: row.enabled_admin,
    enabledPublic: row.enabled_public,
    sort: row.sort,
    countryCodes: row.country_codes ?? [],
    aiApproval: row.ai_approval,
    aiApprovalShutAt: row.ai_approval_shut_at ?? null,
    aiTest: aiTestOf(row.ai_test),
  }));
}

export async function listTranslationStats(lang?: string): Promise<TranslationStats[]> {
  const { data, error } = await supabase.rpc("admin_translation_stats", {
    ...(lang ? { p_lang: lang } : {}),
  });
  if (error) throw readFailed(error);
  return answeredRows(data, "admin_translation_stats").map((row) => ({
    langCode: row.lang_code,
    total: Number(row.total),
    untranslated: Number(row.untranslated),
    machineCount: Number(row.machine_count),
    edited: Number(row.edited),
    approved: Number(row.approved),
    flagged: Number(row.flagged),
    orphaned: Number(row.orphaned),
    reviewable: Number(row.reviewable),
  }));
}

/** Lane LTR-2 — the list readers' `p_mark`: every text, or those the AI or a person approved. */
export type MarkFilter = "all" | "ai" | "person";

export interface TranslationFilters {
  lang: string;
  status?: string;
  /** Lane LTR-2 — who approved; `all` (the default) filters nothing. */
  mark?: MarkFilter;
  flagged?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
  /**
   * INC-1141 — read the rows that sort AFTER this key (a row's `key`), never
   * by position: a row added while a long read pages is neither skipped nor
   * read twice. The door's own order is by key.
   */
  after?: string;
  /**
   * U4g — undefined/false = the live catalog; true = the orphaned set only.
   * INC-141 — `null` means NO orphan filter at all (the WHOLE catalog): the
   * export must serialise every row the language owns, orphans included.
   */
  orphaned?: boolean | null;
}

function markOf(kind: string | null): TranslationMark {
  return kind === null ? "none" : kind === "ai" || kind === "person" ? kind : "unknown";
}

/**
 * The note as the reader answers it (`translation_verdict_note`): null, or an object with `passed`,
 * `codes` and `review`. A note of another shape is a typed failure, never a text with no note.
 */
function reasonsOf(note: unknown, door: string): TranslationReasons | null {
  if (note === null || note === undefined) return null;
  if (typeof note === "object" && !Array.isArray(note)) {
    const passed = fieldOf(note, "passed");
    const codes = fieldOf(note, "codes");
    const review = fieldOf(note, "review") ?? null;
    if (
      typeof passed === "boolean" &&
      Array.isArray(codes) &&
      codes.every((code): code is string => typeof code === "string") &&
      (review === null || typeof review === "string")
    )
      return {
        passed,
        codes: codes.map(checkReasonOf),
        review: review === null ? null : reviewReasonOf(review),
      };
  }
  throw readFailed(new Error(`${door}: unexpected note`));
}

/** A row's marks, read from the one place that may read the note (TMW-3). */
function marksOf(kind: string | null, note: unknown, door: string): TranslationMarks {
  return { mark: markOf(kind), reasons: reasonsOf(note, door) };
}

function asStatus(value: string): TranslationStatus {
  return value === "machine" || value === "edited" || value === "approved" ? value : "untranslated";
}

/** A row of the export door, as the export uses it. */
type TranslationDbRow =
  Database["public"]["Functions"]["admin_export_translations"]["Returns"][number];

function translationRowOf(row: TranslationDbRow): TranslationRow {
  return {
    key: row.key,
    langCode: row.lang_code,
    value: row.value ?? null,
    sourceValue: row.source_value ?? null,
    status: asStatus(row.status),
    machine: row.machine,
    flagged: row.flagged,
    flagNote: row.flag_note ?? null,
    updatedBy: row.updated_by ?? null,
    updatedAt: row.updated_at,
    approvedBy: row.approved_by ?? null,
    approvedAt: row.approved_at ?? null,
    orphaned: row.orphaned,
    context: row.context ?? "",
  };
}

export async function listTranslations({
  lang,
  status = "all",
  flagged,
  search = "",
  limit = 25,
  offset = 0,
  after,
  orphaned = false,
  mark = "all",
}: TranslationFilters): Promise<TranslationPage> {
  const { data, error } = await supabase.rpc("admin_list_translations", {
    p_lang: lang,
    p_status: status,
    p_mark: mark,
    ...(flagged === undefined ? {} : { p_flagged: flagged }),
    p_search: search,
    p_limit: limit,
    p_offset: offset,
    ...(after === undefined ? {} : { p_after: after }),
    // `null` = the RPC's own default: no orphan predicate, the whole catalog.
    ...(orphaned === null ? {} : { p_orphaned: orphaned }),
  });
  if (error) throw readFailed(error);
  const rows = answeredRows(data, "admin_list_translations");
  const first = rows[0];
  return {
    rows: rows.map((row) => ({
      ...translationRowOf(row),
      ...marksOf(row.approved_kind, row.ai_note, "admin_list_translations"),
    })),
    totalCount: first ? Number(first.total_count) : 0,
  };
}

export async function saveTranslation(input: {
  key: string;
  lang: string;
  value: string;
}): Promise<void> {
  const { data, error } = await supabase.rpc("admin_save_translation", {
    p_key: input.key,
    p_lang: input.lang,
    p_value: input.value,
  });
  if (error) throw readFailed(error);
  requireDone("admin_save_translation", data);
}

export async function setTranslationStatus(input: {
  key: string;
  lang: string;
  action: "approve" | "clear";
}): Promise<void> {
  const { data, error } = await supabase.rpc("admin_set_translation_status", {
    p_key: input.key,
    p_lang: input.lang,
    p_action: input.action,
  });
  if (error) throw readFailed(error);
  requireDone("admin_set_translation_status", data);
}

/**
 * U4g — BULK APPROVAL. Flagged rows are SKIPPED server-side (U4f law), every
 * approved row captures its own revision, and the summary is the server's own
 * count, never an optimistic guess (F4).
 */
export interface ApproveAllResult {
  approved: number;
  skippedFlagged: number;
}

export async function approveAllTranslations(lang: string): Promise<ApproveAllResult> {
  const { data, error } = await supabase.rpc("admin_approve_all_translations", { p_lang: lang });
  if (error) throw readFailed(error);
  const fn = "admin_approve_all_translations";
  const record = requireRecord(fn, data);
  return {
    approved: requireCount(fn, record, "approved"),
    skippedFlagged: requireCount(fn, record, "skipped_flagged"),
  };
}

/**
 * U4k — DATA-SCOPE BULK APPROVAL.
 *
 * The entity layer has NO flag or revision machinery (stated in the migration),
 * so the server returns ONE count. E6: zero approved is a legitimate answer and
 * is reported as zero, never as an unknown.
 */
export interface ApproveAllEntityResult {
  approved: number;
}

export async function approveAllEntityTranslations(lang: string): Promise<ApproveAllEntityResult> {
  const { data, error } = await supabase.rpc("admin_approve_all_entity_translations", {
    p_lang: lang,
  });
  if (error) throw readFailed(error);
  const fn = "admin_approve_all_entity_translations";
  return { approved: requireCount(fn, requireRecord(fn, data), "approved") };
}

/** U4g — roster order; the public language switcher follows `languages.sort`. */
export async function setLanguageOrder(codes: string[]): Promise<void> {
  const { data, error } = await supabase.rpc("admin_set_language_order", { p_codes: codes });
  if (error) throw readFailed(error);
  requireDone("admin_set_language_order", data);
}

export async function upsertLanguage(input: {
  code: string;
  nameEn: string;
  nameNative: string;
  rtl: boolean;
  /** U4j — ISO country codes it is spoken in, judged by the door; absent keeps the stored ones. */
  countryCodes?: string[];
}): Promise<void> {
  const { data, error } = await supabase.rpc("admin_upsert_language", {
    p_code: input.code,
    p_name_en: input.nameEn,
    p_name_native: input.nameNative,
    p_rtl: input.rtl,
    ...(input.countryCodes === undefined ? {} : { p_country_codes: input.countryCodes }),
  });
  if (error) throw readFailed(error);
  requireDone("admin_upsert_language", data);
}

export async function setLanguageFlags(input: {
  code: string;
  enabledAdmin: boolean;
  enabledPublic: boolean;
}): Promise<void> {
  const { data, error } = await supabase.rpc("admin_set_language_flags", {
    p_code: input.code,
    p_enabled_admin: input.enabledAdmin,
    p_enabled_public: input.enabledPublic,
  });
  if (error) throw readFailed(error);
  requireDone("admin_set_language_flags", data);
}

export async function syncUiKeys(input: {
  en: Record<string, string>;
  am: Record<string, string>;
}): Promise<SyncResult> {
  const { data, error } = await supabase.rpc("admin_sync_ui_keys", {
    p_en: input.en,
    p_am: input.am,
  });
  if (error) throw readFailed(error);
  const fn = "admin_sync_ui_keys";
  const record = requireRecord(fn, data);
  // INC-607 — the door's own names. `keys_added` counts the keys this sync
  // added; `am_seeded` the Amharic texts it set from the code (empty ones, and,
  // since INC-603, changed ones no person wrote); `languages` the staff
  // languages it reached. The screen used to read names the door never
  // returned, so it always said 0.
  return {
    inserted: requireCount(fn, record, "keys_added"),
    seeded: requireCount(fn, record, "am_seeded"),
    languages: requireCount(fn, record, "languages"),
  };
}

export async function setTranslatorLanguages(input: {
  userId: string;
  langs: string[];
}): Promise<void> {
  const { data, error } = await supabase.rpc("admin_set_translator_languages", {
    p_user: input.userId,
    p_langs: input.langs,
  });
  if (error) throw readFailed(error);
  requireDone("admin_set_translator_languages", data);
}

/** The caller's OWN assigned language codes (U4b read seam). */
export async function myTranslatorLanguages(): Promise<string[]> {
  const { data, error } = await supabase.rpc("get_my_translator_languages");
  if (error) throw readFailed(error);
  return answeredRows(data, "get_my_translator_languages").map((row) => row.lang_code);
}

/**
 * PART C (D3) — the shipped bundle for a language: approved rows only (get_ui_bundle_parts).
 * Anon-callable; a language that is neither public nor base returns `{}`, and
 * the caller then keeps the compiled catalog (never a blank UI).
 */
export async function fetchUiBundle(lang: string): Promise<Record<string, string>> {
  const { data, error } = await supabase.rpc("get_ui_bundle_parts", { p_lang: lang });
  if (error) throw readFailed(error);
  if (data === null || typeof data !== "object" || Array.isArray(data)) return {};
  // INC-1023: the console shows every approved row, so its two parts are joined
  // (written over copied); the live site's precedence is overlayBundle's, not this.
  const record = data as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const part of [record["copied"], record["written"]]) {
    if (part === null || typeof part !== "object" || Array.isArray(part)) continue;
    for (const [key, value] of Object.entries(part as Record<string, unknown>)) {
      if (typeof value === "string" && value.length > 0) out[key] = value;
    }
  }
  return out;
}

/** INC-1274 — the code of an ended sign-in: the route's own 401 word, read through the family's words. */
const NOT_SIGNED_IN = "notSignedIn";

/** The press dial's refusal (POST /api/translate answered 429). */
export const MACHINE_TRANSLATE_RATE_LIMITED = "machineTranslateRateLimited";

const GENERIC = "admin.translations.error.generic" satisfies MessageKey;
const PERMISSION = "admin.translations.error.permission" satisfies MessageKey;
const FILE_REJECTED = "admin.translations.error.fileRejected" satisfies MessageKey;
const FILE_SHAPE = "admin.translations.error.fileShape" satisfies MessageKey;
const FILE_EMPTY = "admin.translations.error.fileEmpty" satisfies MessageKey;
const FILE_TOO_MANY = "admin.translations.error.fileTooMany" satisfies MessageKey;

/**
 * The translations and languages family's own words for its codes (DEC-333, F1-3): the doors'
 * codes, the machine-translation route's per-item reasons (Foundations turn 19, CHANGE 4), the
 * import route's file words (IMPORT-GATE PART C) and the press dial's own 429 (D1 M5a ruling 4).
 * Every code the family's doors raise has its words here, the generic ones included, so none is
 * ever drawn raw. Step-up stays P0009 on the wire, a sentence; the translate route still answers
 * its own scope check (`translation_scope_ok`) as a sentence.
 */
export const TRANSLATION_REFUSALS = {
  words: {
    permissionDenied: PERMISSION,
    forbidden: PERMISSION,
    // INC-1274 — an ended sign-in is said as ended (the route client told the shell); `signedOut`
    // is the route client's own (`routeFailure`, INC-1304).
    notSignedIn: "session.expired",
    signedOut: "session.expired",
    baseLocked: "admin.translations.error.baseLocked",
    translationFlagged: "admin.translations.error.flaggedApprove",
    notFullyApproved: "admin.translations.error.coverage",
    languagePublished: "admin.translations.error.deletePublished",
    baseLanguage: "admin.translations.error.deleteBase",
    catalogEmpty: GENERIC,
    badValue: GENERIC,
    badLanguage: "admin.translations.error.badLanguage",
    emptyList: GENERIC,
    nameRequired: "admin.categories.error.nameRequired",
    pseudoLanguage: GENERIC,
    required: "post.refusal.required",
    tooLong: "post.refusal.tooLong",
    unknownBatch: GENERIC,
    unknownEntity: GENERIC,
    unknownKey: "admin.translations.error.unknownKey",
    unknownTranslation: "admin.translations.error.unknownTranslation",
    unknownUser: "admin.users.error.unknownUser",
    stepUpRequired: "admin.translations.error.stepUp",
    tooManyRows: FILE_TOO_MANY,
    rateLimited: FILE_TOO_MANY,
    [MACHINE_TRANSLATE_RATE_LIMITED]: "admin.translations.ai.rateLimited",
    fileTooLarge: FILE_REJECTED,
    invalidEncoding: FILE_REJECTED,
    nulByte: FILE_REJECTED,
    badHeader: FILE_SHAPE,
    wrongFile: FILE_SHAPE,
    unknownColumn: FILE_SHAPE,
    duplicateColumn: FILE_SHAPE,
    emptyFile: FILE_EMPTY,
    // INC-1354 — the import and translate routes' own codes for what they said as sentences.
    noFile: FILE_EMPTY,
    languageNotAssigned: "admin.translations.error.scope",
    providerUnavailable: GENERIC,
    providerNoText: GENERIC,
    permission: PERMISSION,
    stepUp: "admin.translations.error.stepUp",
    scope: "admin.translations.error.scope",
    unknownTarget: GENERIC,
    emptyValue: GENERIC,
    writerFailed: GENERIC,
    // INC-1373 — the machine translation switched off (the translate route's `featureOff`).
    featureOff: "admin.translations.error.featureOff",
  },
  sentences: [[/step-up required/i, "admin.translations.error.stepUp"]],
  generic: GENERIC,
} as const satisfies DoorFamily<{
  doors:
    | "admin_save_translation"
    | "admin_set_translation_status"
    | "admin_approve_all_translations"
    | "admin_approve_all_entity_translations"
    | "admin_save_entity_translation"
    | "admin_set_entity_translation_status"
    | "admin_list_entity_translations"
    | "admin_set_key_context"
    | "admin_sync_ui_keys"
    | "admin_export_translations"
    | "admin_import_translations"
    | "admin_undo_import"
    | "admin_machine_translation"
    | "admin_machine_entity_translation"
    | "admin_upsert_language"
    | "admin_set_language_flags"
    | "admin_set_language_order"
    | "admin_set_translator_languages"
    | "admin_language_delete_preview"
    | "admin_delete_language";
  also: {
    forbidden: "route";
    signedOut: "route";
    machineTranslateRateLimited: "route";
    fileTooLarge: "route";
    invalidEncoding: "route";
    nulByte: "route";
    badHeader: "route";
    wrongFile: "route";
    unknownColumn: "route";
    duplicateColumn: "route";
    emptyFile: "route";
    noFile: "route";
    languageNotAssigned: "route";
    providerUnavailable: "route";
    providerNoText: "route";
    permission: "route";
    stepUp: "route";
    scope: "route";
    unknownTarget: "route";
    emptyValue: "route";
    writerFailed: "route";
    featureOff: "route";
  };
}> & {
  words: Readonly<Record<TranslateReason, MessageKey>>;
};

/**
 * A code whose detail changes its words, by the words its code reads and that detail: a
 * translator outside the languages assigned to them (`permissionDenied:language`, told from a
 * plain `permissionDenied`) and a language code of the wrong shape (`badValue:code`).
 */
const TRANSLATION_DETAIL_WORDS: Readonly<Record<string, MessageKey>> = {
  [`${PERMISSION}|language`]: "admin.translations.error.scope",
  [`${GENERIC}|code`]: "admin.translations.error.codeInvalid",
};

/**
 * A translations door's or route's refusal as the key a screen draws, through the one reader;
 * null when the person cancelled the step-up (nothing ran, nothing is said). A screen whose
 * layer holds a code's own words passes the family extended by them (this file is on every
 * page's path, so it names base keys only).
 */
export function translationRefusalKey(
  error: unknown,
  family: RefusalFamily = TRANSLATION_REFUSALS,
): MessageKey | null {
  const read = readRefusal(error, family);
  if (read.silent) return null;
  if (read.branch !== "family" || read.tail === undefined) return read.key;
  return ownValue(TRANSLATION_DETAIL_WORDS, `${read.key}|${read.tail}`) ?? read.key;
}

/**
 * The failure's own text beneath the translated line, only for a failure the reader does not
 * know (a network or shape error): a code, a route word or a sentence the family words is said
 * by its translated line alone, never shown raw.
 */
export function serverMessage(error: unknown): string | null {
  if (readRefusal(error, TRANSLATION_REFUSALS).branch !== "generic") return null;
  // D43 (DEC-464) — the failure's own text goes to the console, never to the words.
  noteFailure("[translations] unmapped failure", error);
  return null;
}

/**
 * U4c — AI TRANSLATION SEAM.
 *
 * The endpoint is the app server's `/api/translate` route (INC-096: new
 * Supabase Edge Functions are rejected by the executor, so the transport moved
 * to the app server; the contract is unchanged). Foundations turn 19: the call
 * goes through `callRoute` (session, deadline, envelope), and a 2xx payload is
 * narrowed by a shape guard.
 *
 * Law F3: this call decides NOTHING. The route re-checks
 * `translations:machine` + scope, and `admin_machine_translation` re-gates
 * again as the single writer.
 */
export interface AiTranslateItem {
  /** U4i ① — the key's context note; see the route for the v2 limitation. */
  context?: string;
  key: string;
  source: string;
  /** Lane LTR-4 — the screens the usage map names for the key (bulk-collect.ts keeps the limits). */
  usedOn?: string[];
}

/** Lane LTR-4 — what the database did with one written text, narrowed to the console's lists. */
export interface PressOutcomeEntry {
  key: string;
  outcome: PressOutcome;
  codes: CheckReason[];
  review: ReviewReason | null;
}

export interface AiTranslateResult {
  done: number;
  /**
   * Foundations turn A1 (INC-885) — null when the route could not read the flags back
   * (`flagRead: "failed"`): unknown, never 0.
   */
  flagged: number | null;
  failed: { key: string; reason: string }[];
  /** Lane LTR-4 — one entry per written text; none when the answer carried no outcomes. */
  outcomes: PressOutcomeEntry[];
  /** Lane LTR-4 — entries of another shape: left out of `outcomes`, counted as unrecorded. */
  unshaped: number;
}

/**
 * The route's own hard cap on one press's items; the caller chunks to this size. The route asks the
 * models for them in chunks of 25 (Stage 2, part 3), four chunks together.
 */
export const AI_CHUNK_SIZE = 100;

/**
 * The translate call's own deadline (a caller's `timeoutMs` wins over the class's 30 s write, DEC-477).
 * One press is up to four translator calls asked together under a 60-second deadline, one review round
 * under 30, then up to 100 writes each followed by a verdict: 150 seconds holds the models' two deadlines
 * and leaves a minute for the writes, which the generic write deadline would cut off while the route
 * is still writing.
 */
export const TRANSLATE_CALL_MS = 150_000;

/** One per-item failure as the route sends it: a key and its reason code. */
function isTranslateFailure(value: unknown): value is { key: string; reason: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "key" in value &&
    typeof value.key === "string" &&
    "reason" in value &&
    typeof value.reason === "string"
  );
}

/** Lane LTR-4 — the answer's outcomes: the entries narrowed, the others counted. */
function pressOutcomesOf(value: unknown): { outcomes: PressOutcomeEntry[]; unshaped: number } {
  if (!Array.isArray(value)) return { outcomes: [], unshaped: 0 };
  const outcomes: PressOutcomeEntry[] = [];
  let unshaped = 0;
  for (const raw of value) {
    const entry = pressOutcomeEntryOf(raw);
    if (entry === null) unshaped += 1;
    else outcomes.push(entry);
  }
  return { outcomes, unshaped };
}

/** Lane LTR-4 — one outcome entry as the route sends it, narrowed; null for another shape. */
function pressOutcomeEntryOf(value: unknown): PressOutcomeEntry | null {
  if (typeof value !== "object" || value === null) return null;
  const entry = value as Record<string, unknown>;
  const { key, outcome, codes, review } = entry;
  if (typeof key !== "string" || typeof outcome !== "string") return null;
  if (!Array.isArray(codes) || !codes.every((code) => typeof code === "string")) return null;
  if (review !== null && typeof review !== "string") return null;
  return {
    key,
    outcome: pressOutcomeOf(outcome),
    codes: codes.map((code: string) => checkReasonOf(code)),
    review: review === null ? null : reviewReasonOf(review),
  };
}

async function askTranslate(body: Record<string, unknown>, timeoutMs: number) {
  const answer = await callRoute("/api/translate", {
    method: "POST",
    json: body,
    auth: "required",
    timeoutMs,
  });
  // F4, INC-1304 — a failure is the route client's one typed failure, with the SERVER's own code;
  // D1 M5a ruling 4 — the route's press dial answers 429: its own key says it.
  if (answer.kind !== "answered" || !answer.ok) {
    const pressed =
      answer.kind === "answered" && answer.status === 429
        ? { ...answer, error: MACHINE_TRANSLATE_RATE_LIMITED }
        : answer;
    const resetsAt = answer.kind === "answered" ? answer.payload?.["resetsAt"] : undefined;
    if (body["again"] !== undefined && pressed !== answer && isInstant(resetsAt))
      throw new AgainWaits(resetsAt);
    throw await routeFailure(pressed);
  }
  return answer.payload;
}

type TranslatePayload = Awaited<ReturnType<typeof askTranslate>>;

function translateResultOf(payload: TranslatePayload): AiTranslateResult {
  const failed = payload !== null && Array.isArray(payload.failed) ? payload.failed : [];
  return {
    done: Number(payload?.done ?? 0),
    flagged:
      payload?.flagRead === "failed" || typeof payload?.flagged !== "number"
        ? null
        : payload.flagged,
    failed: failed.filter(isTranslateFailure),
    ...pressOutcomesOf(payload?.outcomes),
  };
}

async function postTranslate(body: Record<string, unknown>): Promise<AiTranslateResult> {
  return translateResultOf(await askTranslate(body, TRANSLATE_CALL_MS));
}

export async function aiTranslate(input: {
  lang: string;
  items: AiTranslateItem[];
}): Promise<AiTranslateResult> {
  return postTranslate({ scope: "ui", target_lang: input.lang, items: input.items });
}

/**
 * U4j — the DATA scope's AI seam. Same route, same gates; `scope: 'entity'`
 * switches the route's single writer to `admin_machine_entity_translation`.
 * `key` is the reporting handle only (`<type>:<id>:<field>`, `entityRowKey`: two answers of one
 * question are two keys); the writer addresses the row by type/id/field.
 */
declare const NAME_ITEM: unique symbol;

export interface AiEntityItem {
  key: string;
  source: string;
  type: EntityType;
  id: string;
  field: string;
  /** Lane LRT — the name's note: where it stands in the catalogue (name-context.ts). */
  context?: string;
  /**
   * Lane LRT — only the one maker (`entityItemOf`, name-context.ts) makes a name item: the mark
   * exists in the types alone, so an item written by hand does not typecheck.
   */
  readonly [NAME_ITEM]: true;
}

export async function aiTranslateEntities(input: {
  lang: string;
  items: AiEntityItem[];
}): Promise<AiTranslateResult> {
  return postTranslate({ scope: "entity", target_lang: input.lang, items: input.items });
}

/**
 * Lane LRT, item 2 — TRANSLATE AGAIN: the same route with `again`. A text that stands is replaced only
 * by a better one; the texts left as they stand come back with why.
 */
export interface AiAgainResult extends AiTranslateResult {
  left: { key: string; why: AgainLeftWhy }[];
}

/** The hour's presses are spent: the route's own instant says when the next one may be made. */
export class AgainWaits extends Error {
  constructor(readonly until: string) {
    super("translate again: the hour's limit is reached");
    this.name = "AgainWaits";
  }
}

const isInstant = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

/**
 * The call's own deadline: an ordinary press's 150 seconds (`TRANSLATE_CALL_MS`), the comparison round
 * under 30 and the second read of what stands before the writes.
 */
export const TRANSLATE_AGAIN_CALL_MS = 200_000;

export async function aiTranslateAgain(input: {
  lang: string;
  person: boolean;
  work: { scope: "ui"; items: AiTranslateItem[] } | { scope: "entity"; items: AiEntityItem[] };
}): Promise<AiAgainResult> {
  const { scope, items } = input.work;
  const payload = await askTranslate(
    { scope, target_lang: input.lang, items, again: { person: input.person } },
    TRANSLATE_AGAIN_CALL_MS,
  );
  const left: AiAgainResult["left"] = [];
  for (const raw of Array.isArray(payload?.["left"]) ? payload["left"] : []) {
    if (typeof raw !== "object" || raw === null) continue;
    const { key, why } = raw as Record<string, unknown>;
    if (typeof key === "string" && typeof why === "string") left.push({ key, why: leftWhyOf(why) });
  }
  return { ...translateResultOf(payload), left };
}

/**
 * U4j — the PROVIDER's supported target list, for the guided language picker.
 * Served by `GET /api/translate` (see the route's path ruling), gated on
 * `translations:manage`.
 */
export interface ProviderLanguage {
  code: string;
  name: string;
}

function isProviderLanguage(value: unknown): value is ProviderLanguage {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    typeof value.code === "string" &&
    "name" in value &&
    typeof value.name === "string"
  );
}

export async function listProviderLanguages(): Promise<ProviderLanguage[]> {
  const answer = await callRoute("/api/translate", { method: "GET", auth: "required" });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  const languages = answer.payload?.languages;
  // INC-1436 — an answer whose languages are not a list is a failed read, never an empty picker.
  if (!Array.isArray(languages)) throw await routeFailure(answer);
  return languages.filter(isProviderLanguage);
}

/**
 * U4d — ENTITY (DATA) TRANSLATIONS.
 *
 * Same seam discipline as the UI trio: definer RPCs only, every failure
 * thrown. U4j: machine translation is NO LONGER deferred — the AI route's
 * `entity` scope writes through `admin_machine_entity_translation`.
 */

/** C3-UX-2 — attribute LABELS join content translation. */
export type EntityType = "category" | "location" | "attribute";

export interface EntityTranslationRow {
  /**
   * U4j-5 (INC-119b) — THE ROW'S IDENTITY IS THE ENTITY, NEVER THE OPTIONAL
   * TRANSLATION ROW. Universe rows (a language with no `entity_translations`
   * row yet) carry NO translation id; keying on it rendered nothing at all.
   */
  key: string;
  /** The `entity_translations` row id when one exists — nullable by design. */
  translationId: string | null;
  entityType: EntityType;
  entityId: string;
  field: string;
  label: string;
  /**
   * UX-2 item 7 — THE ROW'S STABLE MACHINE IDENTITY, rendered as secondary
   * text under the name: `categories.slug` for a category, `attributes.attr_key`
   * for an attribute. A location has none and answers `null` — six definitions
   * all labelled "Make" are then still told apart at a glance.
   */
  identifier: string | null;
  sourceValue: string | null;
  value: string | null;
  status: TranslationStatus;
  machine: boolean;
  flagged: boolean;
  flagNote: string | null;
  updatedBy: string | null;
  updatedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  /** Lane LTR-2 — who approved the text. */
  mark: TranslationMark;
  /** Lane LTR-2 — the AI's last verdict, narrowed; null when there is none. */
  reasons: TranslationReasons | null;
}

/** The one composite key: `${type}:${id}:${field}`. */
export function entityRowKey(type: EntityType, id: string, field: string): string {
  return `${type}:${id}:${field}`;
}

/** The testid stem for a universe row: `entity-row-<type>-<id>-<field>`. */
export function entityRowSlug(row: {
  entityType: EntityType;
  entityId: string;
  field: string;
}): string {
  return `${row.entityType}-${row.entityId}-${row.field}`;
}

export interface EntityTranslationPage {
  rows: EntityTranslationRow[];
  totalCount: number;
}

/**
 * INC-1141 — the entity list's "after this row" key: the four parts the door
 * orders by (`etype`, `elabel`, `eid`, `efield`), read off the last row of a page.
 */
export interface EntityAfter {
  etype: EntityType;
  elabel: string;
  eid: string;
  efield: string;
}

/** The key that continues a read after `row`. */
export function entityAfterOf(row: EntityTranslationRow): EntityAfter {
  return { etype: row.entityType, elabel: row.label, eid: row.entityId, efield: row.field };
}

export interface EntityTranslationFilters {
  lang: string;
  status?: string;
  /** Lane LTR-2 — who approved; `all` (the default) filters nothing. */
  mark?: MarkFilter;
  search?: string;
  limit?: number;
  offset?: number;
  /** INC-1141 — the rows after this key; the count is then the rows remaining. */
  after?: EntityAfter;
}

export async function listEntityTranslations({
  lang,
  status = "all",
  search = "",
  limit = 25,
  offset = 0,
  after,
  mark = "all",
}: EntityTranslationFilters): Promise<EntityTranslationPage> {
  const { data, error } = await supabase.rpc("admin_list_entity_translations", {
    p_lang: lang,
    p_status: status,
    p_mark: mark,
    p_search: search,
    p_limit: limit,
    p_offset: offset,
    ...(after === undefined ? {} : { p_after: { ...after } }),
  });
  if (error) throw readFailed(error);
  const rows = answeredRows(data, "admin_list_entity_translations");
  const first = rows[0];
  return {
    rows: rows.map((row) => {
      const entityType: EntityType =
        row.entity_type === "category"
          ? "category"
          : row.entity_type === "attribute"
            ? "attribute"
            : "location";
      const entityId = String(row.entity_id);
      const field = String(row.field);
      return {
        key: entityRowKey(entityType, entityId, field),
        // The universe RPC never projects a translation id — it is null by
        // contract, and the writers UPSERT on first save (INC-119b).
        translationId: null,

        entityType,
        entityId,
        field,
        label: row.label,
        // UX-2/7 — null (a location, or an older deployment) renders nothing.
        identifier: row.identifier ?? null,
        sourceValue: row.source_value ?? null,
        value: row.value ?? null,
        status: asStatus(row.status),
        machine: row.machine,
        flagged: row.flagged,
        flagNote: row.flag_note ?? null,
        updatedBy: row.updated_by ?? null,
        updatedAt: row.updated_at ?? null,
        approvedBy: row.approved_by ?? null,
        approvedAt: row.approved_at ?? null,
        ...marksOf(row.approved_kind, row.ai_note, "admin_list_entity_translations"),
      };
    }),

    totalCount: first ? Number(first.total_count) : 0,
  };
}

export async function saveEntityTranslation(input: {
  type: EntityType;
  id: string;
  field: string;
  lang: string;
  value: string;
}): Promise<void> {
  const { data, error } = await supabase.rpc("admin_save_entity_translation", {
    p_type: input.type,
    p_id: input.id,
    p_field: input.field,
    p_lang: input.lang,
    p_value: input.value,
  });
  if (error) throw readFailed(error);
  requireDone("admin_save_entity_translation", data);
}

export async function setEntityTranslationStatus(input: {
  type: EntityType;
  id: string;
  field: string;
  lang: string;
  action: "approve" | "clear";
}): Promise<void> {
  const { data, error } = await supabase.rpc("admin_set_entity_translation_status", {
    p_type: input.type,
    p_id: input.id,
    p_field: input.field,
    p_lang: input.lang,
    p_action: input.action,
  });
  if (error) throw readFailed(error);
  requireDone("admin_set_entity_translation_status", data);
}

/**
 * U4e — TRANSLATION HISTORY (READ ONLY).
 *
 * `admin_list_translation_revisions` is the gated definer read over the
 * append-only revision table; client roles have no direct access to it.
 * There is NO history WRITER: a restore is a plain `saveTranslation` call, so
 * the restore itself is captured as a revision like any other edit.
 */
export interface TranslationRevision {
  id: string;
  action: string;
  prevValue: string | null;
  prevStatus: string | null;
  prevMachine: boolean;
  changedBy: string | null;
  changedByName: string | null;
  changedAt: string;
}

export async function listTranslationRevisions(input: {
  key: string;
  lang: string;
  limit?: number;
}): Promise<TranslationRevision[]> {
  const { data, error } = await supabase.rpc("admin_list_translation_revisions", {
    p_key: input.key,
    p_lang: input.lang,
    p_limit: input.limit ?? 20,
  });
  if (error) throw readFailed(error);
  return answeredRows(data, "admin_list_translation_revisions").map((row) => ({
    id: row.id,
    action: row.action,
    prevValue: row.prev_value ?? null,
    prevStatus: row.prev_status ?? null,
    prevMachine: row.prev_machine,
    changedBy: row.changed_by ?? null,
    changedByName: row.changed_by_name ?? null,
    changedAt: row.changed_at,
  }));
}

/**
 * U4j — the DATA coverage meter. Same universe as
 * `admin_list_entity_translations` (active categories and locations by name,
 * every attribute by label, and every active answer option (`option:<value>`)
 * in every language but Amharic (INC-820)), so the meter and the list can never disagree.
 */
export interface EntityTranslationStats {
  langCode: string;
  total: number;
  approved: number;
  machineCount: number;
  edited: number;
  untranslated: number;
}

export async function listEntityTranslationStats(lang?: string): Promise<EntityTranslationStats[]> {
  const { data, error } = await supabase.rpc("admin_entity_translation_stats", {
    ...(lang ? { p_lang: lang } : {}),
  });
  if (error) throw readFailed(error);
  // INC-119 — one typed mapper per RPC; a renamed or missing column throws.
  return answeredRows(data, "admin_entity_translation_stats").map(mapEntityStatsRow);
}

/**
 * ─────────────── INC-119 — ONE TYPED MAPPER PER RPC ────────────────────────
 *
 * The Data bulk bar rendered "(0)" while `admin_entity_translation_stats`
 * counted 129 untranslated rows: the client collapsed EVERY non-success shape
 * (no row for the language, an error, a pending fetch, a renamed column) into
 * the same legitimate-looking zero. A count that cannot fail is a count that
 * cannot be trusted (law F4 — no phantom success).
 *
 * From here on an RPC response is parsed by exactly ONE mapper that ASSERTS
 * the shape it was promised; anything else throws with the function name and
 * the offending field, and the surface renders an error instead of a zero.
 */
export class RpcShapeError extends Error {
  constructor(fn: string, field: string, value: unknown) {
    super(`[rpc-shape] ${fn}: field "${field}" has unexpected shape (${JSON.stringify(value)})`);
    this.name = "RpcShapeError";
  }
}

function requireRecord(fn: string, row: unknown): Record<string, unknown> {
  if (typeof row !== "object" || row === null || Array.isArray(row)) {
    throw new RpcShapeError(fn, "<row>", row);
  }
  return row as Record<string, unknown>;
}

function requireText(fn: string, row: Record<string, unknown>, field: string): string {
  const value = row[field];
  if (typeof value !== "string" || value === "") throw new RpcShapeError(fn, field, value);
  return value;
}

/** bigint columns arrive as numbers or numeric strings; anything else is a shape bug. */
function requireCount(fn: string, row: Record<string, unknown>, field: string): number {
  const value = row[field];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) {
    return Number(value);
  }
  throw new RpcShapeError(fn, field, value);
}

/** A write door's answer when it has nothing to count (DEC-333): exactly `{ ok: true }`. */
function requireDone(fn: string, data: unknown): void {
  if (requireRecord(fn, data)["ok"] !== true) throw new RpcShapeError(fn, "ok", data);
}

const ENTITY_STATS_FN = "admin_entity_translation_stats";

/** The ONLY parser of an `admin_entity_translation_stats` row. */
export function mapEntityStatsRow(row: unknown): EntityTranslationStats {
  const record = requireRecord(ENTITY_STATS_FN, row);
  return {
    langCode: requireText(ENTITY_STATS_FN, record, "lang_code"),
    total: requireCount(ENTITY_STATS_FN, record, "total"),
    approved: requireCount(ENTITY_STATS_FN, record, "approved"),
    machineCount: requireCount(ENTITY_STATS_FN, record, "machine_count"),
    edited: requireCount(ENTITY_STATS_FN, record, "edited"),
    untranslated: requireCount(ENTITY_STATS_FN, record, "untranslated"),
  };
}

/**
 * Pick the row that belongs to `lang` — never `[0]`. The RPC returns EVERY
 * non-base language when `p_lang` is omitted or ignored, so an index read is a
 * silent wrong-language (or wrong-count) answer. `undefined` means the server
 * has no row for that language, which is NOT zero work — the callers render it
 * as an unknown count, never as "(0)".
 */
export function pickEntityStats(
  rows: EntityTranslationStats[] | undefined,
  lang: string,
): EntityTranslationStats | undefined {
  return (rows ?? []).find((row) => row.langCode === lang);
}

/**
 * INC-119 self-test. Pure, dependency-free, and asserted by TR-24 so a mapper
 * that stops matching the SQL contract fails a test instead of a walk.
 */
export function translationMapperSelfTest(): string {
  const wire = {
    lang_code: "zz",
    total: 129,
    approved: "1",
    machine_count: 2,
    edited: 0,
    untranslated: "126",
  };
  const mapped = mapEntityStatsRow(wire);
  if (mapped.untranslated !== 126 || mapped.total !== 129 || mapped.langCode !== "zz") {
    throw new Error(`[rpc-shape] self-test mapped the wire row wrong: ${JSON.stringify(mapped)}`);
  }
  let threw = false;
  try {
    mapEntityStatsRow({ ...wire, untranslated: null });
  } catch (error) {
    threw = error instanceof RpcShapeError;
  }
  if (!threw) throw new Error("[rpc-shape] self-test: a missing count did not throw");
  if (pickEntityStats([mapped], "zz")?.untranslated !== 126) {
    throw new Error("[rpc-shape] self-test: pickEntityStats did not match by language");
  }
  if (pickEntityStats([mapped], "ti") !== undefined) {
    throw new Error("[rpc-shape] self-test: pickEntityStats returned a foreign language");
  }
  return "ok";
}

/* ===================== U4i — CONTEXT · IMPORT · PSEUDO ===================== */

/**
 * U4i ① — the key's translator note. Stored ONCE, on the base-language row of
 * the key, and returned on every language's row by `admin_list_translations`,
 * so a note written while reviewing Amharic is visible to the Tigrinya
 * translator too. Gated `translations:manage` server-side (F3).
 */
export async function setKeyContext(input: { key: string; context: string }): Promise<void> {
  const { data, error } = await supabase.rpc("admin_set_key_context", {
    p_key: input.key,
    p_context: input.context,
  });
  if (error) throw readFailed(error);
  requireDone("admin_set_key_context", data);
}

/**
 * U4i ⑤ — IMPORT. The parsed rows go to `admin_import_translations`, which
 * loops `admin_save_translation`: identical gates, placeholder validation,
 * status `edited` (NEVER approved), revision capture and audit per row. The
 * summary is the SERVER's count (F4) — the client never estimates it.
 */
export interface ImportResult {
  imported: number;
  flagged: number;
  /**
   * U4i-6 (b) — INC-124. The SERVER's no-op count: rows whose value already
   * equals the stored one under one normalization are not written at all, so
   * an approved row survives a round-trip. The client comparator is advisory.
   */
  unchanged: number;
  skipped: number;
  /**
   * U4i-7 — INC-125. The run's BATCH ID. Every revision the import captured
   * carries it, so the whole run can be taken back while nothing has touched
   * the rows since. Empty when the server wrote nothing to take back.
   */
  batchId: string | null;
}

/**
 * IMPORT-GATE PART C — the file goes to the ROUTE, never to the RPC. The
 * browser does not parse and does not judge: it posts the bytes the operator
 * chose to `/api/admin/translations/import`, which runs the one gate and then
 * `admin_import_translations`. The counts rendered are the SERVER's (F4).
 */
export const TRANSLATIONS_IMPORT_PATH = "/api/admin/translations/import";

/** The code a code-less import answer stands for, by its status (the console's words for it). */
const IMPORT_STATUS_CODES: Readonly<Record<string, string>> = {
  "401": NOT_SIGNED_IN,
  "403": "permissionDenied",
  "428": "step-up required",
};

/**
 * The route's named refusals, spoken as the messages this console maps (F4).
 * Foundations turn 12 — a named code is returned as itself whenever one came,
 * with its detail (`permissionDenied:language` reaches the scope key, F1-3);
 * the status is read only when none did. INC-1304 — the failure is the route
 * client's one typed failure (`routeFailure`).
 */
function importAnswer(answer: RouteAnswer): RouteAnswer {
  if (answer.kind !== "answered" || answer.error !== null) return answer;
  const code = ownValue(IMPORT_STATUS_CODES, String(answer.status));
  return code === undefined ? answer : { ...answer, error: code };
}

async function postImport(body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const answer = await callRoute(TRANSLATIONS_IMPORT_PATH, { json: body });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(importAnswer(answer));
  return answer.payload ?? {};
}

export async function importTranslations(input: {
  lang: string;
  /** The file's own bytes, as text: CSV or XLIFF 1.2. The server reads it. */
  text: string;
}): Promise<ImportResult> {
  const payload = await postImport({ mode: "commit", lang: input.lang, strings: input.text });
  const fn = "admin_import_translations";
  return {
    imported: requireCount(fn, payload, "imported"),
    flagged: requireCount(fn, payload, "flagged"),
    unchanged: requireCount(fn, payload, "unchanged"),
    skipped: requireCount(fn, payload, "skipped"),
    batchId: typeof payload["batch_id"] === "string" ? payload["batch_id"] : null,
  };
}

/**
 * U4i-7 — UNDO AN IMPORT (INC-125). `admin_undo_import` re-runs the gates
 * (`translations:manage` + step-up), restores every row that STILL holds
 * exactly what the import wrote — value, status and machine flag, so a row
 * approved before the import is approved again — and COUNTS the rest as
 * conflicted, leaving them untouched. Later work is never overwritten.
 */
export interface UndoImportResult {
  restored: number;
  conflicted: number;
}

export async function undoImport(input: {
  /**
   * The batch's own language. Undo carries it so the take-back walks EXACTLY
   * the door the import walked — same scope check, same meter, same audit line
   * — rather than a quieter side entrance.
   */
  lang: string;
  batchId: string;
}): Promise<UndoImportResult> {
  // The same gated door as the import: metered, audited, gates re-run in the
  // RPC. `admin_undo_import` keeps its EXECUTE grant — the route is the caller.
  const payload = await postImport({ mode: "undo", lang: input.lang, batchId: input.batchId });
  const fn = "admin_undo_import";
  return {
    restored: requireCount(fn, payload, "restored"),
    conflicted: requireCount(fn, payload, "conflicted"),
  };
}

/**
 * U4i ⑦ — the pseudo-localization target. Created idempotently and left
 * admin-only; `admin_set_language_flags` REFUSES to publish this code by rule
 * (migration 20260901234603), so the server is the authority, not this call.
 */
export async function ensurePseudoLanguage(): Promise<void> {
  await upsertLanguage({
    code: PSEUDO_LANG,
    nameEn: PSEUDO_LANG_NAME_EN,
    nameNative: PSEUDO_LANG_NAME_NATIVE,
    rtl: false,
  });
  await setLanguageFlags({ code: PSEUDO_LANG, enabledAdmin: true, enabledPublic: false });
}

/**
 * U4i ⑦ — write one pseudo row. `admin_machine_translation` is the same writer
 * the AI route uses: rows land `machine`, unapproved, placeholder-validated.
 * Pseudo output is therefore reviewable and revertible like any machine row.
 */
export async function writePseudoRow(input: { key: string; value: string }): Promise<void> {
  const { data, error } = await supabase.rpc("admin_machine_translation", {
    p_key: input.key,
    p_lang: PSEUDO_LANG,
    p_value: input.value,
  });
  if (error) throw readFailed(error);
  requireDone("admin_machine_translation", data);
}

/* ===================== U4i-4 — EXPORT-ALL · LANGUAGE DELETION ============== */

/**
 * U4i-4 (a) — EXPORT IS CATALOG-SCOPED (INC-123).
 *
 * The walk exported 25 rows because the bar serialised the rows the console
 * happened to be holding — one PAGE. An export of "the catalog" that silently
 * means "the page" is a phantom success (F4). The exporter therefore reads the
 * whole language, page after page, until it is exhausted. The current
 * search/status chips are deliberately NOT applied: an export is the whole
 * language + scope, always.
 *
 * C2-UI-FIX-5 / INC-141 — every row the language owns, orphaned or not.
 *
 * Bundle 11 turn C6 (INC-568, INC-452's class) — the pages are asked for by KEY,
 * never by position. The export used to page the console's list by offset, so
 * another writer adding or removing a row in the language between two pages
 * repeated or dropped a row of the file (CI: 2,252 rows exported where 2,251
 * stood). It now reads `admin_export_translations` through `readAllPages`: each
 * next page comes after the last key it already has, so a row that was there
 * throughout is in the file exactly once.
 */
export const EXPORT_PAGE_SIZE = PAGE_ROWS;

export type TranslationPageFetcher = (
  after: string | null,
  limit: number,
) => PromiseLike<{ data: TranslationRow[] | null; error: unknown }>;

async function readExportPage(
  lang: string,
  after: string | null,
  limit: number,
): Promise<{ data: TranslationRow[] | null; error: unknown }> {
  const { data, error } = await supabase.rpc("admin_export_translations", {
    p_lang: lang,
    ...(after === null ? {} : { p_after: after }),
    p_limit: limit,
  });
  return { data: data ? data.map(translationRowOf) : null, error };
}

export async function fetchAllTranslationRows(
  lang: string,
  fetchPage?: TranslationPageFetcher,
): Promise<TranslationRow[]> {
  const read: TranslationPageFetcher =
    fetchPage ?? ((after, limit) => readExportPage(lang, after, limit));
  return readAllPages(read, (row) => row.key, EXPORT_PAGE_SIZE);
}

/** `<lang>-<scope>-<yyyymmdd>.csv|.xlf` — the language, the scope, the day. */
export function exportFilename(
  lang: string,
  scope: string,
  format: "csv" | "xliff",
  now: Date = new Date(),
): string {
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  return `${lang}-${scope}-${stamp}.${format === "xliff" ? "xlf" : "csv"}`;
}

/**
 * U4i-4 (b) — LANGUAGE DELETION IS DESTRUCTIVE (INC-123).
 *
 * `admin_delete_language` re-gates manage + step-up, REFUSES the base language
 * and any published one (unpublish first), then cascades in one transaction and
 * writes ONE audit entry carrying the per-table counts it returns. The preview
 * reader gives the confirm dialog the same four counts BEFORE anything happens.
 */
export interface LanguageDeleteCounts {
  assignments: number;
  uiRows: number;
  entityRows: number;
  revisions: number;
}

function mapDeleteCounts(fn: string, payload: unknown): LanguageDeleteCounts {
  const record = requireRecord(fn, payload);
  return {
    assignments: requireCount(fn, record, "assignments"),
    uiRows: requireCount(fn, record, "ui_rows"),
    entityRows: requireCount(fn, record, "entity_rows"),
    revisions: requireCount(fn, record, "revisions"),
  };
}

export async function languageDeletePreview(code: string): Promise<LanguageDeleteCounts> {
  const { data, error } = await supabase.rpc("admin_language_delete_preview", { p_code: code });
  if (error) throw readFailed(error);
  return mapDeleteCounts("admin_language_delete_preview", data);
}

export async function deleteLanguage(code: string): Promise<LanguageDeleteCounts> {
  const { data, error } = await supabase.rpc("admin_delete_language", { p_code: code });
  if (error) throw readFailed(error);
  return mapDeleteCounts("admin_delete_language", data);
}

export type TranslatorScope = { eligible: boolean; languages: string[] };

function isTranslatorScope(value: unknown): value is TranslatorScope {
  if (value === null || typeof value !== "object") return false;
  const row = value as { eligible?: unknown; languages?: unknown };
  return (
    typeof row.eligible === "boolean" &&
    Array.isArray(row.languages) &&
    row.languages.every((code) => typeof code === "string")
  );
}

/**
 * INC-1567 (b) — the translator card's one gated read, `admin_get_translator_scope`, moved here from the card
 * (a component calls no door itself, DW-9). Law F4: an errored check is an error, never "no permission".
 */
export async function fetchTranslatorScope(userId: string): Promise<TranslatorScope> {
  const { data, error } = await supabase.rpc("admin_get_translator_scope", { p_target: userId });
  if (error) throw readFailed(error);
  const row: unknown = Array.isArray(data) ? data[0] : data;
  // INC-1436 — the door answers one row (eligible, languages); anything else is a failed read, never "not eligible".
  if (!isTranslatorScope(row))
    throw new ReaderError({
      class: "malformed",
      message: "admin_get_translator_scope: answer out of shape",
    });
  return { eligible: row.eligible, languages: row.languages };
}
