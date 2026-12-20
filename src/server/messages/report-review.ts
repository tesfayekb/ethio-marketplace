import { z } from "zod";

import { readAllPages } from "@/lib/read-all-pages";
import { uuid } from "@/lib/schemas/primitives";
import type { Admin } from "@/server/jobs/job-core";

/**
 * Cursor stage 3 x1 (contract 4, DEC-682) — THE REVIEW OF A REPORTED MESSAGE. A party who reports
 * the other person's delivered message (`conversation_report`) leaves a case in review
 * (`staff_cases`, kind `report`) and the message's screening job. The second judge does the
 * re-reading in the pipeline's own run (`screening_claim` reads a reported message at the second
 * stage; the message judges call the model through `aiCall`, whose deadline, switch and budget they
 * carry; a confirmed hide goes through `screening_apply` and the ladder, `standing_apply`). This
 * file is the settling that follows, each minute (the messages' minute work, message-minute.ts):
 *
 *   - the job is still queued or claimed → left alone (the pipeline's tries end it: `tries.max`),
 *     unless a judge is switched off or spent (the run claimed nothing and says so): nothing will
 *     read it soon, and it becomes a case for staff as below;
 *   - the job ended APPLIED → the case is settled by `message_report_settle` as the message now
 *     stands, `confirmed` (hidden) or `cleared`, and the door tells the reporter;
 *   - the job ended any other way (failed after its tries: the judge late or refusing; shadow;
 *     stale; superseded), or none read the message after the report → the report becomes a case for
 *     staff (`message_report_settle` with `p_staff`), and the reporter is told when staff close it.
 *
 * There is no time window of its own: every road ends when the job does. Reads are the service
 * client's; the one write is the settle door's, whose answer is parsed and whose refusal throws. It
 * runs over every case in review by keyset (`readAllPages`). A read or door failure THROWS: the
 * minute run fails loudly, and the case stays in review for the next run. The answer is counts only:
 * no person, message or text leaves in it.
 */

export type ReviewCounts = {
  confirmed: number;
  cleared: number;
  /** Became a case for staff: the judge was late or refused, or the read was not applied. */
  staff: number;
  /** Left in review: the job still waits or runs. */
  pending: number;
  /** Settled by another run first. */
  unchanged: number;
};

const CaseRow = z.object({ id: uuid, message_id: uuid, created_at: z.string().min(1) });
const JobRow = z.object({ id: uuid });
const EndedRow = z.object({
  outcome: z.enum(["applied", "shadow", "stale", "superseded", "failed"]),
});
const Settled = z.enum(["confirmed", "cleared", "staff", "pending", "unchanged"]);

/** What the case's message went through since the report: still reading, read and applied, or not read. */
type Reading = "waiting" | "applied" | "unread";

/** Whether a job of the message still waits or runs, or the newest one to end since the report was applied. */
async function readingOf(admin: Admin, row: z.infer<typeof CaseRow>): Promise<Reading> {
  const open = await admin
    .from("screening_jobs")
    .select("id")
    .eq("item_kind", "message")
    .eq("item_id", row.message_id)
    .in("state", ["queued", "claimed"])
    .limit(1);
  if (open.error) throw new Error(`screening_jobs: ${open.error.message}`);
  const waiting = z.array(JobRow).safeParse(open.data);
  if (!waiting.success) throw new Error("screening_jobs: answer out of shape");
  if (waiting.data.length > 0) return "waiting";

  // an appeal's job reads a hidden message as an ad's appeal reads a rejected ad: it is no reading of a report
  const ended = await admin
    .from("screening_jobs")
    .select("outcome")
    .eq("item_kind", "message")
    .eq("item_id", row.message_id)
    .is("appeal_id", null)
    .in("state", ["done", "failed"])
    .gte("updated_at", row.created_at)
    .order("updated_at", { ascending: false })
    .limit(1);
  if (ended.error) throw new Error(`screening_jobs: ${ended.error.message}`);
  const newest = z.array(EndedRow).safeParse(ended.data);
  if (!newest.success) throw new Error("screening_jobs: answer out of shape");
  const read = newest.data[0];
  if (read === undefined) return "unread";
  return read.outcome === "applied" ? "applied" : "unread";
}

/** The door's answer for one case, parsed: a code the door does not give, or a refusal, throws. */
async function settle(admin: Admin, id: string, staff: boolean): Promise<z.infer<typeof Settled>> {
  const { data, error } = await admin.rpc("message_report_settle", {
    p_case: id,
    p_staff: staff,
  });
  if (error) throw new Error(`message_report_settle: ${error.message}`);
  const answer = Settled.safeParse(data);
  if (!answer.success) throw new Error("message_report_settle: answer out of shape");
  return answer.data;
}

/**
 * Settles every report in review whose message's reading has ended, sends to staff the ones no judge
 * will read soon (`judgeOpen` false: a judge is switched off or spent), and leaves the rest.
 */
export async function reviewReports(
  admin: Admin,
  judges: { judgeOpen: boolean },
): Promise<ReviewCounts> {
  const counts: ReviewCounts = { confirmed: 0, cleared: 0, staff: 0, pending: 0, unchanged: 0 };
  const cases = await readAllPages(
    (after, limit) => {
      const page = admin
        .from("staff_cases")
        .select("id, message_id, created_at")
        .eq("kind", "report")
        .eq("state", "review")
        .order("id", { ascending: true })
        .limit(limit);
      return after === null ? page : page.gt("id", after);
    },
    (row) => row.id,
  );
  for (const raw of cases) {
    const parsed = CaseRow.safeParse(raw);
    if (!parsed.success) throw new Error("staff_cases: answer out of shape");
    const reading = await readingOf(admin, parsed.data);
    if (reading === "waiting" && judges.judgeOpen) {
      counts.pending += 1;
      continue;
    }
    // an applied reading is settled as the message stands; anything else is a case for staff
    const answer = await settle(admin, parsed.data.id, reading !== "applied");
    if (answer === "confirmed") counts.confirmed += 1;
    else if (answer === "cleared") counts.cleared += 1;
    else if (answer === "staff") counts.staff += 1;
    else if (answer === "pending") counts.pending += 1;
    else counts.unchanged += 1;
  }
  return counts;
}
