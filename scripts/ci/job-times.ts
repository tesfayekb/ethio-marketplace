/**
 * cursor-stage3-x2 (contract 14, INC-1713) — A JOB'S TIME AGAINST ITS CEILING. The CI status
 * reporter publishes each green dev run's job times on ci-evidence (JOB_TIMES_EVIDENCE); ci.yml's
 * component-tests job reads them into JOB_TIMES_FILE's env override, and the committed copy is the
 * fallback. job-time.test.ts (CF-JOBTIME-1) judges every ci.yml job that has a fixed name (a
 * matrix or called lane is judged by its own test budget).
 *
 * The committed copy is written from GitHub's own record of a run:
 *   gh run view <run> --json databaseId,jobs > run.json && bun scripts/ci/job-times.ts run.json
 */
import { readFileSync, writeFileSync } from "node:fs";

import { readWorkflow } from "../conformance/workflow-reader";

export const JOB_TIMES_FILE = "scripts/ci/job-times.json";
export const JOB_TIMES_EVIDENCE = "docs/tracking/job-times.json";
/** A job past this share of its `timeout-minutes` is refused. */
export const CEILING_SHARE = 0.8;

export type JobTimes = { run: number; seconds: Record<string, number> };
export type FixedJob = { name: string; minutes: number };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The times file's shape, or null. */
export function parseJobTimes(text: string): JobTimes | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(value) || typeof value["run"] !== "number" || !isObject(value["seconds"]))
    return null;
  const seconds: Record<string, number> = {};
  for (const [name, time] of Object.entries(value["seconds"])) {
    if (typeof time !== "number") return null;
    seconds[name] = time;
  }
  return { run: value["run"], seconds };
}

/** The workflow's jobs whose name is one fixed text and whose ceiling is their own. */
export function fixedJobs(ci: string): FixedJob[] {
  const lines = ci.split("\n");
  const out: FixedJob[] = [];
  for (const job of readWorkflow("ci.yml", ci)) {
    if (job.callsWorkflow || job.minutes === null) continue;
    let name = job.id;
    let matrix = false;
    for (let at = job.line; at < lines.length; at += 1) {
      const line = lines[at] ?? "";
      if (/^ {0,2}\S/.test(line)) break;
      const named = /^ {4}name:\s*(.+?)\s*$/.exec(line)?.[1];
      if (named !== undefined) name = named.replace(/^"(.*)"$/, "$1");
      if (/^ {6}matrix:/.test(line)) matrix = true;
    }
    if (matrix || name.includes("${{")) continue;
    out.push({ name, minutes: job.minutes });
  }
  return out;
}

/** The jobs whose recorded time is past CEILING_SHARE of their ceiling, each named. */
export function overdue(jobs: readonly FixedJob[], times: JobTimes): string[] {
  return jobs.flatMap(({ name, minutes }) => {
    const seconds = times.seconds[name];
    if (seconds === undefined || seconds <= CEILING_SHARE * minutes * 60) return [];
    return [
      `${name} took ${String(seconds)} s of its ${String(minutes * 60)} s ceiling (run ${String(times.run)})`,
    ];
  });
}

/** `gh run view --json databaseId,jobs` → the times of its successful jobs. */
export function timesOfRun(view: unknown): JobTimes | null {
  if (!isObject(view) || typeof view["databaseId"] !== "number" || !Array.isArray(view["jobs"]))
    return null;
  const seconds: Record<string, number> = {};
  for (const job of view["jobs"]) {
    if (!isObject(job) || job["conclusion"] !== "success") continue;
    const { name, startedAt, completedAt } = job;
    if (typeof name !== "string" || typeof startedAt !== "string") continue;
    if (typeof completedAt !== "string") continue;
    seconds[name] = Math.round((Date.parse(completedAt) - Date.parse(startedAt)) / 1000);
  }
  return { run: view["databaseId"], seconds };
}

if (import.meta.main) {
  const [path] = process.argv.slice(2);
  const times = path ? timesOfRun(JSON.parse(readFileSync(path, "utf8"))) : null;
  if (times === null) {
    console.error("usage: bun scripts/ci/job-times.ts <gh run view --json databaseId,jobs file>");
    process.exit(2);
  }
  writeFileSync(JOB_TIMES_FILE, `${JSON.stringify(times, null, 2)}\n`);
  console.log(`job-times: run ${String(times.run)} → ${JOB_TIMES_FILE}`);
}
