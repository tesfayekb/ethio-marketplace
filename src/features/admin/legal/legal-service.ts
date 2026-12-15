import type { MessageKey } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { ownValue } from "@/lib/own-key";
import type { LegalFacts } from "@/features/legal/legal-markdown";
import type { DoorFamily } from "@/lib/door-family";
import { readRefusal } from "@/lib/refusal";
import { readFailed } from "@/lib/reader-failure";
import { parseLegalVersion } from "@/features/legal/legal-reader";
import { SCRATCH_KIND } from "@/features/legal/legal-kinds";
import { isCountryCode } from "@/lib/locale";
import { saveBlobAs } from "@/lib/save-file";

export const LEGAL_KINDS = ["terms", "privacy", "publishing"] as const;
export type MissingLegalLanguage = { code: string; name_en: string };
export type LegalVersion = {
  version_id: string;
  version: number;
  status: "draft" | "published";
  label: string;
  material: boolean | null;
  effective_at: string | null;
  published_at: string | null;
  published_by_name?: string | null;
  acceptances?: number;
  signed_in_unaccepted?: number | null;
  created_at: string;
  languages: string[];
  missing_languages: MissingLegalLanguage[];
};
export type LegalReview = {
  at: string;
  kind: "publish" | "review";
  by_name: string | null;
  note: string | null;
  due_at: string | null;
};
export type LegalDocument = {
  document_id: string;
  kind: string;
  country_code: string | null;
  review: LegalReview | null;
  versions: LegalVersion[];
};
export type LegalVersionDetail = Omit<LegalVersion, "languages"> & {
  document_id: string;
  kind: string;
  country_code: string | null;
  body_en: string;
  body_am: string;
  texts: Record<string, string>;
  changelog: string;
  settings_snapshot: LegalFacts | null;
};
export const FACT_KEYS = [
  "operator_name",
  "operator_details",
  "operator_address",
  "legal_email",
  "privacy_email",
  "security_email",
  "legal_phone",
  "governing_law",
  "copyright_agent",
  "liability_limit_usd",
  "notice_days",
  "response_days",
  "response_extra_days",
  "listed_ad_keep_months",
  "deleted_ad_keep_months",
  "dispute_keep_years",
  "account_keep_months",
  "technical_keep_months",
  "message_keep_months",
  "sold_visible_days",
  "appeal_months",
  "claims_limit_months",
  "talk_first_days",
  "complaint_ack_days",
  "review_months",
] as const;
export type FactKey = (typeof FACT_KEYS)[number];
export type LegalSettings = LegalFacts & { notice_days: number };
export type DraftInput = {
  kind: string;
  country: string | null;
  label: string;
  body_en: string;
  body_am: string;
  texts: Record<string, string>;
  changelog: string;
};
export type DraftResult = { document_id: string; version_id: string; version: number };
export type LegalHistoryRow = {
  version_id: string;
  kind: string;
  country_code: string | null;
  version: number;
  label?: string;
  accepted_at?: string;
  language?: string;
  method?: string;
  adult_confirmed?: boolean;
  data_consent?: boolean;
  sent_at?: string;
  status?: string;
};
export type LegalHistory = { acceptances: LegalHistoryRow[]; notices: LegalHistoryRow[] };

export function validDocument(kind: string, country?: string): boolean {
  return (
    ((LEGAL_KINDS as readonly string[]).includes(kind) || SCRATCH_KIND.test(kind)) &&
    (country === undefined || isCountryCode(country))
  );
}
export function kindKey(kind: string): MessageKey | null {
  const keys: Record<string, MessageKey> = {
    terms: "legal.kind.terms",
    privacy: "legal.kind.privacy",
    publishing: "legal.kind.publishing",
  };
  return ownValue(keys, kind) ?? null;
}
/**
 * The legal family's own words for its doors' codes (DEC-333, F1-3); every other refusal (a gate
 * code, a sentence, a failure) reads as the family's generic.
 */
export const LEGAL_REFUSALS = {
  words: {
    required: "post.refusal.required",
    labelRequired: "admin.legal.error.labelRequired",
    labelTaken: "admin.legal.error.labelTaken",
    bothLanguages: "admin.legal.error.bothLanguages",
    changelogRequired: "admin.legal.error.changelogRequired",
    noticeTooShort: "admin.legal.error.noticeTooShort",
    notDraft: "admin.legal.error.notDraft",
    unknownFact: "admin.legal.error.unknownFact",
    factMissing: "admin.legal.error.factMissing",
    nothingToReview: "admin.legal.error.nothingToReview",
    translationExists: "admin.legal.error.translationExists",
    badLanguage: "admin.legal.error.badLanguage",
    // INC-1280 (10a-2, D45) — `{max}` is filled by the screen from its own limit, never the door's text.
    tooLong: "admin.legal.error.tooLong",
    badValue: "post.refusal.badValue",
    notPublished: "admin.legal.error.notPublished",
    unknownVersion: "admin.legal.error.unknownVersion",
    unknownUser: "admin.users.error.unknownUser",
  },
  generic: "admin.legal.error.generic",
} as const satisfies DoorFamily<{
  doors:
    | "admin_save_legal_draft"
    | "admin_discard_legal_draft"
    | "admin_publish_legal_version"
    | "admin_add_legal_translation"
    | "admin_mark_legal_reviewed"
    | "admin_set_legal_settings"
    | "admin_legal_version"
    | "admin_user_legal_history"
    | "admin_export_legal_acceptances";
  also: { required: "formGate" };
}>;
/**
 * A legal door's refusal as the key a screen draws, through the one reader; null when the person
 * cancelled the step-up (nothing ran, nothing is said).
 */
export function legalRefusalKey(error: unknown): MessageKey | null {
  const read = readRefusal(error, LEGAL_REFUSALS);
  return read.silent ? null : read.key;
}
/** The detail a refusal carries (the fact a publish refusal names), or "". */
export function legalRefusalName(error: unknown): string {
  return readRefusal(error, LEGAL_REFUSALS).tail?.trim() ?? "";
}
function objectOf(data: unknown, door: string): Record<string, unknown> {
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error(`${door}: invalid answer`);
  return data as Record<string, unknown>;
}
function checkMissingLanguages(value: unknown, door: string): void {
  if (
    !Array.isArray(value) ||
    !value.every(
      (item: unknown) =>
        item !== null &&
        typeof item === "object" &&
        !Array.isArray(item) &&
        typeof (item as Record<string, unknown>).code === "string" &&
        typeof (item as Record<string, unknown>).name_en === "string",
    )
  )
    throw new Error(`${door}: invalid missing_languages`);
}
export async function listLegalDocuments(): Promise<LegalDocument[]> {
  const { data, error } = await supabase.rpc("admin_legal_documents");
  if (error) throw readFailed(error);
  if (!Array.isArray(data)) throw new Error("admin_legal_documents: invalid answer");
  for (const raw of data) {
    const row = objectOf(raw, "admin_legal_documents");
    if (
      typeof row.kind !== "string" ||
      typeof row.document_id !== "string" ||
      !Array.isArray(row.versions)
    )
      throw new Error("admin_legal_documents: invalid document");
    for (const rawVersion of row.versions) {
      const version = objectOf(rawVersion, "admin_legal_documents");
      if (
        !Array.isArray(version.languages) ||
        !version.languages.every((code: unknown) => typeof code === "string")
      )
        throw new Error("admin_legal_documents: invalid languages");
      checkMissingLanguages(version.missing_languages, "admin_legal_documents");
    }
  }
  return data as unknown as LegalDocument[];
}
export type BaseLanguage = { code: string; name_en: string; name_native: string };
function isBaseLanguage(item: unknown): item is BaseLanguage {
  if (item === null || typeof item !== "object" || Array.isArray(item)) return false;
  const row = item as Record<string, unknown>;
  return (
    typeof row.code === "string" &&
    typeof row.name_en === "string" &&
    typeof row.name_native === "string"
  );
}
/** F1-1 (INC-850, DEC-333): the enabled admin languages a legal draft may take beyond the base
 *  pair — the door's own list behind door_context(staff-reader, legal, edit), never the whole
 *  languages console. */
export async function listBaseLanguages(): Promise<BaseLanguage[]> {
  const { data, error } = await supabase.rpc("base_languages");
  if (error) throw readFailed(error);
  if (!Array.isArray(data) || !data.every(isBaseLanguage))
    throw new Error("base_languages: invalid answer");
  return data;
}
export async function getLegalSettings(): Promise<LegalSettings> {
  const { data, error } = await supabase.rpc("admin_legal_settings");
  if (error) throw readFailed(error);
  const row = objectOf(data, "admin_legal_settings");
  if (typeof row.notice_days !== "number")
    throw new Error("admin_legal_settings: invalid notice period");
  return row as LegalSettings;
}
export async function getLegalVersion(id: string): Promise<LegalVersionDetail> {
  const { data, error } = await supabase.rpc("admin_legal_version", { p_version_id: id });
  if (error) throw readFailed(error);
  const row = objectOf(data, "admin_legal_version");
  if (
    typeof row.version_id !== "string" ||
    typeof row.version !== "number" ||
    typeof row.kind !== "string"
  )
    throw new Error("admin_legal_version: invalid version");
  parseLegalVersion(row, "admin_legal_version");
  checkMissingLanguages(row.missing_languages, "admin_legal_version");
  return row as LegalVersionDetail;
}
export async function saveLegalDraft(input: DraftInput): Promise<DraftResult> {
  const { data, error } = await supabase.rpc("admin_save_legal_draft", {
    p_kind: input.kind,
    p_country: input.country as string,
    p_label: input.label,
    p_body_en: input.body_en,
    p_body_am: input.body_am,
    p_changelog: input.changelog,
    p_texts: Object.fromEntries(Object.entries(input.texts).filter(([, body]) => body.trim())),
  });
  if (error) throw readFailed(error);
  const row = objectOf(data, "admin_save_legal_draft");
  if (typeof row.version_id !== "string" || typeof row.version !== "number")
    throw new Error("admin_save_legal_draft: invalid result");
  return row as DraftResult;
}
export async function addLegalTranslation(
  versionId: string,
  language: string,
  body: string,
): Promise<void> {
  const { error } = await supabase.rpc("admin_add_legal_translation", {
    p_version_id: versionId,
    p_language: language,
    p_body: body,
  });
  if (error) throw readFailed(error);
}
export async function discardLegalDraft(id: string): Promise<void> {
  const { error } = await supabase.rpc("admin_discard_legal_draft", { p_version_id: id });
  if (error) throw readFailed(error);
}
export async function publishLegalVersion(input: {
  id: string;
  material: boolean;
  effective_at?: string;
}): Promise<void> {
  const { error } = await supabase.rpc("admin_publish_legal_version", {
    p_version_id: input.id,
    p_material: input.material,
    ...(input.effective_at ? { p_effective_at: input.effective_at } : {}),
  });
  if (error) throw readFailed(error);
}
export async function setLegalSettings(facts: LegalFacts): Promise<void> {
  const { error } = await supabase.rpc("admin_set_legal_settings", { p_settings: facts });
  if (error) throw readFailed(error);
}
/** Bundle 22 turn 20 (DEC-219) — "Reviewed — no change" for a document, with a note. */
export async function markLegalReviewed(input: {
  documentId: string;
  note: string;
}): Promise<void> {
  const { error } = await supabase.rpc("admin_mark_legal_reviewed", {
    p_document_id: input.documentId,
    p_note: input.note,
  });
  if (error) throw readFailed(error);
}
/** Turn 20 — a document's review state at `now`: none without a due date, overdue once it is reached. */
export function reviewState(review: LegalReview | null, now: number): "none" | "due" | "overdue" {
  if (!review || review.due_at === null) return "none";
  return Date.parse(review.due_at) <= now ? "overdue" : "due";
}
export async function getUserLegalHistory(userId: string): Promise<LegalHistory> {
  const { data, error } = await supabase.rpc("admin_user_legal_history", { p_user_id: userId });
  if (error) throw readFailed(error);
  const row = objectOf(data, "admin_user_legal_history");
  if (!Array.isArray(row.acceptances) || !Array.isArray(row.notices))
    throw new Error("admin_user_legal_history: invalid history");
  return row as LegalHistory;
}
export function versionStatus(
  version: Omit<LegalVersion, "languages">,
  versions: LegalVersion[],
  now: number,
): "draft" | "scheduled" | "inForce" | "replaced" {
  if (version.status === "draft") return "draft";
  if (new Date(version.effective_at ?? "").getTime() > now) return "scheduled";
  const inForce = versions
    .filter((v) => v.status === "published" && new Date(v.effective_at ?? "").getTime() <= now)
    .sort((a, b) => b.version - a.version)[0];
  return inForce?.version_id === version.version_id ? "inForce" : "replaced";
}

/** Bundle 22 turn 13 — a version's text with its facts filled in, for Download (an unknown or empty fact stays as written). */
export function fillFacts(text: string, facts: LegalFacts): string {
  return text.replace(/\{\{([a-z_]+)\}\}/g, (raw: string, name: string) => {
    const fact = ownValue(facts, name);
    return fact === undefined || fact === null || String(fact).trim() === "" ? raw : String(fact);
  });
}

export type DiffLine = { kind: "same" | "added" | "removed"; text: string };
/** Turn 13 — Compare: a line diff of two texts by their longest common run of lines. */
export function lineDiff(before: string, after: string): DiffLine[] {
  const a = before.split(/\r?\n/);
  const b = after.split(/\r?\n/);
  const n = a.length;
  const m = b.length;
  if (n * m > 9_000_000) {
    return [
      ...a.map((text): DiffLine => ({ kind: "removed", text })),
      ...b.map((text): DiffLine => ({ kind: "added", text })),
    ];
  }
  const width = m + 1;
  const run = new Uint32Array((n + 1) * width);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      run[i * width + j] =
        a[i] === b[j]
          ? (run[(i + 1) * width + j + 1] ?? 0) + 1
          : Math.max(run[(i + 1) * width + j] ?? 0, run[i * width + j + 1] ?? 0);
    }
  }
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ kind: "same", text: a[i] ?? "" });
      i++;
      j++;
    } else if ((run[(i + 1) * width + j] ?? 0) >= (run[i * width + j + 1] ?? 0)) {
      out.push({ kind: "removed", text: a[i] ?? "" });
      i++;
    } else {
      out.push({ kind: "added", text: b[j] ?? "" });
      j++;
    }
  }
  while (i < n) out.push({ kind: "removed", text: a[i++] ?? "" });
  while (j < m) out.push({ kind: "added", text: b[j++] ?? "" });
  return out;
}

export type AcceptanceExportRow = {
  account_id: string;
  accepted_at: string;
  language: string;
  method: string;
  home_country: string | null;
  adult_confirmed: boolean;
  data_consent: boolean;
};
export type AcceptanceExport = {
  version: number;
  kind: string;
  country_code: string | null;
  rows: AcceptanceExportRow[];
};
/** The export door's largest page (`badValue:limit` beyond it). */
export const ACCEPTANCE_EXPORT_PAGE = 5000;
/**
 * Turn 13 — every acceptance of a published version, page by page through the export door (D226).
 * F1-3: every page passes the door's gate, spends its `legal_export` dial and writes its audit
 * line, so one hour reads at most the dial's count of full pages; a page past it is refused
 * `rateLimited` and the whole export fails, never a file cut short.
 */
export async function exportLegalAcceptances(versionId: string): Promise<AcceptanceExport> {
  const rows: AcceptanceExportRow[] = [];
  let after: { at: string; id: string } | null = null;
  for (let page = 0; page < 1000; page++) {
    const { data, error } = await supabase.rpc("admin_export_legal_acceptances", {
      p_version_id: versionId,
      p_limit: ACCEPTANCE_EXPORT_PAGE,
      ...(after ? { p_after_at: after.at, p_after_id: after.id } : {}),
    });
    if (error) throw readFailed(error);
    const answer = objectOf(data, "admin_export_legal_acceptances");
    if (
      !Array.isArray(answer.rows) ||
      typeof answer.version !== "number" ||
      typeof answer.kind !== "string"
    )
      throw new Error("admin_export_legal_acceptances: invalid answer");
    rows.push(...(answer.rows as AcceptanceExportRow[]));
    const next = answer.next as { at?: unknown; id?: unknown } | null | undefined;
    if (!next)
      return {
        version: answer.version,
        kind: answer.kind,
        country_code: typeof answer.country_code === "string" ? answer.country_code : null,
        rows,
      };
    if (typeof next.at !== "string" || typeof next.id !== "string")
      throw new Error("admin_export_legal_acceptances: invalid next");
    after = { at: next.at, id: next.id };
  }
  throw new Error("admin_export_legal_acceptances: too many pages");
}
const CSV_COLUMNS = [
  "account_id",
  "accepted_at",
  "language",
  "method",
  "home_country",
  "adult_confirmed",
  "data_consent",
] as const;
/** Turn 13 — the export as CSV: a header row, then one row per acceptance; a cell that a spreadsheet could read as a formula is quoted with a leading apostrophe. */
export function acceptancesCsv(rows: AcceptanceExportRow[]): string {
  const cell = (value: unknown) => {
    let text = value === null || value === undefined ? "" : String(value);
    if (/^[=+\-@]/.test(text)) text = `'${text}`;
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return (
    [
      CSV_COLUMNS.join(","),
      ...rows.map((row) => CSV_COLUMNS.map((key) => cell(row[key])).join(",")),
    ].join("\r\n") + "\r\n"
  );
}
/** Turn 13 — a download's file name: ethio-<kind>-<country or all>-v<n>-<what>.<ext>. */
export function legalFileName(
  kind: string,
  country: string | null,
  version: number,
  what: string,
): string {
  const part = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  return `ethio-${part(kind)}-${part(country ?? "all")}-v${version}-${what}`;
}
/** Turn 13 — saves text as a file in the browser. */
export function saveTextFile(name: string, text: string, type: string): void {
  saveBlobAs(new Blob([text], { type }), name);
}
