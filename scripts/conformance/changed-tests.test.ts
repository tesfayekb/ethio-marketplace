import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import {
  baseOf,
  changedAgainst,
  changedTestFiles,
  parentsOf,
  pullRequestBase,
  resolveBase,
} from "./changed-tests";
import { readWorkflow } from "./workflow-reader";

/**
 * INC-1306 (cursor bundle 8a, fix 3b) — the component job runs each test file a push changes
 * alone (changed-tests.ts):
 *   CF-ALONE-1 a planted list of changed files selects exactly the test files vitest runs that
 *              still exist;
 *   CF-ALONE-2 a base that is no commit, or the zero commit, is a loud problem, never a skip;
 *   CF-ALONE-3 the component job carries the step, after the whole suite: the base read first,
 *              fetched through the deadline wrapper, then the run, with the step's own deadline;
 *              the step reads dev's previous head and the pull request's head, never the event's
 *              recorded base;
 *   CF-ALONE-4 (INC-1476) on a pull request the base is the merge commit's first parent, and only
 *              when its second parent is the pull request's head; a planted stale CHANGED_BASE is
 *              not read; on a push the base is CHANGED_BASE by CF-ALONE-2's rules; another event is
 *              a loud problem;
 *   CF-ALONE-5 (INC-1476) in a planted repository where dev moved after the pull request opened,
 *              the merge commit checked out one commit deep yields the pull request's test file
 *              alone, where the recorded base yields dev's as well.
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const WORKFLOW = ".github/workflows/ci.yml";

describe("changed test files, each alone (INC-1306)", () => {
  it("CF-ALONE-1 a planted list selects the changed test files vitest runs, and only those", () => {
    const planted = [
      "src/features/ad-page/similar.test.ts",
      "src/features/posting/step-who.test.tsx",
      "scripts/conformance/door-permissions.test.ts",
      "src/features/ad-page/similar.ts",
      "e2e/failure-crawl-public.spec.ts",
      "scripts/conformance/kit.test.tsx",
      "docs/features/e2e-harness.md",
      "src/features/gone.test.ts",
      "src/features/ad-page/similar.test.ts",
      " src/lib/route-client.test.ts ",
    ];
    const gone = new Set(["src/features/gone.test.ts"]);
    expect(changedTestFiles(planted, (path) => !gone.has(path))).toEqual([
      "scripts/conformance/door-permissions.test.ts",
      "src/features/ad-page/similar.test.ts",
      "src/features/posting/step-who.test.tsx",
      "src/lib/route-client.test.ts",
    ]);
    expect(changedTestFiles([], () => true)).toEqual([]);
  });

  it("CF-ALONE-2 a base that cannot be read is a loud problem, never a skip", () => {
    const sha = "70df93185".padEnd(40, "0");
    expect(baseOf(sha)).toEqual({ base: sha });
    expect(baseOf(undefined)).toHaveProperty("problem");
    expect(baseOf("")).toHaveProperty("problem");
    expect(baseOf("dev")).toHaveProperty("problem");
    expect(baseOf("0".repeat(40))).toEqual({
      problem: "CHANGED_BASE is the zero commit (a new branch): no previous head to read",
    });
  });

  it("CF-ALONE-3 the component job runs the changed test files alone, after the whole suite", () => {
    const jobs = readWorkflow(WORKFLOW, readFileSync(join(ROOT, WORKFLOW), "utf8"));
    const job = jobs.find((candidate) => candidate.id === "component-tests");
    expect(job).toBeDefined();
    const steps = job?.steps ?? [];
    const suite = steps.findIndex((step) => step.text.includes("run: bun run test:unit"));
    const alone = steps.findIndex((step) =>
      step.text.includes("name: Changed test files, each alone"),
    );
    expect(suite).toBeGreaterThanOrEqual(0);
    expect(alone).toBeGreaterThan(suite);
    const text = steps[alone]?.text ?? "";
    expect(steps[alone]?.timeout).toBe(true);
    expect(text).toContain("CHANGED_BASE: ${{ github.event.before }}");
    expect(text).toContain("PR_HEAD: ${{ github.event.pull_request.head.sha }}");
    expect(text).not.toContain("pull_request.base.sha");
    const order = [
      'base="$(bun scripts/conformance/changed-tests.ts base)"',
      'bash scripts/ci/with-deadline.sh 120 2 -- git fetch --no-tags --depth=1 origin "$base"',
      "bun scripts/conformance/changed-tests.ts run",
    ].map((line) => text.indexOf(line));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("CF-ALONE-4 a pull request's base is its merge commit's first parent; a push's is dev's previous head", () => {
    const sha = (digit: string) => digit.repeat(40);
    const merge = (...parents: string[]) =>
      `tree ${sha("e")}\n${parents.map((parent) => `parent ${parent}\n`).join("")}author planted <p@example.invalid> 1 +0000\ncommitter planted <p@example.invalid> 1 +0000\n\nMerge ${sha("b")} into ${sha("a")}\nparent ${sha("f")}\n`;
    expect(parentsOf(merge(sha("a"), sha("b")))).toEqual([sha("a"), sha("b")]);
    expect(pullRequestBase(merge(sha("a"), sha("b")), sha("b"))).toEqual({ base: sha("a") });
    expect(pullRequestBase(merge(sha("a")), sha("b"))).toHaveProperty("problem");
    expect(pullRequestBase(merge(sha("a"), sha("c")), sha("b"))).toHaveProperty("problem");
    expect(pullRequestBase(merge(sha("a"), sha("b"), sha("c")), sha("b"))).toHaveProperty(
      "problem",
    );
    expect(pullRequestBase(merge(sha("a"), sha("b")), "")).toHaveProperty("problem");
    const stale = { CHANGED_BASE: sha("d"), PR_HEAD: sha("b") };
    expect(
      resolveBase({ ...stale, GITHUB_EVENT_NAME: "pull_request" }, () => merge(sha("a"), sha("b"))),
    ).toEqual({ base: sha("a") });
    const unread = () => {
      throw new Error("a push never reads HEAD");
    };
    expect(resolveBase({ ...stale, GITHUB_EVENT_NAME: "push" }, unread)).toEqual({
      base: sha("d"),
    });
    expect(
      resolveBase({ GITHUB_EVENT_NAME: "push", CHANGED_BASE: "0".repeat(40) }, unread),
    ).toHaveProperty("problem");
    expect(
      resolveBase({ ...stale, GITHUB_EVENT_NAME: "workflow_dispatch" }, unread),
    ).toHaveProperty("problem");
    expect(resolveBase(stale, unread)).toHaveProperty("problem");
  });

  const planted: string[] = [];
  afterEach(() => {
    for (const dir of planted.splice(0)) rmSync(dir, { recursive: true, force: true });
  });

  it("CF-ALONE-5 dev moved after the pull request opened: the merge's first parent yields the pull request's file alone", () => {
    const root = mkdtempSync(join(tmpdir(), "changed-tests-"));
    planted.push(root);
    const env = {
      ...process.env,
      GIT_AUTHOR_NAME: "planted",
      GIT_AUTHOR_EMAIL: "planted@example.invalid",
      GIT_COMMITTER_NAME: "planted",
      GIT_COMMITTER_EMAIL: "planted@example.invalid",
      GIT_CONFIG_GLOBAL: "/dev/null",
      GIT_CONFIG_SYSTEM: "/dev/null",
    };
    const git = (cwd: string, ...args: string[]) => {
      const run = spawnSync("git", args, { cwd, env, encoding: "utf8" });
      expect(run.status, `git ${args.join(" ")}: ${run.stderr}`).toBe(0);
      return run.stdout.trim();
    };
    const origin = join(root, "origin");
    const write = (path: string) => {
      mkdirSync(dirname(join(origin, path)), { recursive: true });
      writeFileSync(join(origin, path), `// ${path}\n`);
      git(origin, "add", path);
      git(origin, "commit", "-q", "-m", path);
      return git(origin, "rev-parse", "HEAD");
    };
    mkdirSync(origin);
    git(origin, "init", "-q", "-b", "dev");
    git(origin, "config", "uploadpack.allowAnySHA1InWant", "true");
    const opened = write("src/a.test.ts");
    git(origin, "switch", "-q", "-c", "lane");
    const head = write("src/lane.test.ts");
    git(origin, "switch", "-q", "dev");
    const moved = write("src/dev.test.ts");
    git(origin, "switch", "-q", "-c", "merge");
    git(origin, "merge", "-q", "--no-ff", "-m", "Merge lane into dev", "lane");
    const checkout = join(root, "checkout");
    git(root, "clone", "-q", "--depth=1", "--branch=merge", `file://${origin}`, checkout);

    const base = resolveBase(
      { GITHUB_EVENT_NAME: "pull_request", PR_HEAD: head, CHANGED_BASE: opened },
      () => git(checkout, "cat-file", "-p", "HEAD"),
    );
    expect(base).toEqual({ base: moved });
    git(checkout, "fetch", "-q", "--no-tags", "--depth=1", "origin", moved, opened);
    expect(changedAgainst(moved, checkout)).toEqual({ base: moved, files: ["src/lane.test.ts"] });
    // the recorded base, as the step read it before INC-1476: dev's file comes in with the lane's
    expect(changedAgainst(opened, checkout)).toEqual({
      base: opened,
      files: ["src/dev.test.ts", "src/lane.test.ts"],
    });
  });
});
