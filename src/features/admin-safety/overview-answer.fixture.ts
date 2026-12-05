/**
 * Stage 2 screens, part A — the overview door's answer in its own shape (admin_screening_overview,
 * supabase/migrations/20261204060400_…:106-137). Numbers plainly not real ones; no pass mark.
 */
export const OVERVIEW_ANSWER = {
  jobs_waiting: [{ stage: "rules", band: "under_1m", count: 3 }],
  jobs_failed: {
    count: 1,
    rows: [
      {
        job_id: "00000000-0000-4000-8000-000000000001",
        listing_id: "00000000-0000-4000-8000-000000000002",
        stage: "first",
        tries: 2,
        failure: "<b>provider timed out</b>",
        at: "2026-12-01T10:00:00Z",
      },
    ],
  },
  decided_1d: [{ decision: "pass", count: 4 }],
  decided_7d: [
    { decision: "hold", count: 2 },
    { decision: "pass", count: 9 },
  ],
  automatic_7d: 6,
  person_7d: 2,
  automatic_share_7d: 0.75,
  held: { count: 2, oldest_seconds: 7200 },
  appeals_for_person: { count: 0, oldest_seconds: null },
  blocked_1d: 1,
  switches: { site: false, markets: [{ country: "ZZ", on: true }] },
  pass_marks_set: false,
};
