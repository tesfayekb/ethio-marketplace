import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cliPin } from "./cli-pin";

/**
 * INC-984 (Foundations turn N1b-2, C3 i) — a lane's failing guard lines reach the ci-evidence
 * branch. The outbound-calls step appends each FAIL line to local-backend-failure.txt; "Write lane
 * evidence" carries that file as the fragment's "- Step failure:" section; "Write proof summary
 * and notice" publishes it under "## Lane <lane>" in docs/tracking/local-backend-proof.md. This
 * test runs the workflow's own merge program over a smoke fragment fixture.
 */

const WORKFLOW = readFileSync(".github/workflows/local-backend-proof.yml", "utf8");

function heredoc(step: string): string {
  const at = WORKFLOW.indexOf(`- name: ${step}`);
  const start = WORKFLOW.indexOf("<<'PY'\n", at) + "<<'PY'\n".length;
  const end = WORKFLOW.indexOf("\n          PY\n", start);
  return WORKFLOW.slice(start, end)
    .split("\n")
    .map((line) => line.slice(10))
    .join("\n");
}

/** The step named `step`, up to the next step's name. */
function stepOf(workflow: string, step: string): string {
  const at = workflow.indexOf(`- name: ${step}`);
  if (at < 0) return "";
  const next = workflow.indexOf("\n      - name: ", at + 10);
  return workflow.slice(at, next < 0 ? undefined : next);
}

/** The lines of an upload step's `path: |` block (the globs the step uploads). */
function uploadGlobs(step: string): string[] {
  const at = step.indexOf("path: |\n");
  if (at < 0) return [];
  const globs: string[] = [];
  for (const line of step.slice(at + "path: |\n".length).split("\n")) {
    if (!line.startsWith("            ")) break;
    globs.push(line.trim());
  }
  return globs;
}

/** An upload glob as a pattern over a path from `test-results/` on (`**` crosses folders, `*` does not). */
function globPattern(glob: string): RegExp {
  const source = glob
    .split("**")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*"))
    .join(".*");
  return new RegExp(`^${source}$`);
}

/**
 * INC-1413 — the paths Playwright keeps for a failed attempt (its trace and its screenshot) that the
 * step's globs do not reach. `kept` are paths from `test-results/` on.
 */
function missedByUpload(step: string, kept: string[]): string[] {
  const patterns = uploadGlobs(step).map(globPattern);
  return kept.filter((path) => !patterns.some((pattern) => pattern.test(path)));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The trace and the screenshot of each failed attempt in a captured Playwright results file. */
function keptByPlaywright(results: unknown): string[] {
  const kept: string[] = [];
  const walk = (value: unknown) => {
    if (Array.isArray(value)) value.forEach(walk);
    else if (isRecord(value)) {
      const path = value["path"];
      if (
        (value["name"] === "trace" || value["name"] === "screenshot") &&
        typeof path === "string" &&
        path.includes("test-results/")
      )
        kept.push(path.slice(path.indexOf("test-results/")));
      Object.values(value).forEach(walk);
    }
  };
  walk(results);
  return kept;
}

describe("a lane's step failure is published (INC-984)", () => {
  it("LFE-1 the outbound-calls step writes its FAIL and S5 lines to local-backend-failure.txt", () => {
    const at = WORKFLOW.indexOf("- name: Outbound-calls guard (INC-981)");
    const step = WORKFLOW.slice(at, WORKFLOW.indexOf("- name: ", at + 10));
    expect(step).toContain("grep '^Outbound-calls guard FAIL:'");
    expect(step).toContain("S5 live FAIL: %s answered HTTP %s");
    expect(step.match(/>> local-backend-failure\.txt/g)?.length).toBe(3);
    expect(heredoc("Write lane evidence")).toContain(
      "'- Step failure:', *[redact(line) for line in failure_lines]",
    );
  });

  it("LFE-2 the merge publishes the smoke fragment's step failure, redacted, in local-backend-proof.md", () => {
    const dir = mkdtempSync(join(tmpdir(), "lfe-"));
    try {
      mkdirSync(join(dir, "local-proof-artifacts", "local-proof-smoke"), { recursive: true });
      copyFileSync(
        "scripts/fixtures/lane-smoke-step-failure.txt",
        join(dir, "local-proof-artifacts", "local-proof-smoke", "local-backend-proof-smoke.md"),
      );
      const result = spawnSync("python3", ["-c", heredoc("Write proof summary and notice")], {
        cwd: dir,
        encoding: "utf8",
        env: {
          PATH: process.env["PATH"] ?? "",
          // The step's PYTHONPATH (scripts/ci), absolute: the program runs in a scratch directory.
          PYTHONPATH: join(process.cwd(), "scripts/ci"),
          PYTHONDONTWRITEBYTECODE: "1",
          GITHUB_SHA: "f".repeat(40),
          GITHUB_REPOSITORY: "o/r",
          GITHUB_RUN_ID: "1",
        },
        timeout: 20_000,
      });
      expect(result.status, result.stderr).toBe(0);
      const proof = readFileSync(join(dir, "docs/tracking/local-backend-proof.md"), "utf8");
      const lane = proof.slice(proof.indexOf("## Lane smoke"));
      expect(lane).toContain(
        "Outbound-calls guard FAIL: supabase_functions.e2e_planted_caller(): calls net.* outside job_call",
      );
      expect(lane).toContain(
        "S5 live FAIL: Accept-Profile: net answered HTTP 200: [] apikey [masked JWT]",
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("LFE-3 the lane writes its step file, redacted, and its log artifact carries it to the merged reporter (INC-1101)", () => {
    const dir = mkdtempSync(join(tmpdir(), "lfe-"));
    try {
      const captured = readFileSync("scripts/fixtures/lane-step-failure.install.txt", "utf8");
      writeFileSync(
        join(dir, "local-backend-failure.txt"),
        `${captured}  owner user@example.invalid\n`,
      );
      const result = spawnSync("python3", ["-c", heredoc("Write lane evidence")], {
        cwd: dir,
        encoding: "utf8",
        env: {
          PATH: process.env["PATH"] ?? "",
          // The step's PYTHONPATH (scripts/ci), absolute: the program runs in a scratch directory.
          PYTHONPATH: join(process.cwd(), "scripts/ci"),
          PYTHONDONTWRITEBYTECODE: "1",
          GITHUB_SHA: "f".repeat(40),
          GITHUB_REPOSITORY: "o/r",
          GITHUB_RUN_ID: "1",
          PROOF_LANE: "1",
          // The workflow's top-level pin, which the step inherits.
          SUPABASE_CLI_VERSION: cliPin(WORKFLOW) ?? "",
        },
        timeout: 20_000,
      });
      expect(result.status, result.stderr).toBe(0);
      expect(readFileSync(join(dir, "local-backend-step-failure.txt"), "utf8")).toBe(
        `${captured}  owner [e-mail]\n`,
      );
      const at = WORKFLOW.indexOf("- name: Upload lane log");
      const upload = WORKFLOW.slice(at, WORKFLOW.indexOf("- name: ", at + 10));
      expect(upload).toContain("name: e2e-log-${{ matrix.lane }}");
      expect(upload).toContain("local-backend-step-failure.txt");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("LFE-4 the merge keeps the repeat lane's serial line, beside its parallel and WebKit lines (INC-1232)", () => {
    const dir = mkdtempSync(join(tmpdir(), "lfe-"));
    try {
      // The lane's own echo lines (the workflow's words, their variables filled), after the real
      // selection's summary line.
      const echo = (head: string) =>
        [
          ...WORKFLOW.matchAll(
            new RegExp(`echo "(${head}[^"]+)" >> local-backend-repeat\\.txt`, "g"),
          ),
        ]
          .map((match) => match[1] ?? "")
          .at(-1) ?? "";
      const values = new Map([
        ["webkit_used", "4"],
        ["serial_used", "3"],
        ["each", "2"],
      ]);
      const filled = (line: string) =>
        line.replace(/\$\{?(\w+)\}?/g, (all, name: string) => values.get(name) ?? all);
      const selection = readFileSync(
        "scripts/fixtures/local-backend-repeat.43144538685.txt",
        "utf8",
      );
      const serial = filled(echo("- Repeat serially"));
      expect(serial).toBe(
        "- Repeat serially (DEC-415): 3 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass",
      );
      const fragment = [
        "- Lane: repeat",
        "# Local backend proof (non-gating)",
        "",
        "- Commit: `fixture`",
        "- Seconds — job: 119",
        "- Seconds — start (migrations included): 61",
        "- Migrations: applied 374/374",
        "- Smoke: 0 passed · 0 failed · 0 flaky · 0 skipped · total 0",
        "- Teardown: not found",
        ...selection.split("\n").filter((line) => line !== ""),
        filled(echo("- Repeat in WebKit")),
        serial,
        "- Job conclusion before evidence publication: success",
        "",
      ].join("\n");
      mkdirSync(join(dir, "local-proof-artifacts", "local-proof-repeat"), { recursive: true });
      writeFileSync(
        join(dir, "local-proof-artifacts", "local-proof-repeat", "local-backend-proof-repeat.md"),
        fragment,
      );
      const result = spawnSync("python3", ["-c", heredoc("Write proof summary and notice")], {
        cwd: dir,
        encoding: "utf8",
        env: {
          PATH: process.env["PATH"] ?? "",
          // The step's PYTHONPATH (scripts/ci), absolute: the program runs in a scratch directory.
          PYTHONPATH: join(process.cwd(), "scripts/ci"),
          PYTHONDONTWRITEBYTECODE: "1",
          GITHUB_SHA: "f".repeat(40),
          GITHUB_REPOSITORY: "o/r",
          GITHUB_RUN_ID: "1",
        },
        timeout: 20_000,
      });
      expect(result.status, result.stderr).toBe(0);
      const proof = readFileSync(join(dir, "docs/tracking/local-backend-proof.md"), "utf8");
      const line =
        proof.split("\n").find((text) => text.startsWith("- Repeat lane (DEC-283): ")) ?? "";
      expect(line).toContain("; Repeat in WebKit (DEC-371): 4 of the repeated tests");
      expect(line).toContain(`; ${serial.slice(2)}`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("LFE-5 every lane uploads the trace and the screenshot of a failed attempt, and a path the step misses is named (INC-1413)", () => {
    const step = stepOf(WORKFLOW, "Upload lane traces and screenshots");
    expect(step, "the step exists").not.toBe("");
    expect(step).toContain("uses: actions/upload-artifact@");
    expect(step).toContain("if: always()");
    expect(step).toContain("name: lane-traces-${{ matrix.lane }}");
    // One step of the matrix job, so no lane is left out: it carries no lane condition, and the
    // matrix names the WebKit and repeat lanes.
    expect(step).not.toMatch(/matrix\.lane\s*(==|!=)/);
    const matrix = WORKFLOW.slice(
      WORKFLOW.indexOf("        lane:\n"),
      WORKFLOW.indexOf("]\n", WORKFLOW.indexOf("        lane:\n")),
    );
    for (const lane of ["smoke", "email", "webkit", "repeat", '"16"'])
      expect(matrix, `the matrix holds ${lane}`).toContain(lane);
    // The names Playwright wrote in a real run (a captured results file), from `test-results/` on.
    const kept = keptByPlaywright(
      JSON.parse(readFileSync("scripts/fixtures/e2e-results-sample.json", "utf8")),
    );
    expect(kept.filter((path) => path.endsWith("/trace.zip")).length).toBeGreaterThan(0);
    expect(kept.filter((path) => path.endsWith("/test-failed-1.png")).length).toBeGreaterThan(0);
    expect(missedByUpload(step, kept)).toEqual([]);
    // Planted: the step without its trace path, or without its screenshot path, is named by the
    // paths it misses; the step with neither misses both.
    const without = (glob: string) =>
      step
        .split("\n")
        .filter((line) => line.trim() !== glob)
        .join("\n");
    const noTrace = missedByUpload(without("test-results/**/trace.zip"), kept);
    expect(noTrace.length).toBeGreaterThan(0);
    expect(noTrace.every((path) => path.endsWith("/trace.zip"))).toBe(true);
    const noShot = missedByUpload(without("test-results/**/test-failed-*.png"), kept);
    expect(noShot.length).toBeGreaterThan(0);
    expect(noShot.every((path) => path.endsWith("/test-failed-1.png"))).toBe(true);
    expect(
      missedByUpload(
        without("test-results/**/trace.zip")
          .split("\n")
          .filter((line) => line.trim() !== "test-results/**/test-failed-*.png")
          .join("\n"),
        kept,
      ),
    ).toEqual(kept);
    // Planted: a step whose path stops at a folder that Playwright does not write to.
    expect(missedByUpload(step.replaceAll("test-results/", "playwright-report/"), kept)).toEqual(
      kept,
    );
  });
});
