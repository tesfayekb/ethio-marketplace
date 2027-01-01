import { join } from "node:path";
import { flaggedPattern } from "../lib/pattern";
import { walkFiles } from "./kit";
import { readMigrationBytes } from "./migration-guards";
import { doBlocksOf, sqlCodeOf } from "./migration-reader";

/**
 * INC-1703: a market dial whose decision names its number is seeded with that number. The list
 * below is the one place a decision's number is written for this judge. The seed is what the
 * migrations leave in the dial's site row (`country_code` NULL), read in file order: the row's
 * insert, then any `SET value = n` on `screening_dials` in a file that names the dial. A `DO`
 * block is a rolled-back proof and seeds nothing.
 */
export const DECIDED_DIALS = [{ dial: "reply_speed_min", value: 10, decision: "DEC-678" }] as const;
export const MIGRATIONS_DIR = "supabase/migrations";

export type DecidedDial = { dial: string; value: number; decision: string };
export type SeedFile = { file: string; sql: string };

const UPDATE = /\bUPDATE\s+(?:public\.)?screening_dials\b[^;]*?\bSET\s+value\s*=\s*([0-9.]+)/gi;

/** The file's statements, its proofs blanked. */
function seedCode(sql: string): string {
  let code = sqlCodeOf(sql);
  for (const block of doBlocksOf(sql)) {
    const end = block.offset + block.text.length;
    code = code.slice(0, block.offset) + " ".repeat(block.text.length) + code.slice(end);
  }
  return code;
}

/** The value the migrations leave in the dial's site row, or null when none seeds it. */
export function seededValue(files: readonly SeedFile[], dial: string): number | null {
  const insert = flaggedPattern("g")`\\(\\s*'${dial}'\\s*,\\s*NULL\\s*,\\s*([0-9.]+)`;
  let value: number | null = null;
  for (const { sql } of files) {
    const code = seedCode(sql);
    if (!code.includes(`'${dial}'`)) continue;
    const writes = [...code.matchAll(insert), ...code.matchAll(UPDATE)];
    writes.sort((a, b) => a.index - b.index);
    for (const write of writes) value = Number(write[1]);
  }
  return value;
}

export function dialDecisionFindings(
  files: readonly SeedFile[],
  decided: readonly DecidedDial[] = DECIDED_DIALS,
): string[] {
  return decided.flatMap(({ dial, value, decision }) => {
    const seeded = seededValue(files, dial);
    if (seeded === value) return [];
    return [`${dial}: ${decision} names ${value}, the migrations seed ${seeded ?? "nothing"}`];
  });
}

/** The tree's migrations, in name order, read by their bytes. */
export function migrationSeedFiles(root = "."): SeedFile[] {
  return walkFiles([join(root, MIGRATIONS_DIR)], { ext: ["sql"] })
    .sort()
    .map((path) => ({ file: path, sql: readMigrationBytes(path) }));
}
