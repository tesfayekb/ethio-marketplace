import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Stage 2 B8 (INC-1574) — THE ONE JOB CORE'S CENSUS. The lease, its release and the run's one
 * heartbeat are written once, in `runLeasedJob` (src/server/jobs/job-core.ts). Any other file under
 * src/ that calls `job_lease_take`, `job_lease_release` or `job_run_finish` is a second core and is
 * refused: a new job is a `LeasedJob` handed to the core. The generated client types and tests are
 * not callers.
 */
const CORE = "src/server/jobs/job-core.ts";
const CALL = /\.rpc\(\s*["'](job_lease_take|job_lease_release|job_run_finish)["']/g;

export function leaseCallers(files: { path: string; text: string }[]): string[] {
  return files.flatMap(({ path, text }) =>
    path === CORE ? [] : [...text.matchAll(CALL)].map((match) => `${path}: ${match[1]}`),
  );
}

describe("the one job core", () => {
  it("JCC-1 no file under src/ but the core calls the lease, its release or the run's heartbeat", () => {
    const root = process.cwd();
    const files = walkFiles([join(root, "src")], {
      ext: ["ts", "tsx"],
      skipTests: true,
      skip: /src\/integrations\/supabase\/types\.ts$/,
    }).map((file) => ({ path: relative(root, file), text: readFileSync(file, "utf8") }));
    expect(files.some((file) => file.path === CORE)).toBe(true);
    expect(leaseCallers(files)).toEqual([]);
  });

  it("JCC-2 a planted second lease is found, with its file and its door", () => {
    const planted = [
      { path: CORE, text: 'await admin.rpc("job_lease_take", {});' },
      {
        path: "src/server/jobs/second.ts",
        text: 'await admin.rpc(\n  "job_lease_take", {});\nawait admin.rpc("job_run_finish", {});',
      },
    ];
    expect(leaseCallers(planted)).toEqual([
      "src/server/jobs/second.ts: job_lease_take",
      "src/server/jobs/second.ts: job_run_finish",
    ]);
  });
});
