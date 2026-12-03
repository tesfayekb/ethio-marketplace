/**
 * DEC-512 (cursor bundle C4, D4; INC-1461, cursor bundle C13) — A WARNING BEFORE AN ALLOWANCE ENDS.
 * Every allowlist line anywhere in the tree (`key | reason | until`, under `src`, `e2e`, `scripts`,
 * `supabase` and `docs`) whose `until` is a date within 14 days prints one CI warning that names
 * the file, the key and the date, so a census does not turn red on the day it ends. The lines are
 * read through the kit's one parser (`allowanceLines`, scripts/conformance/kit.ts); nothing here
 * parses an allowlist line itself. A date already past is the census's own failure, never a warning.
 * An allowlist of another grammar is named in `OWN_GRAMMAR` with its reason and its checker; a found
 * allowlist that is neither in the kit's grammar nor named there fails the run, so a new one is
 * never skipped. A `fixtures/` folder holds planted files for tests and is not read.
 *
 *   bun scripts/ci/allowance-expiry.ts              # warn; exit 0 (the warning is the answer)
 *   bun scripts/ci/allowance-expiry.ts --self-test  # plant a near line, a far line and a past line; exit 1 unless judged right
 */
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { errorText } from "../../src/lib/error-text";
import { allowanceLines, walkFiles } from "../conformance/kit";

export const WARN_DAYS = 14;
/** The roots a dated allowance can sit under: every allowlist the tree holds is found beneath one. */
export const ROOTS = ["src", "e2e", "scripts", "supabase", "docs"];
/** A folder of this name holds planted files for tests, never a live allowance. */
const FIXTURES_FOLDER = /(?:^|\/)fixtures\//;

/**
 * The allowlists whose lines are not `key | reason | until`, each keyed by its root-relative path
 * with the reason (from the file's own heading) and the checker that reads it. None ends by date.
 */
export const OWN_GRAMMAR: Record<string, string> = {
  "scripts/conformance/migration-proof-keys-allowlist.txt":
    "until is `landed; G39` (landed migrations are never edited)",
  "scripts/conformance/outbound-calls-allowlist.txt":
    "until names the CLI pin; a pin change expires the line",
  "docs/tracking/ssr-error-allowlist.txt":
    "one message pattern per line, `pattern # the test that provokes it`, no end; read by scripts/e2e-failure-report.ts (DEC-083)",
  "scripts/acceptance-doors-allowlist.txt":
    "`function | class | reason`, no end; read by scripts/check-acceptance-doors.ts (DEC-215)",
  "scripts/action-label-allowlist.txt":
    "`key | reason`, no end (the file has no heading of its own); read by scripts/list-action-labels.test.ts",
  "scripts/migration-guard-allowlist.txt":
    "`file | reason | closing migration fragment`, no end; read by scripts/check-migrations.sh (DEC-022-B)",
  "scripts/migration-guard-rls-allowlist.txt":
    "`file | reason | closer fragment`, no end; read by scripts/check-migrations.sh",
  "scripts/migration-mark-allowlist.txt":
    "`file | reason | healing migration stamp`, no end; read by scripts/check-migrations.sh (DEC-022)",
  "scripts/migration-real-row-allowlist.txt":
    "`file | statement head | reason | until/INC`, four cells, a landed file's end is `permanent (landed file)`; read by scripts/conformance/migration-guards.ts (DEC-151)",
  "scripts/public-surface-allowlist.txt":
    "`object | roles | reason`, no end; read by scripts/check-migrations.sh (INC-397)",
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

export type Census = {
  /** Root-relative paths read through the kit's parser. */
  read: string[];
  /** Root-relative paths `OWN_GRAMMAR` names (found, not parsed). */
  named: string[];
  /** The files read, counted under each root. */
  perRoot: Record<string, number>;
};

/**
 * Every `*-allowlist.txt` under `ROOTS` of `base` (a `fixtures/` folder left out), split into the
 * files the kit's grammar reads and the files `own` names. A name in `own` that is gone throws; a
 * found file outside `own` that the kit cannot parse throws, naming the way out.
 */
export function allowlistCensus(base = ".", own: Record<string, string> = OWN_GRAMMAR): Census {
  const found = walkFiles(
    ROOTS.map((root) => join(base, root)).filter((root) => existsSync(root)),
    { ext: ["txt"] },
  )
    .map((file) => relative(base, file))
    .filter((path) => path.endsWith("-allowlist.txt") && !FIXTURES_FOLDER.test(path));
  for (const name of Object.keys(own))
    if (!found.includes(name)) throw new Error(`${name} is named in OWN_GRAMMAR and is gone`);
  const read = found.filter((path) => !Object.hasOwn(own, path));
  for (const path of read) {
    try {
      allowanceLines(join(base, path), { permanent: true, expired: "keep" });
    } catch (error) {
      throw new Error(
        `${path} is not in the kit's grammar (key | reason | until) and OWN_GRAMMAR does not name it; name it there with its reason and its checker (${errorText(error)})`,
      );
    }
  }
  const perRoot = Object.fromEntries(
    ROOTS.map((root) => [root, read.filter((path) => path.startsWith(`${root}/`)).length]),
  );
  return { read, named: found.filter((path) => Object.hasOwn(own, path)), perRoot };
}

/** The allowlist files the warning reads, as paths from the working directory of `base`. */
export function allowlistFiles(base = ".", own: Record<string, string> = OWN_GRAMMAR): string[] {
  return allowlistCensus(base, own).read.map((path) => join(base, path));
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
  try {
    const census = allowlistCensus();
    const lines = warnings(census.read, today);
    for (const line of lines) console.log(line);
    const roots = ROOTS.map((root) => `${root} ${census.perRoot[root]}`).join(", ");
    console.log(
      `allowance-expiry: ${census.read.length} allowlists read (${roots}), ${census.named.length} named in OWN_GRAMMAR, ${lines.length} ending within ${WARN_DAYS} days of ${today}`,
    );
  } catch (error) {
    console.error(`::error title=allowance-expiry::${annotation(errorText(error))}`);
    process.exit(1);
  }
}
