import type { NavAlertId } from "@/config/panels.types";
import { useQuery } from "@tanstack/react-query";
import { jobsHealthOptions } from "@/features/admin-operations/jobs-query";
import { readSessionLevel } from "@/features/auth/mfa/session-level";
import { permissionOf } from "@/features/permissions/use-may-call";
import { rpc } from "@/lib/supabase-door";
import { jobNeedsAttention, type JobHealth } from "@/lib/job-health";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

/** The menu mark's query key, under the admin legal key so a legal write re-reads it. */
export const LEGAL_REVIEW_OVERDUE_KEY = [
  AUTH_DERIVED_ROOT,
  "admin",
  "legal",
  "reviewOverdue",
] as const;

/** The permission the overdue-review door asks, the manifest's (INC-1281, DEC-484). */
const REVIEW_ASKS = permissionOf({ door: "legal_review_overdue" });

/** L5 (D6, D7) — the permission the jobs' health door asks; the mark is read only for its holder. */
const JOBS_ASK = permissionOf({ door: "admin_jobs_health" });

/** The mark's selection over the operations page's own read (one call, never a second). */
const anyNeedsAttention = (jobs: JobHealth[]): boolean => jobs.some(jobNeedsAttention);

/**
 * The admin menu's alerts: each is one server boolean (never a count); the server decides.
 * `legalReview` is read only for a caller holding the permission its door asks AND only when the held session is aal2
 * (DEC-461): at aal1 the question is not asked (`null`, never a "no alert" that outlives the factor —
 * its staleTime is 0, so the permission re-read after the factor asks it afresh). A level that could not be
 * read is unknown: the query fails and is retried.
 */
export function useNavAlerts(
  enabled: boolean,
  permissions: readonly string[],
): ReadonlySet<NavAlertId> {
  const legal = useQuery({
    queryKey: LEGAL_REVIEW_OVERDUE_KEY,
    enabled: enabled && (REVIEW_ASKS === null || permissions.includes(REVIEW_ASKS)),
    staleTime: (query) => (query.state.data === null ? 0 : 5 * 60 * 1000),
    queryFn: async () => {
      // INC-1291 — the level from the session's token (no database client in the menu's download);
      // a level that could not be read is the reader's typed failure.
      const level = await readSessionLevel();
      if (!level.ok) throw level.error;
      if (level.current !== "aal2") return null;
      const { data, error } = await rpc("legal_review_overdue");
      if (error) throw error;
      if (typeof data !== "boolean") throw new Error("legal_review_overdue: invalid answer");
      return data;
    },
  });
  // L5 (D7) — `jobsAttention`: any job late, sent but unanswered, or paused. A failed read stays a
  // failed query, drawn as the legal mark's failed read is (no mark is cached as an answer).
  const jobs = useQuery({
    ...jobsHealthOptions(enabled && (JOBS_ASK === null || permissions.includes(JOBS_ASK))),
    select: anyNeedsAttention,
  });
  const legalOn = legal.data === true;
  const jobsOn = jobs.data === true;
  if (legalOn && jobsOn) return BOTH;
  if (legalOn) return LEGAL_REVIEW;
  return jobsOn ? JOBS_ATTENTION : NONE;
}

const NONE: ReadonlySet<NavAlertId> = new Set();
const LEGAL_REVIEW: ReadonlySet<NavAlertId> = new Set(["legalReview"]);
const JOBS_ATTENTION: ReadonlySet<NavAlertId> = new Set(["jobsAttention"]);
const BOTH: ReadonlySet<NavAlertId> = new Set(["legalReview", "jobsAttention"]);
