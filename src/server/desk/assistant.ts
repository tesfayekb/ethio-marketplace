import { z } from "zod";

import { uuid } from "@/lib/schemas/primitives";
import { aiCall } from "@/server/ai/gateway";
import { NO_ANSWER } from "@/server/desk/desk-tasks";
import type { Admin } from "@/server/jobs/job-core";

/**
 * Cursor stage 3 x2 (contract 7, DEC-497 (5), (6)) — THE DESK ASSISTANT, the one caller of its two
 * tasks, run by the minute job on cases it claims through service-only functions (claimed once,
 * three tries, then left unsorted for a person; none claimed while the feature is off). It sorts a
 * new case (`desk_sort`: kind, language, urgency, a summary) and, for a signed-in person's help
 * case, names ONE approved answer in the letter's language (`desk_answer`) or none. The database
 * writes that answer's own text and decides whether it may: this file writes no word to anyone.
 * A failed or refused call leaves the case unsorted and writes no letter. A read or function
 * failure THROWS. The answer is counts only.
 */
const PATH = "/api/public/jobs/screening-run";
export const CASE_BATCH = 3;
export const ANSWERS_MAX = 40;

export type DeskCounts = { sorted: number; answered: number; failed: number };

const CaseRow = z.object({
  id: uuid,
  claim: uuid,
  kind: z.string().min(1),
  subject: z.string(),
  body: z.string().nullable(),
  may_answer: z.boolean(),
  kinds: z.array(z.string()).min(1),
});
const AnswerRow = z.object({ key: z.string(), question: z.string() });
const Recorded = z.enum(["stale", "sorted", "answered"]);

async function approved(admin: Admin, language: string) {
  const { data, error } = await admin
    .from("desk_answers")
    .select("key, question")
    .eq("language", language)
    .eq("is_on", true)
    .order("key", { ascending: true })
    .limit(ANSWERS_MAX);
  if (error) throw new Error(`desk_answers: ${error.message}`);
  const parsed = z.array(AnswerRow).safeParse(data);
  if (!parsed.success) throw new Error("desk_answers: answer out of shape");
  return parsed.data;
}

async function failed(admin: Admin, row: z.infer<typeof CaseRow>): Promise<void> {
  const { error } = await admin.rpc("desk_assist_failed", { p_case: row.id, p_claim: row.claim });
  if (error) throw new Error(`desk_assist_failed: ${error.message}`);
}

/** The sort and, for a help case that may be answered, the one approved answer's key or none. */
async function read(
  admin: Admin,
  row: z.infer<typeof CaseRow>,
): Promise<
  | { ok: false }
  | {
      ok: true;
      kind: string;
      language: string;
      urgency: string;
      summary: string;
      answer: string | null;
    }
> {
  const letter = row.body ?? "";
  const sort = await aiCall(
    "desk_sort",
    { subject: row.subject, letter, kinds: row.kinds },
    { actorId: null, path: PATH },
  );
  if (!sort.ok) return { ok: false };
  const { kind, language, urgency, summary } = sort.value;
  const found = { ok: true as const, kind, language, urgency, summary, answer: null };
  if (!row.may_answer || kind !== "help") return found;
  const answers = await approved(admin, language);
  if (answers.length === 0) return found;
  const named = await aiCall(
    "desk_answer",
    {
      subject: row.subject,
      letter,
      answers: answers.map((entry) => `${entry.key}: ${entry.question}`),
      keys: answers.map((entry) => entry.key),
    },
    { actorId: null, path: PATH },
  );
  if (!named.ok) return { ok: false };
  return named.value.answer === NO_ANSWER ? found : { ...found, answer: named.value.answer };
}

export async function deskAssistWork(admin: Admin): Promise<DeskCounts> {
  const counts: DeskCounts = { sorted: 0, answered: 0, failed: 0 };
  const { data, error } = await admin.rpc("desk_assist_claim", { p_limit: CASE_BATCH });
  if (error) throw new Error(`desk_assist_claim: ${error.message}`);
  const rows = z.array(CaseRow).safeParse(data);
  if (!rows.success) throw new Error("desk_assist_claim: answer out of shape");

  for (const row of rows.data) {
    const found = await read(admin, row);
    if (!found.ok) {
      await failed(admin, row);
      counts.failed += 1;
      continue;
    }
    const recorded = await admin.rpc("desk_assist_record", {
      p_case: row.id,
      p_claim: row.claim,
      p_kind: found.kind,
      p_language: found.language,
      p_urgency: found.urgency,
      p_summary: found.summary,
      ...(found.answer === null ? {} : { p_answer: found.answer }),
    });
    if (recorded.error) throw new Error(`desk_assist_record: ${recorded.error.message}`);
    const word = Recorded.safeParse(recorded.data);
    if (!word.success) throw new Error("desk_assist_record: answer out of shape");
    if (word.data === "answered") counts.answered += 1;
    else if (word.data === "sorted") counts.sorted += 1;
  }
  return counts;
}
