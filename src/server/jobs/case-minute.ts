import { caseReplyMailWork } from "@/server/desk/case-mail";
import { deskAssistWork } from "@/server/desk/assistant";
import type { JobRun } from "@/server/jobs/job-core";
import { log } from "@/server/log";
import { ageCheckWork } from "@/server/age/age-run";

/**
 * Cursor stage 3 x2 (contracts 5, 7 and 11) — THE CASES' AND THE AGE RULE'S MINUTE WORK, run after the
 * messages' minute work under the same lease, in this order: the under-18 rule (the word check,
 * `minor_check`, `minor_appeal`), the desk assistant, the staff replies mailed to signed-out people.
 * A step that fails throws and fails the run; the work repeats next minute. The line is counts only.
 */
export async function caseMinuteWork(run: JobRun): Promise<void> {
  const age = await ageCheckWork(run.admin);
  const desk = await deskAssistWork(run.admin);
  const mails = await caseReplyMailWork(run.admin);
  log.info(
    `[case-minute] words read ${age.read} found ${age.found} checks ${age.checks} appeals ${age.appeals}; cases sorted ${desk.sorted} answered ${desk.answered} failed ${desk.failed}; replies sent ${mails.sent} unsent ${mails.unsent}`,
  );
}
