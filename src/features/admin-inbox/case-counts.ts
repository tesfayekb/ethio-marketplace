import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/**
 * lovable-lx2 part 2a — THE ONE READ of `admin_case_counts`: its key and its query function, here
 * (in the form of src/lib/jobs-health-query.ts) so the Support page's desks and the menu's mark
 * (src/features/admin/nav-alerts.ts) share one cached read without the menu carrying the Inbox's
 * service. The door answers a row for each desk the caller may see, in their countries: how many
 * requests wait, how many are due within a day and how many are late. No case's words.
 */
export type DeskCount = Readonly<{ desk: string; open: number; dueToday: number; overdue: number }>;

export const INBOX_KEY = [AUTH_DERIVED_ROOT, "admin", "inbox"] as const;
export const CASE_COUNTS_KEY = [...INBOX_KEY, "counts"] as const;

const DOOR = "admin_case_counts";
const malformed = () =>
  new ReaderError({ class: "malformed", message: `${DOOR}: answer out of shape` });

function count(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw malformed();
  return value;
}

export function caseCountsOf(raw: unknown): DeskCount[] {
  if (!Array.isArray(raw)) throw malformed();
  return raw.map((item: unknown) => {
    if (item === null || typeof item !== "object" || Array.isArray(item)) throw malformed();
    const row = item as Record<string, unknown>;
    const desk = row["desk"];
    if (typeof desk !== "string" || desk === "") throw malformed();
    return {
      desk,
      open: count(row["open"]),
      dueToday: count(row["due_today"]),
      overdue: count(row["overdue"]),
    };
  });
}

export async function fetchCaseCounts(): Promise<DeskCount[]> {
  const { data, error } = await rpc(DOOR);
  if (error) throw readFailed(error);
  return caseCountsOf(data);
}

/** Key, function and freshness (one minute); the caller adds `enabled` and any `select`. */
export function caseCountsQuery() {
  return { queryKey: CASE_COUNTS_KEY, queryFn: fetchCaseCounts, staleTime: 60 * 1000 } as const;
}
