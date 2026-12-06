import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  LINE_CHARS,
  parityEvidence,
  SMOKE_LINES,
  WRANGLER_ERRORS,
  WRANGLER_TAIL,
} from "./parity-evidence.mjs";

/**
 * INC-1459 (Stage 2, pull request B, part 1) — the nightly's parity failure file quotes the server
 * the job started: the smoke log's error lines (INC-1402's cut, kept) and each log file wrangler wrote.
 *
 * The inputs are PLANTED: no parity failure has been kept yet (the job passed on 4 and 5 Dec, and the
 * wrangler log step landed after the 3 Dec failure), so there is no real wrangler log to capture. The
 * first real one is read the first night the parity smoke fails; the lines of a planted log are
 * shaped by this script's own error pattern, nothing more.
 */

const WORKFLOW = readFileSync(".github/workflows/nightly-e2e.yml", "utf8");
const ESC = String.fromCharCode(27);

/** A scratch directory, removed by the test (these tests write only here). */
function scratch(): string {
  return mkdtempSync(join(tmpdir(), "pev-"));
}

/** The script as the workflow runs it: `node scripts/ci/parity-evidence.mjs <smoke> <out> <wrangler…>`. */
function run(args: string[]) {
  return spawnSync("node", ["scripts/ci/parity-evidence.mjs", ...args], { encoding: "utf8" });
}

describe("the parity failure file quotes the server (INC-1459)", () => {
  it("PEV-1 the smoke's error lines and each wrangler log's error lines and last lines are quoted", () => {
    const dir = scratch();
    try {
      const smoke = join(dir, "cf-smoke.log");
      writeFileSync(
        smoke,
        [
          "Running 2 tests using 1 worker",
          "  1) [mobile-360] › smoke-auth-i18n.spec.ts:12:5 › sign in",
          "    TimeoutError: page.goto: Timeout 30000ms exceeded.",
          "  a line that is only chatter",
          "::error::workerd refused the PINNED compatibility_date",
        ].join("\n") + "\n",
      );
      const logs = join(dir, "logs");
      mkdirSync(logs);
      const first = join(logs, "wrangler-2026-12-06_01-00-00_000.log");
      const second = join(logs, "wrangler-2026-12-06_01-00-05_000.log");
      writeFileSync(
        first,
        [
          "2026-12-06T01:00:00.000Z debug starting",
          "2026-12-06T01:00:01.000Z error Address already in use (EADDRINUSE)",
          "2026-12-06T01:00:02.000Z debug a middle line that is neither",
          "2026-12-06T01:00:03.000Z debug stopping",
        ].join("\n") + "\n",
      );
      writeFileSync(second, "[ERROR] The worker's compatibility date is not supported\nbye\n");
      const out = join(dir, "evidence", "parity-failure.md");
      const done = run([smoke, out, first, second]);
      expect(done.status).toBe(0);
      const text = readFileSync(out, "utf8");
      const lines = text.split("\n");
      // The smoke log's cut, as the inline step wrote it.
      expect(lines.slice(0, 5)).toEqual([
        `- Error lines in the smoke log: 3 (the first ${SMOKE_LINES} follow)`,
        "",
        "      1) [mobile-360] › smoke-auth-i18n.spec.ts:12:5 › sign in",
        "        TimeoutError: page.goto: Timeout 30000ms exceeded.",
        "    ::error::workerd refused the PINNED compatibility_date",
      ]);
      expect(text).not.toContain("only chatter");
      // Each wrangler file is named, its error lines come before its last lines, and a file's
      // lines stay under its own name.
      const at = (needle: string) => text.indexOf(needle);
      expect(
        at("`wrangler-2026-12-06_01-00-00_000.log`: 4 line(s); error lines: 1"),
      ).toBeGreaterThan(at("::error::"));
      expect(
        at("    2026-12-06T01:00:01.000Z error Address already in use (EADDRINUSE)"),
      ).toBeLessThan(at("- Last 4 line(s) of `wrangler-2026-12-06_01-00-00_000.log`:"));
      expect(text).toContain("- Last 4 line(s) of `wrangler-2026-12-06_01-00-00_000.log`:");
      expect(text).toContain("`wrangler-2026-12-06_01-00-05_000.log`: 2 line(s); error lines: 1");
      expect(text).toContain("    [ERROR] The worker's compatibility date is not supported");
      expect(text.indexOf("`wrangler-2026-12-06_01-00-05_000.log`")).toBeGreaterThan(
        text.indexOf("- Last 4 line(s) of `wrangler-2026-12-06_01-00-00_000.log`:"),
      );
      expect(text).not.toContain("No wrangler log");
      expect(text).not.toContain("No smoke log");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("PEV-2 no wrangler log, and no smoke log, are each said in words", () => {
    const dir = scratch();
    try {
      const smoke = join(dir, "cf-smoke.log");
      writeFileSync(smoke, "Error: boom\n");
      // An unmatched glob reaches the script as the pattern itself: a path that does not exist.
      const unmatched = join(dir, "logs", "*");
      const noWrangler = run([smoke, join(dir, "a", "out.md"), unmatched]);
      expect(noWrangler.status).toBe(0);
      const a = readFileSync(join(dir, "a", "out.md"), "utf8");
      expect(a).toContain("- Error lines in the smoke log: 1");
      expect(a).toContain("- No wrangler log: wrangler wrote no file in its log directory");
      expect(a).not.toContain("No smoke log");

      const noSmoke = run([join(dir, "missing.log"), join(dir, "b", "out.md")]);
      expect(noSmoke.status).toBe(0);
      const b = readFileSync(join(dir, "b", "out.md"), "utf8");
      expect(b).toContain("- No smoke log: the job ended before the smoke tier wrote one");
      expect(b).toContain("- No wrangler log:");

      // Both at once, and the positive control: the same script with both present says neither.
      expect(parityEvidence(null, []).join("\n")).toContain("No smoke log");
      expect(parityEvidence(null, []).join("\n")).toContain("No wrangler log");
      const both = parityEvidence("Error: x\n", [{ name: "w.log", text: "error y\n" }]).join("\n");
      expect(both).not.toContain("No smoke log");
      expect(both).not.toContain("No wrangler log");
      // A path that is a directory is not a log file.
      const asDirectory = run([smoke, join(dir, "c", "out.md"), join(dir, "a")]);
      expect(readFileSync(join(dir, "c", "out.md"), "utf8")).toContain("- No wrangler log:");
      expect(asDirectory.status).toBe(0);
      // No arguments is a usage error, never an empty file.
      expect(run([]).status).toBe(2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("PEV-3 colour codes go, a line is cut and a long log keeps only its last lines", () => {
    const coloured = `${ESC}[31mError: red words${ESC}[0m and ${ESC}[1;33mmore${ESC}[0m`;
    const long = `Error: ${"x".repeat(LINE_CHARS * 2)}`;
    const smoke = parityEvidence(`${coloured}\n${long}\n`, []).join("\n");
    expect(smoke).toContain("    Error: red words and more");
    expect(smoke).not.toContain(ESC);
    const cut = smoke.split("\n").find((line) => line.startsWith("    Error: xxx")) ?? "";
    expect(cut).toBe(`    ${long.slice(0, LINE_CHARS)}`);

    // A long smoke log: the count is the whole count, the lines the first SMOKE_LINES.
    const many = Array.from({ length: SMOKE_LINES + 25 }, (_, n) => `Error: smoke ${n}`).join("\n");
    const smokeMany = parityEvidence(many, []).join("\n");
    expect(smokeMany).toContain(`- Error lines in the smoke log: ${SMOKE_LINES + 25} (`);
    expect(smokeMany).toContain(`    Error: smoke ${SMOKE_LINES - 1}\n`);
    expect(smokeMany).not.toContain(`    Error: smoke ${SMOKE_LINES}\n`);

    // A long wrangler log: its error lines are counted whole and the first WRANGLER_ERRORS shown; only
    // its last WRANGLER_TAIL lines follow, each cut and clean.
    const total = 500;
    const wrangler = Array.from({ length: total }, (_, n) =>
      n % 2 === 0 ? `${ESC}[31mrow ${n} error here${ESC}[0m` : `row ${n} quiet`,
    ).join("\n");
    const section = parityEvidence(null, [{ name: "w.log", text: wrangler }]).join("\n");
    expect(section).toContain(`\`w.log\`: ${total} line(s); error lines: ${total / 2} (`);
    expect(section).not.toContain(ESC);
    const shown = section.split("\n");
    const tailAt = shown.findIndex((line) => line.startsWith("- Last "));
    expect(shown[tailAt]).toBe(`- Last ${WRANGLER_TAIL} line(s) of \`w.log\`:`);
    const tail = shown.slice(tailAt + 2);
    expect(tail).toHaveLength(WRANGLER_TAIL);
    expect(tail[0]).toBe(`    row ${total - WRANGLER_TAIL} error here`);
    expect(tail.at(-1)).toBe(`    row ${total - 1} quiet`);
    const errors = shown.slice(
      shown.findIndex((line) => line.startsWith("- Wrangler's own log")) + 2,
      tailAt - 1,
    );
    expect(errors).toHaveLength(WRANGLER_ERRORS);
    expect(errors[0]).toBe("    row 0 error here");
    // Never the whole log: the middle's quiet rows are not in the file.
    expect(section).not.toContain("    row 101 quiet");
  });

  it("PEV-4 the parity job's failure step runs this script on wrangler's log files, not an inline cut", () => {
    const job = WORKFLOW.slice(
      WORKFLOW.indexOf("\n  cloudflare-parity-smoke:\n"),
      WORKFLOW.indexOf("\n  nightly-status:\n"),
    );
    expect(job.length).toBeGreaterThan(0);
    const steps = job.split(/\n(?= {6}- )/).filter((block) => block.startsWith("      - "));
    const step = steps.find((block) =>
      block.includes("- name: Keep the parity failure's error lines"),
    );
    expect(step, "the parity job has the failure step").toBeDefined();
    const body = step ?? "";
    expect(body).toContain("if: failure()");
    const run = /^ {8}run: (.+)$/m.exec(body)?.[1] ?? "";
    // One command: the script, the smoke log, the evidence file, wrangler's files by the shell's glob.
    expect(run).toBe(
      "node scripts/ci/parity-evidence.mjs cf-smoke.log parity-evidence/parity-failure.md /home/runner/.config/.wrangler/logs/*",
    );
    // No inline cut of a log is left in the step (no sed, grep, head or tail over a log).
    expect(body).not.toMatch(/\b(?:sed|grep|head|tail|cut)\b\s+-?\S*/);
    // The directory it reads is the directory the artifact step keeps.
    const kept = steps.find((block) => block.includes("Keep wrangler's own log on failure"));
    expect(kept ?? "").toContain("path: /home/runner/.config/.wrangler/logs/");
    // The file it writes is the file the next step uploads for the status job.
    const upload = steps.find((block) =>
      block.includes("Keep the parity failure for the status job"),
    );
    expect(upload ?? "").toContain("path: parity-evidence/parity-failure.md");
    expect(steps.indexOf(upload ?? "")).toBe(steps.indexOf(body) + 1);
    // The smoke step it reads is the one that tees cf-smoke.log.
    expect(job).toContain("| tee cf-smoke.log");
  });
});
