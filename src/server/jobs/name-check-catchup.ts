import { runLeasedJob, type Admin, type LeasedJob } from "@/server/jobs/job-core";
import { ReaderError } from "@/lib/reader-failure";
import { aiCall } from "@/server/ai/gateway";
import { logRouteError } from "@/server/supabase/user-client";

/**
 * N1b-1 (INC-977, concern B) — THE SELLER-NAME CATCH-UP. Runs only after the
 * jobs route verified the signature and claimed the run (src/server/jobs/route.ts).
 *
 *   1, 2  the pause (the circuit breaker's stored reason) and the lease are the one job core's
 *      (`runLeasedJob`, src/server/jobs/job-core.ts, INC-1574)
 *   3  the batch: at most BATCH unchecked names, LEAST RECENTLY TRIED FIRST
 *      (never tried first), then the oldest `since` — so a few names that keep
 *      failing never block the rest (stop 7 ruling 1)
 *   4  each name through aiCall("name_check") — the gateway's switch and budget
 *      answer first (gate: true), so a switched-off or spent feature ends the
 *      run with its reason and marks nothing; an answer is marked through the
 *      service-only name_check_mark for the exact text asked; a failed call is
 *      'unavailable' (attempts + 1, state unchanged, A3)
 *   5  403 → pause 'policy'; a second 429 → 'rate_limit'. A 402 ends the run with 'credits' and stores
 *      no pause: the provider's own state holds the next runs at the gate and frees them once it is paid
 *      (INC-1956)
 *   6  no new name starts after STOP_NEW_AFTER_MS (M6: pg_net waits 60 s)
 *
 * The answer is counts only: pg_net's response table is readable at the SQL
 * level (INC-981), so no name or model text ever leaves in it.
 */
export const JOB = "name-check-catchup";
export const BATCH = 20;
export const STOP_NEW_AFTER_MS = 40_000;
const PATH = "/api/public/jobs/name-check-catchup";

export type RunOutcome = "ok" | "busy" | "paused" | "switch_off" | "budget_spent" | "failed";
export type RunCounts = { asked: number; clean: number; imitates: number; unavailable: number };
export type RunResult = { outcome: RunOutcome; reason: string | null } & RunCounts;

type PauseReason = "credits" | "policy" | "rate_limit";

export async function runNameCheckCatchup(
  admin: Admin,
  run: string,
  deps: { now?: () => number; holder?: string } = {},
): Promise<RunResult> {
  return runLeasedJob(CATCHUP, admin, run, deps);
}

const CATCHUP: LeasedJob = {
  job: JOB,
  path: PATH,
  pause: true,
  work: async ({ admin, now, counts }) => {
    const started = now();
    let outcome: RunOutcome = "ok";
    let reason: string | null = null;
    const batch = await admin
      .from("name_checks")
      .select("profile_id, subject, checked_text")
      .eq("state", "unchecked")
      .order("last_attempt_at", { ascending: true, nullsFirst: true })
      .order("since", { ascending: true })
      .limit(BATCH);
    if (batch.error) {
      outcome = "failed";
      reason = "read_failed";
      logRouteError(PATH, `name_checks read: ${batch.error.message}`);
      return { outcome, reason };
    }

    let tooMany = 0;
    let pauseWith: PauseReason | null = null;
    for (const row of batch.data ?? []) {
      if (now() - started > STOP_NEW_AFTER_MS) {
        reason = "time_cap";
        break;
      }
      const answer = await aiCall(
        "name_check",
        { alias: row.checked_text },
        { actorId: null, path: PATH },
      );
      if (!answer.ok && answer.reason !== "reserved" && answer.gate === true) {
        // The gate answered before any spend: nothing is marked.
        if (answer.reason === "featureOff") outcome = "switch_off";
        else if (answer.reason === "budget") outcome = "budget_spent";
        else {
          outcome = "failed";
          reason = "gate_unreadable";
        }
        break;
      }
      counts.asked += 1;
      let state: "clean" | "imitates" | "unavailable" | "unusable";
      // N1b-3 (R3): what the model says the name imitates, kept on the hold only
      // (name_checks' CHECK refuses it on any other state; the door bounds it to 80).
      let of: string | undefined;
      if (answer.ok) {
        state = answer.value.imitates === true ? "imitates" : "clean";
        const said = answer.value.of?.trim();
        if (state === "imitates" && said) of = said;
      } else {
        // J-1 (INC-1002): an answer out of shape counts toward staff review (N = 5, in SQL);
        // every other failure is ours or the provider's and never moves the name.
        // INC-1270 — the provider's block of a name is an answer we cannot use: it counts the same.
        state =
          answer.reason === "unusableAnswer" || answer.reason === "providerBlocked"
            ? "unusable"
            : "unavailable";
        const status = answer.reason === "providerError" ? answer.status : undefined;
        if (status === 402) pauseWith = "credits";
        else if (status === 403) pauseWith = "policy";
        else if (status === 429 && ++tooMany >= 2) pauseWith = "rate_limit";
      }
      const mark = await admin.rpc("name_check_mark", {
        p_profile: row.profile_id,
        p_subject: row.subject,
        p_text: row.checked_text,
        p_state: state,
        ...(of === undefined ? {} : { p_of: of }),
      });
      if (mark.error) logRouteError(PATH, `name_check_mark: ${mark.error.message}`);
      else if (typeof mark.data !== "boolean")
        throw new ReaderError({
          class: "malformed",
          message: "name_check_mark: answer out of shape",
        });
      else if (mark.data) counts[state === "unusable" ? "unavailable" : state] += 1;
      // J-1: the run keeps four figures; an unusable answer counts under unavailable (follow-up: its own count).
      // false: the name changed since it was read; the door already reset its row.
      if (pauseWith !== null) {
        if (pauseWith !== "credits") {
          const set = await admin.rpc("job_pause_set", { p_job: JOB, p_reason: pauseWith });
          if (set.error) logRouteError(PATH, `job_pause_set: ${set.error.message}`);
        }
        outcome = "paused";
        reason = pauseWith;
        break;
      }
    }
    return { outcome, reason };
  },
};
