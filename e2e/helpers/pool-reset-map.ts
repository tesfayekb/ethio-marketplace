/**
 * DEC-099 / INC-380 — THE POOL RESET MAP (pure data, no imports).
 *
 * Every place per-account state can live is declared here exactly once:
 * RESET  — reapPoolAccount() returns it to what handle_new_user() leaves;
 * EXEMPT — attribution or history; it never changes what the next lease sees.
 *
 * The census rule for tables (src/test/pool-reset-map.test.ts applies it to
 * src/integrations/supabase/types.ts): a public table whose Row has a column
 * named user_id, profile_id, seller_id, viewer_id, actor_id, target_id, actor,
 * reviewer or *_by, OR whose Relationships hold a foreign key to profiles under
 * any column name (N1b-3a, INC-989: name_checks keyed by profile_id was missed).
 * A new table matching that rule fails the guard until it is placed here.
 */

export const POOL_RESET_TABLES = {
  listings: "seller_id rows deleted; photos, places, revisions, verdicts cascade",
  listing_revisions: "seller_id rows deleted (also cascade with listings)",
  seller_notices: "seller_id rows deleted (also cascade with listings) — L1b",
  profiles: "returned to handle_new_user() defaults",
  user_directory: "returned to handle_new_user() defaults",
  user_roles: "every role except the base user role removed; base role ensured",
  translator_languages: "every language assignment removed (INC-380)",
  impersonation_sessions: "open sessions naming the account as actor or target are ended",
  rate_limits: "rows keyed by the user id and by its listing ids deleted",
  rate_overrides: "user_id rows deleted (a test's lowered dial never outlives it)",
  contact_reveals: "viewer_id rows deleted; rows on the account's listings cascade",
  saved_listings:
    "user_id rows deleted (B19 M3 — a lease's saved ads never carry into a later lease)",
  saved_searches:
    "user_id rows deleted (cursor-s5-d — a lease's saved searches never carry into a later lease); their hits cascade",
  listing_reports:
    "reporter_id rows deleted (B19 M4 — a lease's own reports never carry into a later lease)",
  reveal_flags:
    "viewer_id rows deleted (B19 M5 — a day's sellers-cap flags never carry into a later lease)",
  name_checks:
    "profile_id rows deleted (N1b-3a, INC-989 — a held name never carries into a later lease)",
  alias_history: "user_id rows deleted (a pooled account's past names never block a later test)",
  seller_places: "user_id row deleted (a saved shop place never carries into a later lease)",
  legal_acceptances:
    "user_id rows deleted (a lease's legal acceptances never carry into a later lease; bundle 22 turn 1)",
  legal_notices:
    "user_id rows deleted (a lease's legal e-mails never carry into a later lease; bundle 22 turn 1)",
  listing_certifications:
    "user_id rows cascade with the seller's listings (a certification is always on the certifier's own ad; bundle 22 turn 4)",
  staff_cases:
    "person_id and reporter_id rows deleted, before the strikes they name (INC-1677: a refused ad of a leased account makes a strike and a case through the pipeline, and a case left open names the account in a later lease)",
  standing_limits:
    "person_id rows deleted, before the strikes (INC-1677: a leased account's refused ad ends in a limit, which no later lease may inherit)",
  account_actions:
    "person_id rows deleted (cursor-s2f1 — a stop of a leased account never carries into a later lease; its ban marks go with it)",
  standing_strikes:
    "person_id rows deleted (INC-1677: the ladder's strikes are written by the pipeline for an ad's seller or a message's sender, and a leased account's strike never carries into a later lease)",
} as const;

export const POOL_EXEMPT_TABLES = {
  messaging_prefs:
    "EXEMPT — user_id rows cascade with the account; the Seen switch is proven on scratch accounts, never a pooled one, so no lease inherits it (cursor-stage3-set1)",
  ai_model_prices:
    "EXEMPT — updated_by is attribution on a model price row; it goes null with the account (cursor-judges-net)",
  ai_providers:
    "EXEMPT — updated_by is attribution on a provider settings row; it goes null with the account (cursor-stage2-scr)",
  ai_provider_events:
    "EXEMPT — attribution history; actor_id goes null with the account (cursor-stage2-scr)",
  seller_usual_roles:
    "EXEMPT — user_id rows cascade with the account; the usual roles are proven on scratch accounts, never a pooled one, so no lease inherits them (cursor-stage2-scr)",
  seller_kind_history:
    "EXEMPT — user_id rows cascade with the account; the kind history is proven on scratch accounts, never a pooled one, so no lease inherits it (cursor-stage2-scr)",
  ai_calls: "EXEMPT — attribution history; actor_id goes null with the account",
  ai_features: "updated_by is attribution on a global switch row (D158)",
  attribute_import_revisions: "created_by is attribution on import history",
  audit_log: "actor_id is append-only audit history",
  category_import_revisions: "created_by is attribution on import history",
  conversation_parties:
    "EXEMPT — user_id rows cascade with the account (ON DELETE CASCADE); a pooled account is never deleted, so its conversation rows stay, and the messaging tests use scratch accounts, never a pooled one (cursor-stage3-b1)",
  conversations:
    "EXEMPT — buyer_id and seller_id rows cascade with the account (ON DELETE CASCADE); a pooled account is never deleted, so its conversations stay, and the messaging tests use scratch accounts, never a pooled one (cursor-stage3-b1)",
  country_root_order: "created_by is attribution on a catalogue row",
  message_mail_pace:
    "EXEMPT — user_id row cascades with the account; the messaging tests use scratch accounts, never a pooled one, so no lease inherits a pace (cursor-stage3-x1)",
  conversation_blocks:
    "EXEMPT — blocker_id and blocked_id rows cascade with the account; blocks are proven on scratch accounts, never a pooled one, so no lease inherits a block (cursor-stage3-x1)",
  seller_tools:
    "EXEMPT — user_id rows cascade with the account; Away mode and reply speed are proven on scratch accounts, never a pooled one, so no lease inherits them (cursor-stage3-x1)",
  saved_replies:
    "EXEMPT — user_id rows cascade with the account; saved texts are proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x1)",
  listing_questions:
    "EXEMPT — asker_id rows cascade with the account; questions are proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x1)",
  age_checks:
    "EXEMPT — person_id rows cascade with the account; the under-18 rule is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x2)",
  minor_pauses:
    "EXEMPT — person_id rows cascade with the account and with their check; a pause is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x2)",
  minor_appeals:
    "EXEMPT — rows cascade with their pause; a pause's appeal is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x2)",
  ai_decision_reviews:
    "EXEMPT — attribution; reviewer_id names the staff member who reviewed a decision, and no member's lease reads a review (cursor-stage3-x2)",
  conversation_openings:
    "EXEMPT — attribution; staff_id names the staff member who opened a conversation, and no member's lease reads the log (cursor-stage3-x2)",
  desk_answers:
    "EXEMPT — attribution; approved_by names the staff member who approved a desk's text (cursor-stage3-x2)",
  market_features:
    "EXEMPT — attribution; changed_by names the staff member who changed a market's feature (cursor-stage3-x2)",
  staff_case_letters:
    "EXEMPT — rows cascade with their case, and author_id goes null with the account; a case's letters are proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x2)",
  staff_case_addresses:
    "EXEMPT — rows cascade with their case, and confirmed_by goes null with the account; a case's address is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x2)",
  shops:
    "EXEMPT — owner_id rows cascade with the account; a shop is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x2)",
  shop_people:
    "EXEMPT — user_id rows cascade with the account and with the shop; a membership is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x2)",
  shop_activity_rows:
    "EXEMPT — rows cascade with the shop, and the people they name go null with the account; a shop's activity is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x2)",
  join_codes:
    "EXEMPT — user_id row cascades with the account; a join code is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x2)",
  telegram_links:
    "EXEMPT — user_id row cascades with the account; a link is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x3)",
  telegram_codes:
    "EXEMPT — user_id row cascades with the account; a code is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x3)",
  channel_objections:
    "EXEMPT — person_id row cascades with the account and set_by goes null with it; an objection is proven on scratch accounts, never a pooled one, so no lease inherits one (cursor-stage3-x3)",
  record_holds:
    "EXEMPT — set_by and released_by are attribution; a hold is proven on scratch rows, never a pooled account, so no lease inherits one (cursor-stage3-x3)",
  erasure_queue:
    "EXEMPT — person_id rows cascade with the account; the queue is proven on scratch accounts, never a pooled one, so no lease inherits a row (cursor-stage3-x3)",
  desk_notes:
    "EXEMPT — attribution; set_by names the staff member who wrote a note (cursor-stage3-x4)",
  desk_drafts:
    "EXEMPT — rows cascade with their case, and marked_by names the staff member who marked a draft; no member's lease reads a draft (cursor-stage3-x4)",
  desk_writer_levels:
    "EXEMPT — attribution; set_by names the staff member who set a level (cursor-stage3-x4)",
  entity_translations: "updated_by / approved_by are attribution",
  fx_hand_rates:
    "EXEMPT — attribution: a hand rate stays when its setter's account is reset (cursor-s5-a)",
  location_import_revisions: "created_by is attribution on import history",
  listing_photo_changes:
    "reviewed_by is attribution on a review; the account's own changes cascade with its listings (bundle 13 turn 10)",
  listing_photo_reviews:
    "decided_by is attribution on a photo's review; the account's own reviews cascade with its photos and listings (bundle 16 turn 4a)",
  listing_policy: "updated_by is attribution on the global renew setting row (bundle 16)",
  pause_switches: "changed_by is attribution on a global incident-pause row (cursor bundle C2a)",
  listing_packages:
    "created_by / updated_by are attribution on a global package row (turn P-1, created_by in P-1b)",
  level_overrides:
    "created_by / updated_by are attribution on a global level-override row (turn P-1b)",
  market_settings:
    "created_by / updated_by are attribution on a global market-settings row (turn P-1b)",
  markets: "changed_by is attribution on a market's registry row (cursor bundle C2b)",
  messages:
    "EXEMPT — sender_id is attribution on a message and goes null with the account (ON DELETE SET NULL); the rows go with their conversation, and the messaging tests use scratch accounts, never a pooled one (cursor-stage3-b1)",
  notices:
    "EXEMPT — user_id rows cascade with the account (ON DELETE CASCADE); a pooled account is never deleted, so its notices stay, and no test reads a pooled account's list (the notices tests use scratch users) (cursor-stage2-b10)",
  notice_outbox:
    "EXEMPT — user_id rows cascade with the account and with its notices; a pooled account's queue rows stay and nothing a lease reads is drawn from them (cursor-stage2-b10)",
  notice_seen:
    "EXEMPT — user_id rows cascade with the account; a last-read time on a pooled account stays and moves nothing a lease reads (cursor-stage2-b10)",
  screening_verdicts: "reviewer is attribution; the account's own verdicts cascade with listings",
  screening_words:
    "EXEMPT — attribution; retired_by goes null with the account, and no member's lease reads the list",
  screening_appeals:
    "appellant_id rows cascade with the account (ON DELETE CASCADE); the ad's appeals cascade with the ad",
  screening_readings:
    "marked_by is attribution on a person's mark; the rows cascade with their verdicts",
  screening_test_sets:
    "EXEMPT — attribution; created_by and run_requested_by name the staff who made a test set and asked for its run, and no member's lease reads a set (cursor-stage2-b7)",
  screening_test_runs:
    "EXEMPT — attribution; started_by names the staff whose ask opened a test run, and no member's lease reads a run (cursor-stage2-b7)",
  legal_versions:
    "created_by / published_by are attribution on version history; published scratch rows are never pooled (bundle 22 turn 1)",
  legal_settings: "updated_by is attribution on the global legal-facts row (bundle 22 turn 1)",
  package_prices:
    "created_by / updated_by are attribution on a global price row (turn P-1, created_by in P-1b)",
  legal_reviews:
    "reviewed_by is attribution on a legal review; scratch reviews go with their e2e- document (bundle 22 turn 20)",
  translation_style: "updated_by is attribution on a language's style guide (cursor-stage2-t2)",
  translation_terms: "updated_by is attribution on a glossary entry (cursor-stage2-t2)",
  translation_test_runs: "started_by is attribution on a language's test run (cursor-stage2-t4)",
  ui_translation_revisions: "changed_by is attribution on revision history",
  ui_translations: "updated_by / approved_by are attribution",
} as const;

/** Auth-side and storage state (not discoverable from types.ts). */
export const POOL_RESET_AUTH = {
  factors: "every MFA factor deleted",
  sessions: "every session revoked (global logout)",
  metadata: "user_metadata and app_metadata replaced with the fresh-account values",
  password: "fresh random password per lease, kept in memory",
  email: "email re-set to the pool address and confirmed, clearing a pending change",
  ban: "ban_duration none",
} as const;

export const POOL_EXEMPT_AUTH = {
  identities: "pool accounts only hold the email identity; door/linking tests mint fresh",
  phone: "no auth phone door exists; contact phone lives in profiles (RESET)",
  storage_objects:
    "photo objects under <partition>/<user>/<listing>/ become unreachable once listing_photos cascade; no reader lists by prefix",
} as const;
