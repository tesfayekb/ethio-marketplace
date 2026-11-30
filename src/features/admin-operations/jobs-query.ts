import { queryOptions, useQuery } from "@tanstack/react-query";

import { jobsHealthOf, type JobHealth } from "@/lib/job-health";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

import { OPERATIONS_KEY } from "./pauses-service";

/**
 * L5 Part B (D6) — ONE READ of `admin_jobs_health` (services:view): the jobs table and the admin
 * menu's mark observe this same query; the mark is a selection over it, never a second call. Five
 * minutes fresh, as the legal mark; Retry and Resume read it again.
 */
export const JOBS_HEALTH_KEY = [...OPERATIONS_KEY, "jobs"] as const;

export async function fetchJobsHealth(): Promise<JobHealth[]> {
  const { data, error } = await rpc("admin_jobs_health");
  if (error) throw readFailed(error);
  return jobsHealthOf(data);
}

export function jobsHealthOptions(enabled: boolean) {
  return queryOptions({
    queryKey: JOBS_HEALTH_KEY,
    queryFn: fetchJobsHealth,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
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
