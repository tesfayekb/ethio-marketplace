/**
 * INC-1460 (cursor bundle C13) — CI FAILS A LOVABLE PULL REQUEST WHOSE BRANCH GUARD DID NOT PASS.
 * The Lovable branch guard (.github/workflows/lovable-branch-guard.yml, DEC-413) runs on
 * `pull_request_target`; GitHub runs such a workflow in a public repository only while a repository
 * Actions policy allows it, and while the policy is missing the guard ends in `startup_failure` with
 * no jobs — which nothing in CI noticed. ci.yml's job `lovable-guard-ran` runs this script: on a
 * `lovable/*` pull request it reads the guard's run for the pull request's head commit from the
 * Actions API (as data; nothing of the pull request runs) and passes only when the newest run
 * completed with `success`. A run is found by its head commit, never by its pull request (the
 * guard's runs list no pull request). Anywhere else (a push, another branch) it says so and passes
 * without asking the API.
 *
 *   REPO=<owner/repo> EVENT_NAME=<event> HEAD_REF=<branch> HEAD_SHA=<sha> GH_TOKEN=… \
 *     bun scripts/ci/check-lovable-guard-ran.ts
 *
 * Guard: scripts/ci/check-lovable-guard-ran.test.ts (CF-GUARDRAN-1…).
 */
import { spawnSync } from "node:child_process";
import { errorText } from "../../src/lib/error-text";

export const GUARD_WORKFLOW = "lovable-branch-guard.yml";
/** How often the API is asked, and how long the guard's run is waited for. */
export const POLL_MS = 15_000;
export const DEADLINE_MS = 12 * 60_000;
export const NOT_LOVABLE = "not a lovable/* pull request: nothing to judge";

/** The three facts of a run that decide the verdict. */
export type GuardRun = { created_at: string; status: string; conclusion: string | null };

/** `done: false` — no verdict yet, ask again; `done: true` — the guard's run is judged. */
export type Verdict =
  | { done: false; message: string }
  | { done: true; ok: boolean; message: string };

const STARTUP_FAILURE_HINT =
  'the repository\'s Actions policy "Lovable branch guard" may be gone, so GitHub does not start a pull_request_target workflow — tell the operator (INC-1460)';

/** The newest run (by `created_at`) decides; a run still in progress, or no run, is not yet a verdict. */
export function judge(runs: GuardRun[]): Verdict {
  const newest = runs.reduce<GuardRun | null>(
    (best, run) =>
      best === null || Date.parse(run.created_at) > Date.parse(best.created_at) ? run : best,
    null,
  );
  if (newest === null) return { done: false, message: "no run of the Lovable branch guard yet" };
  if (newest.status !== "completed")
    return {
      done: false,
      message: `the newest guard run (${newest.created_at}) is ${newest.status}`,
    };
  if (newest.conclusion === "success")
    return { done: true, ok: true, message: "the Lovable branch guard passed" };
  const ended = newest.conclusion ?? "no conclusion";
  return {
    done: true,
    ok: false,
    message: `the Lovable branch guard's newest run (${newest.created_at}) ended ${ended}, not success${
      newest.conclusion === "startup_failure" ? `; ${STARTUP_FAILURE_HINT}` : ""
    }`,
  };
}

/** The API's answer as the runs it holds, or null when it is not that shape. */
export function parseRuns(text: string): GuardRun[] | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  if (!Array.isArray(value)) return null;
  const runs: GuardRun[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) return null;
    const created = Reflect.get(item, "created_at");
    const status = Reflect.get(item, "status");
    const conclusion = Reflect.get(item, "conclusion");
    if (typeof created !== "string" || !Number.isFinite(Date.parse(created))) return null;
    if (typeof status !== "string") return null;
    if (conclusion !== null && typeof conclusion !== "string") return null;
    runs.push({ created_at: created, status, conclusion });
  }
  return runs;
}

export type Where = { repo: string; event: string; headRef: string; headSha: string };
/** What the loop touches outside itself: the API read, the clock and the log. */
export type Io = {
  /** The guard's runs as JSON text, or null when the read failed. */
  read: (path: string) => string | null;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  log: (line: string) => void;
};
export type Answer = { ok: boolean; message: string };

const SHA = /^[0-9a-f]{40}$/;
const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

/** The runs list for the pull request's head commit, `pull_request_target` runs only. */
export function runsPath(repo: string, headSha: string): string {
  return `repos/${repo}/actions/workflows/${GUARD_WORKFLOW}/runs?head_sha=${headSha}&event=pull_request_target`;
}

/** Waits for the guard's run of this pull request's head and judges it; the clock and the API are injected. */
export async function guardRan(
  where: Where,
  io: Io,
  pace: { pollMs: number; deadlineMs: number } = { pollMs: POLL_MS, deadlineMs: DEADLINE_MS },
): Promise<Answer> {
  if (where.event === "") return { ok: false, message: "the event name is not in the environment" };
  if (where.event !== "pull_request" || !where.headRef.startsWith("lovable/"))
    return { ok: true, message: NOT_LOVABLE };
  if (!SHA.test(where.headSha))
    return { ok: false, message: "the pull request's head commit is not in the environment" };
  if (!REPO.test(where.repo))
    return { ok: false, message: "the repository is not in the environment" };
  const path = runsPath(where.repo, where.headSha);
  const start = io.now();
  let seen = "nothing read yet";
  for (let attempt = 1; ; attempt += 1) {
    const text = io.read(path);
    const runs = text === null ? null : parseRuns(text);
    if (runs === null) seen = "the Actions API's answer could not be read";
    else {
      const verdict = judge(runs);
      if (verdict.done) return { ok: verdict.ok, message: verdict.message };
      seen = verdict.message;
    }
    io.log(`lovable-guard-ran: read ${String(attempt)}: ${seen}`);
    if (io.now() - start + pace.pollMs > pace.deadlineMs)
      return {
        ok: false,
        message: `no completed run of the Lovable branch guard for ${where.headSha} within ${String(Math.round(pace.deadlineMs / 60_000))} minutes; last read: ${seen}`,
      };
    await io.sleep(pace.pollMs);
  }
}

/** One `gh api` read under the deadline wrapper (30 s, one try: the loop asks again); null when it failed. */
function ghRead(path: string): string | null {
  const result = spawnSync(
    "bash",
    [
      "scripts/ci/with-deadline.sh",
      "30",
      "1",
      "--",
      "gh",
      "api",
      path,
      "--jq",
      "[.workflow_runs[] | {created_at, status, conclusion}]",
    ],
    { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );
  if (result.status !== 0 && result.stderr) process.stderr.write(result.stderr);
  return result.status === 0 ? result.stdout : null;
}

if (import.meta.main) {
  const env = (name: string) => process.env[name] ?? "";
  guardRan(
    {
      repo: env("REPO"),
      event: env("EVENT_NAME"),
      headRef: env("HEAD_REF"),
      headSha: env("HEAD_SHA"),
    },
    {
      read: ghRead,
      now: () => Date.now(),
      sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
      log: (line) => console.log(line),
    },
  )
    .then((answer) => {
      if (answer.ok) {
        console.log(`lovable-guard-ran: ${answer.message}`);
        return;
      }
      console.error(`::error title=Lovable branch guard ran (INC-1460)::${answer.message}`);
      process.exit(1);
    })
    .catch((error: unknown) => {
      console.error(`::error title=Lovable branch guard ran (INC-1460)::${errorText(error)}`);
      process.exit(1);
    });
}
