import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * L5 (D4) — ONE JOB READER. A job's outcome and pause words and the reading of a job-health door's
 * answer live only in src/lib/job-health.ts: no other source file under src/ declares
 * `OUTCOME_KEY`, `PAUSE_KEY`, `JOB_OUTCOMES`, `PAUSE_REASONS`, `jobLineOf` or `jobsHealthOf`, and
 * no file but the two services that call the doors (the screening line's and the shared jobs read,
 * src/lib/jobs-health-query.ts) names `admin_job_health` or `admin_jobs_health`
 * in a call (tests and generated maps excluded).
 */
const HOME = "src/lib/job-health.ts";
const CALLERS = new Set([
  "src/features/admin-screening/use-name-checks.ts",
  "src/lib/jobs-health-query.ts",
]);
const DECLARED =
  /\b(?:const|function|let|type)\s+(OUTCOME_KEY|PAUSE_KEY|JOB_OUTCOMES|PAUSE_REASONS|jobLineOf|jobsHealthOf)\b/g;
const CALLED = /rpc\(\s*["'](admin_jobs?_health)["']/g;

/** One file's findings. */
export function findings(path: string, text: string): string[] {
  const out: string[] = [];
  if (path !== HOME) {
    for (const match of text.matchAll(DECLARED)) out.push(`${path}: declares ${match[1]}`);
  }
  if (!CALLERS.has(path)) {
    for (const match of text.matchAll(CALLED)) out.push(`${path}: calls ${match[1]}`);
  }
  return out;
}

describe("one reader of a job's health (L5, D4)", () => {
  it("JHC-1 no second copy of the job words or readers, and no other caller of the doors", () => {
    const found = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true })
      .filter((path) => !path.includes(".generated.") && !path.startsWith("src/integrations/"))
      .flatMap((path) => findings(path, readFileSync(path, "utf8")));
    expect(found).toEqual([]);
  });

  it("JHC-2 a planted copy and a planted caller are refused; the home file and the callers pass", () => {
    expect(findings("src/features/x/words.ts", "export const PAUSE_KEY = {};")).toEqual([
      "src/features/x/words.ts: declares PAUSE_KEY",
    ]);
    expect(findings("src/features/x/read.ts", 'await rpc("admin_jobs_health");')).toEqual([
      "src/features/x/read.ts: calls admin_jobs_health",
    ]);
    expect(findings(HOME, "export const PAUSE_KEY = {};")).toEqual([]);
    expect(findings("src/lib/jobs-health-query.ts", 'rpc("admin_jobs_health")')).toEqual([]);
  });
});
