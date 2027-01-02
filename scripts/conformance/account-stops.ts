import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { flaggedPattern } from "../lib/pattern";

import { walkFiles } from "./kit";
import { doBlocksOf, lastDeclarations, sqlCodeOf, type MigrationText } from "./migration-reader";

/**
 * Cursor s2f1 — THE GUARDS OF A STOPPED ACCOUNT AND OF A REPORT'S ENDING. Each rule names every
 * function whose text may hold its pattern; a function more, or a named one that no longer holds it,
 * is a finding.
 * CF-STOP-1: an account's status has one writer, called by the account's core and the under-18 close
 * alone; every road to a suspension goes through the core, which alone makes the record.
 * CF-STOP-2: two doors answer a stopped account (the class `stopped`), and the dial's count without
 * the deactivation refusal is asked by them alone.
 * CF-STOP-3: the ban list is written by the core and by staff's `allow`, and read by `ban_mark_hit`.
 * CF-STOP-4: a report of an ad is ended by `listing_report_close` alone.
 * CF-STOP-5: the setting `account.move` is set by the account's core alone and read by the state
 * machine alone.
 */

/** A `DO` block that rebuilds a live function from its own definition with replaced parts. */
const REBUILDS = /\bpg_get_functiondef\s*\(/;
const EXECUTES = /\bEXECUTE\s+v_\w+/;
const REBUILT = /pg_get_functiondef\s*\(\s*'public\.([a-z_][a-z0-9_]*)\s*\(/g;

export function migrationsOf(root: string): MigrationText[] {
  const folder = join(root, "supabase/migrations");
  return readdirSync(folder)
    .filter((name) => name.endsWith(".sql"))
    .sort()
    .map((name) => ({
      file: `supabase/migrations/${name}`,
      sql: readFileSync(join(folder, name), "utf8"),
    }));
}

/** A literal's doubled quote and `\n` read as the text they make. */
const plain = (text: string) => text.replace(/''/g, "'").replace(/\\n/g, "\n");

/**
 * Each function's text now: its newest declared body, and the text of every later block that
 * rebuilds it. A part a later block takes out again is still counted.
 */
export function functionsNow(root: string, planted: readonly MigrationText[] = []) {
  const declared = lastDeclarations(root);
  const texts = new Map([...declared].map(([name, { body }]) => [name, sqlCodeOf(body)] as const));
  for (const { file, sql } of [...migrationsOf(root), ...planted]) {
    for (const block of doBlocksOf(sql)) {
      if (!REBUILDS.test(block.text) || !EXECUTES.test(block.text)) continue;
      for (const [, name = ""] of block.text.matchAll(REBUILT)) {
        const last = declared.get(name);
        if (last === undefined) continue;
        if (file < last.file || (file === last.file && block.offset < last.offset)) continue;
        texts.set(name, `${texts.get(name) ?? ""}\n${plain(block.text)}`);
      }
    }
  }
  return texts;
}

/** The statements of `text` that write `table`, each to its `;`. */
const writesOf = (table: string) =>
  flaggedPattern(
    "gi",
  )`\\b(?:INSERT\\s+INTO|UPDATE|DELETE\\s+FROM)\\s+(?:public\\.)?${table}\\b[^;]*`;

const holds = (pattern: RegExp) => (text: string) => pattern.test(text);

export type StopRule = { id: string; what: string; holds: (text: string) => boolean; by: string[] };

export const STOP_RULES: readonly StopRule[] = [
  {
    id: "CF-STOP-1",
    what: "calls account_status_set",
    holds: holds(/\baccount_status_set\s*\(/),
    by: ["account_action_apply", "minor_close_core"],
  },
  {
    id: "CF-STOP-1",
    what: "writes profiles.account_status",
    holds: holds(
      /\bUPDATE\s+(?:public\.)?profiles\b[^;]*?\bSET\b(?:(?!\bWHERE\b)[^;])*?\baccount_status\s*=/i,
    ),
    by: ["account_status_set"],
  },
  {
    id: "CF-STOP-1",
    what: "is a road to a suspension",
    holds: holds(/\baccount_action_apply\s*\(/),
    by: [
      "account_action_expire_core",
      "admin_account_action",
      "admin_set_account_status",
      "admin_standing_decide",
    ],
  },
  {
    id: "CF-STOP-1",
    what: "makes an account's record",
    holds: holds(/\bINSERT\s+INTO\s+(?:public\.)?account_actions\b/i),
    by: ["account_action_apply"],
  },
  {
    id: "CF-STOP-2",
    what: "answers a stopped account",
    holds: holds(/\bdoor_context\s*\(\s*'stopped'/),
    by: ["my_account_appeal", "my_account_state"],
  },
  {
    id: "CF-STOP-2",
    what: "counts a dial with no deactivation refusal",
    holds: holds(/\brate_gate_core\s*\(/),
    by: ["door_context", "door_refused", "rate_gate"],
  },
  {
    id: "CF-STOP-3",
    what: "writes the ban list",
    holds: holds(writesOf("account_bans")),
    by: ["account_action_apply", "admin_standing_decide"],
  },
  {
    id: "CF-STOP-3",
    what: "reads the ban list",
    // a write's own statement is not a read: the `allow` deletes by the mark of the row it names
    holds: (text) => /\baccount_bans\b/.test(text.replace(writesOf("account_bans"), "")),
    by: ["ban_mark_hit"],
  },
  {
    id: "CF-STOP-4",
    what: "ends a report",
    holds: holds(
      /\bUPDATE\s+(?:public\.)?listing_reports\b[^;]*?\bSET\b(?:(?!\bWHERE\b)[^;])*?(?:\boutcome\s*=|\bstatus\s*=\s*'closed')/i,
    ),
    by: ["listing_report_close"],
  },
  {
    id: "CF-STOP-4",
    what: "removes a report",
    holds: holds(/\bDELETE\s+FROM\s+(?:public\.)?listing_reports\b/i),
    by: [],
  },
  {
    id: "CF-STOP-5",
    what: "sets account.move",
    holds: holds(/\bset_config\s*\(\s*'account\.move'/i),
    by: ["account_action_apply"],
  },
  {
    id: "CF-STOP-5",
    what: "reads account.move",
    holds: holds(/\bcurrent_setting\s*\(\s*'account\.move'/i),
    by: ["transition_listing_core"],
  },
];

export function stopFindings(
  texts: ReadonlyMap<string, string>,
  rules: readonly StopRule[] = STOP_RULES,
): string[] {
  const found: string[] = [];
  for (const rule of rules) {
    const holding: string[] = [];
    for (const [name, text] of texts) if (rule.holds(text)) holding.push(name);
    for (const name of holding.sort())
      if (!rule.by.includes(name)) found.push(`${rule.id} ${name}: ${rule.what}`);
    for (const name of rule.by)
      if (!holding.includes(name)) found.push(`${rule.id} ${name}: no longer ${rule.what}`);
  }
  return found;
}

/** The stores and functions of a stop and of a report's ending that app code never names. */
const CLOSED_TO_APP =
  /\.(?:from|rpc)\(\s*["'`](?:account_actions|account_bans|account_status_set|account_action_apply|account_action_expire_core|listing_report_close)["'`]/;
/** A write of the reports from app code: an ending has one writer, in the database. */
const APP_REPORT_WRITE =
  /\.from\(\s*["'`]listing_reports["'`]\s*\)\s*\.\s*(?:insert|update|upsert|delete)\b/;

export function appFindings(files: ReadonlyMap<string, string>): string[] {
  const found: string[] = [];
  for (const [file, text] of files)
    if (CLOSED_TO_APP.test(text) || APP_REPORT_WRITE.test(text)) found.push(file);
  return found;
}

export function appFiles(root: string): Map<string, string> {
  return new Map(
    walkFiles([join(root, "src")], { ext: ["ts", "tsx"], skipTests: true }).map(
      (file) => [file.slice(root.length + 1), readFileSync(file, "utf8")] as const,
    ),
  );
}
