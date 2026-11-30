import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { allowanceLines } from "../conformance/kit";
import {
  ALLOWLIST,
  LIMIT_FRACTION,
  VITEST_DEFAULT_TIMEOUT_MS,
  check,
  configuredTimeout,
  declaredTimeout,
  KIT,
  kitNumbers,
  limitFor,
} from "./slow-tests";

/**
 * INC-1394's prevention (cursor bundle C5, Part B) — scripts/ci/slow-tests.ts.
 * - CF-SLOW-1: a report with one test over half of its timeout and one under — fails, naming the
 *   file, the name and the milliseconds of the first, never the second; the edge is "more than".
 * - CF-SLOW-2: the timeout a test runs under is read from ITS OWN call (ruling 2): a literal, a named
 *   constant (kit.ts's TREE_SCAN_MS), a product or sum; else its describe, setConfig, the configured one;
 *   the title twice or built → the file's largest; an unreadable declaration → exit 2; the report's own wins.
 * - CF-SLOW-3: the allowlist — an allowed test does not fail, a stale line (its test gone from the
 *   report) and an expired one fail the check, a test coming in under its limit never makes a line
 *   stale, and a line allows only its own test.
 * - CF-SLOW-4: an unusable report (not JSON, no list, no timed test, an unreadable test file, a
 *   duration that is no number) is exit 2, never a pass.
 * - CF-SLOW-5: the command line — exit 1 and the finding on stderr; exit 0 under the limit; 2 for no
 *   report.
 * - CF-SLOW-6: the real allowlist is read through the kit; every line names a test file that exists.
 * - CF-SLOW-7: the component-test job writes vitest's JSON report and runs the check right after.
 *
 * THE REPORT is vitest's own: scripts/fixtures/slow-tests/vitest-report.json is the JSON reporter's
 * output (re-indented by prettier, nothing else) for the two tests of sample-run.test.ts.txt run
 * under vitest 4.1.11: one answered at once (0.65 ms), one waited 3 s (3002 ms). The tests plant
 * only what a run of the real tool cannot be told to do — a duration, a timeout, a file's path.
 */

const FIXTURE = "scripts/fixtures/slow-tests";
const REAL = readFileSync(`${FIXTURE}/vitest-report.json`, "utf8");
const SAMPLE = readFileSync(`${FIXTURE}/sample-run.test.ts.txt`, "utf8");
const CAPTURED_PATH = "/tmp/ethio-scratch/cursor-bundle-c5/sample/sample.test.ts";
const SLOW_DURATION = "3002.4137920000003";
const FAST_DURATION = "0.6456670000000031";
const SLOW_NAME = "waits past half of the default timeout";

const ROOT = "/planted";
const SAMPLE_PATH = `${ROOT}/sample.test.ts`;

/** The captured report, with its test file moved to the planted path and the planted edits made. */
function report(edit: { slow?: number; fast?: number; slowTimeout?: number } = {}): string {
  let text = REAL.replace(CAPTURED_PATH, SAMPLE_PATH);
  if (edit.slow !== undefined) text = text.replace(SLOW_DURATION, String(edit.slow));
  if (edit.fast !== undefined) text = text.replace(FAST_DURATION, String(edit.fast));
  if (edit.slowTimeout !== undefined)
    text = text.replace(
      `"title": "${SLOW_NAME}",`,
      `"title": "${SLOW_NAME}", "timeout": ${edit.slowTimeout},`,
    );
  return text;
}

function reader(sources: Map<string, string>): (path: string) => string | undefined {
  return (path) => sources.get(path);
}

const SAMPLE_ONLY = reader(new Map([[SAMPLE_PATH, SAMPLE]]));

function run(
  text: string,
  extra: { allowlist?: string; read?: (path: string) => string | undefined } = {},
) {
  return check(text, {
    configured: 5000,
    root: ROOT,
    read: extra.read ?? SAMPLE_ONLY,
    allowlist: extra.allowlist,
  });
}

function inTemp<T>(body: (dir: string) => T): T {
  const dir = mkdtempSync(join(tmpdir(), "slow-tests-"));
  try {
    return body(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function dayFromNow(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

describe("no component test runs near its timeout (INC-1394)", () => {
  it("CF-SLOW-1 the real report's slow test fails and is named with its milliseconds; the fast one passes; the edge is more than half", () => {
    expect(LIMIT_FRACTION).toBe(0.5);
    expect(configuredTimeout()).toBe(VITEST_DEFAULT_TIMEOUT_MS);
    expect(
      configuredTimeout("vitest.config.ts", "export default { test: { testTimeout: 12_000 } };"),
    ).toBe(12000);
    const over = run(report());
    expect(over.code).toBe(1);
    expect(over.lines).toEqual([
      `slow test: sample.test.ts › ${SLOW_NAME}: 3002 ms, over 2500 ms (half of its 5000 ms timeout, from configured)`,
      "slow-tests: 2 tests timed, 1 over half of their timeout, 0 of the over allowed (configured 5000 ms)",
    ]);
    expect(over.lines.join("\n")).not.toContain("answers at once");
    const under = run(report({ slow: 2000 }));
    expect([under.code, under.lines]).toEqual([
      0,
      [
        "slow-tests: 2 tests timed, 0 over half of their timeout, 0 of the over allowed (configured 5000 ms)",
      ],
    ]);
    expect(run(report({ slow: limitFor(5000) })).code).toBe(0);
    expect(run(report({ slow: limitFor(5000) + 0.5 })).code).toBe(1);
  });

  it("CF-SLOW-2 each test's timeout is read from its own call: a literal, a named constant, a product; a describe's, setConfig's, the configured one when it declares none", () => {
    // The file's largest declaration (the fallback when the title cannot name one call).
    const largest: Array<[string, number | undefined]> = [
      ['it("a", () => {}, 60_000);', 60000],
      ['test("a", () => {}, { timeout: 20_000 });', 20000],
      ['it("a", { timeout: 25_000 }, () => {});', 25000],
      ['describe("d", { timeout: 30_000 }, () => { it("a", () => {}); });', 30000],
      ['vi.setConfig({ testTimeout: 10_000 }); it("a", () => {});', 10000],
      ['const LONG = 20 * 1000; it("a", () => {}, LONG);', 20000],
      ['it.each([1])("a", () => {}, 40_000);', 40000],
      ['it("a", () => {}, 60_000); it("b", () => {}, { timeout: 20_000 });', 60000],
      [
        'it("a", async () => { await screen.findByText("x", {}, { timeout: 9_000 }); });',
        undefined,
      ],
      ['it("a", () => {}); waitFor(() => 1, { timeout: 7_000 });', undefined],
      ['it("a", () => { spawnSync("x", [], { timeout: 30_000 }); });', undefined],
    ];
    for (const [text, want] of largest)
      expect(declaredTimeout("planted.test.ts", text), text).toBe(want);

    // kit.ts's own number, read from the real file, as the 91 files that name it read it.
    const kitText = readFileSync(KIT, "utf8");
    expect(kitNumbers(kitText).get("TREE_SCAN_MS")).toBe(30000);
    const kit: Array<[string, string]> = [[`${ROOT}/${KIT}`, kitText]];

    const plant = (body: string) =>
      reader(
        new Map([[SAMPLE_PATH, `import { describe, it, vi } from "vitest";\n${body}`], ...kit]),
      );
    const KIT_IMPORT = 'import { TREE_SCAN_MS } from "../conformance/kit";\n';
    const slowCall = (call: string) => `it("answers at once", () => {});\n${call}\n`;
    const verdict = (body: string, slowMs: number) => {
      const answer = run(report({ slow: slowMs }), { read: plant(body) });
      return [answer.code, answer.lines[0]];
    };
    const over = (ms: number, limit: number, from: string) =>
      `slow test: sample.test.ts › ${SLOW_NAME}: ${ms} ms, over ${limit} ms (half of its ${limit * 2} ms timeout, from ${from})`;

    // a literal, with its separators
    const literal = slowCall(`it("${SLOW_NAME}", () => {}, 60_000);`);
    expect(verdict(literal, 30000)[0]).toBe(0);
    expect(verdict(literal, 31000)).toEqual([1, over(31000, 30000, "own call")]);

    // a named constant: kit.ts's TREE_SCAN_MS, imported from it
    const named = KIT_IMPORT + slowCall(`it("${SLOW_NAME}", () => {}, TREE_SCAN_MS);`);
    expect(verdict(named, 15000)[0]).toBe(0);
    expect(verdict(named, 15001)).toEqual([1, over(15001, 15000, "own call")]);

    // a product of it, and a file's own constants in a sum and a product
    const product = KIT_IMPORT + slowCall(`it("${SLOW_NAME}", () => {}, TREE_SCAN_MS * 2);`);
    expect(verdict(product, 30000)[0]).toBe(0);
    expect(verdict(product, 30001)).toEqual([1, over(30001, 30000, "own call")]);
    const own = `const STEP = 10_000;\n${slowCall(`it("${SLOW_NAME}", () => {}, STEP * 2 + 5_000);`)}`;
    expect(verdict(own, 12500)[0]).toBe(0);
    expect(verdict(own, 12501)).toEqual([1, over(12501, 12500, "own call")]);

    // the same name from another module is no kit number: a finding, never a guess
    const foreign =
      'import { TREE_SCAN_MS } from "./elsewhere";\n' +
      slowCall(`it("${SLOW_NAME}", () => {}, TREE_SCAN_MS);`);
    expect(run(report(), { read: plant(foreign) })).toEqual({
      code: 2,
      lines: [
        "slow-tests: the timeout declared at sample.test.ts:4 (TREE_SCAN_MS) is not a number this check can read",
      ],
    });
    const unknown = slowCall(`it("${SLOW_NAME}", () => {}, pick());`);
    expect(run(report(), { read: plant(unknown) })).toEqual({
      code: 2,
      lines: [
        "slow-tests: the timeout declared at sample.test.ts:3 (pick()) is not a number this check can read",
      ],
    });

    // the test's OWN call, not the file's largest: a sibling's 60 s does not widen this test's 5 s
    const sibling = `it("answers at once", () => {}, 60_000);\nit("${SLOW_NAME}", () => {});\n`;
    expect(verdict(sibling, 3002)).toEqual([1, over(3002, 2500, "configured")]);

    // the title twice, or no literal title: the file's largest stands
    const twice = `it("${SLOW_NAME}", () => {});\nit("${SLOW_NAME}", () => {}, 60_000);\n`;
    expect(verdict(twice, 30000)[0]).toBe(0);
    expect(verdict(twice, 31000)).toEqual([1, over(31000, 30000, "file's largest")]);
    const built = slowCall("it(`${SLOW_NAME}`, () => {}, 60_000);");
    expect(verdict(built, 30000)[0]).toBe(0);
    expect(verdict(built, 31000)).toEqual([1, over(31000, 30000, "file's largest")]);

    // a describe's timeout (its options or its third argument), the innermost first
    const grouped = [
      'describe("g", () => {',
      '  describe("h", { timeout: 20_000 }, () => {',
      '    it("answers at once", () => {});',
      `    it("${SLOW_NAME}", () => {});`,
      "  });",
      "}, 40_000);",
      "",
    ].join("\n");
    expect(verdict(grouped, 10000)[0]).toBe(0);
    expect(verdict(grouped, 10001)).toEqual([1, over(10001, 10000, "describe")]);
    const outer = `it("answers at once", () => {});\ndescribe("g", () => {\n  it("${SLOW_NAME}", () => {});\n}, 40_000);\n`;
    expect(verdict(outer, 20000)[0]).toBe(0);
    expect(verdict(outer, 20001)).toEqual([1, over(20001, 20000, "describe")]);

    // vi.setConfig's testTimeout when the call and its groups declare none
    const config = `vi.setConfig({ testTimeout: 12_000 });\n${slowCall(`it("${SLOW_NAME}", () => {});`)}`;
    expect(verdict(config, 6000)[0]).toBe(0);
    expect(verdict(config, 6001)).toEqual([1, over(6001, 6000, "setConfig")]);

    // its own call beats its group, the group beats setConfig
    const ranked = [
      "vi.setConfig({ testTimeout: 12_000 });",
      'describe("g", () => {',
      '  it("answers at once", () => {});',
      `  it("${SLOW_NAME}", () => {}, 8_000);`,
      "}, 40_000);",
      "",
    ].join("\n");
    expect(verdict(ranked, 4000)[0]).toBe(0);
    expect(verdict(ranked, 4001)).toEqual([1, over(4001, 4000, "own call")]);

    // a process deadline and a Testing Library wait are not the test's timeout
    const spawned = slowCall(
      `it("${SLOW_NAME}", async () => { spawnSync("x", [], { timeout: 30_000 }); await waitFor(() => 1, { timeout: 9_000 }); });`,
    );
    expect(verdict(spawned, 3002)).toEqual([1, over(3002, 2500, "configured")]);

    // the report's own timeout wins over all of them
    const reported = run(report({ slowTimeout: 20000 }));
    expect(reported.code).toBe(0);
    const reportedOver = run(report({ slow: 11000, slowTimeout: 20000 }));
    expect(reportedOver.lines[0]).toContain(
      "over 10000 ms (half of its 20000 ms timeout, from report)",
    );
  });

  it("CF-SLOW-3 the allowlist allows only its own test, goes stale only when the test is gone, and ends", () => {
    inTemp((dir) => {
      const write = (lines: string[]) => {
        const path = join(dir, "allowlist.txt");
        writeFileSync(path, ["# planted", ...lines, ""].join("\n"));
        return path;
      };
      const key = `sample.test.ts > ${SLOW_NAME}`;
      const near = dayFromNow(30);
      const allowed = run(report(), {
        allowlist: write([`${key} | 3002 ms, limit 2500 ms | ${near}`]),
      });
      expect(allowed.code).toBe(0);
      expect(allowed.lines[0]).toContain("slow test, allowed: sample.test.ts");
      expect(allowed.lines[1]).toContain("0 over half of their timeout, 1 of the over allowed");

      // the other test is slow too: only its own line allows a test
      const both = run(report({ fast: 4000 }), {
        allowlist: write([`${key} | 3002 ms, limit 2500 ms | ${near}`]),
      });
      expect(both.code).toBe(1);
      expect(both.lines.filter((line) => line.startsWith("slow test: "))).toEqual([
        "slow test: sample.test.ts › answers at once: 4000 ms, over 2500 ms (half of its 5000 ms timeout, from configured)",
      ]);

      // a test that came in under its limit this time leaves its line standing
      const under = run(report({ slow: 100 }), {
        allowlist: write([`${key} | 3002 ms, limit 2500 ms | ${near}`]),
      });
      expect(under.code).toBe(0);

      // the test is gone from the report: the line is stale
      const gone = run(report(), {
        allowlist: write([
          `sample.test.ts > a test no longer there | 3000 ms, limit 2500 ms | ${near}`,
        ]),
      });
      expect([gone.code, gone.lines[0]]).toEqual([2, expect.stringContaining("stale allowance")]);

      // a line past its date fails the step
      const ended = run(report(), {
        allowlist: write([`${key} | 3002 ms, limit 2500 ms | 2020-01-01`]),
      });
      expect([ended.code, ended.lines[0]]).toEqual([
        2,
        expect.stringContaining("expired allowance"),
      ]);
    });
  });

  it("CF-SLOW-4 a report that cannot be judged is exit 2, never a pass", () => {
    const text = report();
    const cases: Array<[string, string, string | undefined, string]> = [
      ["not JSON", "this is not a report", undefined, "the report is not JSON"],
      ["no list", "{}", undefined, "the report has no testResults list"],
      [
        "no timed test",
        JSON.stringify({ testResults: [] }),
        undefined,
        "the report holds no timed test",
      ],
      ["an unreadable test file", text, "none", "the test file sample.test.ts cannot be read"],
      [
        "a duration that is no number",
        text.replace(SLOW_DURATION, '"slow"'),
        undefined,
        `the duration of "${SLOW_NAME}" in sample.test.ts is not a number`,
      ],
      [
        "an entry with no name",
        JSON.stringify({ testResults: [{ assertionResults: [] }] }),
        undefined,
        "a testResults entry has no name and assertionResults",
      ],
    ];
    for (const [what, body, source, message] of cases) {
      const answer = run(body, { read: source === "none" ? reader(new Map()) : undefined });
      expect([what, answer.code, answer.lines], what).toEqual([
        what,
        2,
        [`slow-tests: ${message}`],
      ]);
    }
  });

  it("CF-SLOW-5 the command line: 1 and the finding on stderr, 0 under the limit, 2 without a report", () => {
    inTemp((dir) => {
      const sample = `${FIXTURE}/sample-run.test.ts.txt`;
      const planted = (text: string) => {
        const path = join(dir, "report.json");
        writeFileSync(path, text.replace(CAPTURED_PATH, sample));
        return path;
      };
      const empty = join(dir, "allowlist.txt");
      writeFileSync(empty, "# none\n");
      const go = (...args: string[]) =>
        spawnSync("bun", ["scripts/ci/slow-tests.ts", ...args], {
          encoding: "utf8",
          timeout: 60_000,
        });
      const over = go(planted(REAL), empty);
      expect(over.status, over.stderr).toBe(1);
      expect(over.stderr).toContain(
        `slow test: ${sample} › ${SLOW_NAME}: 3002 ms, over 2500 ms (half of its 5000 ms timeout, from configured)`,
      );
      const under = go(planted(REAL.replace(SLOW_DURATION, "2000")), empty);
      expect([under.status, under.stdout.trim()], under.stderr).toEqual([
        0,
        "slow-tests: 2 tests timed, 0 over half of their timeout, 0 of the over allowed (configured 5000 ms)",
      ]);
      expect(go().status).toBe(2);
      expect(go(join(dir, "missing.json")).status).toBe(2);
    });
  });

  it("CF-SLOW-6 every line of the real allowlist is read through the kit and names a test file that exists", () => {
    expect(ALLOWLIST).toBe("scripts/conformance/slow-tests-allowlist.txt");
    const lines = allowanceLines(ALLOWLIST);
    for (const line of lines) {
      const [file, name] = line.key.split(" > ");
      expect(existsSync(file ?? ""), line.text).toBe(true);
      expect(name, line.text).toBeTruthy();
      expect(line.until, line.text).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("CF-SLOW-7 the component-test job writes vitest's JSON report and runs the check on it right after", () => {
    const workflow = readFileSync(".github/workflows/ci.yml", "utf8");
    const job = workflow.slice(
      workflow.indexOf("\n  component-tests:"),
      workflow.indexOf("\n  secrets-scan:"),
    );
    const tests = job.indexOf("bun run test:unit");
    const slow = job.indexOf("bun scripts/ci/slow-tests.ts");
    expect(tests).toBeGreaterThan(0);
    expect(slow).toBeGreaterThan(tests);
    const testLine = job.slice(tests, job.indexOf("\n", tests));
    expect(testLine).toContain("--reporter=default --reporter=json --outputFile.json=");
    const slowLine = job.slice(slow, job.indexOf("\n", slow));
    expect(
      testLine.slice(testLine.indexOf("--outputFile.json=") + "--outputFile.json=".length),
    ).toBe(slowLine.slice("bun scripts/ci/slow-tests.ts ".length));
  });
});
