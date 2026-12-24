/**
 * cursor-stage3-x2 (contract 15, INC-1688) — THE ONE READER OF THE ACTIONS API. The only script
 * under scripts/ that spawns `gh` (CF-GHAPI-1, gh-read.test.ts): one `gh api` GET with a jq
 * filter, under scripts/ci/with-deadline.sh (30 s a try). Read by docs-only.ts, check-red-law.ts
 * and check-lovable-guard-ran.ts. scripts/ci/lane-weights-read.sh stays a shell reader.
 */
import { spawnSync } from "node:child_process";

import { errorText } from "../../src/lib/error-text";

export type GhRead = { ok: true; text: string } | { ok: false; why: string; stderr: string };

/** The reason of a failed process: its error, else its first stderr line, bounded. */
function why(result: { status: number | null; stderr: string; error?: Error }): string {
  const line = result.stderr.split("\n").find((text) => text.trim() !== "") ?? "";
  const reason = result.error !== undefined ? errorText(result.error) : line.trim();
  return (reason === "" ? `exit ${String(result.status)}` : reason).slice(0, 300);
}

/** One read of `path`, filtered by `jq`, tried `attempts` times. */
export function ghRead(path: string, jq: string, attempts: 1 | 2): GhRead {
  const result = spawnSync(
    "bash",
    ["scripts/ci/with-deadline.sh", "30", String(attempts), "--", "gh", "api", path, "--jq", jq],
    { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );
  const stderr = result.stderr ?? "";
  return result.status === 0
    ? { ok: true, text: result.stdout }
    : { ok: false, why: why({ ...result, stderr }), stderr };
}
