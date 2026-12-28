/**
 * IMPORT-GATE PART A — ONE SECURITY GATE FOR EVERY IMPORT.
 *
 * Every import route calls `openImportGate`. Nothing about a file is trusted
 * before it returns: the browser's parse is irrelevant, the bytes are read
 * here, capped here, decoded here, parsed here, header-checked here and every
 * cell is cleaned here. Only then does a TYPED JSONB payload reach the gated
 * planner RPC, which remains the only authority on meaning (E7, F3).
 *
 * Order of judgement — a file never gets past a step it failed:
 *   1 door    → `defineImportRoute` (imports/route.ts) on `defineRoute`, before
 *               the body is read: the declared size, the caller (never the
 *               service role) and the family's permission (Foundations turn 12)
 *   2 family  → registry lookup (step-up, identity, columns, caps)
 *   3 ingress → ≤ 1 MB · valid UTF-8 (BOM stripped) · RFC-4180 · exact headers
 *   4 hygiene → NFC · trim · strip control/bidi/zero-width · refuse NUL ·
 *               refuse formula-leading · lengths · duplicate identities
 *   5 payload → typed rows, never raw CSV text
 *   6 limit   → the route spends the family's registry dial (src/lib/dials.ts)
 *   7 audit   → one event per preview/commit/undo; [ssr-error] on every failure
 * A rejected file is never stored anywhere.
 */
import { type SupabaseClient } from "@supabase/supabase-js";

import { xliffUnits } from "@/features/admin/translations/io-formats";
import { CATEGORY_ICON_NAMES } from "@/lib/category-icon-names";
import type { Database } from "@/integrations/supabase/types";
import { clientError } from "@/server/answer";
import { writeImportAudit } from "@/server/supabase/user-client";
import {
  BOUND_RE,
  FAMILIES,
  familyOf,
  fileOf,
  KEY_RE,
  LANG_RE,
  MAX_BYTES,
  presetShapeOk,
  MAX_OPTIONS,
  MAX_OPTION_LABEL,
  MAX_OPTION_VALUE,
  MAX_ROWS,
  SCOPE_RE,
  SLUG_RE,
  type ColumnRule,
  type FamilySpec,
  type FileSpec,
} from "./registry";
import { errorText } from "@/lib/error-text";
import { log } from "@/server/log";

export interface Refusal {
  file: string;
  row: number;
  key: string;
  reason: string;
  detail?: string;
  values?: Record<string, string>;
}

export type GateRow = Record<string, string>;

export interface GateOk {
  ok: true;
  family: FamilySpec;
  supabase: SupabaseClient<Database>;
  userId: string;
  /** Cleaned, typed rows per file id — hand these straight to the planner. */
  rows: Record<string, GateRow[]>;
  refusals: Refusal[];
  digest: string;
  scope: string | null;
  audit: (
    event: "preview" | "commit" | "undo",
    batch: string | null,
    counts: unknown,
  ) => Promise<void>;
}

/** A refusal as DATA (Foundations turn 12): the route answers it through clientError. */
export interface GateRefused {
  ok: false;
  status: 400 | 413;
  error: string;
  detail?: string;
}

export type GateResult = GateOk | GateRefused;

/* ------------------------------ plumbing -------------------------------- */

function refuse(
  path: string,
  message: string,
  status: 400 | 413,
  error: string,
  detail?: string,
): GateRefused {
  // INC-625 — an upstream's text is named by one rule (src/lib/error-text.ts).
  log.error(`[ssr-error] ${path} ${errorText(message)}`);
  return { ok: false, status, error, ...(detail === undefined ? {} : { detail }) };
}

/* --------------------------------- CSV ---------------------------------- */

/** RFC 4180 grid reader; strips a BOM. */
export function parseCsvGrid(text: string): string[][] {
  const grid: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const input = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quoted) {
      if (char === '"') {
        if (input[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      grid.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") cell += char;
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    grid.push(row);
  }
  return grid;
}

/**
 * FORMULA LAW, both directions. The export NEUTRALISES a dangerous cell with a
 * leading apostrophe, so `'=Wide` is legitimate export output and round-trips;
 * a RAW `=…`, `+…`, `-…`, `@…`, tab- or carriage-return-led cell was
 * hand-authored and is refused (OWASP CSV injection; Foundations turn 12).
 */
export function isFormulaCell(raw: string): boolean {
  return /^[=+\-@\t\r]/.test(raw);
}

export function unneutralize(raw: string): string {
  return /^'[=+\-@\t\r]/.test(raw) ? raw.slice(1) : raw;
}

/** The export labels derived columns " (read-only)"; both spellings import. */
export function canonicalHeader(name: string): string {
  return name
    .trim()
    .replace(/\s*\(read-only\)$/i, "")
    .trim();
}

/* ------------------------------- hygiene -------------------------------- */

// C0/C1 controls, bidi overrides, zero-width marks and a stray BOM. Built from
// a string so the class is readable and the linter is not fought.
const BIDI_AND_INVISIBLE = new RegExp(
  "[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F-\\u009F\\u202A-\\u202E" +
    "\\u2066-\\u2069\\u200B-\\u200F\\uFEFF]",
  "g",
);

/** NFC · strip control, bidi-override and zero-width characters · trim. */
export function cleanCell(raw: string): string {
  return raw.normalize("NFC").replace(BIDI_AND_INVISIBLE, "").trim();
}

export function hasNul(text: string): boolean {
  return text.includes("\u0000");
}

/**
 * OPTION CELLS ARE THE PLATFORM'S OWN (DEC-045). The export writes either a
 * whole JSON array, or pipe segments that are each a JSON object or a plain
 * `value=label`. The gate only measures SIZE here — meaning (a bad parent, a
 * malformed array, an unknown depends_on) belongs to the planner (E7/F3), so a
 * cell it cannot read is passed through rather than refused by shape.
 */
interface OptionCell {
  value: string;
  label: string;
  /** INC-582 — `false` when the option is switched off (kept only for held answers' words). */
  active?: boolean;
}

/**
 * INC-265 — THE RECORD BOUNDARY IS `}|{`, NEVER A BARE PIPE. D28's two-tone
 * swatch ("#000000|#8B5A2B") and any label carrying a pipe put the separator
 * INSIDE a JSON string, so `text.split("|")` cut a record in half and the cell
 * became unreadable ("malformedOptions") for a file the door itself allows.
 * This is the ONE splitter: it walks the cell, tracks JSON string state and
 * brace depth, and separates only at a pipe that sits outside every record.
 * Legacy `value=label` segments still split exactly as before (depth 0).
 */
export function splitOptionSegments(text: string): string[] {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (const ch of text) {
    if (inString) {
      current += ch;
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      current += ch;
      continue;
    }
    if (ch === "{" || ch === "[") depth += 1;
    else if (ch === "}" || ch === "]") depth = Math.max(0, depth - 1);
    else if (ch === "|" && depth === 0) {
      parts.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  parts.push(current);
  return parts;
}

function optionsOf(raw: string): OptionCell[] | null {
  const text = raw.trim();
  if (text === "") return [];
  const read = (piece: unknown): OptionCell | null => {
    if (piece === null || typeof piece !== "object") return null;
    const record = piece as Record<string, unknown>;
    // A `{ depends_on: … }` marker declares lineage, not an option.
    if (record["value"] === undefined) return { value: "", label: "" };
    return {
      value: String(record["value"] ?? ""),
      label: String(record["label"] ?? record["label_en"] ?? ""),
      ...(record["active"] === false ? { active: false } : {}),
    };
  };
  if (text.startsWith("[")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return null;
    }
    if (!Array.isArray(parsed)) return null;
    const cells: OptionCell[] = [];
    for (const piece of parsed) {
      const cell = read(piece);
      if (cell === null) return null;
      cells.push(cell);
    }
    return cells;
  }
  const cells: OptionCell[] = [];
  for (const part of splitOptionSegments(text)) {
    const segment = part.trim();
    if (segment === "") continue;
    if (segment.startsWith("{")) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(segment);
      } catch {
        return null;
      }
      const cell = read(parsed);
      if (cell === null) return null;
      cells.push(cell);
      continue;
    }
    const [head = "", ...tail] = segment.split("=");
    cells.push({ value: head, label: tail.join("=") });
  }
  return cells;
}

/**
 * DEC-050 L2b / DEC-057 L2 / D18 / D28 — THE OPTION RECORD'S SHAPE, at the gate.
 * Keys are exactly the ELEVEN the platform writes; `active` is a boolean,
 * `bounds`, `allowed` and `markets` objects, `aliases` an array and `swatch` a
 * string. Nothing SEMANTIC is judged here (co-linkage, parents, every range,
 * every `allowed` target, every `facts` entry, a swatch's own spelling and a
 * scope's shape and codes belong to `attr_option_shape`/the planner).
 *
 * INC-234 — `facts` was MISSING here while the database's own
 * `attr_option_shape` had allowed it since 20260917210006, so the console's own
 * export of a fold set carrying facts was refused by the importer's gate
 * (`badOption.unknownOptionKey`) and AT-20's round trip could never be a no-op.
 *
 * INC-264 — `swatch` repeated that mistake exactly. D28/M-SWATCH added it to
 * `attr_option_shape` (20260922100000) and to the diff and the options read, and
 * the landing report claimed the gate needed nothing: it did, because the gate
 * keeps its own copy of this list and refuses FIRST, so a definitions file whose
 * only change was a colour never reached the door that allows it. The two lists
 * are now the same eleven keys — one authority, asked earlier (F3).
 */
const OPTION_KEYS = new Set([
  "value",
  "label_en",
  "label_am",
  "parent",
  "active",
  "bounds",
  "aliases",
  "allowed",
  "facts",
  "swatch",
  "markets",
]);

interface OptionShapeFault {
  reason: "optionKey" | "optionShape";
  detail: string;
}

/**
 * The cell's own dialect, segment by segment: the export writes either ONE JSON
 * array or pipe segments, each a JSON object or a plain `value=label`. A segment
 * the gate cannot read as an object is carried through untouched — meaning is
 * the planner's (E7/F3).
 */
interface OptionSegment {
  record: Record<string, unknown> | null;
  text: string;
}

interface OptionCellShape {
  dialect: "array" | "pipe";
  segments: OptionSegment[];
}

function optionCellShape(raw: string): OptionCellShape | null {
  const text = raw.trim();
  if (text === "") return null;
  const objectOf = (piece: unknown): Record<string, unknown> | null =>
    piece !== null && typeof piece === "object" && !Array.isArray(piece)
      ? (piece as Record<string, unknown>)
      : null;

  if (text.startsWith("[")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return null;
    }
    if (!Array.isArray(parsed)) return null;
    const segments: OptionSegment[] = [];
    for (const piece of parsed) {
      const record = objectOf(piece);
      if (record === null) return null;
      segments.push({ record, text: JSON.stringify(piece) });
    }
    return { dialect: "array", segments };
  }

  const segments: OptionSegment[] = [];
  for (const part of splitOptionSegments(text)) {
    const segment = part.trim();
    if (segment === "") continue;
    if (!segment.startsWith("{")) {
      segments.push({ record: null, text: part });
      continue;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(segment);
    } catch {
      return null;
    }
    const record = objectOf(parsed);
    if (record === null) return null;
    segments.push({ record, text: part });
  }
  return { dialect: "pipe", segments };
}

export function optionShapeFault(raw: string): OptionShapeFault | null {
  const shape = optionCellShape(raw);
  if (shape === null) return null;
  for (const segment of shape.segments) {
    const record = segment.record;
    // A `{ depends_on: … }` marker declares lineage, not an option.
    if (record === null || record["value"] === undefined) continue;
    const value = String(record["value"] ?? "");
    for (const name of Object.keys(record)) {
      if (!OPTION_KEYS.has(name)) {
        return { reason: "optionKey", detail: `${value}|${name}` };
      }
    }
    if ("active" in record && typeof record["active"] !== "boolean") {
      return { reason: "optionShape", detail: `${value}|activeNotBoolean` };
    }
    const bounds = record["bounds"];
    if (
      "bounds" in record &&
      (bounds === null || typeof bounds !== "object" || Array.isArray(bounds))
    ) {
      return { reason: "optionShape", detail: `${value}|boundsNotObject` };
    }
    if ("aliases" in record && !Array.isArray(record["aliases"])) {
      return { reason: "optionShape", detail: `${value}|aliasesNotArray` };
    }
    /**
     * D28 — `swatch` is TEXT here and nothing more. Which spellings are legal
     * (one hex, two hexes, `pattern:<name>`) is `attr_option_shape`'s verdict,
     * named `badSwatch:<cell>` by the door (INC-264).
     */
    if ("swatch" in record && typeof record["swatch"] !== "string") {
      return { reason: "optionShape", detail: `${value}|swatchNotString` };
    }
    // A record for every market holds no `markets` key: a null is no scope.
    const markets = record["markets"];
    if (
      "markets" in record &&
      (markets === null || typeof markets !== "object" || Array.isArray(markets))
    ) {
      return { reason: "optionShape", detail: `${value}|marketsNotObject` };
    }

    /**
     * DEC-057 L2 — `allowed` is a set of select-attribute keys, each carrying a
     * list of that attribute's own values. SHAPE ONLY: which target is legal,
     * how many, and whether a value exists is `attr_allowed_check`'s verdict.
     */
    if ("allowed" in record) {
      const allowed = record["allowed"];
      if (allowed === null || typeof allowed !== "object" || Array.isArray(allowed)) {
        return { reason: "optionShape", detail: `${value}|allowedNotObject` };
      }
      for (const [target, list] of Object.entries(allowed as Record<string, unknown>)) {
        if (!Array.isArray(list) || list.some((entry) => typeof entry !== "string")) {
          return { reason: "optionShape", detail: `${value}|allowedValuesNotArray:${target}` };
        }
      }
    }
  }
  return null;
}

/**
 * NORMALISATION, not re-serialisation. A record is rewritten ONLY when it
 * carries a default the platform omits (`active: true`, empty `bounds`, empty
 * `aliases`); the remaining keys keep the file's own order, the cell keeps its
 * own dialect, and a cell with nothing to drop is returned BYTE-IDENTICAL —
 * which is what keeps a pre-P1 export previewing as unchanged.
 */
export function normalizeOptionsCell(raw: string): string {
  const shape = optionCellShape(raw);
  if (shape === null) return raw;
  let dropped = false;
  const rendered = shape.segments.map((segment) => {
    const record = segment.record;
    if (record === null) return segment.text;
    const out: Record<string, unknown> = {};
    let cut = false;
    for (const [name, value] of Object.entries(record)) {
      const emptyObject =
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        Object.keys(value as object).length === 0;
      const isDefault =
        (name === "active" && value === true) ||
        (name === "bounds" && emptyObject) ||
        // DEC-057 L2 — a spelled-out empty `allowed` is silence, as `bounds` is.
        (name === "allowed" && emptyObject) ||
        (name === "aliases" && Array.isArray(value) && value.length === 0) ||
        // D28 — a blank `swatch` is silence too, exactly as the diff reads it:
        // an empty cell declares no colour, so it is not a change (INC-264).
        (name === "swatch" && typeof value === "string" && value.trim() === "");

      if (isDefault) {
        cut = true;
        continue;
      }
      out[name] = value;
    }
    if (!cut) return segment.text;
    dropped = true;
    return JSON.stringify(out);
  });
  if (!dropped) return raw;
  return shape.dialect === "array" ? `[${rendered.join(",")}]` : rendered.join("|");
}

/** Per-column type/format/length law. Returns a refusal reason, or null. */
export function checkCell(rule: ColumnRule, value: string): string | null {
  if (value === "") return rule.required === true ? "required" : null;
  if (rule.maxLength !== undefined && value.length > rule.maxLength) return "tooLong";
  switch (rule.type) {
    case "slug":
      return SLUG_RE.test(value) ? null : "badSlug";
    // A translation key is a dotted path, judged by the same verdict word so
    // every family speaks one refusal vocabulary to the operator.
    case "key":
      return KEY_RE.test(value) ? null : "badSlug";
    case "bool":
      return /^(true|false|t|f|yes|no|y|n|1|0)$/i.test(value) ? null : "badBoolean";
    case "int":
      return /^-?\d{1,9}$/.test(value) ? null : "badNumber";
    case "date":
      // A date column may be a timestamptz in the export (`…T00:00:00+00:00`).
      return /^\d{4}-\d{2}-\d{2}([T ][0-9:.]+(Z|[+-]\d{2}:?\d{2})?)?$/.test(value)
        ? null
        : "badDate";
    case "enum":
      return (rule.values ?? []).includes(value.toLowerCase()) ? null : "badValue";
    // DEC-050 L2b — SHAPE ONLY: which type may carry the cell, and what the
    // token resolves to, is the planner's verdict.
    case "bound":
      return BOUND_RE.test(value) ? null : "badBound";
    // A decimal degree — SHAPE ONLY (one refusal vocabulary with `int`); the
    // planner owns range, hemisphere and the level that may carry a centre.
    case "decimal":
      return /^-?\d{1,3}(\.\d{1,8})?$/.test(value) ? null : "badNumber";
    case "preset":
      return presetShapeOk(value) ? null : "badPreset";
    case "scope":
      return SCOPE_RE.test(value.replace(/\s*([=|&])\s*/g, "$1")) ? null : "badValue";
    // INC-316 — CASE-SENSITIVE: the glyph map is, so "enum" (lower-cased) won't do.
    case "icon":
      return (CATEGORY_ICON_NAMES as readonly string[]).includes(value) ? null : "unknownIcon";
    case "options": {
      const cells = optionsOf(value);
      // Unreadable here is not refused here: the planner names it (badOptions).
      if (cells === null) return null;
      if (cells.length > MAX_OPTIONS) return "tooManyOptions";
      for (const cell of cells) {
        if (cell.value.length > MAX_OPTION_VALUE) return "optionValueTooLong";
        if (cell.label.length > MAX_OPTION_LABEL) return "optionLabelTooLong";
        // INC-582 — the form opens "say what it is" only for the value `other`:
        // an option named Other (or Others) under any other value is an answer
        // that asks nothing (the operator's walk, Tablets › Alcatel › Series).
        // A switched-off option (`"active": false`) is never offered, so it asks
        // nothing either way: it stays, so the ads that hold it keep its words
        // (INC-466) — switching the old per-parent Others off is the way out.
        if (cell.active !== false && /^\s*others?\b/i.test(cell.label) && cell.value !== "other")
          return "optionOtherValue";
      }
      return null;
    }
    default:
      return null;
  }
}

/* ------------------------------- parsing -------------------------------- */

interface ParsedFile {
  rows: GateRow[];
  refusals: Refusal[];
  error: string | null;
  detail?: string;
}

/**
 * Which registered file does this header look like? Three declared columns is
 * the recognition threshold — below it the header is nobody's.
 */
export function bestMatch(header: readonly string[]): string | null {
  const names = new Set(header.map(canonicalHeader));
  let best: { id: string; score: number } | null = null;
  for (const family of Object.values(FAMILIES)) {
    for (const file of family.files) {
      const score = file.columns.filter((column) => names.has(column.name)).length;
      if (score >= 3 && (best === null || score > best.score)) best = { id: file.id, score };
    }
  }
  return best?.id ?? null;
}

/**
 * XLIFF 1.2 AS A GRID. A translation file may arrive from a CAT tool as XLIFF;
 * it is turned into the family's OWN columns here and then walks exactly the
 * same hygiene, length, duplicate and identity law as the CSV — one parser
 * downstream, one refusal vocabulary, one place to change.
 *
 * A unit with no id or no target yields an EMPTY row rather than being dropped:
 * the operator's row numbers stay the file's own, the key cell is empty, and
 * the shared law refuses it (`required`). Silently skipping it would blank a
 * translation or misname every later row.
 */
function xliffGrid(text: string): { grid: string[][]; error: string | null } {
  const units = xliffUnits(text);
  if (units.length === 0) return { grid: [], error: "emptyFile" };
  const grid: string[][] = [["key", "source", "translation"]];
  for (const unit of units) {
    grid.push(unit === null ? ["", "", ""] : [unit.key, "", unit.value]);
  }
  return { grid, error: null };
}

function looksLikeXliff(text: string): boolean {
  return /^\s*<(\?xml|xliff)\b/i.test(text) || text.includes("<trans-unit");
}

export function parseFamilyFile(spec: FileSpec, text: string): ParsedFile {
  const refusals: Refusal[] = [];
  if (hasNul(text)) return { rows: [], refusals, error: "nulByte" };

  let grid: string[][];
  if ((spec.readers ?? ["csv"]).includes("xliff") && looksLikeXliff(text)) {
    const read = xliffGrid(text);
    if (read.error !== null) return { rows: [], refusals, error: read.error };
    grid = read.grid;
  } else {
    grid = parseCsvGrid(text).filter((line) => line.some((cell) => cell.trim() !== ""));
  }
  if (grid.length === 0) return { rows: [], refusals, error: "emptyFile" };

  const header = (grid[0] ?? []).map((name) => canonicalHeader(name));
  const declared = spec.columns.filter((column) => column.klass !== "action").map((c) => c.name);
  const actionColumn = spec.columns.find((column) => column.klass === "action");

  /**
   * FILE IDENTITY, before any row is parsed. A header that BELONGS to another
   * registered family is `wrongFile` (the operator dropped the categories file
   * into the attributes door); a header that belongs to nothing is `badHeader`.
   */
  if (canonicalHeader(header[0] ?? "") !== spec.identityHeader || bestMatch(header) !== spec.id) {
    if (bestMatch(header) !== null && bestMatch(header) !== spec.id) {
      return { rows: [], refusals, error: "wrongFile", detail: header[0] ?? "" };
    }
    if (canonicalHeader(header[0] ?? "") !== spec.identityHeader) {
      return { rows: [], refusals, error: "badHeader", detail: header[0] ?? "" };
    }
  }

  const seenHeaders = new Set<string>();
  for (const name of header) {
    if (seenHeaders.has(name))
      return { rows: [], refusals, error: "duplicateColumn", detail: name };
    seenHeaders.add(name);
  }
  const known = new Set<string>([...declared, ...(actionColumn ? [actionColumn.name] : [])]);
  const unknown = header.find((name) => !known.has(name));
  if (unknown !== undefined) return { rows: [], refusals, error: "unknownColumn", detail: unknown };
  const hasAction =
    actionColumn !== undefined &&
    header.length >= 1 &&
    header[header.length - 1] === actionColumn.name;
  const carried = hasAction ? header.slice(0, -1) : header;
  /**
   * The declared columns must appear IN ORDER. A file may stop early only from
   * `optionalFrom` on (the trailing note column an editor drops); every other
   * family still demands the whole header.
   */
  const least = spec.optionalFrom ?? declared.length;
  const missing = declared.slice(0, carried.length).find((name, index) => carried[index] !== name);
  if (missing !== undefined) return { rows: [], refusals, error: "badHeader", detail: missing };
  if (carried.length < least || carried.length > declared.length) {
    return { rows: [], refusals, error: "badHeader", detail: String(header.length) };
  }

  const body = grid.slice(1);
  if (body.length > (spec.maxRows ?? MAX_ROWS)) return { rows: [], refusals, error: "tooManyRows" };

  const rules = new Map(spec.columns.map((column) => [column.name, column]));
  const identities = new Set<string>();
  const rows: GateRow[] = [];

  for (let index = 0; index < body.length; index += 1) {
    const line = body[index] ?? [];
    // Row numbers are the operator's: 1 is the header line in their editor.
    const rowNumber = index + 2;
    const record: GateRow = { row: String(rowNumber) };
    let refusal: Refusal | null = null;

    header.forEach((name, column) => {
      const raw = line[column] ?? "";
      if (refusal === null && rules.get(name)?.formula !== "allow" && isFormulaCell(raw)) {
        refusal = { file: spec.id, row: rowNumber, key: "", reason: "formula" };
      }
      record[name] = cleanCell(unneutralize(raw));
    });

    const key = spec.identityColumns.map((name) => record[name] ?? "").join("/");
    if (refusal !== null) {
      refusals.push({ ...(refusal as Refusal), key });
      continue;
    }

    let cellRefusal: Refusal | null = null;
    for (const name of header) {
      const rule = rules.get(name);
      if (rule === undefined) continue;
      const reason = checkCell(rule, record[name] ?? "");
      if (reason !== null) {
        cellRefusal = { file: spec.id, row: rowNumber, key, reason, detail: name };
        break;
      }
      // DEC-050 L2b — the option record's SHAPE, then normalisation: a cell
      // with nothing to drop is left byte-identical.
      if (rule.type === "options") {
        const fault = optionShapeFault(record[name] ?? "");
        if (fault !== null) {
          cellRefusal = { file: spec.id, row: rowNumber, key, ...fault };
          break;
        }
        record[name] = normalizeOptionsCell(record[name] ?? "");
      }
    }
    if (cellRefusal !== null) {
      refusals.push(cellRefusal);
      continue;
    }

    if (spec.duplicateIdentity === "gate") {
      if (identities.has(key)) {
        refusals.push({ file: spec.id, row: rowNumber, key, reason: "duplicateIdentity" });
        continue;
      }
      identities.add(key);
    }

    rows.push(record);
  }

  return { rows, refusals, error: null };
}

/**
 * Join every refusal to the row it judged so the message layer can name the
 * values the door actually read (IE-3c part B).
 */
export function withRowValues(
  refusals: Refusal[],
  rowsByFile: Record<string, GateRow[]>,
): Refusal[] {
  const index = new Map<string, GateRow>();
  for (const [file, rows] of Object.entries(rowsByFile)) {
    for (const row of rows) index.set(`${file}:${row["row"] ?? ""}`, row);
  }
  return refusals.map((refusal) => {
    const row =
      index.get(`${refusal.file}:${refusal.row}`) ??
      [...index.values()].find((candidate) => candidate["row"] === String(refusal.row));
    if (row === undefined) return refusal;
    const values: Record<string, string> = {};
    for (const [name, cell] of Object.entries(row)) {
      if (name === "row") continue;
      values[name] = (cell ?? "").trim();
    }
    if (refusal.detail !== undefined) values["detail"] = refusal.detail;
    return { ...refusal, values };
  });
}

/** The import routes' body ceiling (4 MiB), declared once for the route and the read. */
export const IMPORT_BODY_BYTES = 4 * 1_048_576;

/* --------------------------------- digest -------------------------------- */

export async function digestOf(parts: string[]): Promise<string> {
  const bytes = new TextEncoder().encode(parts.join("\u0000"));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/* ---------------------------------- gate --------------------------------- */

export interface GateInput {
  /** The caller the route boundary verified — the gate never re-authenticates. */
  caller: { supabase: SupabaseClient<Database>; userId: string };
  path: string;
  familyId: string;
  /** file id → the raw text the operator uploaded. */
  texts: Record<string, string>;
  scope: string | null;
}

export async function openImportGate(input: GateInput): Promise<GateResult> {
  const { caller, path, familyId, texts, scope } = input;

  const family = familyOf(familyId);
  if (family === null) return refuse(path, `unknown family ${familyId}`, 400, "unknownFamily");

  const supabase = caller.supabase;
  const userId = caller.userId;

  const audit = async (
    event: "preview" | "commit" | "undo",
    batch: string | null,
    counts: unknown,
  ): Promise<void> => {
    // D1 M4b — written by the server's client for the verified caller (never the browser's).
    let error: unknown = null;
    try {
      error = await writeImportAudit({ actor: userId, family: family.id, event, batch, counts });
    } catch (thrown) {
      error = thrown;
    }
    // F4 — an audit that could not be written is never silent.
    if (error) log.error(`[ssr-error] ${path} audit_failed ${errorText(error)}`);
  };

  // `scope` must LOOK right; existence is the RPC's verdict (404).
  if (scope !== null && family.scope === "category-slug" && !SLUG_RE.test(scope)) {
    return refuse(path, `bad scope ${scope}`, 400, "badScope");
  }
  if (family.scope === "language" && (scope === null || !LANG_RE.test(scope))) {
    return refuse(path, `bad language ${scope ?? ""}`, 400, "badScope");
  }
  // A null country scope is LEGAL — it means every country.
  if (scope !== null && family.scope === "country-code" && !/^[A-Za-z]{2}$/.test(scope)) {
    return refuse(path, `bad scope ${scope}`, 400, "badScope");
  }

  const rows: Record<string, GateRow[]> = {};
  const refusals: Refusal[] = [];
  const encoder = new TextEncoder();

  for (const [fileId, text] of Object.entries(texts)) {
    if (text === "") continue;
    const spec = fileOf(family, fileId);
    if (spec === null) return refuse(path, `unknown file ${fileId}`, 400, "unknownFile");
    if (encoder.encode(text).length > (spec.maxBytes ?? MAX_BYTES)) {
      return refuse(path, `${fileId} file too large`, 413, "fileTooLarge");
    }
    const parsed = parseFamilyFile(spec, text);
    if (parsed.error !== null) {
      return refuse(path, `${fileId} ${parsed.error}`, 400, parsed.error, parsed.detail);
    }
    rows[fileId] = parsed.rows;
    refusals.push(...parsed.refusals);
  }

  return {
    ok: true,
    family,
    supabase,
    userId,
    rows,
    refusals,
    digest: await digestOf(family.files.map((file) => texts[file.id] ?? "")),
    scope,
    audit,
  };
}

/* --------------------------------- export -------------------------------- */

/**
 * Foundations turn 11 (DEC-237) — THE EXPORT SCOPE LAW. The caller and the
 * view permission are the boundary's (`defineRoute` with `auth: { staff }`);
 * what is left here is the scope's FORMAT: it must look like a slug or a
 * country code (its existence is the RPC's verdict, 404). A blank scope is
 * every row.
 */
export function exportScope(
  familyId: string,
  scopeParam: string | undefined,
): { ok: true; scope: string | null } | { ok: false; response: Response } {
  const path = `/api/admin/${familyId}/export`;
  const law = exportScopeLaw(path, familyId, scopeParam);
  return law.ok ? law : { ok: false, response: clientError(law.error, law.status) };
}

function exportScopeLaw(
  path: string,
  familyId: string,
  scopeParam: string | undefined,
): { ok: true; scope: string | null } | GateRefused {
  const family = familyOf(familyId);
  if (family === null) return refuse(path, `unknown family ${familyId}`, 400, "unknownFamily");
  const scope = scopeParam === undefined || scopeParam.trim() === "" ? null : scopeParam.trim();
  if (scope !== null && family.scope === "category-slug" && !SLUG_RE.test(scope)) {
    return refuse(path, `bad scope ${scope}`, 400, "badScope");
  }
  // A null country scope is LEGAL — it means every country.
  if (scope !== null && family.scope === "country-code" && !/^[A-Za-z]{2}$/.test(scope)) {
    return refuse(path, `bad scope ${scope}`, 400, "badScope");
  }
  return { ok: true, scope };
}
