import { isRecord, parseClaim, parseNext } from "./claim-shape";
import type { Answer, DoorResult, Doors } from "./worker-types";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — HOW THE WORKER READS ITS THREE DOORS. The
 * worker's callers give this file one function for each door (the job's core wires them to the
 * registry's own `screening_claim`, `screening_record` and `screening_apply`; the browser harness
 * wires the same, aimed at one scratch job), and it answers the orchestrator's `Doors`: a door's
 * answer read whole, narrowed by a shape guard, never a cast. This file calls no database function
 * itself and names no client (CF-SCW-1).
 */

/** What a door answers: the data API's `{ data, error }`. */
export type DoorReply = { data: unknown; error: { message: string } | null };

/** The three doors, each as the one function that calls it with its own arguments. */
export type DoorClient = {
  claim: (args: {
    p_limit: number;
    p_rules_version: string;
    p_job?: string;
    p_item?: string;
  }) => PromiseLike<DoorReply>;
  record: (args: {
    p_job: string;
    p_claim: string;
    p_fingerprint: string;
    p_pass: string;
    p_answer: Answer;
  }) => PromiseLike<DoorReply>;
  apply: (args: { p_job: string; p_claim: string }) => PromiseLike<DoorReply>;
};

/**
 * A door's answer, read whole: a transport error or an envelope refusal is a refusal CODE (its
 * reason word, never its text); an answer the shape guard does not recognise is `badAnswer`.
 */
export function readDoor<T>(result: DoorReply, parse: (data: unknown) => T | null): DoorResult<T> {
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

export function screeningDoors(client: DoorClient): Doors {
  return {
    claim: async (limit, codeVersion, aim) =>
      readDoor(
        await client.claim({
          p_limit: limit,
          p_rules_version: codeVersion,
          ...(aim === undefined ? {} : "item" in aim ? { p_item: aim.item } : { p_job: aim.job }),
        }),
        parseClaim,
      ),
    record: async (job, claim, fingerprint, pass, answer) =>
      readDoor(
        await client.record({
          p_job: job,
          p_claim: claim,
          p_fingerprint: fingerprint,
          p_pass: pass,
          p_answer: answer,
        }),
        (data) => {
          const next = parseNext(data);
          return next === null ? null : { next };
        },
      ),
    apply: async (job, claim) =>
      readDoor(await client.apply({ p_job: job, p_claim: claim }), appliedOf),
  };
}
