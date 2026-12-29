import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "./kit";
import { triggersOf } from "./workflow-reader";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1476 (cursor stage2-a1) — WHAT A RUN CHANGES IS NEVER READ AGAINST THE EVENT'S RECORDED BASE
 * WHERE THE RUN CHECKS OUT A MERGE. A `pull_request` run (and a workflow it calls) checks out
 * GitHub's merge commit, built on the base branch's head of the hour; `pull_request.base.sha` is
 * where the pull request was opened and does not move when dev does, so a diff from it carries
 * every file dev has gained since (run 47233734833: 254 test files for a lane that changed six).
 * Only a `pull_request_target` workflow, which checks out no merge commit, may name it
 * (lovable-branch-guard.yml checks out that base and diffs it against the branch's head).
 *   CF-EVB-1 every workflow under .github/workflows that names the recorded base outside a comment
 *            has `pull_request_target` for its one trigger;
 *   CF-EVB-2 a planted `pull_request` workflow whose step reads the recorded base is refused, a
 *            called (`workflow_call`) one too; the same step under `pull_request_target` passes.
 */

const RECORDED_BASE = /github\.event\.pull_request\.base\.sha/;

/** The lines of a workflow that name the recorded base where its triggers do not allow it. */
function refusals(file: string, text: string): string[] {
  const triggers = triggersOf(text);
  if (triggers.length === 1 && triggers[0] === "pull_request_target") return [];
  return text
    .split("\n")
    .flatMap((line, index) =>
      RECORDED_BASE.test(line.replace(/(^|\s)#.*$/, "")) ? [`${file}:${index + 1}`] : [],
    );
}

describe("the event's recorded base (INC-1476)", () => {
  it("CF-EVB-1 only a pull_request_target workflow names pull_request.base.sha", () => {
    const files = walkFiles([".github/workflows"], { ext: ["yml", "yaml"] });
    expect(files.length).toBeGreaterThan(0);
    const found = files.flatMap((file) => refusals(file, readFileSync(file, "utf8")));
    expect(found).toEqual([]);
  });

  it("CF-EVB-2 a planted pull_request or workflow_call reader is refused; under pull_request_target it passes", () => {
    const step = [
      "jobs:",
      "  alone:",
      "    runs-on: ubuntu-24.04",
      "    timeout-minutes: 10",
      "    steps:",
      "      - name: read the changes",
      "        timeout-minutes: 5",
      "        env:",
      "          # a comment naming github.event.pull_request.base.sha is not a read",
      "          CHANGED_BASE: ${{ github.event.pull_request.base.sha }}",
      '        run: git diff --name-only "$CHANGED_BASE" HEAD',
      "",
    ].join("\n");
    expect(refusals("planted.yml", `on:\n  pull_request:\n${step}`)).toEqual(["planted.yml:12"]);
    expect(refusals("planted.yml", `on:\n  workflow_call:\n${step}`)).toEqual(["planted.yml:12"]);
    expect(refusals("planted.yml", `on: [push, pull_request]\n${step}`)).toEqual([
      "planted.yml:11",
    ]);
    expect(refusals("planted.yml", `on:\n  pull_request_target:\n${step}`)).toEqual([]);
    expect(triggersOf("on:\n  push:\n    branches: [dev]\n  pull_request:\njobs:\n")).toEqual([
      "push",
      "pull_request",
    ]);
  });
});
