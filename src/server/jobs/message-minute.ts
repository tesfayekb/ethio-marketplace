import { caseMinuteWork } from "@/server/jobs/case-minute";
import type { JobRun } from "@/server/jobs/job-core";
import { log } from "@/server/log";
import { reviewReports } from "@/server/messages/report-review";

/**
 * Cursor stage 3 x1 (contracts 4, 6 and 8) — THE MESSAGES' MINUTE WORK, run under the screening run's
 * own lease after the pipeline has worked the queue (message jobs are claimed there, as ads' are: no
 * second job claims them, so no sweep exists). In this order:
 *
 *   1  `reviewReports` — the reports whose message's or ad's re-reading has ended are settled, or
 *      become staff's, and so does a report still waiting while a judge is switched off or spent
 *      (report-review.ts);
 *   2  `message_remind_run` — one reminder notice per conversation a delivered message has left
 *      unopened for seven days (DEC-676); the notice's own e-mail pace belongs to the outbox;
 *   3  `reply_speed_run` — the typical reply time of the sellers `reply_speed_due` names, refreshed
 *      (contract 6): the sellers of conversations with a message delivered since the newest stored
 *      figure, and at most 500 sellers whose stored figure is over a day old, oldest first; never
 *      every seller;
 *   4  `caseMinuteWork` — the cases' and the age rule's minute work (cursor-stage3-x2, case-minute.ts).
 *
 * Both functions are the service role's own and answer a count. A failure of any step THROWS: the run
 * fails loudly with the counts the pipeline had made (`runLeasedJob`), and the work repeats next
 * minute; nothing here catches and carries on. The line it writes is counts only (INC-981).
 */

/** One service-only count function: its answer is a whole number, anything else throws. */
async function countOf(
  run: JobRun,
  name: "message_remind_run" | "reply_speed_run",
): Promise<number> {
  const { data, error } = await run.admin.rpc(name);
  if (error) throw new Error(`${name}: ${error.message}`);
  if (typeof data !== "number" || !Number.isInteger(data) || data < 0)
    throw new Error(`${name}: answer out of shape`);
  return data;
}

export async function messageMinuteWork(
  run: JobRun,
  judges: { open: boolean; leaseEndsAt?: number },
): Promise<void> {
  const reports = await reviewReports(run.admin, { judgeOpen: judges.open });
  const reminded = await countOf(run, "message_remind_run");
  const speeds = await countOf(run, "reply_speed_run");
  log.info(
    `[message-minute] reports confirmed ${reports.confirmed} cleared ${reports.cleared} staff ${reports.staff} pending ${reports.pending} unchanged ${reports.unchanged}; reminded ${reminded}; reply speeds ${speeds}`,
  );
  await caseMinuteWork(run, judges.leaseEndsAt);
}
