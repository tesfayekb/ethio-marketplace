import { jobsHealthOf, type JobHealth } from "@/lib/job-health";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/**
 * L5 part 2 (INC-1407) — THE ONE READ of `admin_jobs_health`: its key and its query function, here
 * so the jobs table (src/features/admin-operations/jobs-query.ts) and the menu's mark
 * (src/features/admin/nav-alerts.ts) share one cached read without the menu carrying the
 * Operations page's code. The key sits under the operations key, so a write there re-reads it.
 */
export const JOBS_HEALTH_KEY = [AUTH_DERIVED_ROOT, "admin", "operations", "jobs"] as const;

export async function fetchJobsHealth(): Promise<JobHealth[]> {
  const { data, error } = await rpc("admin_jobs_health");
  if (error) throw readFailed(error);
  return jobsHealthOf(data);
}

/** Key, function and freshness (five minutes); the caller adds `enabled` and any `select`. */
export function jobsHealthQuery() {
  return {
    queryKey: JOBS_HEALTH_KEY,
    queryFn: fetchJobsHealth,
    staleTime: 5 * 60 * 1000,
  } as const;
}
