import { tokenArgs, type AiUsage } from "./usage";

/**
 * INC-1618 — what made an answer unusable, one word (the column `ai_calls.unusable_cause`, its CHECK on
 * these four words): `parse` (the text was not JSON), `validate` (the task's own check refused the
 * answer), `schema` (the schema refused it), `provider` (the provider's answer held nothing usable).
 * Content-free: the word names a step, never the answer.
 */
export const UNUSABLE_CAUSES = ["parse", "validate", "schema", "provider"] as const;
export type UnusableCause = (typeof UNUSABLE_CAUSES)[number];

export type AiAuditRow = {
  feature: string;
  task: string;
  taskVersion: number;
  model: string;
  actorId: string | null;
  inputHash: string;
  outcome: string;
  providerStatus: number | null;
  /** The cause of an `unusableAnswer` outcome; null for every other outcome. */
  unusableCause: UnusableCause | null;
  latencyMs: number;
  /** What the provider says the call used (INC-1959 (a)); null when it does not say, or was not asked. */
  usage: AiUsage | null;
  fake: boolean;
};

/**
 * Awaited before returning a verdict. Answers whether the row was written (F4: a failure is
 * logged here); the gateway turns a failure into `unavailable` for a task that judges a person
 * (INC-952, DEC-280) and leaves every other answer as it was (best-effort).
 */
export async function recordAiCall(
  row: AiAuditRow,
  log: (message: string) => void,
): Promise<boolean> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("ai_record_call", {
      p_feature: row.feature,
      p_task: row.task,
      p_task_version: row.taskVersion,
      p_model: row.model,
      p_input_hash: row.inputHash,
      p_outcome: row.outcome,
      p_latency_ms: row.latencyMs,
      p_fake: row.fake,
      ...(row.actorId === null ? {} : { p_actor: row.actorId }),
      ...(row.providerStatus === null ? {} : { p_provider_status: row.providerStatus }),
      ...(row.unusableCause === null ? {} : { p_unusable_cause: row.unusableCause }),
      ...(row.usage === null ? {} : tokenArgs({ model: row.model, usage: row.usage })),
    });
    if (error) {
      log(`ai audit ${row.task} ${row.outcome}: write failed`);
      return false;
    }
    return true;
  } catch {
    log(`ai audit ${row.task} ${row.outcome}: write failed`);
    return false;
  }
}
