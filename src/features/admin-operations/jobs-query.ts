import { queryOptions, useQuery } from "@tanstack/react-query";

import { jobsHealthQuery } from "@/lib/jobs-health-query";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/**
 * L5 Part B (D6) — the jobs table's read of `admin_jobs_health` (services:view): the menu's mark
 * shares its key and its query function (src/lib/jobs-health-query.ts), so one read serves both.
 * Retry and Resume read it again.
 */
export { JOBS_HEALTH_KEY } from "@/lib/jobs-health-query";

export function jobsHealthOptions(enabled: boolean) {
  return queryOptions({ ...jobsHealthQuery(), enabled });
}

export function useJobsHealth(enabled: boolean) {
  return useQuery(jobsHealthOptions(enabled));
}

export type ResumeAnswer = "done" | "notPaused";

/** `admin_job_resume` (services:manage → step-up). A refusal is thrown as the door raised it. */
export async function resumeJob(job: string): Promise<ResumeAnswer> {
  const { data, error } = await rpc("admin_job_resume", { p_job: job });
  if (error) throw readFailed(error);
  const answer = data as { ok?: unknown; reason?: unknown } | null;
  if (answer?.ok === true) return "done";
  if (answer?.ok === false && answer.reason === "notPaused") return "notPaused";
  throw new ReaderError({ class: "malformed", message: "admin_job_resume: out of shape" });
}
