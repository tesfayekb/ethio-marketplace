import { spawnSync } from "node:child_process";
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
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  AUDIT_EXCEPTIONS_FILE,
  BUILD_ONLY_CEILING_DAYS,
  EXCEPTION_CEILING_DAYS,
  parseExceptions,
} from "./audit-exceptions";
import {
  absenceProblems,
  CLIENT_RECORD,
  main as absenceStep,
  SERVER_RECORD,
} from "./check-build-only";

/**
 * DEC-405 — the audit gate's exception list, proven on planted lines. The gate (scripts/audit-gate.sh)
 * runs here as CI runs it, with a stand-in `bun audit` first on the PATH that reports the advisories
 * named in FAKE_ADVISORIES unless they arrive as `--ignore=`; every other `bun` call is the real one.
 * Exactly one advisory service verdict is the real one: CI's dependency-audit job.
 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const GATE_MS = 30_000;
const LISTED = "GHSA-aaaa-bbbb-cccc";
const UNLISTED = "GHSA-dddd-eeee-ffff";

const today = (): string => new Date().toISOString().slice(0, 10);
const inDays = (days: number): string =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
const line = (id: string, until: string, decision = "DEC-405"): string =>
  `${id} | a planted reason | until ${until} | ${decision}`;
const buildOnlyLine = (id: string, until: string, pkg = "picomatch"): string =>
  `${line(id, until, "DEC-531")} | build-only ${pkg}`;

function realBun(): string {
  const found = spawnSync("bash", ["-c", "command -v bun"], { encoding: "utf8" });
  return found.stdout.trim();
}

/** Runs the real gate over a planted list; returns its verdict, its text and what `bun audit` was given. */
function runGate(
  list: string,
  advisories: string[],
): { status: number | null; out: string; auditArgs: string | undefined } {
  const dir = mkdtempSync(join(tmpdir(), "audit-gate-"));
  const log = join(dir, "args.log");
  const shim = join(dir, "bun");
  writeFileSync(
    shim,
    [
      "#!/usr/bin/env bash",
      'if [ "$1" = "audit" ]; then',
      '  echo "$@" >"$FAKE_ARGS_LOG"',
      '  ignored=" "',
      '  for a in "$@"; do case "$a" in --ignore=*) ignored="$ignored${a#--ignore=} ";; esac; done',
      "  found=0",
      "  for id in $FAKE_ADVISORIES; do",
      '    case "$ignored" in',
      '      *" $id "*) ;;',
      '      *) echo "high: planted finding - https://github.com/advisories/$id"; found=1 ;;',
      "    esac",
      "  done",
      '  [ "$found" = 1 ] && exit 1',
      "  exit 0",
      "fi",
      'exec "$REAL_BUN" "$@"',
      "",
    ].join("\n"),
  );
  chmodSync(shim, 0o755);
  const listFile = join(dir, "audit-exceptions.txt");
  writeFileSync(listFile, list);
  const result = spawnSync("bash", ["scripts/audit-gate.sh"], {
    cwd: ROOT,
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: `${dir}:${process.env.PATH ?? ""}`,
      REAL_BUN: realBun(),
      FAKE_ADVISORIES: advisories.join(" "),
      FAKE_ARGS_LOG: log,
      AUDIT_EXCEPTIONS_FILE: listFile,
    },
  });
  return {
    status: result.status,
    out: `${result.stdout}${result.stderr}`,
    auditArgs: existsSync(log) ? readFileSync(log, "utf8").trim() : undefined,
  };
}

describe("the audit gate's exception list (DEC-405)", () => {
  it(
    "AGX-1 a valid line passes, becomes its --ignore and prints a warning naming it",
    () => {
      const until = inDays(7);
      const run = runGate(line(LISTED, until), [LISTED]);
      expect(run.status).toBe(0);
      expect(run.auditArgs).toContain(`--ignore=${LISTED}`);
      expect(run.out).toContain(`::warning::${LISTED} is held out of the audit until ${until}`);
      expect(run.out).toContain("(DEC-405)");
      expect(run.out).toContain("No high or critical advisories beyond the recorded exceptions.");
    },
    GATE_MS,
  );

  it(
    "AGX-2 an expired line fails the gate by naming itself, before any audit",
    () => {
      const run = runGate(`# comment\n${line(LISTED, inDays(-1))}\n`, [LISTED]);
      expect(run.status).toBe(1);
      expect(run.out).toMatch(/audit-exceptions\.txt:2 expired/);
      expect(run.auditArgs).toBeUndefined();
    },
    GATE_MS,
  );

  it(
    "AGX-3 a malformed line fails the gate: three cells, a bad id, a date that is not ISO",
    () => {
      const planted = [
        `${LISTED} | reason | until ${inDays(3)}`,
        `GHSA-nope | reason | until ${inDays(3)} | DEC-405`,
        `${LISTED} | reason | until 02-12-2026 | DEC-405`,
        `${LISTED} | reason | ${inDays(3)} | DEC-405`,
        `${LISTED} | reason | until 2026-02-30 | DEC-405`,
      ];
      for (const planted_line of planted) {
        const run = runGate(`${planted_line}\n`, [LISTED]);
        expect(run.status, planted_line).toBe(1);
        expect(run.out, planted_line).toMatch(/audit-exceptions\.txt:1 malformed/);
        expect(run.auditArgs, planted_line).toBeUndefined();
      }
    },
    GATE_MS,
  );

  it(
    "AGX-4 a line without a DEC fails the gate",
    () => {
      for (const decision of ["", "decided", "INC-1194"]) {
        const run = runGate(`${line(LISTED, inDays(3), decision)}\n`, [LISTED]);
        expect(run.status, decision).toBe(1);
        expect(run.out, decision).toMatch(/audit-exceptions\.txt:1 (undecided|malformed)/);
        expect(run.auditArgs, decision).toBeUndefined();
      }
    },
    GATE_MS,
  );

  it(
    "AGX-5 an advisory that is not listed still fails the gate",
    () => {
      const run = runGate(line(LISTED, inDays(3)), [LISTED, UNLISTED]);
      expect(run.status).toBe(1);
      expect(run.out).toContain(UNLISTED);
      expect(run.out).not.toContain(`planted finding - https://github.com/advisories/${LISTED}`);
      expect(run.out).toContain("High or critical vulnerabilities reported by 'bun audit'.");
    },
    GATE_MS,
  );

  it(
    "AGX-6 an empty list is the plain gate: no --ignore, a finding fails, none passes",
    () => {
      const clean = runGate("# nothing listed\n", []);
      expect(clean.status).toBe(0);
      expect(clean.auditArgs).not.toContain("--ignore");
      expect(clean.out).toContain("No high or critical advisories.");
      expect(runGate("# nothing listed\n", [LISTED]).status).toBe(1);
    },
    GATE_MS,
  );

  it("AGX-7 an expiry beyond the ceiling fails; the ceiling day itself passes", () => {
    const beyond = parseExceptions(line(LISTED, inDays(EXCEPTION_CEILING_DAYS + 1)), today());
    expect(beyond.exceptions).toEqual([]);
    expect(beyond.problems).toHaveLength(1);
    expect(beyond.problems[0]).toContain(`expiry beyond ${EXCEPTION_CEILING_DAYS} days`);
    const at = parseExceptions(line(LISTED, inDays(EXCEPTION_CEILING_DAYS)), today());
    expect(at.problems).toEqual([]);
    expect(at.exceptions.map((e) => e.id)).toEqual([LISTED]);
    const lastDay = parseExceptions(line(LISTED, today()), today());
    expect(lastDay.problems).toEqual([]);
  });

  it("AGX-8 a duplicate advisory and a second valid line are judged line by line", () => {
    const text = [line(LISTED, inDays(2)), line(UNLISTED, inDays(2)), line(LISTED, inDays(3))].join(
      "\n",
    );
    const read = parseExceptions(text, today());
    expect(read.exceptions.map((e) => [e.id, e.line])).toEqual([
      [LISTED, 1],
      [UNLISTED, 2],
    ]);
    expect(read.problems).toHaveLength(1);
    expect(read.problems[0]).toContain("audit-exceptions.txt:3 duplicate advisory");
  });

  it("AGX-9 the committed list is valid today, and holds only advisories it names by id", () => {
    const read = parseExceptions(readFileSync(join(ROOT, AUDIT_EXCEPTIONS_FILE), "utf8"), today());
    expect(read.problems).toEqual([]);
    expect(read.exceptions.map((e) => e.id)).toEqual(["GHSA-fc5q-39xc-vjpf"]);
    expect(read.exceptions.every((e) => e.decision === "DEC-531")).toBe(true);
    expect(read.exceptions.map((e) => e.buildOnly)).toEqual(["picomatch"]);
  });

  it("AGX-10 the gate is the one reader of the list, and CI's audit job runs the gate", () => {
    const gate = readFileSync(join(ROOT, "scripts/audit-gate.sh"), "utf8");
    expect(gate).toContain("scripts/audit-exceptions.ts");
    expect(gate).toContain("--ignore=");
    expect(readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8")).toContain(
      "bash scripts/audit-gate.sh",
    );
  });

  it("AGX-11 a build-only line runs to 62 days and no further; the gate passes it as an ignore (DEC-531)", () => {
    const at = parseExceptions(buildOnlyLine(LISTED, inDays(BUILD_ONLY_CEILING_DAYS)), today());
    expect(BUILD_ONLY_CEILING_DAYS).toBe(62);
    expect(at.problems).toEqual([]);
    expect(at.exceptions.map((e) => [e.id, e.buildOnly])).toEqual([[LISTED, "picomatch"]]);
    const beyond = parseExceptions(
      buildOnlyLine(LISTED, inDays(BUILD_ONLY_CEILING_DAYS + 1)),
      today(),
    );
    expect(beyond.exceptions).toEqual([]);
    expect(beyond.problems).toHaveLength(1);
    expect(beyond.problems[0]).toContain(`expiry beyond ${BUILD_ONLY_CEILING_DAYS} days`);
  });

  it("AGX-12 a build-only line keeps every other rule; a fifth cell without a package is malformed", () => {
    const planted = [
      `${line(LISTED, inDays(3), "DEC-531")} | build-only`,
      `${line(LISTED, inDays(3), "DEC-531")} | picomatch`,
      `${line(LISTED, inDays(3), "DEC-531")} | build-only Not A Package`,
      `${line(LISTED, inDays(3), "DEC-531")} | build-only picomatch | extra`,
    ];
    for (const planted_line of planted) {
      const read = parseExceptions(planted_line, today());
      expect(read.exceptions, planted_line).toEqual([]);
      expect(read.problems[0], planted_line).toMatch(/audit-exceptions\.txt:1 malformed/);
    }
    const expired = parseExceptions(buildOnlyLine(LISTED, inDays(-1)), today());
    expect(expired.problems[0]).toContain("expired");
    const undecided = parseExceptions(
      `${line(LISTED, inDays(3), "INC-1194")} | build-only picomatch`,
      today(),
    );
    expect(undecided.problems[0]).toContain("undecided");
  });

  it("AGX-13 a line without the cell still ends at 14 days, whatever the build holds (DEC-405 unchanged)", () => {
    const plain = parseExceptions(line(LISTED, inDays(EXCEPTION_CEILING_DAYS + 1)), today());
    expect(plain.exceptions).toEqual([]);
    expect(plain.problems[0]).toContain(`expiry beyond ${EXCEPTION_CEILING_DAYS} days`);
    expect(EXCEPTION_CEILING_DAYS).toBe(14);
    const fifteen = parseExceptions(line(LISTED, inDays(15), "DEC-531"), today());
    expect(fifteen.problems).toHaveLength(1);
  });

  it(
    "AGX-14 the absence step fails, naming the package and the chunk, on a planted module key; a missing or unreadable record fails",
    () => {
      const list = `${buildOnlyLine(LISTED, inDays(30))}\n`;
      const clean = JSON.stringify({ "index-a.js": ["src/a.ts", "node_modules/react/index.js"] });
      const records = (client: string | undefined, server: string | undefined) => [
        { name: "client", path: CLIENT_RECORD, text: client },
        { name: "server", path: SERVER_RECORD, text: server },
      ];
      expect(absenceProblems(list, today(), records(clean, clean))).toEqual([]);
      // a planted key under node_modules/picomatch/ in the server record, then in the client's
      const planted = JSON.stringify({
        "nitro/_libs/glob.mjs": ["node_modules/picomatch/index.js", "node_modules/react/index.js"],
      });
      const server = absenceProblems(list, today(), records(clean, planted));
      expect(server).toHaveLength(1);
      expect(server[0]).toContain(LISTED);
      expect(server[0]).toContain("picomatch");
      expect(server[0]).toContain("nitro/_libs/glob.mjs");
      expect(server[0]).toContain("server build");
      const plantedClient = JSON.stringify({ "x-b.js": ["node_modules/picomatch/lib/parse.js"] });
      expect(absenceProblems(list, today(), records(plantedClient, clean))[0]).toContain(
        "client build holds node_modules/picomatch/ in chunk x-b.js",
      );
      // a sibling package that only shares the prefix is not the package
      const sibling = JSON.stringify({ "y.js": ["node_modules/picomatch-extra/index.js"] });
      expect(absenceProblems(list, today(), records(sibling, clean))).toEqual([]);
      // silence is never absence
      expect(absenceProblems(list, today(), records(undefined, clean))[0]).toContain("missing");
      expect(absenceProblems(list, today(), records("{not json", clean))[0]).toContain(
        "unreadable",
      );
      expect(absenceProblems(list, today(), records('{"a.js": [1]}', clean))[0]).toContain(
        "unreadable",
      );
      // a list with no build-only line reads no record
      expect(
        absenceProblems(line(LISTED, inDays(3)), today(), records(undefined, undefined)),
      ).toEqual([]);
      // the step itself, over a planted tree: exit 1 on the key, 0 once it is gone
      const root = mkdtempSync(join(tmpdir(), "build-only-"));
      try {
        mkdirSync(join(root, "dist"), { recursive: true });
        mkdirSync(join(root, "scripts"), { recursive: true });
        writeFileSync(join(root, AUDIT_EXCEPTIONS_FILE), list);
        writeFileSync(join(root, CLIENT_RECORD), clean);
        writeFileSync(
          join(root, SERVER_RECORD),
          JSON.stringify({ "nitro/a.mjs": ["node_modules/picomatch/index.js"] }),
        );
        expect(absenceStep(root, today())).toBe(1);
        writeFileSync(join(root, SERVER_RECORD), clean);
        expect(absenceStep(root, today())).toBe(0);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    },
    GATE_MS,
  );

  it("AGX-15 the absence step runs in the job that builds, after the build, and the build writes both records", () => {
    const ci = readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8");
    const job = ci.slice(ci.indexOf("  build-and-check:"), ci.indexOf("  component-tests:"));
    expect(job.indexOf("bun scripts/check-build-only.ts")).toBeGreaterThan(
      job.indexOf("run: bun run build"),
    );
    const config = readFileSync(join(ROOT, "vite.config.ts"), "utf8");
    expect(config).toContain(".chunk-modules-server.json");
    expect(config).toContain("serverModulesPlugin(");
  });
});
