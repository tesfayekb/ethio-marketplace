import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

/**
 * Lane LWORDS — the screening area's query-key root, on its own so a page that only reads a job's
 * line (the safety console's Models and languages page) does not load the screening queue's reader
 * and the posting service behind it. `use-screening.ts` re-exports it for its other readers.
 */
export const ADMIN_SCREENING_KEY = [AUTH_DERIVED_ROOT, "admin", "screening"] as const;
