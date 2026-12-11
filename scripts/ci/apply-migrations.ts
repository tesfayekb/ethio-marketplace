/**
 * DEC-620 (10 Dec 2026) — THE OPERATOR'S ONE-CLICK APPLY. `.github/workflows/apply-migrations.yml` runs
 * this file twice: `plan`, which holds no secret, then `apply`, the one step that holds the database's
 * address. The operator starts the workflow by hand from dev, with the target database, the commit the
 * files are read from, and the supervisor's line of files (`<sha256>:<file name>` entries, separated by
 * spaces, in the order they apply).
 *
 * plan (INPUT_TARGET, INPUT_COMMIT, INPUT_FILES; APPLY_DIR, default $RUNNER_TEMP/apply-migrations):
 *   - the target is ethio-staging or ethio-prod; the commit is 40 hex digits and in this checkout's history;
 *     for ethio-prod it is dev's head or an ancestor of it (production takes merged files only, DEC-319);
 *   - 1 to 20 entries, each a sha256 and a file name of supabase/migrations, no file twice, the names in
 *     ascending order (file-name order is mark order, G65);
 *   - each file is read from the commit by git, its sha256 must be the one given, and its declared mark
 *     (scripts/lib/migration-mark.ts, the one reader) must rise from file to file;
 *   - the files are written to APPLY_DIR with plan.json; nothing reaches a database.
 * apply (DATABASE_URL, the environment's secret; PSQL, default psql):
 *   - the address is split into libpq's own environment (PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE,
 *     PGSSLMODE=verify-full, PGSSLROOTCERT): it is never a command's argument (CF-SECARGS's law) and never
 *     printed; its host, user and password are masked in the log and redacted from every line this file
 *     prints, and so is every IPv4 or IPv6 address a line carries (INC-1580); every psql call runs at
 *     VERBOSITY=terse (severity, primary text and position only: no DETAIL or CONTEXT line);
 *   - the server is verified (INC-1579): libpq checks its certificate against the target's Supabase root
 *     certificate, committed beside this file (scripts/ci/supabase-ca/) and pinned below by its
 *     sha256; a missing or changed certificate refuses the run before any psql call;
 *   - for each file in order: its mark already in public.migration_marks → skipped; otherwise psql runs
 *     the file whole (-X, ON_ERROR_STOP, --single-transaction: a failed file keeps nothing) from its bytes
 *     as committed (LF line ends: THE CARRIER LAW, G65), then reads the mark back; the first failure stops
 *     the run and no later file is run;
 *   - the job summary carries one row per file: its sha256, its mark, the mark before, the result.
 * Guard: scripts/ci/apply-migrations.test.ts (CF-APM-1 to CF-APM-4, CF-APM-6); CF-APM-5 in
 * scripts/lib/migration-mark.test.ts.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ownValue } from "../../src/lib/own-key";
import { ownMarkOf } from "../lib/migration-mark";
import { flaggedPattern, pattern } from "../lib/pattern";

export const TARGETS = ["ethio-staging", "ethio-prod"] as const;
export const MAX_FILES = 20;
const ENTRY = /^([0-9a-f]{64}):(\d{14}_[A-Za-z0-9-]+\.sql)$/;

export type PlanRow = { file: string; sha256: string; mark: string };
export type Plan = { target: string; commit: string; rows: PlanRow[] };

class Refusal extends Error {}
function refuse(what: string): never {
  throw new Refusal(what);
}

function git(repo: string, args: string[]): { status: number; out: Buffer } {
  const run = spawnSync("git", args, { cwd: repo, maxBuffer: 64 * 1024 * 1024 });
  return { status: run.status ?? 1, out: run.stdout ?? Buffer.alloc(0) };
}

/** The entries of the files input, refused whole on the first bad one. */
export function parseEntries(input: string): Array<{ sha256: string; file: string }> {
  const words = input
    .trim()
    .split(/\s+/)
    .filter((w) => w !== "");
  if (words.length === 0) refuse("the files input is empty");
  if (words.length > MAX_FILES)
    refuse(`the files input names ${words.length} files; at most ${MAX_FILES} a run`);
  const entries = words.map((word) => {
    const m = ENTRY.exec(word);
    if (!m)
      refuse(`not a <sha256>:<file name> entry of supabase/migrations: ${word.slice(0, 120)}`);
    return { sha256: m[1] ?? "", file: m[2] ?? "" };
  });
  const names = entries.map((e) => e.file);
  if (new Set(names).size !== names.length) refuse("a file is named twice");
  names.forEach((name, i) => {
    const before = names[i - 1];
    if (before !== undefined && name <= before)
      refuse(`the files are not in ascending order: ${before} before ${name}`);
  });
  return entries;
}

/** plan: check every input against the commit and write the files and plan.json; no database. */
export function plan(env: NodeJS.ProcessEnv, repo: string): Plan {
  const target = env.INPUT_TARGET ?? "";
  if (!(TARGETS as readonly string[]).includes(target))
    refuse(`the target is ${target || "empty"}; it is ethio-staging or ethio-prod`);
  const commit = env.INPUT_COMMIT ?? "";
  if (!/^[0-9a-f]{40}$/.test(commit)) refuse("the commit is not 40 lower-case hex digits");
  if (git(repo, ["cat-file", "-e", `${commit}^{commit}`]).status !== 0)
    refuse(`the commit ${commit} is not in this repository's history`);
  if (
    target === "ethio-prod" &&
    git(repo, ["merge-base", "--is-ancestor", commit, "HEAD"]).status !== 0
  ) {
    refuse(`the commit ${commit} is not on dev: production takes merged files only (DEC-319)`);
  }
  const entries = parseEntries(env.INPUT_FILES ?? "");
  const dir = env.APPLY_DIR || join(env.RUNNER_TEMP || "/tmp", "apply-migrations");
  mkdirSync(dir, { recursive: true });
  const rows: PlanRow[] = [];
  for (const { sha256, file } of entries) {
    const shown = git(repo, ["show", `${commit}:supabase/migrations/${file}`]);
    if (shown.status !== 0) refuse(`${file} is not in supabase/migrations at ${commit}`);
    const actual = createHash("sha256").update(shown.out).digest("hex");
    if (actual !== sha256)
      refuse(`${file}: its sha256 at ${commit} is ${actual}, not the ${sha256} given`);
    const mark = ownMarkOf(shown.out.toString("utf8"), file);
    if (!/^\d{14}$/.test(mark)) refuse(`${file} declares no 14-digit mark`);
    const before = rows[rows.length - 1];
    if (before && mark <= before.mark)
      refuse(`${file}'s mark ${mark} does not rise above ${before.file}'s ${before.mark}`);
    writeFileSync(join(dir, file), shown.out);
    rows.push({ file, sha256, mark });
  }
  const result: Plan = { target, commit, rows };
  writeFileSync(join(dir, "plan.json"), JSON.stringify(result, null, 1));
  return result;
}

type Conn = { env: Record<string, string>; secrets: string[] };

/**
 * INC-1579: each target's Supabase root certificate, beside this file, pinned by its sha256. Both projects
 * are served under one root (Supabase Root 2021 CA, valid to 26 Apr 2031; the operator's two downloads of
 * 10 Dec 2026 are one file), so both targets name it; a target whose root changes gets its own file here.
 */
export const ROOT_CERTS: Record<(typeof TARGETS)[number], { file: string; sha256: string }> = {
  "ethio-staging": {
    file: "supabase-ca/prod-ca-2021.crt",
    sha256: "700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7",
  },
  "ethio-prod": {
    file: "supabase-ca/prod-ca-2021.crt",
    sha256: "700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7",
  },
};

/** The target's root certificate's path, refused when it is missing or not the pinned file. */
export function rootCertOf(target: string, base: string = import.meta.url): string {
  const pin = ownValue(ROOT_CERTS, target);
  if (!pin) refuse(`no root certificate is pinned for ${target}`);
  const path = fileURLToPath(new URL(pin.file, base));
  let bytes: Buffer;
  try {
    bytes = readFileSync(path);
  } catch {
    refuse(`the root certificate for ${target} is missing: scripts/ci/${pin.file}`);
  }
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (actual !== pin.sha256)
    refuse(`the root certificate for ${target} is not the pinned file (its sha256 is ${actual})`);
  return path;
}

/** The address split into libpq's environment; the parts that must never be printed. */
export function connectionOf(url: string, rootCert: string): Conn {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    refuse("the environment's DATABASE_URL secret is not an address (postgresql://…)");
  }
  if (u.protocol !== "postgresql:" && u.protocol !== "postgres:")
    refuse("the environment's DATABASE_URL secret is not a postgresql:// address");
  const user = decodeURIComponent(u.username);
  const password = decodeURIComponent(u.password);
  if (!u.hostname || !user || !password)
    refuse("the environment's DATABASE_URL secret lacks its host, user or password");
  return {
    env: {
      PGHOST: u.hostname,
      PGPORT: u.port || "5432",
      PGUSER: user,
      PGPASSWORD: password,
      PGDATABASE: decodeURIComponent(u.pathname.replace(/^\//, "")) || "postgres",
      PGSSLMODE: "verify-full",
      PGSSLROOTCERT: rootCert,
      PGCONNECT_TIMEOUT: "15",
      PGAPPNAME: "apply-migrations",
    },
    secrets: [password, user, u.hostname].filter((s) => s.length >= 3),
  };
}

// INC-1580: libpq names the server's resolved address beside its host in a connection failure. Every IPv4
// literal and every IPv6 literal (RFC 4291 §2.2: its nine written shapes, the short ones included) is
// masked; the lookarounds keep a match from starting or ending inside a longer word and from stopping
// short of a dotted tail, so a time, a version, a mark, a hash and a cast are left as they are.
const IPV4 = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
const HEXTET = /[0-9A-Fa-f]{1,4}/;
const V6_FULL = pattern`(?:${HEXTET}:){7}${HEXTET}`;
const V6_ENDS = pattern`(?:${HEXTET}:){1,7}:`;
const V6_GAP_6 = pattern`(?:${HEXTET}:){1,6}:${HEXTET}`;
const V6_GAP_5 = pattern`(?:${HEXTET}:){1,5}(?::${HEXTET}){1,2}`;
const V6_GAP_4 = pattern`(?:${HEXTET}:){1,4}(?::${HEXTET}){1,3}`;
const V6_GAP_3 = pattern`(?:${HEXTET}:){1,3}(?::${HEXTET}){1,4}`;
const V6_GAP_2 = pattern`(?:${HEXTET}:){1,2}(?::${HEXTET}){1,5}`;
const V6_GAP_1 = pattern`${HEXTET}:(?::${HEXTET}){1,6}`;
const V6_LEADING = pattern`:(?::${HEXTET}){1,7}`;
const IPV6 = flaggedPattern(
  "g",
)`(?<![0-9A-Za-z:.])(?:${V6_FULL}|${V6_ENDS}|${V6_GAP_6}|${V6_GAP_5}|${V6_GAP_4}|${V6_GAP_3}|${V6_GAP_2}|${V6_GAP_1}|${V6_LEADING})(?![0-9A-Za-z:]|\\.\\d)`;

export function redact(text: string, secrets: string[]): string {
  let out = text;
  for (const s of secrets) out = out.split(s).join("<withheld>");
  return out.replace(IPV6, "<address>").replace(IPV4, "<address>");
}

type Psql = (args: string[]) => { status: number; out: string; err: string };

function psqlOf(env: NodeJS.ProcessEnv, conn: Conn): Psql {
  const program = env.PSQL || "psql";
  const childEnv: NodeJS.ProcessEnv = {
    PATH: env.PATH ?? "",
    HOME: env.HOME ?? "",
    LANG: "C.UTF-8",
    ...conn.env,
  };
  // The one place psql is spawned. Every call runs at terse verbosity: an error report holds severity,
  // primary text and position only, so no DETAIL, HINT, QUERY or CONTEXT line reaches the log or the summary.
  return (args) => {
    const run = spawnSync(program, ["-v", "VERBOSITY=terse", ...args], {
      env: childEnv,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
      timeout: 10 * 60 * 1000,
    });
    return {
      status: run.status ?? 1,
      out: run.stdout ?? "",
      err: (run.stderr ?? "") + (run.error ? String(run.error.message) : ""),
    };
  };
}

function markApplied(psql: Psql, mark: string, secrets: string[]): boolean {
  const read = psql([
    "-X",
    "-A",
    "-t",
    "-v",
    "ON_ERROR_STOP=1",
    "-c",
    `select 1 from public.migration_marks where version = '${mark}'`,
  ]);
  if (read.status !== 0)
    refuse(
      `the mark ${mark} could not be read: ${redact(read.err.trim().split("\n").slice(-3).join(" "), secrets)}`,
    );
  return read.out.trim() === "1";
}

/** apply: run the planned files in order on the database DATABASE_URL names. Returns the summary rows. */
export function apply(
  env: NodeJS.ProcessEnv,
  log: (line: string) => void,
): { ok: boolean; table: string } {
  const dir = env.APPLY_DIR || join(env.RUNNER_TEMP || "/tmp", "apply-migrations");
  const planned = JSON.parse(readFileSync(join(dir, "plan.json"), "utf8")) as Plan;
  if (!env.DATABASE_URL) refuse(`the environment ${planned.target} holds no DATABASE_URL secret`);
  const conn = connectionOf(env.DATABASE_URL, rootCertOf(planned.target));
  // GitHub's runner hides a masked value in every later log line; the command line itself is not shown.
  if (env.GITHUB_ACTIONS === "true") for (const s of conn.secrets) log(`::add-mask::${s}`);
  const say = (line: string) => log(redact(line, conn.secrets));
  const psql = psqlOf(env, conn);
  const rows: string[] = [];
  let ok = true;
  for (const [i, row] of planned.rows.entries()) {
    const cells = [`${i + 1}`, `\`${row.file}\``, `\`${row.sha256.slice(0, 12)}\``, row.mark];
    if (!ok) {
      rows.push(`| ${[...cells, "-", "not run (an earlier file failed)"].join(" | ")} |`);
      continue;
    }
    if (markApplied(psql, row.mark, conn.secrets)) {
      say(`${row.file}: mark ${row.mark} is already applied on ${planned.target}; skipped`);
      rows.push(`| ${[...cells, "applied", "skipped (already applied)"].join(" | ")} |`);
      continue;
    }
    say(`${row.file}: applying on ${planned.target} (mark ${row.mark})`);
    const run = psql([
      "-X",
      "-q",
      "-v",
      "ON_ERROR_STOP=1",
      "--single-transaction",
      "-f",
      join(dir, row.file),
    ]);
    if (run.status !== 0) {
      ok = false;
      const why = redact(run.err.trim().split("\n").slice(-6).join(" / "), conn.secrets);
      say(
        `::error::${row.file} failed on ${planned.target}; nothing of it was kept and no later file ran: ${why}`,
      );
      rows.push(
        `| ${[...cells, "absent", `FAILED: ${why.replace(/\|/g, "/").slice(0, 300)}`].join(" | ")} |`,
      );
      continue;
    }
    if (!markApplied(psql, row.mark, conn.secrets)) {
      ok = false;
      say(`::error::${row.file} ran, and its mark ${row.mark} is not in public.migration_marks`);
      rows.push(`| ${[...cells, "absent", "FAILED: ran, mark not read back"].join(" | ")} |`);
      continue;
    }
    say(`${row.file}: applied; mark ${row.mark} read back`);
    rows.push(`| ${[...cells, "absent", "applied, mark read back"].join(" | ")} |`);
  }
  const table = [
    `### Apply on ${planned.target} — commit \`${planned.commit}\``,
    "",
    "| # | File | sha256 | Mark | Before | Result |",
    "| --- | --- | --- | --- | --- | --- |",
    ...rows,
    "",
  ].join("\n");
  return { ok, table };
}

function main(argv: string[]): number {
  const mode = argv[0];
  const summary = process.env.GITHUB_STEP_SUMMARY;
  try {
    if (mode === "plan") {
      const p = plan(process.env, process.env.APPLY_REPO || process.cwd());
      const lines = [
        `### Plan for ${p.target} — commit \`${p.commit}\``,
        "",
        "| # | File | sha256 | Mark |",
        "| --- | --- | --- | --- |",
        ...p.rows.map((r, i) => `| ${i + 1} | \`${r.file}\` | \`${r.sha256}\` | ${r.mark} |`),
        "",
      ];
      for (const r of p.rows) console.log(`${r.file}: sha256 ${r.sha256} matches; mark ${r.mark}`);
      if (summary) appendFileSync(summary, lines.join("\n") + "\n");
      return 0;
    }
    if (mode === "apply") {
      const { ok, table } = apply(process.env, (line) => console.log(line));
      if (summary) appendFileSync(summary, table + "\n");
      return ok ? 0 : 1;
    }
    console.error("usage: bun scripts/ci/apply-migrations.ts plan|apply");
    return 2;
  } catch (e) {
    if (e instanceof Refusal) {
      console.log(`::error::REFUSED: ${e.message}`);
      if (summary) appendFileSync(summary, `REFUSED: ${e.message}\n`);
      return 1;
    }
    throw e;
  }
}

if (import.meta.main) process.exit(main(process.argv.slice(2)));
