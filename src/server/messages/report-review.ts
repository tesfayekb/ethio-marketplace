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
 * cursor-s2f1 (contracts 5 and 6) — A REPORTED AD IS SETTLED THE SAME WAY, through the same reading
 * of its job: a report of an ad in review (`listing_reports`, no case of its own) goes to
 * `listing_report_settle`, which closes it `cleared` when the ad was read and kept, and turns it to
 * `open`, for staff, when nothing will read it. A reading that refused or held the ad ended the
 * report already, and the door keeps the time of the seller's question (already sold) by itself.
 *
 * There is no time window of its own: every road ends when the job does. Reads are the service
 * client's; the writes are the two settle doors', whose answers are parsed and whose refusal throws.
 * It runs over every case and report in review by keyset (`readAllPages`). A read or door failure
 * THROWS: the minute run fails loudly, and what is in review stays for the next run. The answer is
 * counts only: no person, message or text leaves in it.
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
const ReportRow = z.object({ id: uuid, listing_id: uuid, created_at: z.string().min(1) });
const JobRow = z.object({ id: uuid });
const EndedRow = z.object({
  outcome: z.enum(["applied", "shadow", "stale", "superseded", "failed"]),
});
const Settled = z.enum(["confirmed", "cleared", "staff", "pending", "unchanged"]);
const ListingSettled = z.enum(["cleared", "staff", "pending", "unchanged"]);

/** What the reported item went through since the report: still reading, read and applied, or not read. */
type Reading = "waiting" | "applied" | "unread";

/** The item a report is about, as the queue names it, and when it was reported. */
type Reported = { kind: "message" | "listing"; item: string; since: string };

/** Whether a job of the item still waits or runs, or the newest one to end since the report was applied. */
async function readingOf(admin: Admin, reported: Reported): Promise<Reading> {
  const open = await admin
    .from("screening_jobs")
    .select("id")
    .eq("item_kind", reported.kind)
    .eq("item_id", reported.item)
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
    .eq("item_kind", reported.kind)
    .eq("item_id", reported.item)
    .is("appeal_id", null)
    .in("state", ["done", "failed"])
    .gte("updated_at", reported.since)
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

/** The listing door's answer for one report, parsed: a code the door does not give throws. */
async function settleListing(
  admin: Admin,
  id: string,
  staff: boolean,
): Promise<z.infer<typeof ListingSettled>> {
  const { data, error } = await admin.rpc("listing_report_settle", {
    p_report: id,
    p_staff: staff,
  });
  if (error) throw new Error(`listing_report_settle: ${error.message}`);
  const answer = ListingSettled.safeParse(data);
  if (!answer.success) throw new Error("listing_report_settle: answer out of shape");
  return answer.data;
}

/**
 * One report's turn: left while its job waits and the judges are open; otherwise settled, as the
 * reading when one was applied and as staff's when not.
 */
async function review(
  admin: Admin,
  reported: Reported,
  judgeOpen: boolean,
  settleWith: (staff: boolean) => Promise<z.infer<typeof Settled>>,
  counts: ReviewCounts,
): Promise<void> {
  const reading = await readingOf(admin, reported);
  if (reading === "waiting" && judgeOpen) {
    counts.pending += 1;
    return;
  }
  // an applied reading is settled as the item stands; anything else is for staff
  const answer = await settleWith(reading !== "applied");
  counts[answer] += 1;
}

/**
 * Settles every report in review whose item's reading has ended, sends to staff the ones no judge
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
    const { id, message_id: item, created_at: since } = parsed.data;
    await review(
      admin,
      { kind: "message", item, since },
      judges.judgeOpen,
      (staff) => settle(admin, id, staff),
      counts,
    );
  }
  // an under-18 report is its check's to end: it has a case and is not read here
  const reports = await readAllPages(
    (after, limit) => {
      const page = admin
        .from("listing_reports")
        .select("id, listing_id, created_at")
        .eq("status", "review")
        .is("case_id", null)
        .order("id", { ascending: true })
        .limit(limit);
      return after === null ? page : page.gt("id", after);
    },
    (row) => row.id,
  );
  for (const raw of reports) {
    const parsed = ReportRow.safeParse(raw);
    if (!parsed.success) throw new Error("listing_reports: answer out of shape");
    const { id, listing_id: item, created_at: since } = parsed.data;
    await review(
      admin,
      { kind: "listing", item, since },
      judges.judgeOpen,
      (staff) => settleListing(admin, id, staff),
      counts,
    );
  }
  return counts;
}
