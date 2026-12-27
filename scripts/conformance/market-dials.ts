import { readFileSync } from "node:fs";
import { join } from "node:path";

import { catalogueOf } from "../doors/catalogue";
import { flaggedPattern } from "../lib/pattern";
import { readAllowlist, walkFiles } from "./kit";
import { sqlCodeOf } from "./migration-reader";

/**
 * cursor-stage3-x2 (CF-MKD-1, INC-1728) — A LIMIT IS READ WITH ITS MARKET'S ROW. Judged: the newest
 * body of every function. Refused: a read of `public.screening_dials` outside the dials' own
 * functions (it reads the site row where a market has its own), and a call of
 * `public.screening_dial`, or of the lookup under it `public.dial_in_market` (cursor-stage3-x3), with
 * one argument or a NULL country.
 *
 * It MISSES: a body patched by `replace()` on its source, a country held in a variable that is null
 * at run time, and dynamic SQL built from parts. Allowance lines are `function | reason | until`.
 */

export const MARKET_DIALS_ALLOWLIST = "scripts/conformance/market-dials-allowlist.txt";

export const DIALS_OWN = new Set([
  "dial_in_market",
  "screening_dial",
  "screening_dials_limits",
  "screening_test_marks_sealed",
  "admin_open_screening_market",
  "admin_screening_dials",
  "admin_screening_overview",
  "admin_seal_screening_dial",
  "admin_set_screening_dial",
  "admin_stop_screening",
]);

const TABLE_READ = flaggedPattern("i")`\\b(?:FROM|JOIN)\\s+(?:public\\.)?screening_dials\\b`;
const CALL = flaggedPattern("gi")`\\b(?:public\\.)?(?:screening_dial|dial_in_market)\\s*\\(`;

/** The arguments of the call whose `(` ends at `from`: split at top-level commas. */
function argumentsAt(code: string, from: number): string[] {
  const args: string[] = [""];
  let depth = 0;
  let quoted = false;
  for (let at = from; at < code.length; at += 1) {
    const sign = code.charAt(at);
    if (sign === "'") quoted = !quoted;
    else if (!quoted && sign === "(") depth += 1;
    else if (!quoted && sign === ")") {
      if (depth === 0) break;
      depth -= 1;
    } else if (!quoted && depth === 0 && sign === ",") {
      args.push("");
      continue;
    }
    args[args.length - 1] += sign;
  }
  return args.map((arg) => arg.trim());
}

export type DialFinding = { fn: string; file: string; line: number; what: string };

export function dialFindings(migrations: Array<{ file: string; sql: string }>): DialFinding[] {
  const findings: DialFinding[] = [];
  for (const fn of catalogueOf(migrations).functions.values()) {
    if (DIALS_OWN.has(fn.name)) continue;
    const code = sqlCodeOf(fn.body);
    const at = { fn: fn.name, file: fn.file, line: fn.line };
    if (TABLE_READ.test(code)) findings.push({ ...at, what: "reads public.screening_dials" });
    for (const call of code.matchAll(CALL)) {
      const args = argumentsAt(code, call.index + call[0].length);
      if (args.length < 2 || /^NULL(?:\s*::\s*\w+)?$/i.test(args[1] ?? ""))
        findings.push({
          ...at,
          what: `calls ${/dial_in_market/i.test(call[0]) ? "dial_in_market" : "screening_dial"} with no country`,
        });
    }
  }
  return findings;
}

export function readMigrations(root: string): Array<{ file: string; sql: string }> {
  return walkFiles([join(root, "supabase", "migrations")], { ext: ["sql"] }).map((file) => ({
    file: file
      .slice(root.length + 1)
      .split("\\")
      .join("/"),
    sql: readFileSync(file, "utf8"),
  }));
}

/** What the census refuses: every finding whose function has no allowance line. */
export function marketDialOffenders(
  findings: readonly DialFinding[],
  allowlist: string,
): DialFinding[] {
  const allowed = readAllowlist(
    allowlist,
    findings.map((finding) => finding.fn),
  );
  return findings.filter((finding) => !allowed.has(finding.fn));
}
