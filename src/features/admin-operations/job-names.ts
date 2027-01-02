import type { MessageKey } from "@/i18n";

/**
 * L5 Part B (D5) — each registered job's name, identifier → key. Read through `ownValue`; a job
 * this map does not hold shows its identifier as text; job-names.census.test.ts fails on a
 * registered job with no name here.
 */
export const JOB_NAME_KEY: Readonly<Partial<Record<string, MessageKey>>> = {
  "ad-translation-run": "admin.operations.jobs.name.ad_translation_run",
  "ai-credit-review": "admin.operations.jobs.name.ai_credit_review",
  "ai-calls-prune": "admin.operations.jobs.name.ai_calls_prune",
  "case-close": "admin.operations.jobs.name.case_close",
  "cases-prune": "admin.operations.jobs.name.cases_prune",
  "catalog-find-sweep": "admin.operations.jobs.name.catalog_find_sweep",
  "channel-posts": "admin.operations.jobs.name.channel_posts",
  "conversations-erase": "admin.operations.jobs.name.conversations_erase",
  "desk-learn": "admin.operations.jobs.name.desk_learn",
  "error-reports-prune": "admin.operations.jobs.name.error_reports_prune",
  "facet-sizes": "admin.operations.jobs.name.facet_sizes",
  "feed-index-check": "admin.operations.jobs.name.feed_index_check",
  "find-refresh": "admin.operations.jobs.name.find_refresh",
  "fx-apply": "admin.operations.jobs.name.fx_apply",
  "fx-fetch": "admin.operations.jobs.name.fx_fetch",
  "job-runs-prune": "admin.operations.jobs.name.job_runs_prune",
  "listing-expiry-sweep": "admin.operations.jobs.name.listing_expiry_sweep",
  "minor-close": "admin.operations.jobs.name.minor_close",
  "name-check-catchup": "admin.screening.job.title",
  "name-folds-rebuild": "admin.operations.jobs.name.name_folds_rebuild",
  "notice-send": "admin.operations.jobs.name.notice_send",
  "notices-prune": "admin.operations.jobs.name.notices_prune",
  "rate-limits-prune": "admin.operations.jobs.name.rate_limits_prune",
  "screening-run": "admin.operations.jobs.name.screening_run",
  "screening-test-run": "admin.operations.jobs.name.screening_test_run",
  "saved-match": "admin.operations.jobs.name.saved_match",
  "saved-news": "admin.operations.jobs.name.saved_news",
  "search-terms": "admin.operations.jobs.name.search_terms",
  "search-words": "admin.operations.jobs.name.search_words",
  "seller-away-return": "admin.operations.jobs.name.seller_away_return",
  "seller-name-sweep": "admin.operations.jobs.name.seller_name_sweep",
  // Cursor C2b's job; its row arrives with C2b's merge.
  "storage-purge": "admin.operations.jobs.name.storage_purge",
  "suspension-end": "admin.operations.jobs.name.suspension_end",
  "telegram-send": "admin.operations.jobs.name.telegram_send",
};
