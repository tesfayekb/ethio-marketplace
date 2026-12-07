import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { report, walkFiles } from "./kit";
import { readWorkflow } from "./workflow-reader";
import { checksCacheRoot } from "../ci/checks-cache";
import { cliPin } from "../ci/cli-pin";
import { FLOOR_STAMP, heldNames, LIMIT_SECONDS, slowFindings, stampOf } from "../ci/migration-time";

/**
 * DEC-343 (turn db-proof) — CF-DBP: ONE PREPARATION AND ONE SET OF DATABASE STEPS FOR CI AND db:proof.
 *   1. The working copy (the bucket seed, the skipped file, the named patches, the hosted-platform and
 *      account fixtures) is made only by scripts/ci/prepare-local-backend.sh: the lane job's
 *      "Prepare temporary working copy" step calls it, and no other workflow or script carries the
 *      fixtures' text.
 *   2. The holds, the DEC-340 capture, the restore and the ledger check live only in
 *      scripts/ci/local-backend-db.sh: the start step sources it and calls them in DEC-313's order
 *      (hold → migration up → capture on failure → restore → ledger); no other file defines them.
 *   3. scripts/db-proof.sh reaches nothing but the local stack: it clears the caller's SUPABASE_*,
 *      VITE_* and E2E_* names, runs no `link`, `login`, `db push`, `status -o env` or `--db-url`,
 *      names no address but the CLI's release download, and carries a pinned checksum of the
 *      workflow's CLI version for every platform it runs on.
 *   4. INC-1063: on every start kind (cold, restart, warm), after the start and before the holds and
 *      `migration up`, db:proof reads the stack's published ports from Docker (scripts/db-proof-ports.sh)
 *      and refuses — the stack stopped with --no-backup — when any binds beyond 127.0.0.1 or ::1.
 *   5. INC-1063: the CLI's start (the one call that creates containers) runs with
 *      scripts/db-proof-docker.sh first on PATH as `docker`; it gives each `-p` / `--publish` value
 *      without an address 127.0.0.1 and runs the real docker by the absolute path db:proof resolved
 *      before, never through PATH.
 *   6. Housekeeping turn 3 (ruling 1 Q16): the checks' cache root is one constant — db:proof reads
 *      scripts/ci/checks-cache.ts's CHECKS_CACHE through `bun -e` and never spells the root itself; an
 *      empty ETHIO_CHECKS_CACHE is unset in both.
 *   7. INC-1399 (cursor bundle C3a, Part D): when the turn adds or changes a migration file, db:proof runs
 *      twice, each pass ending in its own line — the pass above, then `--shaped`: on a fresh stack
 *      everything older applies, the reference rows production holds are planted by the library's
 *      plant_reference_rows (a published global terms, privacy and publishing version; every pause
 *      switch set with its `since` and `changed_by`), and the turn's files apply last.
 *   8. Cursor bundle C4, D3 (CF-DBP-10, CF-DBP-11): the change's migration files are named by
 *      scripts/ci/turn-migrations.sh, the one definition db:proof reads. CI's lanes do NOT plant the
 *      reference rows: a lane's database serves browser tests, and the planted published legal versions
 *      put every signed-in user on /legal/accept (the first CI run of this turn, every lane red). The
 *      shaped proof is db:proof's; a CI job with a database of its own is the open item.
 *   9. Cursor bundle C4, D2 (CF-DBP-12): the acceptance check's live half is the library's one
 *      acceptance_doors_check, run by CI's smoke step and by db:proof before its PASS line.
 *  10. INC-1523 (cursor-stage2-b3, ruling 2; DBP-30): db:proof applies each not-yet-applied file of the
 *      lane's last stamp or later (scripts/ci/migration-time.ts, FLOOR_STAMP) one at a time, times it, and
 *      fails a file that takes more than LIMIT_SECONDS, naming the file and its time; landed files (a stamp
 *      under the floor) are judged as they stand, never timed.
 */

const WORKFLOW = ".github/workflows/local-backend-proof.yml";
const PREPARE = "scripts/ci/prepare-local-backend.sh";
const LIBRARY = "scripts/ci/local-backend-db.sh";
const DB_PROOF = "scripts/db-proof.sh";
const TURN_FILES = "scripts/ci/turn-migrations.sh";
const PORTS = "scripts/db-proof-ports.sh";
const PORTS_REFUSAL =
  "the stack's ports are open beyond this computer — the docker wrapper did not reach every mapping (has the pinned CLI's argument form changed?); nothing applied";
const WRAPPER = "scripts/db-proof-docker.sh";
const PREPARE_STEP = "Prepare temporary working copy";
const START_STEP = "Start backend and apply all migrations";
/** Text only the working copy's fixtures and patches carry. */
const FIXTURE_TEXT = [
  "INSERT INTO storage.buckets",
  "patch_copy",
  "__BOOTSTRAP_EMAIL__",
  "rls_auto_enable()",
];
/** Text only the shared database steps carry. */
const DATABASE_TEXT = [
  /\b(?:admin_sql|hold_background_work|restore_background_work|db_error_capture|ledger_check|plant_reference_rows)\s*\(\)/,
  /alter system set cron\.launch_active_jobs/,
];
const ORDER = [
  "source scripts/ci/local-backend-db.sh",
  "hold_background_work",
  "migration up --local",
  "db_error_capture ",
  "restore_background_work",
  "ledger_check ",
];
const PLATFORMS = ["darwin_arm64", "linux_amd64"];
const FORBIDDEN =
  /\bsupabase link\b|\s(?:link|login)\b|\bdb push\b|status -o env|--db-url|\bpsql\b|postgres(?:ql)?:\/\//;
const RELEASES = "https://github.com/supabase/cli/releases/download/";

type Finding = { file: string; line: number; what: string };
type Source = { file: string; text: string };

/** The command lines of a text: its lines without comments. */
function commandLines(text: string): Array<{ line: number; text: string }> {
  return text
    .split("\n")
    .map((t, i) => ({ line: i + 1, text: t }))
    .filter(({ text: t }) => !/^\s*#/.test(t));
}

function proofStep(source: Source, name: string) {
  const job = readWorkflow(source.file, source.text).find((j) => j.id === "proof");
  return job?.steps.find((s) => s.text.includes(`name: ${name}\n`));
}

/** Rules 1 and 2 over the workflow and every other workflow and script. */
export function sharedStepFindings(workflow: Source, others: Source[]): Finding[] {
  const findings: Finding[] = [];
  const prepare = proofStep(workflow, PREPARE_STEP);
  if (!prepare?.text.includes(`bash ${PREPARE} .ci-local local-backend-working-copy.txt`))
    findings.push({
      file: workflow.file,
      line: prepare?.line ?? 0,
      what: `"${PREPARE_STEP}" does not call ${PREPARE}`,
    });
  const start = proofStep(workflow, START_STEP);
  const startText = start?.text ?? "";
  let at = -1;
  for (const call of ORDER) {
    const next = startText.indexOf(call, at + 1);
    if (next < 0) {
      findings.push({
        file: workflow.file,
        line: start?.line ?? 0,
        what: `"${START_STEP}" lacks \`${call.trim()}\` after the step before it`,
      });
      break;
    }
    at = next;
  }
  for (const source of [workflow, ...others]) {
    for (const { line, text } of commandLines(source.text)) {
      if (source.file !== PREPARE && FIXTURE_TEXT.some((marker) => text.includes(marker)))
        findings.push({
          file: source.file,
          line,
          what: "the working copy's fixtures outside " + PREPARE,
        });
      if (source.file !== LIBRARY && DATABASE_TEXT.some((pattern) => pattern.test(text)))
        findings.push({ file: source.file, line, what: "a database step outside " + LIBRARY });
    }
  }
  return findings;
}

/** Rule 3 over db-proof.sh, against the workflow's CLI pin. */
export function dbProofFindings(dbProof: Source, workflow: Source): Finding[] {
  const findings: Finding[] = [];
  const add = (line: number, what: string) => findings.push({ file: dbProof.file, line, what });
  const version = cliPin(workflow.text);
  if (!version) add(0, `${workflow.file} names no SUPABASE_CLI_VERSION`);
  for (const platform of PLATFORMS)
    if (
      version &&
      !new RegExp(
        `^\\s*${version.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&")}/${platform}\\) echo [0-9a-f]{64} ;;$`,
        "m",
      ).test(dbProof.text)
    )
      add(0, `no pinned checksum for CLI ${version ?? "?"} on ${platform}`);
  if (!/case "\$name" in SUPABASE_\* \| VITE_\* \| E2E_\*/.test(dbProof.text))
    add(0, "the caller's SUPABASE_*, VITE_* and E2E_* names are not cleared");
  for (const [needed, what] of [
    [`bash ${PREPARE} `, "the working copy is not made by " + PREPARE],
    [`source ${LIBRARY}`, "the database steps are not sourced from " + LIBRARY],
    [
      "node scripts/ci/start-failure-excerpt.mjs ",
      "the failure is not cut by start-failure-excerpt.mjs",
    ],
  ] as const)
    if (!dbProof.text.includes(needed)) add(0, what);
  for (const { line, text } of commandLines(dbProof.text)) {
    if (FORBIDDEN.test(text)) add(line, `a command outside the local stack: ${text.trim()}`);
    for (const url of text.match(/https?:\/\/\S+/g) ?? [])
      if (!url.startsWith(RELEASES))
        add(line, `an address other than the CLI's release download: ${url}`);
  }
  return findings;
}

/** Rule 4 over db-proof.sh: the port check, at the top level, between the start and the holds. */
export function portCheckFindings(dbProof: Source): Finding[] {
  const findings: Finding[] = [];
  const add = (what: string) => findings.push({ file: dbProof.file, line: 0, what });
  const lines = dbProof.text.split("\n");
  const at = (pattern: RegExp) => lines.findIndex((l) => pattern.test(l));
  const lastStart = lines.reduce((last, l, i) => (/"\$cli" start /.test(l) ? i : last), -1);
  const check = at(/^refusal=\$\(printf '%s\\n' "\$ports" \| ports_refusal\)$/);
  const hold = at(/^hold_background_work /);
  const apply = at(/"\$cli" migration up --local/);
  if (!dbProof.text.includes(`source ${PORTS}\n`)) add(`${PORTS} is not sourced`);
  if (!/^ports=\$\(stack_ports "\$PROJECT"\) \|\| \{$/m.test(dbProof.text))
    add("the published ports are not read from Docker by stack_ports");
  if (check < 0) add("no top-level port check (refusal=$(… | ports_refusal)) on every start kind");
  else {
    if (check < lastStart) add("the port check runs before the stack's start");
    if (hold < 0 || apply < 0 || check > hold || check > apply)
      add("the port check runs after the holds or `migration up`");
    if (
      !/^ {2}stop_stack --no-backup\n(?: {2}.*\n)* {2}not_run "\$refusal"$/m.test(
        lines.slice(check).join("\n"),
      )
    )
      add("a refused port check does not stop the stack with --no-backup and answer NOT RUN");
  }
  return findings;
}

/**
 * Rule 5 over db-proof.sh and the wrapper: the real docker is resolved by absolute path before the
 * start, the start alone runs with the wrapper first on PATH, and the wrapper runs only that path.
 */
export function wrapperFindings(dbProof: Source, wrapper: Source): Finding[] {
  const findings: Finding[] = [];
  const lines = dbProof.text.split("\n");
  const resolved = lines.findIndex((l) => /^REAL_DOCKER=\$\(command -v docker\)$/.test(l));
  const linked = lines.findIndex((l) =>
    l.includes(`ln -sf "$PWD/${WRAPPER}" "$DOCKER_WRAPPER_BIN/docker"`),
  );
  const starts = lines.map((l, i) => ({ l, i })).filter(({ l }) => /"\$cli" start /.test(l));
  const add = (file: string, what: string) => findings.push({ file, line: 0, what });
  if (resolved < 0) add(dbProof.file, "the real docker is not resolved by `command -v docker`");
  if (linked < 0) add(dbProof.file, `${WRAPPER} is not linked as docker`);
  if (starts.length === 0) add(dbProof.file, "no start of the pinned CLI");
  for (const { i } of starts) {
    const call = `${lines[i - 1] ?? ""}\n${lines[i] ?? ""}`;
    if (!call.includes('PATH="$DOCKER_WRAPPER_BIN:$PATH" DB_PROOF_REAL_DOCKER="$REAL_DOCKER"'))
      add(dbProof.file, "the start runs without the wrapper first on PATH");
    if (resolved > i || linked > i)
      add(dbProof.file, "the real docker or the wrapper is set up after the start");
  }
  if (lines.some((l) => /^\s*(?:export\s+)?PATH=\S*\s*$/.test(l)))
    add(dbProof.file, "PATH is changed for more than the start");
  const commands = commandLines(wrapper.text).map((c) => c.text);
  if (!commands.some((c) => /^real="\$\{DB_PROOF_REAL_DOCKER:-\}"$/.test(c)))
    add(wrapper.file, "the wrapper does not take the real docker from DB_PROOF_REAL_DOCKER");
  if (commands.some((c) => /\bcommand -v\b|\bwhich\b|\bexec docker\b|^\s*docker\s/.test(c)))
    add(wrapper.file, "the wrapper resolves docker through PATH");
  if (commands.some((c) => /\bexec\b/.test(c) && !/\bexec "\$real"/.test(c)))
    add(wrapper.file, "the wrapper runs something other than the real docker");
  return findings;
}

/** Rule 7 (INC-1399): the second pass's place and the rows it plants. */
export function shapedPassFindings(dbProof: Source, library: Source): Finding[] {
  const findings: Finding[] = [];
  const add = (what: string) => findings.push({ file: dbProof.file, line: 0, what });
  const text = dbProof.text;
  const first = text.indexOf('echo "db:proof PASS$pass_name');
  const child = text.indexOf("bash scripts/db-proof.sh --shaped");
  if (first < 0 || child < first)
    add("the default run does not run the --shaped pass after its own PASS line");
  const hold = text.indexOf('mv "$WC/supabase/migrations/$name" "$turn_held/$name"');
  const one = text.indexOf("\n  apply_pending\n", hold);
  const plant = text.indexOf("plant_reference_rows ||", hold);
  const back = text.indexOf('mv "$turn_held"/*.sql', hold);
  const two = text.indexOf("\n  apply_pending\n", back);
  if (!(hold >= 0 && hold < one && one < plant && plant < back && back < two))
    add("the shaped pass is not: hold the turn's files, apply, plant, restore them, apply");
  if (!text.includes("bash scripts/ci/turn-migrations.sh origin/dev"))
    add("the turn's files are not named against origin/dev by scripts/ci/turn-migrations.sh");
  const after = text.indexOf('rm -f "$STATE/applied.manifest"', first);
  if (after < 0) add("the shaped pass leaves a record that the stack is clean");
  const lib = library.text;
  const start = lib.indexOf("plant_reference_rows() {");
  const body = start < 0 ? "" : lib.slice(start);
  for (const need of [
    "ARRAY['terms', 'privacy', 'publishing']",
    "d.country_code IS NULL",
    "SET status = 'published'",
    "UPDATE public.pause_switches SET paused = v_was, since = now(), changed_by = v_uid",
    "'legal.published'",
    "'pause.set'",
  ])
    if (!body.includes(need))
      findings.push({
        file: library.file,
        line: 0,
        what: `plant_reference_rows lacks \`${need}\``,
      });
  return findings;
}

/**
 * Rule 8 (cursor bundle C4, D3): a backend lane's start step applies the migrations plainly — it never
 * plants the reference rows (plant_reference_rows publishes global legal versions, which hold every
 * user at the acceptance screen of the lane's browser tests).
 */
export function ciPlainApplyFindings(workflow: Source): Finding[] {
  const start = proofStep(workflow, START_STEP);
  const text = start?.text ?? "";
  const findings: Finding[] = [];
  if (/plant_reference_rows|turn_held/.test(text))
    findings.push({
      file: workflow.file,
      line: start?.line ?? 0,
      what: "the lanes' start step plants reference rows: the lane's browser tests would meet them",
    });
  return findings;
}

/**
 * Rule 9 (cursor bundle C4, D2, INC-1393): the acceptance check's live half is the library's one
 * function; CI's smoke step and db:proof (after the ledger check, before its PASS line) call it, and
 * no other file carries the catalogue's query.
 */
export function acceptanceFindings(dbProof: Source, workflow: Source, library: Source): Finding[] {
  const findings: Finding[] = [];
  const add = (file: string, what: string) => findings.push({ file, line: 0, what });
  const call = "acceptance_doors_check ";
  const ledger = dbProof.text.indexOf("ledger_check ");
  const used = dbProof.text.indexOf(call, ledger);
  const pass = dbProof.text.indexOf('echo "db:proof PASS$pass_name', used);
  if (!(ledger >= 0 && ledger < used && used < pass))
    add(dbProof.file, "db:proof does not run acceptance_doors_check after the ledger check");
  if (!library.text.includes("acceptance_doors_check() {"))
    add(library.file, "the library does not define acceptance_doors_check");
  const step = workflow.text.indexOf("name: Acceptance-doors guard");
  const stepText = step < 0 ? "" : workflow.text.slice(step, step + 700);
  if (!stepText.includes(call)) add(workflow.file, "the smoke lane's step does not call it");
  const query = "pg_get_functiondef(p.oid) ~ 'legal_acceptance_pending";
  for (const source of [dbProof, workflow])
    if (source.text.includes(query)) add(source.file, "the acceptance catalogue's query is inline");
  return findings;
}

const read = (file: string): Source => ({ file, text: readFileSync(file, "utf8") });
const others = [
  ...walkFiles([".github/workflows"], { ext: ["yml"] }).filter((f) => f !== WORKFLOW),
  ...walkFiles(["scripts"], { ext: ["sh", "ts", "mjs"] }).filter((f) => !f.endsWith(".test.ts")),
].map(read);

describe("one preparation and one set of database steps for CI and db:proof (DEC-343)", () => {
  it("CF-DBP-1 the workflow calls the shared preparation and database steps, in DEC-313's order", () => {
    console.log(`[db-proof] files read: ${String(others.length + 1)}`);
    expect(report(sharedStepFindings(read(WORKFLOW), others))).toBe("");
  });

  it("CF-DBP-2 db:proof reaches only the local stack and pins the workflow's CLI", () => {
    expect(report(dbProofFindings(read(DB_PROOF), read(WORKFLOW)))).toBe("");
  });

  it("CF-DBP-3 planted: an inline fixture, an inline hold and a step out of order fail", () => {
    const workflow = read(WORKFLOW);
    const inline = {
      file: WORKFLOW,
      text: workflow.text.replace(
        `bash ${PREPARE} .ci-local local-backend-working-copy.txt`,
        "cat > x.sql <<'SQL'\n          INSERT INTO storage.buckets (id) VALUES ('a');\n          SQL",
      ),
    };
    expect(sharedStepFindings(inline, []).map((f) => f.what)).toEqual([
      `"${PREPARE_STEP}" does not call ${PREPARE}`,
      "the working copy's fixtures outside " + PREPARE,
    ]);
    const hold = { file: "scripts/planted.sh", text: "admin_sql() { :; }\n" };
    expect(sharedStepFindings(workflow, [hold]).map((f) => f.what)).toEqual([
      "a database step outside " + LIBRARY,
    ]);
    const late = {
      file: WORKFLOW,
      text: workflow.text
        .replace("          hold_background_work\n", "")
        .replace(
          "          restore_background_work\n",
          "          restore_background_work\n          hold_background_work\n",
        ),
    };
    expect(sharedStepFindings(late, []).map((f) => f.what)).toEqual([
      `"${START_STEP}" lacks \`migration up --local\` after the step before it`,
    ]);
  });

  it("CF-DBP-4 planted: a remote command, another address, a kept environment and a missing pin fail", () => {
    const dbProof = read(DB_PROOF);
    const workflow = read(WORKFLOW);
    const remote = {
      file: DB_PROOF,
      text: `${dbProof.text}"$cli" db push --db-url "postgresql://x"\ncurl https://example.invalid/x\n`,
    };
    expect(dbProofFindings(remote, workflow).map((f) => f.what)).toEqual([
      'a command outside the local stack: "$cli" db push --db-url "postgresql://x"',
      "an address other than the CLI's release download: https://example.invalid/x",
    ]);
    const kept = {
      file: DB_PROOF,
      text: dbProof.text.replace("SUPABASE_* | VITE_* | E2E_*", "PG*"),
    };
    expect(dbProofFindings(kept, workflow).map((f) => f.what)).toEqual([
      "the caller's SUPABASE_*, VITE_* and E2E_* names are not cleared",
    ]);
    const bumped = {
      file: WORKFLOW,
      text: workflow.text.replace(/^( {2}SUPABASE_CLI_VERSION: )\S+$/m, "$19.9.9"),
    };
    expect(dbProofFindings(dbProof, bumped).map((f) => f.what)).toEqual(
      PLATFORMS.map((p) => `no pinned checksum for CLI 9.9.9 on ${p}`),
    );
  });

  it("CF-DBP-5 every start kind meets the port check before any migration applies (INC-1063); planted copies fail", () => {
    const dbProof = read(DB_PROOF);
    expect(report(portCheckFindings(dbProof))).toBe("");
    const check = "refusal=$(printf '%s\\n' \"$ports\" | ports_refusal)\n";
    const without = { file: DB_PROOF, text: dbProof.text.replace(check, "") };
    expect(portCheckFindings(without).map((f) => f.what)).toEqual([
      "no top-level port check (refusal=$(… | ports_refusal)) on every start kind",
    ]);
    const late = {
      file: DB_PROOF,
      text: dbProof.text.replace(check, "").replace("acceptance=$(sed", `${check}acceptance=$(sed`),
    };
    expect(portCheckFindings(late).map((f) => f.what)).toEqual([
      "the port check runs after the holds or `migration up`",
      "a refused port check does not stop the stack with --no-backup and answer NOT RUN",
    ]);
    const coldOnly = { file: DB_PROOF, text: dbProof.text.replace(check, `  ${check}`) };
    expect(portCheckFindings(coldOnly).map((f) => f.what)).toEqual([
      "no top-level port check (refusal=$(… | ports_refusal)) on every start kind",
    ]);
  });

  it("CF-DBP-6 the check's parser refuses a mapping on every interface and passes 127.0.0.1 and ::1", () => {
    const parse = (input: string) =>
      spawnSync("bash", ["-c", `source ${PORTS} && ports_refusal`], { input, encoding: "utf8" });
    // `docker inspect` in stack_ports' format, captured from a container published with no host address.
    const open = parse("/saas-adminer 8080/tcp=0.0.0.0:8080 8080/tcp=:::8080\n");
    expect([open.status, open.stdout.trim()]).toEqual([0, PORTS_REFUSAL]);
    const local = parse("/saas-adminer 8080/tcp=127.0.0.1:8080 8080/tcp=::1:8080\n");
    expect([local.status, local.stdout]).toEqual([0, ""]);
  });

  it("CF-DBP-7 the wrapper gives every unaddressed mapping 127.0.0.1, and only the start runs it (INC-1063)", () => {
    const dir = mkdtempSync(join(tmpdir(), "db-proof-wrapper-"));
    try {
      const echo = join(dir, "real-docker");
      writeFileSync(echo, '#!/bin/sh\nprintf "%s\\n" "$@"\n');
      chmodSync(echo, 0o755);
      const wrap = (args: string[], real = echo) =>
        spawnSync("bash", [WRAPPER, ...args], {
          encoding: "utf8",
          env: { ...process.env, DB_PROOF_REAL_DOCKER: real },
        });
      const run = wrap([
        "run",
        "-p",
        "31322:5432",
        "-p",
        "31321:8443/tcp",
        "-p=31324:8025",
        "--publish",
        "31324:8025",
        "--publish=1:2",
        "-p",
        "127.0.0.1:1:2",
        "-p",
        "[::1]:1:2",
        "-e",
        "X=1:2",
        "image",
      ]);
      expect([run.status, run.stdout.trim().split("\n")]).toEqual([
        0,
        [
          "run",
          "-p",
          "127.0.0.1:31322:5432",
          "-p",
          "127.0.0.1:31321:8443/tcp",
          "-p=127.0.0.1:31324:8025",
          "--publish",
          "127.0.0.1:31324:8025",
          "--publish=127.0.0.1:1:2",
          "-p",
          "127.0.0.1:1:2",
          "-p",
          "[::1]:1:2",
          "-e",
          "X=1:2",
          "image",
        ],
      ]);
      const other = wrap(["exec", "c", "psql", "-p", "31322:5432"]);
      expect(other.stdout.trim().split("\n")).toEqual(["exec", "c", "psql", "-p", "31322:5432"]);
      const missing = wrap(["ps"], "");
      expect([missing.status, missing.stdout, missing.stderr.trim().split("\n").length]).toEqual([
        127,
        "",
        1,
      ]);
      expect(wrap(["ps"], join(process.cwd(), WRAPPER)).status).toBe(127);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    const dbProof = read(DB_PROOF);
    const wrapper = read(WRAPPER);
    expect(report(wrapperFindings(dbProof, wrapper))).toBe("");
    const bare = {
      file: DB_PROOF,
      text: dbProof.text.replace(
        'PATH="$DOCKER_WRAPPER_BIN:$PATH" DB_PROOF_REAL_DOCKER="$REAL_DOCKER" \\\n',
        "",
      ),
    };
    expect(wrapperFindings(bare, wrapper).map((f) => f.what)).toEqual([
      "the start runs without the wrapper first on PATH",
    ]);
    const throughPath = {
      file: WRAPPER,
      text: wrapper.text.replace('exec "$real" ${args[@]+"${args[@]}"}', 'exec docker "$@"'),
    };
    expect(wrapperFindings(dbProof, throughPath).map((f) => f.what)).toEqual([
      "the wrapper resolves docker through PATH",
      "the wrapper runs something other than the real docker",
    ]);
    const late = {
      file: DB_PROOF,
      text: dbProof.text
        .replace("REAL_DOCKER=$(command -v docker)\n", "")
        .replace("acceptance=$(sed", "REAL_DOCKER=$(command -v docker)\nacceptance=$(sed"),
    };
    expect(wrapperFindings(late, wrapper).map((f) => f.what)).toEqual([
      "the real docker or the wrapper is set up after the start",
    ]);
  });

  it("CF-DBP-8 db:proof's cache root is the checks' constant: planted, none and empty agree", () => {
    const text = readFileSync(DB_PROOF, "utf8");
    expect(text).not.toContain("${ETHIO_CHECKS_CACHE");
    expect(text).not.toContain(".cache/ethio-checks");
    const line = text.split("\n").find((l) => l.startsWith("checks_cache=$(")) ?? "";
    const read = line.replace(/ \|\|$/, "");
    expect(read).toContain("bun -e");
    expect(text).toContain('cli_dir="$checks_cache/supabase-cli/');
    const home = homedir();
    for (const value of ["/planted/cache-root", undefined, ""]) {
      const env: Record<string, string> = { PATH: process.env["PATH"] ?? "", HOME: home };
      if (value !== undefined) env["ETHIO_CHECKS_CACHE"] = value;
      const run = spawnSync("bash", ["-c", `${read}\nprintf '%s' "$checks_cache"`], {
        encoding: "utf8",
        env,
        timeout: 20_000,
      });
      expect([run.status, run.stdout], run.stderr).toEqual([0, checksCacheRoot(value, home)]);
    }
    expect(checksCacheRoot("", "/h")).toBe("/h/.cache/ethio-checks");
    expect(checksCacheRoot("/x", "/h")).toBe("/x");
  });

  it("CF-DBP-9 the production-shaped pass: after the first PASS, the turn's files last, the rows planted between (INC-1399)", () => {
    const dbProof = read(DB_PROOF);
    const library = read(LIBRARY);
    expect(report(shapedPassFindings(dbProof, library))).toBe("");
    const unplanted = {
      file: DB_PROOF,
      text: dbProof.text.replace("  plant_reference_rows ||", "  true ||"),
    };
    expect(shapedPassFindings(unplanted, library).map((f) => f.what)).toEqual([
      "the shaped pass is not: hold the turn's files, apply, plant, restore them, apply",
    ]);
    const single = {
      file: DB_PROOF,
      text: dbProof.text.replace("bash scripts/db-proof.sh --shaped", "true"),
    };
    expect(shapedPassFindings(single, library).map((f) => f.what)).toEqual([
      "the default run does not run the --shaped pass after its own PASS line",
    ]);
    const unheld = {
      file: DB_PROOF,
      text: dbProof.text.replace('mv "$WC/supabase/migrations/$name" "$turn_held/$name"', "true"),
    };
    expect(shapedPassFindings(unheld, library).map((f) => f.what)).toEqual([
      "the shaped pass is not: hold the turn's files, apply, plant, restore them, apply",
    ]);
    const unset = {
      file: LIBRARY,
      text: library.text.replace("since = now(), changed_by = v_uid", "changed_by = v_uid"),
    };
    expect(shapedPassFindings(dbProof, unset).map((f) => f.what)).toEqual([
      "plant_reference_rows lacks `UPDATE public.pause_switches SET paused = v_was, since = now(), changed_by = v_uid`",
    ]);
    const bare = {
      file: LIBRARY,
      text: library.text.replace("ARRAY['terms', 'privacy', 'publishing']", "ARRAY['terms']"),
    };
    expect(shapedPassFindings(dbProof, bare).map((f) => f.what)).toEqual([
      "plant_reference_rows lacks `ARRAY['terms', 'privacy', 'publishing']`",
    ]);
  });

  it("CF-DBP-10 CI's backend lanes apply plainly: no reference rows are planted where browser tests run (D3)", () => {
    const workflow = read(WORKFLOW);
    expect(report(ciPlainApplyFindings(workflow))).toBe("");
    const planted = {
      file: WORKFLOW,
      text: workflow.text.replace(
        "restore_background_work\n",
        "plant_reference_rows\n          restore_background_work\n",
      ),
    };
    expect(ciPlainApplyFindings(planted).map((f) => f.what)).toEqual([
      "the lanes' start step plants reference rows: the lane's browser tests would meet them",
    ]);
    // The one definition of "the change's files" is db:proof's, through turn-migrations.sh.
    expect(read(DB_PROOF).text).toContain("bash scripts/ci/turn-migrations.sh origin/dev");
  });

  it("CF-DBP-12 the acceptance check's live half runs on the proof stack and in CI by one function (D2, INC-1393)", () => {
    const dbProof = read(DB_PROOF);
    const workflow = read(WORKFLOW);
    const library = read(LIBRARY);
    expect(report(acceptanceFindings(dbProof, workflow, library))).toBe("");
    const skipped = {
      file: DB_PROOF,
      text: dbProof.text.replace("acceptance_doors_check ", "true "),
    };
    expect(acceptanceFindings(skipped, workflow, library).map((f) => f.what)).toEqual([
      "db:proof does not run acceptance_doors_check after the ledger check",
    ]);
    const inline = {
      file: WORKFLOW,
      text: workflow.text.replace(
        "acceptance_doors_check ",
        'echo "pg_get_functiondef(p.oid) ~ \'legal_acceptance_pending("; true ',
      ),
    };
    expect(acceptanceFindings(dbProof, inline, library).map((f) => f.what)).toEqual([
      "the smoke lane's step does not call it",
      "the acceptance catalogue's query is inline",
    ]);
  });

  it("CF-DBP-11 turn-migrations.sh names the files added or changed at or after the base's newest version, not the deleted nor a landed file corrected in place, and refuses an unreadable base (D3, INC-1414)", () => {
    const dir = mkdtempSync(join(tmpdir(), "turn-migrations-"));
    try {
      const env = {
        PATH: process.env["PATH"] ?? "",
        HOME: dir,
        GIT_AUTHOR_NAME: "t",
        GIT_AUTHOR_EMAIL: "t@example.invalid",
        GIT_COMMITTER_NAME: "t",
        GIT_COMMITTER_EMAIL: "t@example.invalid",
      };
      const run = (command: string, args: string[]) =>
        spawnSync(command, args, { cwd: dir, encoding: "utf8", env, timeout: 20_000 });
      const sh = (script: string) => run("bash", ["-c", script]);
      sh("mkdir -p scripts/ci supabase/migrations");
      writeFileSync(join(dir, "scripts/ci/turn-migrations.sh"), readFileSync(TURN_FILES, "utf8"));
      sh(
        "printf a > supabase/migrations/20260101000000_old.sql; printf b > supabase/migrations/20260102000000_kept.sql; printf c > supabase/migrations/20260103000000_gone.sql; printf t > supabase/migrations/20260105000000_tip.sql",
      );
      sh("git init -q . && git add -A && git commit -q -m base");
      const base = run("git", ["rev-parse", "HEAD"]).stdout.trim();
      sh(
        "printf b2 > supabase/migrations/20260102000000_kept.sql; printf t2 > supabase/migrations/20260105000000_tip.sql; printf e > supabase/migrations/20260104000000_early.sql; printf n > supabase/migrations/20260106000000_new.sql; rm supabase/migrations/20260103000000_gone.sql; git add -A",
      );
      const named = run("bash", ["scripts/ci/turn-migrations.sh", base]);
      expect([named.status, named.stdout]).toEqual([
        0,
        "20260104000000_early.sql\n20260105000000_tip.sql\n20260106000000_new.sql\n",
      ]);
      // INC-1414: 20260102000000_kept.sql changed too, but it sorts before the base's newest version — a
      // landed file corrected in place is no late apply, so it is not named. An ADDED file is named
      // wherever it sorts (20260104000000_early.sql), so a new file is never left out of the shaped proof.
      const unreadable = run("bash", ["scripts/ci/turn-migrations.sh", "0".repeat(40)]);
      expect([unreadable.status, unreadable.stdout]).toEqual([1, ""]);
      expect(run("bash", ["scripts/ci/turn-migrations.sh"]).status).toBe(2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("DBP-30 db:proof times each file of this lane or later and fails one over the limit, naming it; a file under the floor is never judged (INC-1523)", () => {
    const mark = (version: string) =>
      `INSERT INTO public.migration_marks (version) VALUES ('${version}') ON CONFLICT DO NOTHING;`;
    const files = new Map<string, string>([
      ["20261207111000_lane.sql", mark(FLOOR_STAMP)],
      ["20261207075500_landed.sql", mark("20261207100700")],
      ["20261207140000_later.sql", "-- no mark: its name's version stands"],
      ["20260101000000_old.sql", "-- no mark, an old name"],
    ]);
    const read = (name: string) => files.get(name) ?? "";
    expect(stampOf("20261207111000_lane.sql", read("20261207111000_lane.sql"))).toBe(FLOOR_STAMP);
    expect(stampOf("20261207140000_later.sql", read("20261207140000_later.sql"))).toBe(
      "20261207140000",
    );

    // planted slow file: over the limit, at or above the floor
    expect(
      slowFindings([{ name: "20261207111000_lane.sql", seconds: LIMIT_SECONDS + 1 }], read),
    ).toEqual([
      `20261207111000_lane.sql took ${LIMIT_SECONDS + 1} s to apply, over the ${LIMIT_SECONDS} s limit (INC-1523, DBP-30)`,
    ]);
    expect(slowFindings([{ name: "20261207140000_later.sql", seconds: 99 }], read)).toHaveLength(1);
    // at the limit passes; a fast file passes
    expect(
      slowFindings([{ name: "20261207111000_lane.sql", seconds: LIMIT_SECONDS }], read),
    ).toEqual([]);
    // a file under the floor is judged as it stands: a slow landed file is not a finding
    expect(slowFindings([{ name: "20261207075500_landed.sql", seconds: 600 }], read)).toEqual([]);
    expect(slowFindings([{ name: "20260101000000_old.sql", seconds: 600 }], read)).toEqual([]);

    // the files that apply one at a time: from the first pending file at or above the floor
    const names = [...files.keys()];
    expect(heldNames(names, new Set(), read)).toEqual([
      "20261207111000_lane.sql",
      "20261207140000_later.sql",
    ]);
    expect(heldNames(names, new Set(["20261207111000"]), read)).toEqual([
      "20261207140000_later.sql",
    ]);
    expect(heldNames(names, new Set(["20261207111000", "20261207140000"]), read)).toEqual([]);

    // db:proof calls both commands, the judgement after the timed applies
    const text = readFileSync(DB_PROOF, "utf8");
    const held = text.indexOf("migration-time.ts held");
    const timed = text.indexOf('echo "$name $(($(date +%s) - began_at))" >> "$timings"');
    const judged = text.indexOf("migration-time.ts judge");
    expect(held).toBeGreaterThan(-1);
    expect(timed).toBeGreaterThan(held);
    expect(judged).toBeGreaterThan(timed);
    expect(text.slice(judged, judged + 120)).toContain("|| failed");

    // the command: exit 1 naming the file and its time on a planted slow file, exit 0 under the floor
    const dir = mkdtempSync(join(tmpdir(), "migration-time-"));
    try {
      writeFileSync(join(dir, "20261207111000_lane.sql"), mark(FLOOR_STAMP));
      writeFileSync(join(dir, "20261207075500_landed.sql"), mark("20261207100700"));
      const slow = join(dir, "slow.txt");
      writeFileSync(slow, "20261207111000_lane.sql 45\n");
      const judged1 = spawnSync("bun", ["scripts/ci/migration-time.ts", "judge", slow, dir], {
        encoding: "utf8",
      });
      expect(judged1.status).toBe(1);
      expect(judged1.stdout).toContain("20261207111000_lane.sql took 45 s");
      const landed = join(dir, "landed.txt");
      writeFileSync(landed, "20261207075500_landed.sql 900\n");
      const judged2 = spawnSync("bun", ["scripts/ci/migration-time.ts", "judge", landed, dir], {
        encoding: "utf8",
      });
      expect([judged2.status, judged2.stdout]).toEqual([0, ""]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
