import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SERIAL_CAP_LINE } from "./ci/repeat-cap";
import {
  a11ySection,
  grepA11yNodes,
  repeatLines,
  selfTestFailureLines,
  STAGING_SINK_LABEL,
  stagingSinkSample,
  normaliseSsr,
  ssrCensus,
  TIME_CAP_LINE,
} from "./e2e-failure-report";

const NIGHTLY_YML = readFileSync(".github/workflows/nightly-e2e.yml", "utf8");
const SAMPLE = readFileSync("scripts/fixtures/e2e-results-sample.json", "utf8");

/** The reporter as the nightly's evidence step runs it: one `nightly` source, every output a file. */
function runNightlyReporter(resultsJson: string) {
  const dir = mkdtempSync(join(tmpdir(), "efr-nightly-"));
  mkdirSync(join(dir, "results", "e2e-results-nightly"), { recursive: true });
  writeFileSync(join(dir, "results", "e2e-results-nightly", "results.json"), resultsJson);
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value === undefined || key === "SELF_TEST" || key.startsWith("E2E_")) continue;
    if (key.startsWith("GITHUB_")) continue;
    env[key] = value;
  }
  const result = spawnSync("bun", ["scripts/e2e-failure-report.ts"], {
    encoding: "utf8",
    env: {
      ...env,
      E2E_OUT_PATH: join(dir, "out.md"),
      E2E_SOURCE_LABEL: "nightly",
      E2E_RESULTS_DIR: join(dir, "results"),
      E2E_EXPECTED_SOURCES: "nightly",
      E2E_VERDICT_PATH: join(dir, "verdict.txt"),
      E2E_VERDICT_CLASS_PATH: join(dir, "class.txt"),
      E2E_FLAKE_LEDGER: join(dir, "ledger.md"),
    },
    timeout: 60_000,
  });
  return {
    status: result.status,
    out: readFileSync(join(dir, "out.md"), "utf8"),
    verdict: readFileSync(join(dir, "verdict.txt"), "utf8"),
    cls: readFileSync(join(dir, "class.txt"), "utf8"),
  };
}

/**
 * INC-1101 (housekeeping turn 3) — the E2E evidence writer's in-file self-test (SELF_TEST=1, its
 * real captured fixtures under scripts/fixtures/) runs inside `bunx vitest run scripts`, so a
 * fixture failure is seen before the push, not only in ci.yml's verdict job.
 */

describe("the E2E failure reporter's self-test runs in the unit suite (INC-1101)", () => {
  it("EFR-1 SELF_TEST=1 passes on every captured fixture, the INC-1101 step classes included", () => {
    const result = spawnSync("bun", ["scripts/e2e-failure-report.ts"], {
      encoding: "utf8",
      env: { ...process.env, SELF_TEST: "1" },
      timeout: 60_000,
    });
    const out = `${result.stdout}${result.stderr}`;
    expect(out).not.toContain("SELF-TEST FAILED");
    expect(result.status).toBe(0);
    expect(out).toContain("Self-test OK:");
  });

  it("EFR-2 a failed check prints under its own record; a name with none under the block's", () => {
    expect(
      selfTestFailureLines(
        [
          "INC-1101 an install death is INFRA",
          "54 [ssr-error] lines counted",
          "R1a census names the missing log",
          "INC-1101 the verdict class",
          "DEC-340 the server record's frames",
          "R1b a11y: all N logs read",
          "27 rows",
        ],
        "DEC-083/084 census",
      ),
    ).toEqual([
      "SELF-TEST FAILED — INC-1101: INC-1101 an install death is INFRA; INC-1101 the verdict class",
      "SELF-TEST FAILED — DEC-083/084 census: 54 [ssr-error] lines counted; 27 rows",
      "SELF-TEST FAILED — R1a: R1a census names the missing log",
      "SELF-TEST FAILED — DEC-340: DEC-340 the server record's frames",
      "SELF-TEST FAILED — R1b: R1b a11y: all N logs read",
    ]);
    expect(selfTestFailureLines([], "DEC-083/084 census")).toEqual([]);
  });
});

describe("the nightly's verdict without its serial run (DEC-393, INC-1175)", () => {
  it("EFR-3 the sink's refusal labels its failure, the class file and the heartbeat; it still gates", () => {
    const sink = runNightlyReporter(JSON.stringify(stagingSinkSample()));
    expect(sink.status).toBe(0);
    expect(sink.out.split(`- Class: **${STAGING_SINK_LABEL}**`)).toHaveLength(2);
    expect(sink.out).toMatch(
      /## [^\n]*CAP-1 a missing testid[^\n]*\n\n- Class: \*\*STAGING-SINK \(environment/,
    );
    expect(sink.out).toContain("- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 1");
    expect(sink.verdict).toBe("gating=2\nsilent=0\nflaky=0\n");
    expect(sink.cls).toBe(
      "TESTS\nSTAGING-SINK 1 (environment: the staging mail sink refused the send — INC-1175)\n",
    );
    // The heartbeat's Conclusion line carries the class file's STAGING-SINK line.
    expect(NIGHTLY_YML).toContain("E2E_VERDICT_CLASS_PATH: /tmp/nightly-verdict-class.txt");
    expect(NIGHTLY_YML).toMatch(/grep -m 1 '\^STAGING-SINK' \/tmp\/nightly-verdict-class\.txt/);
    expect(NIGHTLY_YML).toMatch(/Conclusion: FAILURE[^\n]*\$\{SINK\}/);

    const plain = runNightlyReporter(SAMPLE);
    expect(plain.out).not.toContain("STAGING-SINK (environment");
    expect(plain.cls).toBe("TESTS\n");
    expect(plain.verdict).toBe("gating=2\nsilent=0\nflaky=0\n");
  });

  it("EFR-4 one source, read whole: no retired source is missed, no serial run remains", () => {
    const run = runNightlyReporter(SAMPLE);
    expect(run.out).toContain("- Sources without results: none");
    expect(run.out).not.toMatch(/\bfull\b.*results/);
    expect(NIGHTLY_YML).toMatch(/^ {10}E2E_EXPECTED_SOURCES: nightly$/m);
    expect(NIGHTLY_YML).not.toMatch(/runfull|e2e-results-full|nightly-full|quarantin/i);
    expect(NIGHTLY_YML).toMatch(
      /^ {10}E2E_GREEN: \$\{\{ steps\.run\.outcome == 'success' && '1' \|\| '0' \}\}$/m,
    );
  });

  it("EFR-6 the gating failures are the first section, each with its error; a run with none writes no such section (INC-1272)", () => {
    const run = runNightlyReporter(SAMPLE);
    const headings = run.out.split("\n").filter((line) => /^## /.test(line));
    expect(headings[0]).toBe("## Gating failures");
    expect(headings.filter((line) => line === "## Gating failures")).toHaveLength(1);
    // Both failures of the capture sit under it, ahead of every later section, each with its
    // source, project and error block.
    const section = run.out.slice(run.out.indexOf("## Gating failures"));
    const body = section.slice(
      0,
      section.indexOf("\n## ", 4) < 0 ? undefined : section.indexOf("\n## ", 4),
    );
    expect(body.match(/^### /gm)).toHaveLength(2);
    expect(body.match(/^- Source: `nightly`$/gm)).toHaveLength(2);
    expect(body.match(/^- Project: `/gm)).toHaveLength(2);
    expect(run.out).toContain("- Gating failures: 2 ·");
    // The headline lines stay above it.
    expect(run.out.indexOf("- Sources without results")).toBeLessThan(
      run.out.indexOf("## Gating failures"),
    );
  });

  it("EFR-7 the nightly's status writer needs every other job, runs always and names each one's own result (INC-1402)", () => {
    const jobsText = NIGHTLY_YML.slice(NIGHTLY_YML.indexOf("\njobs:\n"));
    const jobs = [...jobsText.matchAll(/^ {2}([a-z][a-z0-9-]*):$/gm)].map(
      (match) => match[1] ?? "",
    );
    const writer = "nightly-status";
    expect(jobs).toContain(writer);
    const others = jobs.filter((job) => job !== writer);
    expect(others).toEqual(["hour", "nightly-e2e", "cloudflare-parity-smoke"]);
    const block = jobsText.slice(jobsText.indexOf(`\n  ${writer}:\n`));
    const needs = (/^ {4}needs: \[([^\]]*)\]$/m.exec(block)?.[1] ?? "")
      .split(",")
      .map((job) => job.trim());
    expect([...needs].sort()).toEqual([...others].sort());
    expect(block).toMatch(/^ {4}if: \$\{\{ always\(\) /m);
    for (const job of others) expect(block).toContain(`needs.${job}.result`);
    // Success only when every job succeeded: the conclusion is decided by the results, one test per job.
    expect(block).toMatch(/for RESULT in "\$RESULT_HOUR" "\$RESULT_E2E" "\$RESULT_PARITY"/);
    expect(block).toMatch(/\[ "\$RESULT" = "success" \] \|\| ALL=FAILURE/);
    // The writer is the only job that publishes, and the only one that holds write.
    const publishes = [...NIGHTLY_YML.matchAll(/^\s+bash scripts\/publish-evidence\.sh /gm)];
    expect(publishes).toHaveLength(1);
    expect(block).toContain("bash scripts/publish-evidence.sh");
    expect(jobsText.split("contents: write")).toHaveLength(2);
    expect(block).toContain("contents: write");
  });

  it("EFR-5 the serial pass's cap line is its own clause, never a counted test run (INC-1232)", () => {
    const real = readFileSync("scripts/fixtures/local-backend-repeat.43144538685.txt", "utf8");
    const meta = (repeatSelection: string) => ({
      runId: "efr-5",
      runUrl: "",
      sha: "efr-5",
      repeatSelection,
    });
    const head =
      "- Repeat: 38 of 1393 tests repeated — specs directly changed 5/53, importers of a changed helper 0/60; budget 720 s";
    const perTest = `${TIME_CAP_LINE}e2e/a.spec.ts › A-1 [mobile-360]\n${TIME_CAP_LINE}e2e/a.spec.ts › A-1 [desktop-1280]\n`;
    // the real selection, two capped test runs and the serial pass's line: two runs, plus the clause.
    expect(repeatLines(meta(`${real}${perTest}${SERIAL_CAP_LINE}`))).toEqual([
      `${head}; the time cap left 2 test runs; the time cap stopped the serial pass`,
    ]);
    // the serial line alone is no test run.
    expect(repeatLines(meta(`${real}${SERIAL_CAP_LINE}`))).toEqual([
      `${head}; the time cap stopped the serial pass`,
    ]);
    // per-test lines alone read as before.
    expect(repeatLines(meta(`${real}${perTest}`))).toEqual([
      `${head}; the time cap left 2 test runs`,
    ]);
  });

  it("EFR-8 two requests' copies of one server line are one message, the request prefix wherever it stands (INC-1371)", () => {
    const first = "3f9a1c20-b7d4-4e85-9a31-0c5d8e2f7a64";
    const second = "81b2c3d4-e5f6-4718-a9b0-c1d2e3f40516";
    const at = (id: string) => [
      `[req ${id}] [ssr-error] /l serverEnv`,
      `[ssr-error] [req ${id}] /l serverEnv`,
      `[req ${id.slice(0, 16).replaceAll("-", "")}] [ssr-error] /l serverEnv`,
    ];
    // Every spelling of the line, from two requests, reads as the same key as the line with no prefix.
    for (const [one, other] of at(first).map((line, i) => [line, at(second)[i] ?? ""])) {
      expect(normaliseSsr(one)).toBe("serverEnv");
      expect(normaliseSsr(other)).toBe("serverEnv");
    }
    expect(normaliseSsr("[ssr-error] /l serverEnv")).toBe("serverEnv");
    // The census counts them as one row of four, not two rows of two or four of one.
    const rows = ssrCensus(
      [
        {
          label: "lane-a",
          ssrAll: [...at(first), `[req ${second}] [ssr-error] /l serverEnv`],
        },
        { label: "lane-b", ssrAll: [`[ssr-error] [req ${second}] /l serverEnv`] },
      ],
      [],
    );
    expect(rows.map((row) => [row.message, row.count, row.sources])).toEqual([
      ["serverEnv", 5, ["lane-a", "lane-b"]],
    ]);
    // A line with no tag keeps no prefix either, and a different message stays its own row.
    expect(normaliseSsr(`[req ${first}] catalog_find_refresh: boom`)).toBe(
      "catalog_find_refresh: boom",
    );
    expect(
      ssrCensus(
        [
          {
            label: "x",
            ssrAll: [`[req ${first}] [ssr-error] /l serverEnv`, "[ssr-error] /l other"],
          },
        ],
        [],
      ).map((row) => [row.message, row.count]),
    ).toEqual([
      ["other", 1],
      ["serverEnv", 1],
    ]);
  });
});

describe("the accessibility section carries the audit's element lines (INC-1467)", () => {
  it("A11N-3 each `[a11y-nodes]` line of a log is in the evidence text once, with a quiet run naming none", () => {
    const log = [
      "  [a11y] home mobile-360 serious=1 critical=0",
      "  [a11y-rules] home mobile-360 serious:color-contrast×2",
      "  [a11y-nodes] home mobile-360 color-contrast .price fg=#aaaaaa bg=#ffffff ratio=2.32 | .old",
      "  [a11y-nodes] home mobile-360 color-contrast .price fg=#aaaaaa bg=#ffffff ratio=2.32 | .old",
    ].join("\n");
    expect(grepA11yNodes(log)).toEqual([
      "[a11y-nodes] home mobile-360 color-contrast .price fg=#aaaaaa bg=#ffffff ratio=2.32 | .old",
    ]);
    expect(grepA11yNodes(null)).toEqual([]);
    const text = a11ySection([
      {
        label: "shard 1",
        a11yLines: ["home mobile-360 serious=1 critical=0"],
        a11yNodes: grepA11yNodes(log),
        logRead: true,
      },
    ]).join("\n");
    expect(text).toContain(".price fg=#aaaaaa bg=#ffffff ratio=2.32 | .old");
  });
});
