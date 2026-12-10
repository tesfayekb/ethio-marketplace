import { spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { connectionOf, parseEntries, redact, ROOT_CERTS, rootCertOf } from "./apply-migrations";
import { readWorkflow, triggersOf } from "../conformance/workflow-reader";

/**
 * DEC-620 (10 Dec 2026) — THE OPERATOR'S ONE-CLICK APPLY. `.github/workflows/apply-migrations.yml`
 * applies a commit's migration files on ethio-staging or ethio-prod through scripts/ci/apply-migrations.ts.
 *   CF-APM-1 the workflow's shape: a hand-started dispatch and nothing else; read-only contents; the job
 *            runs only from dev and only when the repository's owner started it; its environment is the
 *            target; one run per target, never cancelled; no input inside a `run:` line; the one secret,
 *            DATABASE_URL, in the apply step's `env:` alone; the checkout keeps no credentials. Each
 *            breach is planted and refused.
 *   CF-APM-2 plan refuses every bad input before any file is written: a target, a commit, an entry, a
 *            file named twice, files out of order, too many files, a file absent at the commit, a sha256
 *            that differs, a mark that does not rise, a production commit that is not on dev.
 *   CF-APM-3 apply runs the files in order, skips a file whose mark is applied, reads each mark back,
 *            stops at the first failure and runs no later file, and its summary has one row per file.
 *   CF-APM-4 the address reaches psql by libpq's environment alone: no argument of any psql call and no
 *            line printed (but GitHub's mask lines, inside Actions only) holds its password, user or host.
 *   CF-APM-5 (one mark reader) sits beside the reader, scripts/lib/migration-mark.test.ts.
 *   CF-APM-6 the server is verified (INC-1579): each target's root certificate is committed beside the
 *     script and is the pinned file; a missing or changed one refuses; libpq gets verify-full and its path;
 *     and an address libpq prints in a failure is masked (INC-1580).
 */

const WORKFLOW = ".github/workflows/apply-migrations.yml";
const SCRIPT = join(process.cwd(), "scripts/ci/apply-migrations.ts");
const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});
function temp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  dirs.push(d);
  return d;
}

/** The findings of CF-APM-1 for a workflow text; [] when its shape holds. */
function shapeFindings(text: string): string[] {
  const out: string[] = [];
  const triggers = triggersOf(text);
  if (triggers.length !== 1 || triggers[0] !== "workflow_dispatch")
    out.push(`triggers: ${triggers.join(",")}`);
  if (!/\npermissions:\n {2}contents: read\n/.test(text))
    out.push("permissions are not contents: read alone");
  if (
    !text.includes(
      "\n    if: github.ref == 'refs/heads/dev' && github.triggering_actor == github.repository_owner\n",
    )
  )
    out.push("the job's if");
  if (!text.includes("\n    environment: ${{ inputs.target }}\n")) out.push("the environment");
  if (
    !/\n {2}group: apply-migrations-\$\{\{ inputs\.target \}\}\n {2}cancel-in-progress: false\n/.test(
      text,
    )
  )
    out.push("the concurrency");
  if (!text.includes("persist-credentials: false")) out.push("the checkout keeps credentials");
  const jobs = readWorkflow(WORKFLOW, text);
  for (const job of jobs) {
    for (const step of job.steps) {
      const run = step.text.split("\n");
      const start = run.findIndex((l) => /^\s+run:/.test(l));
      if (
        start >= 0 &&
        run
          .slice(start)
          .some(
            (l) => /\$\{\{\s*(inputs|github\.event\.inputs)\./.test(l) && !/^\s+[A-Z_]+:/.test(l),
          )
      ) {
        out.push(`an input inside a run line (line ${step.line})`);
      }
    }
  }
  const secrets = [...text.matchAll(/\$\{\{\s*secrets\.([A-Za-z_]+)\s*\}\}/g)];
  if (secrets.length !== 1 || secrets[0]?.[1] !== "DATABASE_URL")
    out.push(`secrets named: ${secrets.map((m) => m[1]).join(",") || "none"}`);
  const applyStep = jobs
    .flatMap((j) => j.steps)
    .find((s) => s.text.includes("apply-migrations.ts apply"));
  if (
    !applyStep ||
    !/\n\s+env:\n\s+DATABASE_URL: \$\{\{ secrets\.DATABASE_URL \}\}\n/.test(applyStep.text + "\n")
  )
    out.push("the secret is not in the apply step's env");
  return out;
}

describe("CF-APM-1 the workflow's shape", () => {
  const text = readFileSync(WORKFLOW, "utf8");
  it("holds", () => {
    expect(shapeFindings(text)).toEqual([]);
  });
  it("refuses each planted breach", () => {
    const plants: Array<[string, string]> = [
      ["workflow_dispatch:\n", "workflow_dispatch:\n  push:\n    branches: [dev]\n"],
      ["permissions:\n  contents: read\n", "permissions:\n  contents: write\n"],
      [" && github.triggering_actor == github.repository_owner", ""],
      ["environment: ${{ inputs.target }}", "environment: ethio-staging"],
      ["cancel-in-progress: false", "cancel-in-progress: true"],
      ["persist-credentials: false", "persist-credentials: true"],
      [
        "bun scripts/ci/apply-migrations.ts plan",
        "bun scripts/ci/apply-migrations.ts plan ${{ inputs.files }}",
      ],
      [
        "        run: bun scripts/ci/apply-migrations.ts apply",
        "          OTHER: ${{ secrets.OTHER_KEY }}\n        run: bun scripts/ci/apply-migrations.ts apply",
      ],
    ];
    for (const [from, to] of plants) {
      expect(text.includes(from), from).toBe(true);
      expect(shapeFindings(text.replace(from, to)).length, to).toBeGreaterThan(0);
    }
  });
});

const PREV = "20261210100000";
function migration(mark: string, previous: string, body = "select 1;"): string {
  return `-- planted\nDO $pre$ BEGIN IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '${previous}') THEN RAISE EXCEPTION 'x'; END IF; END $pre$;\n${body}\nINSERT INTO public.migration_marks (version) VALUES ('${mark}') ON CONFLICT DO NOTHING;\n`;
}
const sha = (text: string) => createHash("sha256").update(text).digest("hex");
function g(repo: string, ...args: string[]): string {
  const r = spawnSync("git", args, { cwd: repo, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
}

/** A repository whose dev holds three files; a side commit holds a fourth that dev lacks. */
function fixture(): { repo: string; head: string; side: string; files: Record<string, string> } {
  const repo = temp("apm-repo-");
  g(repo, "init", "-q", "-b", "dev");
  g(repo, "config", "user.email", "t@example.invalid");
  g(repo, "config", "user.name", "t");
  mkdirSync(join(repo, "supabase/migrations"), { recursive: true });
  const files: Record<string, string> = {
    "20261210064500_aaaaaaaa-0000-4000-8000-000000000001.sql": migration("20261210110000", PREV),
    "20261210064600_aaaaaaaa-0000-4000-8000-000000000002.sql": migration(
      "20261210110100",
      "20261210110000",
    ),
    "20261210064700_aaaaaaaa-0000-4000-8000-000000000003.sql": migration(
      "20261210110200",
      "20261210110100",
      "select 'FAIL_HERE';",
    ),
  };
  for (const [name, text] of Object.entries(files))
    writeFileSync(join(repo, "supabase/migrations", name), text);
  g(repo, "add", ".");
  g(repo, "commit", "-q", "-m", "dev");
  const head = g(repo, "rev-parse", "HEAD");
  g(repo, "switch", "-q", "-c", "side");
  const fourth = "20261210064800_aaaaaaaa-0000-4000-8000-000000000004.sql";
  files[fourth] = migration("20261210110300", "20261210110200");
  writeFileSync(join(repo, "supabase/migrations", fourth), files[fourth] ?? "");
  g(repo, "add", ".");
  g(repo, "commit", "-q", "-m", "side");
  const side = g(repo, "rev-parse", "HEAD");
  g(repo, "switch", "-q", "dev");
  return { repo, head, side, files };
}

function run(mode: string, env: Record<string, string>, cwd: string) {
  const r = spawnSync("bun", [SCRIPT, mode], {
    cwd,
    encoding: "utf8",
    env: { PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "", ...env },
  });
  return { status: r.status, out: (r.stdout ?? "") + (r.stderr ?? "") };
}
const entry = (files: Record<string, string>, name: string) => `${sha(files[name] ?? "")}:${name}`;

describe("CF-APM-2 plan refuses every bad input", () => {
  it("refuses each planted input, and writes no file", () => {
    const { repo, head, side, files } = fixture();
    const names = Object.keys(files).sort();
    const [n0 = "", n1 = "", , n3 = ""] = names;
    const good = [n0, n1].map((n) => entry(files, n)).join(" ");
    const cases: Array<[Record<string, string>, RegExp]> = [
      [
        { INPUT_TARGET: "ethio-dev", INPUT_COMMIT: head, INPUT_FILES: good },
        /the target is ethio-dev/,
      ],
      [
        { INPUT_TARGET: "ethio-staging", INPUT_COMMIT: head.slice(0, 12), INPUT_FILES: good },
        /not 40 lower-case hex/,
      ],
      [
        { INPUT_TARGET: "ethio-staging", INPUT_COMMIT: "0".repeat(40), INPUT_FILES: good },
        /not in this repository's history/,
      ],
      [
        { INPUT_TARGET: "ethio-staging", INPUT_COMMIT: head, INPUT_FILES: `${good} ../etc/passwd` },
        /not a <sha256>:<file name> entry/,
      ],
      [
        {
          INPUT_TARGET: "ethio-staging",
          INPUT_COMMIT: head,
          INPUT_FILES: `${good} ${entry(files, n0)}`,
        },
        /named twice/,
      ],
      [
        {
          INPUT_TARGET: "ethio-staging",
          INPUT_COMMIT: head,
          INPUT_FILES: `${entry(files, n1)} ${entry(files, n0)}`,
        },
        /not in ascending order/,
      ],
      [
        {
          INPUT_TARGET: "ethio-staging",
          INPUT_COMMIT: head,
          INPUT_FILES: Array.from(
            { length: 21 },
            (_, i) => `${"a".repeat(64)}:202612100${String(i).padStart(5, "0")}_x.sql`,
          ).join(" "),
        },
        /at most 20/,
      ],
      [
        { INPUT_TARGET: "ethio-staging", INPUT_COMMIT: head, INPUT_FILES: entry(files, n3) },
        /is not in supabase\/migrations at/,
      ],
      [
        {
          INPUT_TARGET: "ethio-staging",
          INPUT_COMMIT: head,
          INPUT_FILES: `${"b".repeat(64)}:${n0}`,
        },
        /its sha256 at .* is [0-9a-f]{64}, not the b{64} given/,
      ],
      [
        { INPUT_TARGET: "ethio-prod", INPUT_COMMIT: side, INPUT_FILES: entry(files, n3) },
        /is not on dev/,
      ],
    ];
    for (const [env, expected] of cases) {
      const applyDir = join(temp("apm-dir-"), "out");
      const r = run("plan", { ...env, APPLY_DIR: applyDir }, repo);
      expect(r.status, JSON.stringify(env)).toBe(1);
      expect(r.out).toMatch(expected);
      expect(spawnSync("ls", [applyDir]).stdout?.toString() ?? "").not.toMatch(/plan\.json/);
    }
    expect(() => parseEntries("")).toThrow(/empty/);
  });
  it("refuses a mark that does not rise", () => {
    const repo = temp("apm-fall-");
    g(repo, "init", "-q", "-b", "dev");
    g(repo, "config", "user.email", "t@example.invalid");
    g(repo, "config", "user.name", "t");
    mkdirSync(join(repo, "supabase/migrations"), { recursive: true });
    const a = "20261210064500_bbbbbbbb-0000-4000-8000-000000000001.sql";
    const b = "20261210064600_bbbbbbbb-0000-4000-8000-000000000002.sql";
    writeFileSync(join(repo, "supabase/migrations", a), migration("20261210120000", PREV));
    writeFileSync(join(repo, "supabase/migrations", b), migration("20261210110000", PREV));
    g(repo, "add", ".");
    g(repo, "commit", "-q", "-m", "x");
    const files = {
      [a]: migration("20261210120000", PREV),
      [b]: migration("20261210110000", PREV),
    };
    const r = run(
      "plan",
      {
        INPUT_TARGET: "ethio-staging",
        INPUT_COMMIT: g(repo, "rev-parse", "HEAD"),
        INPUT_FILES: `${entry(files, a)} ${entry(files, b)}`,
        APPLY_DIR: join(temp("apm-d-"), "o"),
      },
      repo,
    );
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/does not rise above/);
  });
});

// Rule 50: a fake secret is made at run time, never written as a secret-shaped literal.
const PASSWORD = `pw-${randomBytes(12).toString("hex")}`;
const HOST = "pooler.planted.invalid";
const USER = "postgres.plantedref";
const URL_OK = `postgresql://${USER}:${PASSWORD}@${HOST}:5432/postgres`;
const STAGING_CERT = join(process.cwd(), "scripts/ci", ROOT_CERTS["ethio-staging"].file);

/** A fake psql beside its state: marks.txt is the ledger; calls.log records every argv and libpq variable. */
function fakePsql(applied: string[]): { psql: string; dir: string } {
  const dir = temp("apm-psql-");
  writeFileSync(join(dir, "marks.txt"), applied.map((m) => `${m}\n`).join(""));
  const psql = join(dir, "psql");
  writeFileSync(
    psql,
    `#!/usr/bin/env bash
here="$(dirname "$0")"
all=" $* "
printf 'ARGS %s\\n' "$*" >> "$here/calls.log"
printf 'ENV %s %s %s %s %s %s %s\\n' "$PGHOST" "$PGPORT" "$PGUSER" "$PGPASSWORD" "$PGDATABASE" "$PGSSLMODE" "$PGSSLROOTCERT" >> "$here/calls.log"
if [ "$PGPASSWORD" = "wrong" ]; then
  echo "psql: error: connection to server at \\"$PGHOST\\" (203.0.113.7), port 5432 failed: FATAL: password authentication failed for user \\"$PGUSER\\"" >&2
  echo "connection to server at \\"$PGHOST\\" (2001:db8:85a3::7), port 5432 failed: FATAL: password authentication failed for user \\"$PGUSER\\"" >&2
  exit 2
fi
file=""; query=""
while [ $# -gt 0 ]; do case "$1" in -f) file="$2"; shift ;; -c) query="$2"; shift ;; esac; shift; done
if [ -n "$query" ]; then v="$(printf '%s' "$query" | grep -oE "[0-9]{14}")"; grep -qx "$v" "$here/marks.txt" && echo 1; exit 0; fi
if [ -n "$file" ]; then
  if grep -q FAIL_HERE "$file"; then
    echo "ERROR:  planted failure in $file" >&2
    # a server error report: the DETAIL line (a stored row) is left out at terse verbosity, as psql does
    case "$all" in *" VERBOSITY=terse "*) ;; *) echo "DETAIL:  Failing row contains (planted-row-value)" >&2 ;; esac
    exit 3
  fi
  grep -oE "migration_marks \\(version\\) VALUES \\('[0-9]{14}'" "$file" | grep -oE "[0-9]{14}" | tail -1 >> "$here/marks.txt"
  exit 0
fi
exit 9
`,
  );
  chmodSync(psql, 0o755);
  return { psql, dir };
}

describe("CF-APM-3 apply: order, skip, read back, stop", () => {
  it("skips the applied file, applies the next, stops at the failure and runs nothing after it", () => {
    const { repo, head, side, files } = fixture();
    const names = Object.keys(files).sort();
    const applyDir = join(temp("apm-dir-"), "out");
    const p = run(
      "plan",
      {
        INPUT_TARGET: "ethio-staging",
        INPUT_COMMIT: side,
        INPUT_FILES: names.map((n) => entry(files, n)).join(" "),
        APPLY_DIR: applyDir,
      },
      repo,
    );
    expect(p.status, p.out).toBe(0);
    expect(head).not.toBe(side);
    const { psql, dir } = fakePsql([PREV, "20261210110000"]);
    const summary = join(dir, "summary.md");
    const a = run(
      "apply",
      { APPLY_DIR: applyDir, PSQL: psql, DATABASE_URL: URL_OK, GITHUB_STEP_SUMMARY: summary },
      repo,
    );
    expect(a.status, a.out).toBe(1);
    const table = readFileSync(summary, "utf8");
    expect(table).toMatch(
      new RegExp(`\\| 1 \\| \`${names[0]}\` .* \\| applied \\| skipped \\(already applied\\) \\|`),
    );
    expect(table).toMatch(
      new RegExp(`\\| 2 \\| \`${names[1]}\` .* \\| absent \\| applied, mark read back \\|`),
    );
    expect(table).toMatch(
      new RegExp(`\\| 3 \\| \`${names[2]}\` .* \\| absent \\| FAILED: .*planted failure`),
    );
    expect(table).toMatch(
      new RegExp(`\\| 4 \\| \`${names[3]}\` .* \\| - \\| not run \\(an earlier file failed\\) \\|`),
    );
    const calls = readFileSync(join(dir, "calls.log"), "utf8");
    const applied = [...calls.matchAll(/ARGS .*-f (\S+)/g)].map((m) =>
      (m[1] ?? "").split("/").pop(),
    );
    expect(applied).toEqual([names[1], names[2]]);
    expect(calls).toMatch(/--single-transaction -f /);
    expect(calls).toMatch(/ON_ERROR_STOP=1/);
    // every psql call (the mark reads and the file runs alike) is made at terse verbosity: an error
    // report holds severity, primary text and position only, so no DETAIL line reaches the log or the summary
    const argLines = calls.split("\n").filter((l) => l.startsWith("ARGS "));
    expect(argLines.length).toBeGreaterThan(0);
    for (const line of argLines) expect(line, line).toContain("-v VERBOSITY=terse");
    expect(a.out + table).not.toContain("planted-row-value");
    expect(readFileSync(join(dir, "marks.txt"), "utf8").trim().split("\n")).toEqual([
      PREV,
      "20261210110000",
      "20261210110100",
    ]);
  });
});

describe("CF-APM-4 the address by libpq's environment alone", () => {
  it("never puts the password, user or host in an argument or a printed line", () => {
    const { repo, head, files } = fixture();
    const names = Object.keys(files).sort().slice(0, 2);
    const applyDir = join(temp("apm-dir-"), "out");
    expect(
      run(
        "plan",
        {
          INPUT_TARGET: "ethio-staging",
          INPUT_COMMIT: head,
          INPUT_FILES: names.map((n) => entry(files, n)).join(" "),
          APPLY_DIR: applyDir,
        },
        repo,
      ).status,
    ).toBe(0);
    const { psql, dir } = fakePsql([PREV]);
    const a = run(
      "apply",
      { APPLY_DIR: applyDir, PSQL: psql, DATABASE_URL: URL_OK, GITHUB_ACTIONS: "true" },
      repo,
    );
    expect(a.status, a.out).toBe(0);
    const calls = readFileSync(join(dir, "calls.log"), "utf8");
    for (const line of calls.split("\n").filter((l) => l.startsWith("ARGS"))) {
      for (const s of [PASSWORD, USER, HOST, URL_OK]) expect(line).not.toContain(s);
    }
    expect(calls).toContain(
      `ENV ${HOST} 5432 ${USER} ${PASSWORD} postgres verify-full ${STAGING_CERT}`,
    );
    const printed = a.out.split("\n").filter((l) => !l.startsWith("::add-mask::"));
    for (const s of [PASSWORD, USER, HOST]) expect(printed.join("\n")).not.toContain(s);
    expect(a.out.split("\n").filter((l) => l.startsWith("::add-mask::")).length).toBe(3);
    const local = run(
      "apply",
      { APPLY_DIR: applyDir, PSQL: fakePsql([PREV]).psql, DATABASE_URL: URL_OK },
      repo,
    );
    expect(local.out).not.toContain("::add-mask::");
    const wrong = run(
      "apply",
      {
        APPLY_DIR: applyDir,
        PSQL: fakePsql([PREV]).psql,
        DATABASE_URL: URL_OK.replace(PASSWORD, "wrong"),
      },
      repo,
    );
    expect(wrong.status).toBe(1);
    expect(wrong.out).toMatch(/could not be read/);
    for (const s of [USER, HOST, "203.0.113.7", "2001:db8:85a3::7"])
      expect(wrong.out).not.toContain(s);
    expect(wrong.out).toContain("<address>");
    expect(() => connectionOf("mysql://a:b@c/d", STAGING_CERT)).toThrow(/postgresql/);
    expect(() => connectionOf(`postgresql://${HOST}/postgres`, STAGING_CERT)).toThrow(
      /host, user or password/,
    );
    expect(redact(`a ${HOST} b`, [HOST])).toBe("a <withheld> b");
  });
});

describe("CF-APM-6 the server is verified, and no address is printed", () => {
  it("pins each target's committed root certificate and refuses a missing or changed one", () => {
    for (const [target, pin] of Object.entries(ROOT_CERTS)) {
      const bytes = readFileSync(join(process.cwd(), "scripts/ci", pin.file));
      expect(bytes.toString("utf8")).toMatch(
        /^-----BEGIN CERTIFICATE-----\n[\s\S]+\n-----END CERTIFICATE-----\n?$/,
      );
      expect(createHash("sha256").update(bytes).digest("hex"), target).toBe(pin.sha256);
      expect(rootCertOf(target)).toBe(join(process.cwd(), "scripts/ci", pin.file));
    }
    // A key every object inherits is not a pinned target (the own-key rule, src/lib/own-key.ts).
    for (const unpinned of ["ethio-elsewhere", "constructor", "__proto__", "toString"])
      expect(() => rootCertOf(unpinned), unpinned).toThrow(/no root certificate is pinned/);
    const base = temp("apm-ca-");
    const at = pathToFileURL(join(base, "apply-migrations.ts")).href;
    expect(() => rootCertOf("ethio-staging", at)).toThrow(/is missing/);
    mkdirSync(join(base, "supabase-ca"));
    const real = readFileSync(STAGING_CERT, "utf8");
    writeFileSync(join(base, ROOT_CERTS["ethio-staging"].file), real.replace("A", "B"));
    expect(() => rootCertOf("ethio-staging", at)).toThrow(/not the pinned file/);
  });

  it("refuses a target with no pinned certificate before any psql call, with no secret in a line", () => {
    const { repo, head, files } = fixture();
    const names = Object.keys(files).sort().slice(0, 1);
    const applyDir = join(temp("apm-dir-"), "out");
    const planned = run(
      "plan",
      {
        INPUT_TARGET: "ethio-staging",
        INPUT_COMMIT: head,
        INPUT_FILES: names.map((n) => entry(files, n)).join(" "),
        APPLY_DIR: applyDir,
      },
      repo,
    );
    expect(planned.status, planned.out).toBe(0);
    const planPath = join(applyDir, "plan.json");
    const pinned = readFileSync(planPath, "utf8");
    const unpinned = pinned.replace('"target": "ethio-staging"', '"target": "constructor"');
    expect(unpinned).not.toBe(pinned);
    const { psql, dir } = fakePsql([PREV]);
    const env = { APPLY_DIR: applyDir, PSQL: psql, DATABASE_URL: URL_OK, GITHUB_ACTIONS: "true" };
    writeFileSync(planPath, unpinned);
    const refused = run("apply", env, repo);
    expect(refused.status).toBe(1);
    expect(refused.out).toContain("REFUSED: no root certificate is pinned for constructor");
    // the refused side effect did not happen: psql never ran, and no secret was announced or printed
    expect(existsSync(join(dir, "calls.log"))).toBe(false);
    expect(refused.out).not.toContain("::add-mask::");
    for (const s of [PASSWORD, USER, HOST]) expect(refused.out).not.toContain(s);
    // control: the same run with the pinned target does reach psql, so the absent log above can fail
    writeFileSync(planPath, pinned);
    const reached = run("apply", env, repo);
    expect(reached.status, reached.out).toBe(0);
    expect(existsSync(join(dir, "calls.log"))).toBe(true);
  });

  it("masks every IPv4 and IPv6 address in a printed line, and nothing that is not one", () => {
    const line =
      'at "pool.invalid" (203.0.113.7), port 5432; at "pool.invalid" (2001:db8:85a3::7); at (2600:1f18:2e13:9d00:1:2:3:4)';
    const out = redact(line, ["pool.invalid"]);
    expect(out).toBe(
      'at "<withheld>" (<address>), port 5432; at "<withheld>" (<address>); at (<address>)',
    );
    // every written form of an IPv6 literal: short, compressed at either end, full, bracketed; an
    // IPv4-mapped one keeps its prefix, which names no address, and loses the address
    const forms: Array<[string, string]> = [
      ["::1", "<address>"],
      ["fe80::1", "<address>"],
      ["2600::1", "<address>"],
      ["2001:db8::", "<address>"],
      ["2001:DB8:0:0:0:0:0:FF", "<address>"],
      ["[2001:db8::7]:5432", "[<address>]:5432"],
      ["::ffff:203.0.113.7", "::ffff:<address>"],
    ];
    for (const [form, masked] of forms)
      expect(redact(`to ${form} failed`, []), form).toBe(`to ${masked} failed`);
    // what is not an address stays: a version, a mark, a time, a hash, a cast, a date
    for (const plain of [
      "psql (PostgreSQL) 16.16; mark 20261210100400 at 21:50:38; sha 496684d364b4",
      "ERROR:  cannot cast x::int near id::text at character 12",
      "bun 1.3.14 at 2026-12-10T22:05:31Z, ratio 3:2",
    ])
      expect(redact(plain, [])).toBe(plain);
  });
});
