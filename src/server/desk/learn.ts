import { z } from "zod";

import { FALLBACK_LANGUAGE } from "@/lib/locale";
import { readAllPages } from "@/lib/read-all-pages";
import { uuid } from "@/lib/schemas/primitives";
import { aiCall, taskDeadlineMs } from "@/server/ai/gateway";
import { withoutLinks } from "@/server/desk/assistant";
import { LEASE_SECONDS, runLeasedJob, type Admin, type JobRun } from "@/server/jobs/job-core";
import type { RunResult } from "@/server/jobs/name-check-catchup";

/**
 * Cursor stage 3 x4 (contract 7, DEC-738) — THE DAILY JOB `desk-learn`, the one caller of its task.
 * It reads at most forty help requests a staff member answered since it last read them, and asks
 * for each whether the question is there already (an approved answer: nothing is written; a
 * proposal: counted once more), or a new general question and answer for staff to read, or nothing.
 * Nothing about the person is written (`desk_learn_record` keeps no case, person or letter). One
 * request that fails, in its call, its answer or its record, is counted and the next is still read;
 * it is read again the next day, up to its three tries. A claim or list read failure fails the run.
 */
const PATH = "/api/public/jobs/desk-learn";
export const LEARN_BATCH = 40;
/** The most questions the model is shown: approved answers first, then the most asked proposals. */
export const QUESTIONS_MAX = 300;

const Request = z.object({
  id: uuid,
  subject: z.string().nullable(),
  letter: z.string().nullable(),
  reply: z.string().nullable(),
  country: z.string().nullable(),
});
type Request = z.infer<typeof Request>;
const Recorded = z.enum(["stale", "counted", "proposed", "nothing"]);
const Approved = z.object({ key: z.string(), question: z.string() });
const Proposal = z.object({ id: uuid, question: z.string(), times: z.number() });

/** A question that has an answer (no proposal) or a draft (its proposal). */
type Known = { question: string; proposal: string | null };

async function known(admin: Admin): Promise<Known[]> {
  const answers = await readAllPages(
    (after, limit) => {
      const page = admin
        .from("desk_answers")
        .select("key, question")
        .eq("language", FALLBACK_LANGUAGE)
        .eq("is_on", true)
        .order("key", { ascending: true })
        .limit(limit);
      return after === null ? page : page.gt("key", after);
    },
    (row) => row.key,
  );
  const proposals = await readAllPages(
    (after, limit) => {
      const page = admin
        .from("desk_proposals")
        .select("id, question, times")
        .eq("state", "open")
        .order("id", { ascending: true })
        .limit(limit);
      return after === null ? page : page.gt("id", after);
    },
    (row) => row.id,
  );
  const approved = z.array(Approved).safeParse(answers);
  if (!approved.success) throw new Error("desk_answers: answer out of shape");
  const open = z.array(Proposal).safeParse(proposals);
  if (!open.success) throw new Error("desk_proposals: answer out of shape");
  return [
    ...approved.data.map((row) => ({ question: row.question, proposal: null })),
    ...open.data
      .sort((a, b) => b.times - a.times)
      .map((row) => ({ question: row.question, proposal: row.id })),
  ].slice(0, QUESTIONS_MAX);
}

/** One request read: what was recorded, or `failed`. */
async function learn(
  admin: Admin,
  row: Request,
  questions: Known[],
): Promise<"failed" | z.infer<typeof Recorded>> {
  const asked = await aiCall(
    "desk_learn",
    {
      subject: withoutLinks(row.subject ?? "", 120),
      letter: withoutLinks(row.letter ?? "", 4000, { lines: true }),
      reply: withoutLinks(row.reply ?? "", 4000, { lines: true }),
      questions: questions.map((entry) => entry.question),
    },
    { actorId: null, path: PATH, country: row.country },
  );
  if (!asked.ok) return "failed";
  const { same, worth, question, answer } = asked.value;
  const proposal = same > 0 ? (questions[same - 1]?.proposal ?? null) : null;
  const fresh = same === 0 && worth === "yes";
  const { data, error } = await admin.rpc("desk_learn_record", {
    p_case: row.id,
    ...(proposal === null ? {} : { p_proposal: proposal }),
    ...(fresh
      ? {
          // a question is one line; an answer keeps its line breaks and no other control character
          p_question: question.replace(/[\s\p{Cc}]+/gu, " ").trim(),
          p_answer: answer.replace(/[^\P{Cc}\n]/gu, " ").trim(),
        }
      : {}),
  });
  if (error) return "failed";
  const word = Recorded.safeParse(data);
  return word.success ? word.data : "failed";
}

export async function learnWork(run: JobRun) {
  const leaseEndsAt = run.now() + LEASE_SECONDS * 1000;
  const { data, error } = await run.admin.rpc("desk_learn_claim", { p_limit: LEARN_BATCH });
  if (error) throw new Error(`desk_learn_claim: ${error.message}`);
  const rows = z.array(Request).safeParse(data);
  if (!rows.success) throw new Error("desk_learn_claim: answer out of shape");

  let questions = rows.data.length === 0 ? [] : await known(run.admin);
  for (const row of rows.data) {
    // a call that would outlive the lease is left for the next day
    if (leaseEndsAt - run.now() < taskDeadlineMs("desk_learn")) break;
    run.counts.asked += 1;
    const said = await learn(run.admin, row, questions);
    if (said === "failed") run.counts.unavailable += 1;
    else run.counts.clean += 1;
    // a new proposal joins the list, so the same question of the next request is counted
    if (said === "proposed") questions = await known(run.admin);
  }
  run.log(
    `[desk-learn] read ${run.counts.asked} kept ${run.counts.clean} failed ${run.counts.unavailable}`,
  );
  return { outcome: "ok" as const, reason: null };
}

export function runDeskLearnJob(admin: Admin, run: string): Promise<RunResult> {
  return runLeasedJob({ job: "desk-learn", path: PATH, work: learnWork }, admin, run);
}
