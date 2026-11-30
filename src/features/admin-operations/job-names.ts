import type { MessageKey } from "@/i18n";

/**
 * L5 Part B (D5) — each registered job's name, identifier → key. Read through `ownValue`; a job
 * this map does not hold shows its identifier as text.
 */
export const JOB_NAME_KEY: Readonly<Partial<Record<string, MessageKey>>> = {
  "ai-calls-prune": "admin.operations.jobs.name.ai_calls_prune",
  "catalog-find-sweep": "admin.operations.jobs.name.catalog_find_sweep",
  "error-reports-prune": "admin.operations.jobs.name.error_reports_prune",
  "feed-index-check": "admin.operations.jobs.name.feed_index_check",
  "job-runs-prune": "admin.operations.jobs.name.job_runs_prune",
  "listing-expiry-sweep": "admin.operations.jobs.name.listing_expiry_sweep",
  "name-check-catchup": "admin.screening.job.title",
  "name-folds-rebuild": "admin.operations.jobs.name.name_folds_rebuild",
  "rate-limits-prune": "admin.operations.jobs.name.rate_limits_prune",
  "seller-name-sweep": "admin.operations.jobs.name.seller_name_sweep",
  // Cursor C2b's job; its row arrives with C2b's merge.
  "storage-purge": "admin.operations.jobs.name.storage_purge",
};
