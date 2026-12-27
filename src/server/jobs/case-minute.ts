import { taskDeadlineMs } from "@/server/ai/gateway";
import { caseReplyMailWork } from "@/server/desk/case-mail";
import { deskAssistWork } from "@/server/desk/assistant";
import { deskWriteWork } from "@/server/desk/writer";
import type { JobRun, MayClaim } from "@/server/jobs/job-core";
import { log } from "@/server/log";
import { ageCheckWork } from "@/server/age/age-run";

/**
 * Cursor stage 3 x2 (contracts 5, 7 and 11) — THE CASES' AND THE AGE RULE'S MINUTE WORK, run after the
 * messages' minute work under the same lease, in this order: the under-18 rule (the word check,
 * `minor_check`, `minor_appeal`), the desk assistant, the staff replies mailed to signed-out people,
 * the Help answer writer (cursor-stage3-x4).
 * A step that fails throws and fails the run; the work repeats next minute. The line is counts only.
 * Nothing is claimed once what is left of the run's lease is shorter than one call's deadline: a
 * claimed item whose call outlives the lease would be asked twice.
 */
export async function caseMinuteWork(
  run: JobRun,
  leaseEndsAt: number = Number.POSITIVE_INFINITY,
): Promise<void> {
  const mayClaim: MayClaim = (...tasks) =>
    leaseEndsAt - run.now() >= tasks.reduce((sum, task) => sum + taskDeadlineMs(task), 0);
  const age = await ageCheckWork(run.admin, mayClaim);
  const desk = await deskAssistWork(run.admin, mayClaim);
  const mails = await caseReplyMailWork(run.admin);
  const drafts = await deskWriteWork(run.admin, mayClaim);
  log.info(
    `[case-minute] words read ${age.read} found ${age.found} checks ${age.checks} appeals ${age.appeals}; cases sorted ${desk.sorted} answered ${desk.answered} failed ${desk.failed}; replies sent ${mails.sent} unsent ${mails.unsent}; drafts written ${drafts.written} handed ${drafts.handed} failed ${drafts.failed}`,
  );
}
