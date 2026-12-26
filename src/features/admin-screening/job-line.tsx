import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { fill } from "@/lib/fill";
import { useI18n, type MessageKey } from "@/i18n";
import { dateFormatter } from "@/lib/format";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { OUTCOME_KEY, PAUSE_KEY, type JobLine } from "@/lib/job-health";

import { NAME_JOB, resumeJob, useJobLine } from "./use-name-checks";
import { ADMIN_SCREENING_KEY } from "./screening-key";

/**
 * N1b-3c (INC-977) — THE SELLER-NAME RE-CHECK'S HEALTH, one line in Admin ›
 * Screening for staff who may call admin_job_health. It says the last
 * run and when; "the site did not answer" for a run sent over two minutes ago
 * that never arrived; the pause and its reason, with Resume for staff who may
 * call admin_job_resume (under the page's second factor); "Not set up yet" before
 * the Vault entries exist. A failed or out-of-shape read says so — never a
 * healthy line, never a count.
 *
 * Testids: `admin-job-line` (data-state = the line's kind, or `error`),
 * Resume `admin-job-resume`.
 *
 * INC-1627 — any job the door knows: `job` names it and `words` its title, its failed read and
 * its two Resume answers (the name re-check's by default); `next` draws the line's next step
 * after its sentence. With none of them the line is the seller-name re-check's, as it was.
 */
export interface JobLineWords {
  title: MessageKey;
  error: MessageKey;
  resumed: MessageKey;
  notPaused: MessageKey;
}

const NAME_JOB_WORDS: JobLineWords = {
  title: "admin.screening.job.title",
  error: "admin.screening.job.error",
  resumed: "admin.screening.job.resume.done",
  notPaused: "admin.screening.job.resume.notPaused",
};

export function JobHealthLine({
  mayView,
  mayResume,
  guard,
  onNotice,
  job = NAME_JOB,
  words = NAME_JOB_WORDS,
  next,
}: {
  mayView: boolean;
  mayResume: boolean;
  guard: GuardFn;
  onNotice: (key: MessageKey, tone: "ok" | "error") => void;
  job?: string;
  words?: JobLineWords;
  next?: (line: JobLine) => ReactNode;
}) {
  const { t, tv, language } = useI18n();
  const queryClient = useQueryClient();
  const health = useJobLine(mayView, job);
  const [busy, setBusy] = useState(false);

  if (!mayView || health.isLoading) return null;

  const when = (iso: string) => dateFormatter("dayTimeNumeric", language).format(new Date(iso));

  const sentence = (line: JobLine): string => {
    switch (line.kind) {
      case "paused":
        return tv("admin.screening.job.paused", {
          time: when(line.since),
          reason: t(PAUSE_KEY[line.reason]),
        });
      case "noAnswer":
        return tv("admin.screening.job.noAnswer", { time: when(line.sentAt) });
      case "notConfigured":
        return t("admin.screening.job.notConfigured");
      case "lastRun":
        return tv("admin.screening.job.lastRun", {
          outcome: t(OUTCOME_KEY[line.outcome]),
          time: when(line.at),
        });
    }
  };

  const resume = async () => {
    setBusy(true);
    let answer: "done" | "notPaused";
    try {
      answer = await guard(() => resumeJob(job));
    } catch (error) {
      setBusy(false);
      const abort = stepUpAbortKey(error);
      if (abort === null) return;
      noteFailure("[screening] resume failed", error);
      onNotice(abort ?? "common.error", "error");
      return;
    }
    setBusy(false);
    await refreshAfterWrite(queryClient, { queryKey: ADMIN_SCREENING_KEY });
    onNotice(answer === "done" ? words.resumed : words.notPaused, "ok");
  };

  const line = health.error === null && health.data !== undefined ? health.data : null;

  return (
    <div
      data-testid="admin-job-line"
      data-state={line === null ? "error" : line.kind}
      className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm"
    >
      <span className="font-medium">{t(words.title)}</span>
      {line === null ? (
        <FailureNotice
          error={health.error}
          testid="admin-job-line-error"
          size="line"
          subject={t(words.error)}
          onRetry={() => void health.refetch()}
        />
      ) : (
        <span className="min-w-0 break-words">{sentence(line)}</span>
      )}
      {line === null || next === undefined ? null : next(line)}
      {line?.kind === "paused" && mayResume ? (
        <Button
          type="button"
          variant="outline"
          size="touch"
          disabled={busy}
          data-testid="admin-job-resume"
          onClick={() => void resume()}
        >
          {t("admin.screening.job.action.resume")}
        </Button>
      ) : null}
    </div>
  );
}

export default JobHealthLine;
