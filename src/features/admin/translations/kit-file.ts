import { parseCsvGrid } from "@/lib/csv-grid";

import type { KitImportEntry } from "./kit-service";

/**
 * Lane LTI (ACT-038) — THE KIT'S FILE: a CSV in UTF-8 whose first line is `kind,source,target,note`
 * (trimmed, any case). The feature's one grid reader (`parseCsvGrid`, src/lib/csv-grid.ts) splits it;
 * this module, the kit import's alone, turns its lines into entries. A byte-order mark and the
 * lines that hold nothing are dropped; the kind cell is trimmed and lowered (a spreadsheet's
 * habit), every other cell is sent as the file holds it, a missing cell as an empty text. A line
 * with more than four cells is a comma left unquoted, so the file is refused by its entry's number.
 * The door judges every entry; this reader judges only the file's shape.
 */

export const KIT_FILE_HEADER = ["kind", "source", "target", "note"] as const;

export type KitFileRead =
  | { ok: true; entries: KitImportEntry[] }
  | { ok: false; reason: "badFile" }
  | { ok: false; reason: "empty" }
  | { ok: false; reason: "tooManyCells"; place: number };

const BOM = "\uFEFF";

export function readKitFile(text: string): KitFileRead {
  const grid = parseCsvGrid(text.startsWith(BOM) ? text.slice(BOM.length) : text);
  const lines = grid.filter((line) => line.some((cell) => cell.trim() !== ""));
  const header = lines[0];
  if (
    header === undefined ||
    header.length !== KIT_FILE_HEADER.length ||
    header.some((cell, index) => cell.trim().toLowerCase() !== KIT_FILE_HEADER[index])
  )
    return { ok: false, reason: "badFile" };
  const rows = lines.slice(1);
  if (rows.length === 0) return { ok: false, reason: "empty" };
  const entries: KitImportEntry[] = [];
  for (const [index, row] of rows.entries()) {
    if (row.length > KIT_FILE_HEADER.length)
      return { ok: false, reason: "tooManyCells", place: index + 1 };
    entries.push({
      kind: (row[0] ?? "").trim().toLowerCase(),
      source: row[1] ?? "",
      target: row[2] ?? "",
      note: row[3] ?? "",
    });
  }
  return { ok: true, entries };
}
