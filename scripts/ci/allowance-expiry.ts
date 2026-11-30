/**
 * DEC-512 (cursor bundle C4, D4) — A WARNING BEFORE AN ALLOWANCE ENDS. Every conformance allowlist
 * line (`key | reason | until`) whose `until` is a date within 14 days prints one CI warning that
 * names the file, the key and the date, so a census does not turn red on the day it ends. The lines
 * are read through the kit's one parser (`allowanceLines`, scripts/conformance/kit.ts); nothing here
 * parses an allowlist line itself. A date already past is the census's own failure, never a warning.
 *
 *   bun scripts/ci/allowance-expiry.ts              # warn; exit 0 (the warning is the answer)
 *   bun scripts/ci/allowance-expiry.ts --self-test  # plant a near line, a far line and a past line; exit 1 unless judged right
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { allowanceLines, walkFiles } from "../conformance/kit";

export const WARN_DAYS = 14;
const DIR = "scripts/conformance";

/**
 * The two allowlists whose third cell is not a date or a record number — a migration's `landed; G39`
 * and the CLI pin — and so never end by date.
 */
export const OWN_GRAMMAR: Record<string, string> = {
  "migration-proof-keys-allowlist.txt":
    "until is `landed; G39` (landed migrations are never edited)",
  "outbound-calls-allowlist.txt": "until names the CLI pin; a pin change expires the line",
};

export type Ending = { file: string; line: number; key: string; until: string; days: number };

const DAY_MS = 86_400_000;
const dayOf = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);

/** The lines of one allowlist whose date is today or within `days` days after it, soonest first. */
export function endingSoon(file: string, today: string, days = WARN_DAYS): Ending[] {
  const found: Ending[] = [];
  for (const row of allowanceLines(file, { permanent: true, expired: "keep" })) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.until)) continue;
    const left = Math.round((dayOf(row.until) - dayOf(today)) / DAY_MS);
    if (left >= 0 && left <= days)
      found.push({ file, line: row.line, key: row.key, until: row.until, days: left });
  }
  return found.sort((a, b) => a.days - b.days || a.line - b.line);
}

/** The allowlist files of `dir`, and what the census of them did not read (a stale own-grammar name throws). */
export function allowlistFiles(dir: string, files = walkFiles([dir], { ext: ["txt"] })): string[] {
  const all = files.map((file) => basename(file)).filter((name) => name.endsWith("-allowlist.txt"));
  for (const name of Object.keys(OWN_GRAMMAR))
    if (!all.includes(name)) throw new Error(`${dir}/${name} is named in OWN_GRAMMAR and is gone`);
  return all.filter((name) => !Object.hasOwn(OWN_GRAMMAR, name)).map((name) => join(dir, name));
}

/** A GitHub annotation's text, escaped as the runner reads it. */
const annotation = (text: string) =>
  text.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A");

/** The warning lines for every file, for `today`. */
export function warnings(files: string[], today: string): string[] {
  return files.flatMap((file) =>
    endingSoon(file, today).map(
      (e) =>
        `::warning file=${e.file},line=${e.line}::${annotation(
          `allowance "${e.key}" in ${e.file}:${e.line} ends ${e.until} (${e.days === 0 ? "today" : `in ${e.days} day${e.days === 1 ? "" : "s"}`}); renew it with a reason or remove it`,
        )}`,
    ),
  );
}

function selfTest(): number {
  const dir = mkdtempSync(join(tmpdir(), "allowance-expiry-"));
  try {
    const file = join(dir, "planted-allowlist.txt");
    const today = "2030-01-10";
    writeFileSync(
      file,
      [
        "# planted",
        "near | ends in four days | 2030-01-14",
        "edge | the fourteenth day | 2030-01-24",
        "far | fifteen days | 2030-01-25",
        "past | already over | 2030-01-09",
        "record | a record number | INC-1",
        "forever | no date | permanent",
        "",
      ].join("\n"),
    );
    const got = endingSoon(file, today).map((e) => [e.key, e.days]);
    const want = [
      ["near", 4],
      ["edge", 14],
    ];
    if (JSON.stringify(got) !== JSON.stringify(want)) {
      console.error(`allowance-expiry self-test FAILED: read ${JSON.stringify(got)}`);
      return 1;
    }
    const lines = warnings([file], today);
    if (lines.length !== 2 || !lines[0]?.includes(`${file}:2 ends 2030-01-14`)) {
      console.error(
        "allowance-expiry self-test FAILED: the warning does not name file, key and date",
      );
      return 1;
    }
    console.log(
      "allowance-expiry self-test OK: the near line warns; far, past, record and permanent do not",
    );
    return 0;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  if (process.argv[2] === "--self-test") process.exit(selfTest());
  const today = new Date().toISOString().slice(0, 10);
  const files = allowlistFiles(DIR);
  const lines = warnings(files, today);
  for (const line of lines) console.log(line);
  console.log(
    `allowance-expiry: ${files.length} allowlists read, ${lines.length} ending within ${WARN_DAYS} days of ${today}`,
  );
}
