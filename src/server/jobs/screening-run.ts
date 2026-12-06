import { ReaderError } from "@/lib/reader-failure";
import { aiCall, taskStamp } from "@/server/ai/gateway";
import { aiGate } from "@/server/ai/meter";
import type { RunCounts, RunOutcome, RunResult } from "@/server/jobs/name-check-catchup";
import type { RouteContext } from "@/server/route";
import { isRecord, parseClaim, parseNext } from "@/server/screening/claim-shape";
import { codeRulesVersion } from "@/server/screening/rules-version";
import { runScreening } from "@/server/screening/worker";
import type { DoorResult, Doors, JudgeName, Judges } from "@/server/screening/worker-types";
import { logRouteError } from "@/server/supabase/user-client";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — THE SCREENING RUN, the scheduled job that works
 * the screening queue in the shadow. Runs only after the jobs route verified the signature and
 * claimed the run (src/server/jobs/route.ts). This file is the worker's only contact with the
 * outside: it wires the orchestrator's doors to the registry's own three service-only functions
 * (`screening_claim`, `screening_record`, `screening_apply`) and its judges to `aiCall`; the
 * orchestrator (src/server/screening/worker.ts) touches neither, and CF-SCW-1 judges that.
 *
 *   1  the lease (single-flight; held longer than a run) → 'busy' when taken
 *   2  the orchestrator's run (claim, rules, first judge, second judge, apply, per job)
 *   3  the lease is released and job_run_finish writes the figures once
 *
 * The run's four figures: `asked` the jobs claimed, `clean` the jobs closed through the apply door
 * (applied, or closed as a shadow), `unavailable` the jobs left with a failed try or a refusal,
 * `imitates` none. The answer is counts only (INC-981). Every model call is `aiCall` with no
 * acting person (`actorId: null`): the gateway meters it under the task and writes its audit row.
 */
export const JOB = "screening-run";
export const LEASE_SECONDS = 120;
const PATH = "/api/public/jobs/screening-run";

type Admin = Awaited<ReturnType<RouteContext["service"]>>;
type Door = { data: unknown; error: { message: string } | null };

/**
 * A door's answer, read whole: a transport error or an envelope refusal is a refusal CODE (its
 * reason word, never its text); an answer the shape guard does not recognise is `badAnswer`.
 */
function readDoor<T>(result: Door, parse: (data: unknown) => T | null): DoorResult<T> {
  if (result.error !== null) return { ok: false, code: "transport" };
  const data = result.data;
  if (isRecord(data) && data["ok"] === false) {
    const first = Array.isArray(data["refusals"]) ? data["refusals"][0] : undefined;
    const reason = isRecord(first) ? first["reason"] : undefined;
    return { ok: false, code: typeof reason === "string" ? reason : "refused" };
  }
  const value = parse(data);
  return value === null ? { ok: false, code: "badAnswer" } : { ok: true, value };
}

function appliedOf(data: unknown): { closed: boolean } | null {
  if (!isRecord(data) || data["ok"] !== true || typeof data["applied"] !== "boolean") return null;
  // The door closes a job as a shadow with `applied: false, reason: shadow`; a stale one is queued again.
  return { closed: data["applied"] || data["reason"] === "shadow" };
}

export function screeningDoors(admin: Admin): Doors {
  return {
    claim: async (limit, codeVersion) =>
      readDoor(
        await admin.rpc("screening_claim", { p_limit: limit, p_rules_version: codeVersion }),
        parseClaim,
      ),
    record: async (job, fingerprint, pass, answer) => {
      const result = await admin.rpc("screening_record", {
        p_job: job,
        p_fingerprint: fingerprint,
        p_pass: pass,
        p_answer: answer,
      });
      return readDoor(result, (data) => {
        const next = parseNext(data);
        return next === null ? null : { next };
      });
    },
    apply: async (job) => readDoor(await admin.rpc("screening_apply", { p_job: job }), appliedOf),
  };
}

export const screeningJudges: Judges = {
  stamp: (judge) => {
    const stamp = taskStamp(judge === "first" ? "screening_first" : "screening_second");
    return { model: stamp.model, modelVersion: `${stamp.task}:${stamp.version}` };
  },
  call: async (judge, material) => {
    const via = { actorId: null, path: PATH };
    const answer =
      judge === "first"
        ? await aiCall("screening_first", material, via)
        : await aiCall("screening_second", material, via);
    if (answer.ok) return { kind: "answer", value: answer.value };
    if (answer.reason === "providerBlocked") return { kind: "blocked" };
    return {
      kind: "failed",
      reason: answer.reason,
      gate: "gate" in answer && answer.gate === true,
    };
  },
};

export async function runScreeningJob(
  admin: Admin,
  run: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  const counts: RunCounts = { asked: 0, clean: 0, imitates: 0, unavailable: 0 };
  let outcome: RunOutcome = "ok";
  let reason: string | null = null;
  let leased = false;
  const holder = deps.holder ?? crypto.randomUUID();

  try {
    const lease = await admin.rpc("job_lease_take", {
      p_job: JOB,
      p_holder: holder,
      p_seconds: LEASE_SECONDS,
    });
    if (lease.error) throw new Error(`job_lease_take: ${lease.error.message}`);
    // INC-1383: the lease door answers a boolean; any other answer fails the run, never reads as 'busy'.
    if (typeof lease.data !== "boolean")
      throw new ReaderError({ class: "malformed", message: "job_lease_take: answer out of shape" });
    if (!lease.data) {
      outcome = "busy";
      return { outcome, reason, ...counts };
    }
    leased = true;

    const result = await runScreening({
      doors: screeningDoors(admin),
      judges: screeningJudges,
      gates: async () => ({
        first: await aiGate("screening_first", (line) => logRouteError(PATH, line)),
        second: await aiGate("screening_second", (line) => logRouteError(PATH, line)),
      }),
      codeVersion: codeRulesVersion,
      now: deps.now ?? Date.now,
      log: (line) => logRouteError(PATH, line),
    });
    outcome = result.outcome;
    reason = result.reason;
    counts.asked = result.asked;
    counts.clean = result.clean;
    counts.imitates = result.imitates;
    counts.unavailable = result.unavailable;
    return { outcome, reason, ...counts };
  } catch (error) {
    logRouteError(PATH, error);
    outcome = "failed";
    reason = "server_error";
    return { outcome, reason, ...counts };
  } finally {
    if (leased) {
      const released = await admin.rpc("job_lease_release", { p_job: JOB, p_holder: holder }).then(
        (r) => r.error,
        (error: unknown) => error,
      );
      if (released) logRouteError(PATH, `job_lease_release failed`);
    }
    const finish = await admin
      .rpc("job_run_finish", {
        p_run: run,
        p_outcome: outcome,
        p_reason: reason as string,
        p_asked: counts.asked,
        p_clean: counts.clean,
        p_imitates: counts.imitates,
        p_unavailable: counts.unavailable,
      })
      .then(
        (r) => r.error,
        (error: unknown) => error,
      );
    if (finish) logRouteError(PATH, `job_run_finish failed`);
  }
}
