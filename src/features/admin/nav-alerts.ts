import { useFailureKind, type FailureReading } from "@/components/shell/failure-reason";
import type { NavAlertId, NavAlertMark, NavAlertStates } from "@/config/panels.types";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { readSessionLevel } from "@/features/auth/mfa/session-level";
import { caseCountsQuery, type DeskCount } from "@/features/admin-inbox/case-counts";
import { doorAsks, permissionOf } from "@/features/permissions/use-may-call";
import { rpc } from "@/lib/supabase-door";
import { jobNeedsAttention, type JobHealth } from "@/lib/job-health";
import { jobsHealthQuery } from "@/lib/jobs-health-query";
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

/** The mark's selection over the jobs table's own read (one call, never a second). */
const anyNeedsAttention = (jobs: JobHealth[]): boolean => jobs.some(jobNeedsAttention);

/**
 * lovable-lx2 part 2a (decision G) — the letter desks' reader asks any one desk's permission; the
 * late-requests mark is read only for a person it admits.
 */
const CASES_ASK = doorAsks("admin_cases");

/** The mark's selection over the desks' counts (one read, the Support page's own). */
const anyOverdue = (desks: DeskCount[]): boolean => desks.some((desk) => desk.overdue > 0);

const asks = (permission: string | null, held: readonly string[]) =>
  permission === null || held.includes(permission);

/**
 * The admin menu's alerts: each is one server boolean (never a count); the server decides.
 * `legalReview` is read only for a caller holding the permission its door asks AND only when the held session is aal2
 * (DEC-461): at aal1 the question is not asked (`null`, never a "no alert" that outlives the factor —
 * its staleTime is 0, so the permission re-read after the factor asks it afresh). A level that could not be
 * read is unknown: the query fails and is retried.
 */
export function useNavAlerts(enabled: boolean, permissions: readonly string[]): NavAlertStates {
  const legal = useQuery({
    queryKey: LEGAL_REVIEW_OVERDUE_KEY,
    enabled: enabled && asks(REVIEW_ASKS, permissions),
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
  // L5 (D7) — `jobsAttention`: any job late, sent but unanswered, or paused; the same key and
  // function as the jobs table, so one read serves both.
  const jobs = useQuery({
    ...jobsHealthQuery(),
    enabled: enabled && asks(JOBS_ASK, permissions),
    select: anyNeedsAttention,
  });
  // lovable-lx2 part 2a — `casesOverdue`: a request of any desk the caller may see is late.
  const cases = useQuery({
    ...caseCountsQuery(),
    enabled: enabled && CASES_ASK.some((one) => permissions.includes(one)),
    select: anyOverdue,
  });
  // INC-1407 — a failed read is read as the failure notice reads it (at once, again once the
  // reader arrives), so its marker carries the notice's reason.
  const legalReading = useFailureKind(legal.error);
  const jobsReading = useFailureKind(jobs.error);
  const casesReading = useFailureKind(cases.error);
  const legalMark = markOf(legal, legalReading);
  const jobsMark = markOf(jobs, jobsReading);
  const casesMark = markOf(cases, casesReading);
  if (legalMark === null && jobsMark === null && casesMark === null) return NONE;
  const marks = new Map<NavAlertId, NavAlertMark>();
  if (legalMark !== null) marks.set("legalReview", legalMark);
  if (jobsMark !== null) marks.set("jobsAttention", jobsMark);
  if (casesMark !== null) marks.set("casesOverdue", casesMark);
  return marks;
}

const RAISED: NavAlertMark = { state: "raised" };

/**
 * INC-1407 — a read's mark: a failed query is `failed` with its reader's class (never absent,
 * never raised); `true` is raised; `false`, `null` (not asked at aal1) or a query not enabled is
 * absent. While a retry runs after a failure the query stays in error, so the failed mark stands.
 */
function markOf(
  query: UseQueryResult<boolean | null>,
  reading: FailureReading,
): NavAlertMark | null {
  if (query.isError)
    return { state: "failed", reason: reading.kind, diagnostic: reading.diagnostic };
  return query.data === true ? RAISED : null;
}

const NONE: NavAlertStates = new Map();
