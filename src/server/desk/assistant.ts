import { z } from "zod";

import { findLinks } from "@/lib/links";
import { readAllPages } from "@/lib/read-all-pages";
import { uuid } from "@/lib/schemas/primitives";
import { aiCall } from "@/server/ai/gateway";
import { NO_ANSWER } from "@/server/desk/desk-tasks";
import type { MayClaim } from "@/server/jobs/job-core";
import type { Admin } from "@/server/jobs/job-core";
import { log } from "@/server/log";
import { forJudge, MARKS } from "@/server/screening/clean";

/**
 * Cursor stage 3 x2 (contract 7, DEC-497 (5), (6)) — THE DESK ASSISTANT, the one caller of its two
 * tasks, run by the minute job on cases it claims through service-only functions (claimed once,
 * three tries, then left unsorted for a person; none claimed while the feature is off). It sorts a
 * new case (`desk_sort`: kind, language, urgency, a summary) and, for a signed-in person's help
 * case, names ONE approved answer in the letter's language (`desk_answer`) or none: an answer that
 * is on and that the Help page shows in the case's market, under a topic that is on there. An answer
 * with no topic is for staff and is never handed to the model. Past ANSWERS_MAX answers the
 * run sorts its cases, answers none and says so once. The model reads the letter with each link
 * replaced by its mark, our own pages included. The database
 * writes that answer's own text and decides whether it may: this file writes no word to anyone.
 * A failed or refused call leaves the case unsorted and writes no letter. A read or function
 * failure THROWS. The answer is counts only.
 */
const PATH = "/api/public/jobs/screening-run";
export const CASE_BATCH = 3;
export const ANSWERS_MAX = 200;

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
/** A topic's markets and a place's; none means every market. */
const TopicRow = z.object({ key: z.string(), markets: z.array(z.string()) });
const PlaceRow = TopicRow.extend({ topic: z.string() });
const Asked = z
  .object({ home_country_code: z.string().nullable(), question: z.string().nullable() })
  .nullable();
const Recorded = z.enum(["stale", "sorted", "answered"]);

/**
 * The market of a case (null when it has none, and then only answers for every market are its) and
 * the key of the Help answer it was written from, null when none was named.
 */
export async function caseAsked(
  admin: Admin,
  id: string,
): Promise<{ market: string | null; answerRead: string | null }> {
  const { data, error } = await admin
    .from("staff_cases")
    .select("home_country_code, question")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`staff_cases: ${error.message}`);
  const parsed = Asked.safeParse(data);
  if (!parsed.success) throw new Error("staff_cases: answer out of shape");
  return {
    market: parsed.data?.home_country_code ?? null,
    answerRead: parsed.data?.question ?? null,
  };
}

/** Whether what is kept for `markets` (none: every market) is for `market`. */
export function forMarket(markets: string[], market: string | null): boolean {
  return markets.length === 0 || (market !== null && markets.includes(market));
}

/** The topics the Help page shows in a market: switched on, and for every market or for it. */
async function topicsShown(admin: Admin, market: string | null): Promise<Set<string>> {
  const rows = await readAllPages(
    (after, limit) => {
      const page = admin
        .from("help_topics")
        .select("key, markets:country_codes")
        .eq("is_on", true)
        .order("key", { ascending: true })
        .limit(limit);
      return after === null ? page : page.gt("key", after);
    },
    (row) => row.key,
  );
  const parsed = z.array(TopicRow).safeParse(rows);
  if (!parsed.success) throw new Error("help_topics: answer out of shape");
  return new Set(parsed.data.filter((row) => forMarket(row.markets, market)).map((row) => row.key));
}

/**
 * The keys the Help page shows in the case's market, as `help_page` chooses them: placed under a
 * topic that is shown there, the place for every market or for it. Without the answer the person has
 * read already (cursor-stage3-x5, contract 7): they wrote all the same, so no model is given it back.
 */
export async function placed(
  admin: Admin,
  market: string | null,
  answerRead: string | null,
): Promise<Set<string>> {
  const topics = await topicsShown(admin, market);
  const rows = await readAllPages(
    (after, limit) => {
      const page = admin
        .from("desk_answer_places")
        .select("key, topic, markets:country_codes")
        .not("topic", "is", null)
        .order("key", { ascending: true })
        .limit(limit);
      return after === null ? page : page.gt("key", after);
    },
    (row) => row.key,
  );
  const parsed = z.array(PlaceRow).safeParse(rows);
  if (!parsed.success) throw new Error("desk_answer_places: answer out of shape");
  return new Set(
    parsed.data
      .filter((row) => topics.has(row.topic) && forMarket(row.markets, market))
      .map((row) => row.key)
      .filter((key) => key !== answerRead),
  );
}

async function approved(
  admin: Admin,
  language: string,
  market: string | null,
  answerRead: string | null,
) {
  const keys = await placed(admin, market, answerRead);
  if (keys.size === 0) return [];
  const rows = await readAllPages(
    (after, limit) => {
      const page = admin
        .from("desk_answers")
        .select("key, question")
        .eq("language", language)
        .eq("is_on", true)
        .order("key", { ascending: true })
        .limit(limit);
      return after === null ? page : page.gt("key", after);
    },
    (row) => row.key,
  );
  const parsed = z.array(AnswerRow).safeParse(rows);
  if (!parsed.success) throw new Error("desk_answers: answer out of shape");
  return parsed.data.filter((row) => keys.has(row.key));
}

/** A text with every link, ours too, replaced by its mark. */
export function markLinks(value: string): string {
  let text = value;
  for (const link of findLinks(text).sort((a, b) => b.length - a.length))
    text = text.split(link).join(MARKS.link);
  // A disguised link that is not written as it is read leaves nothing of the text to trust.
  return findLinks(text).length > 0 ? MARKS.link : text;
}

/** A person's words as the model may read them: contacts masked, every link its mark. */
export function withoutLinks(value: string, max: number, options?: { lines?: boolean }): string {
  return markLinks(forJudge(value, max, options));
}

async function failed(admin: Admin, row: z.infer<typeof CaseRow>): Promise<void> {
  const { error } = await admin.rpc("desk_assist_failed", { p_case: row.id, p_claim: row.claim });
  if (error) throw new Error(`desk_assist_failed: ${error.message}`);
}

/** The sort and, for a help case that may be answered, the one approved answer's key or none. */
async function read(
  admin: Admin,
  row: z.infer<typeof CaseRow>,
  run: { tooManySaid: boolean },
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
  const subject = withoutLinks(row.subject, 120);
  const letter = withoutLinks(row.body ?? "", 4000, { lines: true });
  // every call of the assistant names its case's market, so the market's own switch speaks
  const { market, answerRead } = await caseAsked(admin, row.id);
  const sort = await aiCall(
    "desk_sort",
    { subject, letter, kinds: row.kinds },
    { actorId: null, path: PATH, country: market },
  );
  if (!sort.ok) return { ok: false };
  const { kind, language, urgency, summary } = sort.value;
  const found = { ok: true as const, kind, language, urgency, summary, answer: null };
  if (!row.may_answer || kind !== "help") return found;
  const answers = await approved(admin, language, market, answerRead);
  if (answers.length === 0) return found;
  if (answers.length > ANSWERS_MAX) {
    if (!run.tooManySaid) log.warn(`[desk] ${answers.length} answers: more than ${ANSWERS_MAX}`);
    run.tooManySaid = true;
    return found;
  }
  const named = await aiCall(
    "desk_answer",
    {
      subject,
      letter,
      answers: answers.map((entry) => `${entry.key}: ${entry.question}`),
      keys: answers.map((entry) => entry.key),
    },
    { actorId: null, path: PATH, country: market },
  );
  if (!named.ok) return { ok: false };
  return named.value.answer === NO_ANSWER ? found : { ...found, answer: named.value.answer };
}

export async function deskAssistWork(
  admin: Admin,
  mayClaim: MayClaim = () => true,
): Promise<DeskCounts> {
  const counts: DeskCounts = { sorted: 0, answered: 0, failed: 0 };
  if (!mayClaim("desk_sort")) return counts;
  const { data, error } = await admin.rpc("desk_assist_claim", { p_limit: CASE_BATCH });
  if (error) throw new Error(`desk_assist_claim: ${error.message}`);
  const rows = z.array(CaseRow).safeParse(data);
  if (!rows.success) throw new Error("desk_assist_claim: answer out of shape");

  const run = { tooManySaid: false };
  for (const row of rows.data) {
    const found = await read(admin, row, run);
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
