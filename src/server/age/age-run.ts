import { z } from "zod";

import { uuid } from "@/lib/schemas/primitives";
import { aiCall, taskStamp } from "@/server/ai/gateway";
import type { Admin, MayClaim } from "@/server/jobs/job-core";
import { statesOwnAge } from "@/server/age/age-words";

/**
 * Cursor stage 3 x2 (contract 11, DEC-725) — THE MINUTE WORK OF THE UNDER-18 RULE: the word check
 * over the texts that wait for it, then the task `minor_check` on the cases it and the reports
 * opened, then the task `minor_appeal` on the appeals. Each road is a service-only function of the
 * database: it claims, holds the rule (a pause stands only on a quote found in the person's own
 * words; a grant only with `confirmed`) and records; this file reads, asks and reports back. A check
 * or an appeal the AI cannot answer (switched off, budget spent, late) goes to a person, and nobody
 * is paused by it. A read or function failure THROWS: the minute run fails loudly and the work
 * repeats. The answer is counts only.
 */
const PATH = "/api/public/jobs/screening-run";
export const WORD_BATCH = 200;
export const CHECK_BATCH = 3;

export type AgeCounts = { read: number; found: number; checks: number; appeals: number };

const WordRow = z.object({
  item_kind: z.enum(["message", "listing"]),
  item_id: uuid,
  turn: uuid,
  words: z.string().nullable(),
  min_age: z.number().int(),
  phrases: z.array(z.object({ kind: z.enum(["age", "school"]), form: z.string() })),
});
const CheckRow = z.object({
  id: uuid,
  claim: uuid,
  own: z.string().nullable(),
  before: z.string().nullable(),
  min_age: z.number().int(),
  country: z.string().nullish(),
});
const AppealRow = z.object({
  id: uuid,
  claim: uuid,
  quoted: z.string(),
  before: z.string().nullable(),
  statement: z.string(),
  min_age: z.number().int(),
  country: z.string().nullish(),
});

function rowsOf<T>(name: string, data: unknown, row: z.ZodType<T>): T[] {
  const parsed = z.array(row).safeParse(data);
  if (!parsed.success) throw new Error(`${name}: answer out of shape`);
  return parsed.data;
}

/** A failed try is final when another try cannot help: switched off, budget spent, or late. */
const isFinal = (reason: string): boolean =>
  reason === "featureOff" || reason === "budget" || reason === "timeout";

async function readWords(admin: Admin, counts: AgeCounts): Promise<void> {
  const { data, error } = await admin.rpc("age_words_next", { p_limit: WORD_BATCH });
  if (error) throw new Error(`age_words_next: ${error.message}`);
  for (const row of rowsOf("age_words_next", data, WordRow)) {
    const found = row.words !== null && statesOwnAge(row.words, row.phrases, row.min_age);
    const done = await admin.rpc("age_words_done", {
      p_kind: row.item_kind,
      p_item: row.item_id,
      p_turn: row.turn,
      p_found: found,
    });
    if (done.error) throw new Error(`age_words_done: ${done.error.message}`);
    counts.read += 1;
    if (found) counts.found += 1;
  }
}

async function checkFailed(admin: Admin, check: string, claim: string, final: boolean) {
  const { error } = await admin.rpc("minor_check_failed", {
    p_check: check,
    p_claim: claim,
    p_final: final,
  });
  if (error) throw new Error(`minor_check_failed: ${error.message}`);
}

async function judgeChecks(admin: Admin, counts: AgeCounts, mayClaim: MayClaim): Promise<void> {
  if (!mayClaim("minor_check")) return;
  const { data, error } = await admin.rpc("minor_check_claim", { p_limit: CHECK_BATCH });
  if (error) throw new Error(`minor_check_claim: ${error.message}`);
  for (const row of rowsOf("minor_check_claim", data, CheckRow)) {
    counts.checks += 1;
    // the text is gone: there is nothing to quote, a person reads the case
    if (row.own === null) {
      await checkFailed(admin, row.id, row.claim, true);
      continue;
    }
    const answer = await aiCall(
      "minor_check",
      { own: row.own, before: row.before ?? "", age: String(row.min_age) },
      { actorId: null, path: PATH, country: row.country ?? null },
    );
    if (!answer.ok) {
      await checkFailed(admin, row.id, row.claim, isFinal(answer.reason));
      continue;
    }
    const stamp = taskStamp("minor_check");
    const recorded = await admin.rpc("minor_check_record", {
      p_check: row.id,
      p_claim: row.claim,
      p_outcome: answer.value.outcome,
      p_quote: answer.value.quote,
      p_reason: answer.value.reason,
      p_note: answer.value.note,
      p_version: `${stamp.task}:${stamp.version}`,
      p_model: stamp.model,
    });
    if (recorded.error) throw new Error(`minor_check_record: ${recorded.error.message}`);
  }
}

async function appealFailed(admin: Admin, appeal: string, claim: string, final: boolean) {
  const { error } = await admin.rpc("minor_appeal_failed", {
    p_appeal: appeal,
    p_claim: claim,
    p_final: final,
  });
  if (error) throw new Error(`minor_appeal_failed: ${error.message}`);
}

async function judgeAppeals(admin: Admin, counts: AgeCounts, mayClaim: MayClaim): Promise<void> {
  if (!mayClaim("minor_appeal")) return;
  const { data, error } = await admin.rpc("minor_appeal_claim", { p_limit: CHECK_BATCH });
  if (error) throw new Error(`minor_appeal_claim: ${error.message}`);
  for (const row of rowsOf("minor_appeal_claim", data, AppealRow)) {
    counts.appeals += 1;
    const answer = await aiCall(
      "minor_appeal",
      {
        quoted: row.quoted,
        before: row.before ?? "",
        statement: row.statement,
        age: String(row.min_age),
      },
      { actorId: null, path: PATH, country: row.country ?? null },
    );
    if (!answer.ok) {
      await appealFailed(admin, row.id, row.claim, isFinal(answer.reason));
      continue;
    }
    const stamp = taskStamp("minor_appeal");
    const recorded = await admin.rpc("minor_appeal_record", {
      p_appeal: row.id,
      p_claim: row.claim,
      p_outcome: answer.value.outcome,
      p_reason: answer.value.reason,
      p_note: answer.value.note,
      p_version: `${stamp.task}:${stamp.version}`,
      p_model: stamp.model,
    });
    if (recorded.error) throw new Error(`minor_appeal_record: ${recorded.error.message}`);
  }
}

export async function ageCheckWork(
  admin: Admin,
  mayClaim: MayClaim = () => true,
): Promise<AgeCounts> {
  const counts: AgeCounts = { read: 0, found: 0, checks: 0, appeals: 0 };
  await readWords(admin, counts);
  await judgeChecks(admin, counts, mayClaim);
  await judgeAppeals(admin, counts, mayClaim);
  return counts;
}
