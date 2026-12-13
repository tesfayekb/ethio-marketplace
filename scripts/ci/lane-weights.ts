/**
 * DEC-375 (b), the speed turn — THE LANE PLAN'S WEIGHTS. Offline: it reads a folder of one green
 * run's lane results (`gh run download <run> -p 'e2e-results-*' -D <folder>`), lanes 1 → 16 only
 * (each ran its tests at one worker), and writes `scripts/ci/lane-weights.json`: per spec file (its
 * path under e2e/, as Playwright names it) and Chromium project, the seconds every attempt took and
 * the test count, with the run's id and its date. `scripts/ci/lane-plan.ts` reads it.
 * Since cursor-ci-speed every green run with all sixteen lanes' results publishes its own copy
 * (`runWeights`, written by scripts/e2e-failure-report.ts to WEIGHTS_EVIDENCE), and the lanes plan
 * from the newest one on ci-evidence; this file is their fallback. This command leaves out a spec
 * file the tree no longer holds (INC-1587: a file split since the run), and names it.
 *
 *   bun scripts/ci/lane-weights.ts <folder> --run <id>
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { errorText } from "../../src/lib/error-text";

export const WEIGHTS_FILE = "scripts/ci/lane-weights.json";
/** The projects lanes 1 → 16 run. */
export const LANE_PROJECTS = ["mobile-360", "desktop-1280"] as const;
export const NUMBERED_LANES = 16;

export type Weight = { seconds: number; tests: number };
export type Weights = {
  source: { run: number; date: string; lanes: string };
  files: Record<string, Record<string, Weight>>;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** Every test of a results file as (file, project, milliseconds over its attempts). */
function testsOf(results: unknown): Array<{ file: string; project: string; ms: number }> {
  const out: Array<{ file: string; project: string; ms: number }> = [];
  const walk = (suite: unknown) => {
    if (!isObject(suite)) return;
    for (const spec of list(suite["specs"])) {
      if (!isObject(spec) || typeof spec["file"] !== "string") continue;
      for (const test of list(spec["tests"])) {
        if (!isObject(test) || typeof test["projectName"] !== "string") continue;
        let ms = 0;
        for (const attempt of list(test["results"]))
          if (isObject(attempt) && typeof attempt["duration"] === "number")
            ms += attempt["duration"];
        out.push({ file: spec["file"], project: test["projectName"], ms });
      }
    }
    for (const child of list(suite["suites"])) walk(child);
  };
  if (isObject(results)) for (const suite of list(results["suites"])) walk(suite);
  return out;
}

/**
 * The weights of lanes 1 → 16's results files (one per lane), keyed by file then project. `holds`
 * (INC-1587) says whether the tree still holds a spec file: a run weighed after its tree moved on
 * (a file split or renamed since) leaves the gone file out, so the committed weights name the
 * tree's files only (LWM-11), and the files the run never ran are costed by LWM-12. By default
 * every file a run ran is kept, as the reporter writes the run's own copy.
 */
export function weightsFrom(
  results: unknown[],
  run: number,
  holds: (file: string) => boolean = () => true,
): Weights {
  const files: Record<string, Record<string, Weight>> = {};
  let start = "";
  for (const one of results) {
    if (isObject(one) && isObject(one["stats"]) && typeof one["stats"]["startTime"] === "string") {
      const time = one["stats"]["startTime"];
      if (start === "" || time < start) start = time;
    }
    for (const { file, project, ms } of testsOf(one)) {
      if (!LANE_PROJECTS.some((name) => name === project)) continue;
      const byProject = (files[file] ??= {});
      const weight = (byProject[project] ??= { seconds: 0, tests: 0 });
      weight.seconds += ms / 1000;
      weight.tests += 1;
    }
  }
  const sorted: Record<string, Record<string, Weight>> = {};
  for (const file of Object.keys(files).sort()) {
    if (!holds(file)) continue;
    const byProject = files[file] ?? {};
    sorted[file] = {};
    for (const project of Object.keys(byProject).sort()) {
      const weight = byProject[project];
      if (weight === undefined) continue;
      sorted[file][project] = {
        seconds: Math.round(weight.seconds * 10) / 10,
        tests: weight.tests,
      };
    }
  }
  return { source: { run, date: start.slice(0, 10), lanes: "1-16" }, files: sorted };
}

/**
 * cursor-ci-speed (ruling 1, decision 3) — where a run's own weights publish: the merged E2E job's
 * reporter writes them here, and scripts/publish-evidence.sh files them for the run's ref.
 */
export const WEIGHTS_EVIDENCE = "docs/tracking/lane-weights.json";

/** A lane's wall seconds (`stats.duration`) when its results recorded tests, else null. */
export function laneSeconds(results: unknown): number | null {
  if (!isObject(results) || !isObject(results["stats"])) return null;
  const duration = results["stats"]["duration"];
  if (typeof duration !== "number" || testsOf(results).length === 0) return null;
  return duration / 1000;
}

/**
 * The weights a run publishes, or why it publishes none: only a run whose merged verdict is green
 * and whose numbered lanes all recorded results (a red run's times carry its timeouts).
 */
export function runWeights(
  lanes: ReadonlyMap<number, unknown>,
  run: number,
  green: boolean,
): { weights: Weights } | { reason: string } {
  if (!green) return { reason: "the merged verdict is not green" };
  if (!Number.isInteger(run) || run <= 0) return { reason: "the run has no id" };
  const numbered = Array.from({ length: NUMBERED_LANES }, (_, i) => i + 1);
  const missing = numbered.filter((lane) => laneSeconds(lanes.get(lane)) === null);
  if (missing.length > 0) return { reason: `lane(s) ${missing.join(", ")} recorded no results` };
  return {
    weights: weightsFrom(
      numbered.map((lane) => lanes.get(lane)),
      run,
    ),
  };
}

/** The weights file's shape, or null. */
export function parseWeights(text: string): Weights | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(value) || !isObject(value["source"]) || !isObject(value["files"])) return null;
  const { run, date, lanes } = value["source"];
  if (typeof run !== "number" || typeof date !== "string" || typeof lanes !== "string") return null;
  const files: Record<string, Record<string, Weight>> = {};
  for (const [file, byProject] of Object.entries(value["files"])) {
    if (!isObject(byProject)) return null;
    files[file] = {};
    for (const [project, weight] of Object.entries(byProject)) {
      if (!isObject(weight)) return null;
      const { seconds, tests } = weight;
      if (typeof seconds !== "number" || typeof tests !== "number") return null;
      files[file][project] = { seconds, tests };
    }
  }
  return { source: { run, date, lanes }, files };
}

if (import.meta.main) {
  const [folder] = process.argv.slice(2);
  const runAt = process.argv.indexOf("--run");
  const run = Number(runAt > 0 ? process.argv[runAt + 1] : "");
  if (!folder || folder.startsWith("--") || !Number.isInteger(run) || run <= 0) {
    console.error("usage: bun scripts/ci/lane-weights.ts <folder> --run <id>");
    process.exit(2);
  }
  const results: unknown[] = [];
  for (let lane = 1; lane <= NUMBERED_LANES; lane += 1) {
    const path = join(folder, `e2e-results-${String(lane)}`, "results.json");
    try {
      results.push(JSON.parse(readFileSync(path, "utf8")));
    } catch (error) {
      console.error(`lane-weights: ${path} could not be read (${errorText(error)})`);
      process.exit(2);
    }
  }
  const weights = weightsFrom(results, run, (file) => existsSync(join("e2e", file)));
  const gone = Object.keys(weightsFrom(results, run).files).filter(
    (file) => weights.files[file] === undefined,
  );
  writeFileSync(WEIGHTS_FILE, `${JSON.stringify(weights, null, 2)}\n`);
  console.log(
    `lane-weights: ${String(Object.keys(weights.files).length)} files from run ${String(run)} (${weights.source.date}) → ${WEIGHTS_FILE}`,
  );
  if (gone.length > 0) console.log(`lane-weights: left out, no longer in e2e/: ${gone.join(", ")}`);
}
