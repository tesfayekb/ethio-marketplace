import type { Json } from "@/integrations/supabase/types";
import type { MessageKey } from "@/i18n/types";
import type { DoorFamily } from "@/lib/door-family";
import { readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

import { TRANSLATION_REFUSALS } from "./translations-service";

/**
 * Lane LTR-1 (ACT-037) — A LANGUAGE'S KIT: the terms the AI must use, the words it must keep and
 * the style guide it writes by. Three doors on the door shell
 * (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql):
 *  - `admin_translation_kit(p_lang)` (:468) answers `{ guide, terms }`: every entry of the language
 *    and of every language (`lang_code` null, :484), active and retired;
 *  - `admin_set_translation_term(p_lang, p_item)` (:335) adds (no id), changes, retires or restores
 *    one entry and answers `{ ok, id, result: added | changed | unchanged }`; an every-language
 *    entry is called with no language, and only a keep word may be one (`translation_kit_language`,
 *    :116); the core (:146) reads kind and source on every call, so each write sends the whole entry;
 *  - `admin_set_translation_style(p_lang, p_guide)` (:429) writes one guide; an empty guide removes it.
 * Every failure is thrown typed (`readFailed`), never swallowed. This module is the kit panel's alone,
 * so the page's first paint never carries it.
 */

/** The doors' own limits, held once (each cites the line that enforces it). */
export const KIT_LIMITS = {
  /** translation_term_put_core :197 — `char_length(v_source) > 120` is tooLong:source. */
  source: 120,
  /** translation_term_put_core :214 — `char_length(v_target) > 200` is tooLong:target. */
  target: 200,
  /** translation_term_put_core :228 — `char_length(v_note) > 300` is tooLong:note. */
  note: 300,
  /** admin_set_translation_style :445 — a guide above 4000 characters is tooLong:guide. */
  guide: 4000,
  /** admin_import_translation_terms :385 — `jsonb_array_length(p_items) > 2000` is tooManyRows. */
  importRows: 2000,
} as const;

export type KitKind = "term" | "keep";

export type KitEntry = {
  id: string;
  /** null: the entry holds for every language (a keep word only). */
  langCode: string | null;
  kind: KitKind;
  source: string;
  target: string | null;
  note: string | null;
  active: boolean;
  updatedAt: string;
};

export type Kit = { guide: string | null; entries: KitEntry[] };

export type KitWriteResult = "added" | "changed" | "unchanged";

/** The kit's doors in the console's words; the kit's own codes in the admin layer. */
export const KIT_REFUSALS = {
  ...TRANSLATION_REFUSALS,
  words: {
    badLanguage: TRANSLATION_REFUSALS.words.badLanguage,
    baseLocked: TRANSLATION_REFUSALS.words.baseLocked,
    required: TRANSLATION_REFUSALS.words.required,
    tooLong: TRANSLATION_REFUSALS.words.tooLong,
    badValue: "admin.translations.kit.error.badValue",
    permissionDenied: TRANSLATION_REFUSALS.words.permissionDenied,
    notSignedIn: TRANSLATION_REFUSALS.words.notSignedIn,
    stepUpRequired: TRANSLATION_REFUSALS.words.stepUpRequired,
    rateLimited: TRANSLATION_REFUSALS.words.rateLimited,
    termExists: "admin.translations.kit.error.termExists",
    unknownTerm: "admin.translations.kit.error.unknownTerm",
    tooManyRows: "admin.translations.kit.error.tooManyRows",
  },
} as const satisfies DoorFamily<{
  doors:
    | "admin_translation_kit"
    | "admin_set_translation_term"
    | "admin_set_translation_style"
    | "admin_import_translation_terms";
}>;

function recordOf(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function textOrNull(value: unknown): string | null | undefined {
  if (value === null) return null;
  return typeof value === "string" ? value : undefined;
}

function entryOf(value: unknown): KitEntry | null {
  const row = recordOf(value);
  if (row === null) return null;
  const id = row["id"];
  const kind = row["kind"];
  const source = row["source"];
  const active = row["active"];
  const updatedAt = row["updated_at"];
  const langCode = textOrNull(row["lang_code"]);
  const target = textOrNull(row["target"]);
  const note = textOrNull(row["note"]);
  if (
    typeof id !== "string" ||
    (kind !== "term" && kind !== "keep") ||
    typeof source !== "string" ||
    typeof active !== "boolean" ||
    typeof updatedAt !== "string" ||
    langCode === undefined ||
    target === undefined ||
    note === undefined
  )
    return null;
  return { id, langCode, kind, source, target, note, active, updatedAt };
}

/** The reader's answer, or a typed failure for an answer of another shape (never an empty kit). */
export function kitOf(data: unknown): Kit {
  const answer = recordOf(data);
  const guide = answer === null ? undefined : textOrNull(answer["guide"]);
  const terms = answer?.["terms"];
  if (guide === undefined || !Array.isArray(terms))
    throw readFailed(new Error("admin_translation_kit: unexpected answer"));
  const entries = terms.map(entryOf);
  if (entries.some((entry) => entry === null))
    throw readFailed(new Error("admin_translation_kit: unexpected entry"));
  return { guide, entries: entries.filter((entry): entry is KitEntry => entry !== null) };
}

export async function readKit(lang: string): Promise<Kit> {
  const { data, error } = await rpc("admin_translation_kit", { p_lang: lang });
  if (error) throw readFailed(error);
  return kitOf(data);
}

export type KitEntryInput = {
  /** null for an every-language keep word. */
  lang: string | null;
  kind: KitKind;
  source: string;
  target: string | null;
  note: string | null;
};

function resultOf(data: unknown): KitWriteResult {
  const answer = recordOf(data);
  if (answer?.["ok"] !== true || typeof answer["id"] !== "string")
    throw readFailed(new Error("admin_set_translation_term: unexpected answer"));
  const result = answer["result"];
  if (result === "added" || result === "changed" || result === "unchanged") return result;
  throw readFailed(new Error("admin_set_translation_term: unexpected answer"));
}

async function putTerm(
  lang: string | null,
  item: { [key: string]: Json },
): Promise<KitWriteResult> {
  const { data, error } = await rpc("admin_set_translation_term", {
    p_lang: lang,
    p_item: item,
  });
  if (error) throw readFailed(error);
  return resultOf(data);
}

function itemOf(input: KitEntryInput): { [key: string]: Json } {
  return {
    kind: input.kind,
    source: input.source,
    target: input.kind === "term" ? input.target : null,
    note: input.note,
  };
}

/** Add: no id; the door refuses an active entry of the same source as termExists. */
export function addKitEntry(input: KitEntryInput): Promise<KitWriteResult> {
  return putTerm(input.lang, itemOf(input));
}

/** Change: the entry's id with its source, target and note; its kind and language never change. */
export function changeKitEntry(id: string, input: KitEntryInput): Promise<KitWriteResult> {
  return putTerm(input.lang, { id, ...itemOf(input) });
}

/** Retire (false) or restore (true): the id with the entry as it stands and the new state. */
export function setKitEntryActive(entry: KitEntry, active: boolean): Promise<KitWriteResult> {
  return putTerm(entry.langCode, {
    id: entry.id,
    kind: entry.kind,
    source: entry.source,
    target: entry.kind === "term" ? entry.target : null,
    note: entry.note,
    active,
  });
}

/** The guide; an empty guide removes the language's guide (the door's rule). */
export async function setKitGuide(lang: string, guide: string): Promise<void> {
  const { data, error } = await rpc("admin_set_translation_style", {
    p_lang: lang,
    p_guide: guide,
  });
  if (error) throw readFailed(error);
  if (recordOf(data)?.["ok"] !== true)
    throw readFailed(new Error("admin_set_translation_style: unexpected answer"));
}

/**
 * Lane LTI (ACT-038) — THE FILE IMPORT: `admin_import_translation_terms(p_lang, p_items)` (:361)
 * writes every entry on its own; an entry the core refuses is not written and is listed by its
 * place (counted from one in the order sent) with its code and detail, the first fifty of them;
 * it answers `{ ok, added, changed, unchanged, refused, refusedCount }`. There is no preview.
 */
export type KitImportEntry = { kind: string; source: string; target: string; note: string };

export type KitImportRefusal = { place: number; code: string; detail: string | null };

export type KitImportResult = {
  added: number;
  changed: number;
  unchanged: number;
  refused: KitImportRefusal[];
  refusedCount: number;
};

function countOf(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : null;
}

function importRefusalOf(value: unknown): KitImportRefusal | null {
  const row = recordOf(value);
  if (row === null) return null;
  const place = countOf(row["place"]);
  const code = row["code"];
  const detail = row["detail"] === undefined ? null : row["detail"];
  if (place === null || place < 1 || typeof code !== "string") return null;
  if (detail !== null && typeof detail !== "string") return null;
  return { place, code, detail };
}

/** The import's answer, or a typed failure for an answer of another shape. */
export function kitImportOf(data: unknown): KitImportResult {
  const fail = () => readFailed(new Error("admin_import_translation_terms: unexpected answer"));
  const answer = recordOf(data);
  if (answer?.["ok"] !== true) throw fail();
  const added = countOf(answer["added"]);
  const changed = countOf(answer["changed"]);
  const unchanged = countOf(answer["unchanged"]);
  const refusedCount = countOf(answer["refusedCount"]);
  const listed = answer["refused"];
  if (
    added === null ||
    changed === null ||
    unchanged === null ||
    refusedCount === null ||
    !Array.isArray(listed)
  )
    throw fail();
  const refused = listed.map(importRefusalOf);
  if (refused.some((row) => row === null) || refused.length > refusedCount) throw fail();
  return {
    added,
    changed,
    unchanged,
    refused: refused.filter((row): row is KitImportRefusal => row !== null),
    refusedCount,
  };
}

/** One call: the page's language and every entry with its four fields, as the file holds them. */
export async function importKitEntries(
  lang: string,
  entries: readonly KitImportEntry[],
): Promise<KitImportResult> {
  const { data, error } = await rpc("admin_import_translation_terms", {
    p_lang: lang,
    p_items: entries.map((entry) => ({
      kind: entry.kind,
      source: entry.source,
      target: entry.target,
      note: entry.note,
    })),
  });
  if (error) throw readFailed(error);
  return kitImportOf(data);
}

/** A refused entry's reason, a short phrase after "Entry N:"; `limit` for the length codes. */
export type KitRowReason = { key: MessageKey; limit?: number };

/** One mapping over the core's code and detail (:172 to :322); anything else is the general phrase. */
export function kitRowReason(code: string, detail: string | null): KitRowReason {
  if (code === "required" && detail === "source")
    return { key: "admin.translations.kit.import.reason.required.source" };
  if (code === "required" && detail === "target")
    return { key: "admin.translations.kit.import.reason.required.target" };
  if (code === "tooLong" && detail === "source")
    return { key: "admin.translations.kit.import.reason.tooLong.source", limit: KIT_LIMITS.source };
  if (code === "tooLong" && detail === "target")
    return { key: "admin.translations.kit.import.reason.tooLong.target", limit: KIT_LIMITS.target };
  if (code === "tooLong" && detail === "note")
    return { key: "admin.translations.kit.import.reason.tooLong.note", limit: KIT_LIMITS.note };
  if (code === "badValue" && detail === "kind")
    return { key: "admin.translations.kit.import.reason.badKind" };
  // From a file, a source the core refuses as a value is one that runs over more than one line.
  if (code === "badValue" && detail === "source")
    return { key: "admin.translations.kit.import.reason.sourceBreak" };
  // A target the core refuses as a value is a keep word that carries a translation.
  if (code === "badValue" && detail === "target")
    return { key: "admin.translations.kit.import.reason.keepTarget" };
  // This door changes an entry of the same kind, so termExists names one of the other kind.
  if (code === "termExists") return { key: "admin.translations.kit.import.reason.termExists" };
  if (code === "tooManyRows") return { key: "admin.translations.kit.import.reason.listFull" };
  return { key: "admin.translations.kit.import.reason.badRow" };
}
