import { doorAnswer } from "./door-answer";
import { SCRATCH_PREFIXES } from "./scratch";
import { adminClient } from "./users";

/**
 * INC-1564 — THE READS AND CONSTANTS THE SCREENING SPECS SHARE (e2e/screening-pipeline.spec.ts,
 * e2e/screening-words.spec.ts, e2e/screening-photos.spec.ts, e2e/screening-test-sets.spec.ts), each once:
 * the audit and meter counts a refused attempt must leave unmoved, the shape readers of a door's answer,
 * the worker's doors with their argument shapes, and the claim aimed at one job. They stood inside one
 * spec's describe while the spec held every area; the split (rule 20's size) takes them out.
 */

export const NIL = "00000000-0000-0000-0000-000000000000";

export const PERMISSION = /permission denied|row-level security/i;

/** The worker's doors and the helpers beneath them, each with arguments of its own shape. */
export const WORKER_FUNCTIONS: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
  ["screening_claim", { p_limit: 1, p_rules_version: "x" }],
  [
    "screening_record",
    { p_job: NIL, p_claim: NIL, p_fingerprint: "0".repeat(64), p_pass: "rules", p_answer: {} },
  ],
  ["screening_apply", { p_job: NIL, p_claim: NIL }],
  ["screening_gate", { p_kind: "listing", p_item: NIL, p_new_status: "active" }],
  [
    "screening_person_verdict",
    { p_kind: "listing", p_item: NIL, p_decision: "pass", p_reviewer: NIL },
  ],
  ["screening_enqueue", { p_kind: "listing", p_item: NIL }],
  ["screening_material", { p_kind: "listing", p_item: NIL }],
  ["screening_fingerprint", { p_kind: "listing", p_item: NIL }],
  ["screening_fingerprint_of", { p_material: {} }],
  ["screening_item_country", { p_kind: "listing", p_item: NIL }],
  [
    "screening_route_core",
    { p_pass: "rules", p_codes: [], p_earlier: [], p_risk: null, p_forced: false, p_country: "XX" },
  ],
  ["screening_rulebook", { p_country: "XX" }],
  ["screening_wordlist", { p_country: "XX" }],
  ["screening_answer_read", { p_pass: "rules", p_answer: {}, p_country: "XX", p_photos: [] }],
  ["screening_dial", { p_dial: "auto_decide.listing" }],
  ["screening_language_proven", { p_language: "en", p_country: "XX", p_rules_version: "x" }],
  ["screening_proof_read", { p_language: "en", p_country: "XX", p_rules_version: "x" }],
  ["screening_spent_stage", { p_stage: "first" }],
  ["screening_decision_status", { p_decision: "pass" }],
  ["screening_status_decision", { p_status: "active" }],
  ["screening_codes_ok", { p_codes: [] }],
  ["screening_test_args", { p_lang: "en", p_country: "XX", p_kind: "test", p_reason: "x" }],
  ["screening_test_photo_decode", { p_mime: "image/png", p_data: "" }],
  ["screening_test_marks_sealed", { p_country: "XX" }],
  ["screening_test_material_ok", { p_material: {} }],
  ["screening_test_abandon", { p_run: NIL }],
  ["screening_test_close", { p_run: NIL }],
  ["screening_test_claim", { p_limit: 1, p_rules_version: "x" }],
  [
    "screening_test_record",
    { p_job: NIL, p_fingerprint: "0".repeat(64), p_pass: "rules", p_answer: {}, p_claim: NIL },
  ],
  ["screening_test_apply", { p_job: NIL, p_claim: NIL }],
  ["screening_test_photos", { p_job: NIL, p_claim: NIL }],
];

/** The audit rows the screening doors wrote for these accounts: a refused attempt leaves none. */
export async function screeningAudit(actors: string[]): Promise<number> {
  const { count, error } = await adminClient()
    .from("audit_log")
    .select("id", { count: "exact", head: true })
    .in("actor_id", actors)
    .like("action", "screening.%");
  if (error) throw new Error(`[e2e:scd] reading the audit rows failed: ${error.message}`);
  return count ?? 0;
}

/** The newest audit row of an action by an account: its meta. */
export async function latestAudit(actor: string, action: string): Promise<unknown> {
  const { data, error } = await adminClient()
    .from("audit_log")
    .select("meta")
    .eq("actor_id", actor)
    .eq("action", action)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(`[e2e:scd] reading the audit row failed: ${error.message}`);
  return data?.[0]?.meta;
}

export const keysOf = (value: unknown): string[] =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? Object.keys(value).sort()
    : [];

export const asList = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

export const NOTE = "e2e scratch";

/** What a person's dial has counted (a door counts each refusal once, in the hour's window). */
export async function metered(person: string, action: string): Promise<number> {
  const { data, error } = await adminClient()
    .from("rate_limits")
    .select("count")
    .eq("key", person)
    .eq("action", action);
  if (error) throw new Error(`[e2e:scd] reading the dial's count failed: ${error.message}`);
  return data.reduce((sum, row) => sum + row.count, 0);
}

/** The code half of the rules version these tests claim under (the claim adds the market's half). */
export const WORDS_CODE = `${SCRATCH_PREFIXES.dash}words`;

export function recordOf(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value))
    : {};
}

/** The claim's whole answer, aimed at one job (no other test's job is taken). */
export async function claimBody(jobId: string): Promise<Record<string, unknown>> {
  return doorAnswer(
    await adminClient().rpc("screening_claim", {
      p_limit: 1,
      p_rules_version: WORDS_CODE,
      p_job: jobId,
    }),
    "screening_claim",
  );
}
