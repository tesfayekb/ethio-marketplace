# Local backend proof (non-gating)

- Commit: `d216116c69c83431728fcee5daaffa1274cc6b9d`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51605678420

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 86 | applied 743/743 | 0 | 0 | 0 | 0 | 0 |
| email | 252 | 96 | applied 743/743 | 6 | 0 | 0 | 0 | 6 |
| webkit | 958 | 88 | applied 743/743 | 90 | 0 | 0 | 24 | 114 |
| 1 | 933 | 102 | applied 743/743 | 278 | 0 | 0 | 138 | 416 |
| 2 | 751 | 85 | applied 743/743 | 125 | 0 | 0 | 13 | 138 |
| 3 | 910 | 110 | applied 743/743 | 102 | 0 | 0 | 18 | 120 |
| 4 | 743 | 87 | applied 743/743 | 229 | 0 | 0 | 27 | 256 |
| 5 | 932 | 101 | applied 743/743 | 166 | 8 | 0 | 8 | 182 |
| 6 | 869 | 105 | applied 743/743 | 296 | 4 | 0 | 8 | 308 |
| 7 | 701 | 86 | applied 743/743 | 178 | 0 | 0 | 60 | 238 |
| 8 | 799 | 98 | applied 743/743 | 143 | 0 | 0 | 3 | 146 |
| 9 | 824 | 100 | applied 743/743 | 150 | 4 | 0 | 38 | 192 |
| 10 | 694 | 74 | applied 743/743 | 169 | 0 | 0 | 15 | 184 |
| 11 | 965 | 114 | applied 743/743 | 200 | 2 | 0 | 0 | 202 |
| 12 | 992 | 110 | applied 743/743 | 168 | 2 | 0 | 2 | 172 |
| 13 | 811 | 88 | applied 743/743 | 223 | 0 | 0 | 11 | 234 |
| 14 | 730 | 71 | applied 743/743 | 166 | 0 | 0 | 4 | 170 |
| 15 | 787 | 89 | applied 743/743 | 199 | 0 | 0 | 13 | 212 |
| 16 | 899 | 111 | applied 743/743 | 234 | 0 | 0 | 53 | 287 |
| repeat | 1116 | 70 | applied 743/743 | 322 | 16 | 0 | 2 | 340 |
| TOTAL | — | — | — | 3444 | 36 | 0 | 437 | 3917 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1116 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-monetisation.spec.ts (17 tests); Not repeated: e2e/admin-services.spec.ts (23 tests); Not repeated: e2e/admin-translations-console.spec.ts (24 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/shops-deny.spec.ts (2 tests); Not repeated: e2e/shops.spec.ts (3 tests); Not repeated: e2e/staff-inbox.spec.ts (5 tests); Not repeated: e2e/staff-read-conversations.spec.ts (4 tests); Not repeated: e2e/account-saved.spec.ts (2 tests); Not repeated: e2e/ad-page-doors.spec.ts (15 tests); Not repeated: e2e/ad-page-layout.spec.ts (1 tests); Not repeated: e2e/ad-page.spec.ts (41 tests); Not repeated: e2e/ad-translation-counts.spec.ts (7 tests); Not repeated: e2e/ad-translation-jobs.spec.ts (8 tests); Not repeated: e2e/admin-ai-calls.spec.ts (1 tests); Not repeated: e2e/admin-attributes-import.spec.ts (20 tests); Not repeated: e2e/admin-attributes-library.spec.ts (21 tests); Not repeated: e2e/admin-attributes-links.spec.ts (17 tests); Not repeated: e2e/admin-attributes-safety.spec.ts (9 tests); Not repeated: e2e/admin-audit.spec.ts (9 tests); Not repeated: e2e/admin-categories-console.spec.ts (17 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (26 tests); Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-errors.spec.ts (2 tests); Not repeated: e2e/admin-guides.spec.ts (12 tests); Not repeated: e2e/admin-listings-detail.spec.ts (2 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-roles.spec.ts (16 tests); Not repeated: e2e/admin-screening-reject.spec.ts (5 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-shell.spec.ts (6 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-translations-governance.spec.ts (16 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/app-worker.spec.ts (4 tests); Not repeated: e2e/auth-callback.spec.ts (4 tests); Not repeated: e2e/auth-caller-gates.spec.ts (4 tests); Not repeated: e2e/auth-reset.spec.ts (7 tests); Not repeated: e2e/auth-signin-errors.spec.ts (6 tests); Not repeated: e2e/auth-signout.spec.ts (23 tests); Not repeated: e2e/breadcrumbs.spec.ts (3 tests); Not repeated: e2e/category-image-routes.spec.ts (6 tests); Not repeated: e2e/category-nav.spec.ts (5 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dark-cards.spec.ts (2 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/door-refusals.spec.ts (7 tests); Not repeated: e2e/error-reports.spec.ts (2 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (10 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Not repeated: e2e/feed-bench-path.spec.ts (1 tests); Not repeated: e2e/feed-index.spec.ts (15 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/find.spec.ts (10 tests); Not repeated: e2e/fonts.spec.ts (1 tests); Not repeated: e2e/house-style.spec.ts (9 tests); Not repeated: e2e/i18n-bundle.spec.ts (3 tests); Not repeated: e2e/i18n-coverage.spec.ts (7 tests); Not repeated: e2e/i18n-layers.spec.ts (3 tests); Not repeated: e2e/i18n-sign-in-language.spec.ts (6 tests); Not repeated: e2e/layout.spec.ts (5 tests); Not repeated: e2e/legal-certify.spec.ts (25 tests); Not repeated: e2e/legal-doors.spec.ts (17 tests); Not repeated: e2e/legal-pages.spec.ts (7 tests); Not repeated: e2e/locale-format.spec.ts (1 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/mail-sender.spec.ts (5 tests); Not repeated: e2e/menu-rows.spec.ts (3 tests); Not repeated: e2e/messages-safety.spec.ts (10 tests); Not repeated: e2e/mfa-stepup.spec.ts (13 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (18 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-screening.spec.ts (7 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/notice-control.spec.ts (7 tests); Not repeated: e2e/notifications-core.spec.ts (10 tests); Not repeated: e2e/offline.spec.ts (1 tests); Not repeated: e2e/on-demand-failure.spec.ts (1 tests); Not repeated: e2e/one-line-slots-admin.spec.ts (10 tests); Not repeated: e2e/one-line-slots.spec.ts (5 tests); Not repeated: e2e/overlay-shift.spec.ts (3 tests); Not repeated: e2e/overlays.spec.ts (4 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/permissions-move.spec.ts (3 tests); Not repeated: e2e/phone-frame.spec.ts (14 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-finder.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-recent.spec.ts (1 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-session.spec.ts (2 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-units.spec.ts (2 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (9 tests); Not repeated: e2e/posting-routes-dials.spec.ts (7 tests); Not repeated: e2e/posting-routes-identity.spec.ts (2 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/primitives-law.spec.ts (12 tests); Not repeated: e2e/rail-first-paint.spec.ts (2 tests); Not repeated: e2e/rbac.spec.ts (3 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-shell.spec.ts (40 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/screening-judge.spec.ts (12 tests); Not repeated: e2e/screening-photos.spec.ts (4 tests); Not repeated: e2e/screening-pipeline.spec.ts (23 tests); Not repeated: e2e/screening-readings.spec.ts (7 tests); Not repeated: e2e/screening-test-sets.spec.ts (3 tests); Not repeated: e2e/screening-words.spec.ts (4 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/settings.spec.ts (16 tests); Not repeated: e2e/shell-bands.spec.ts (8 tests); Not repeated: e2e/shell-table-law.spec.ts (1 tests); Not repeated: e2e/smoke-auth-i18n.spec.ts (1 tests); Not repeated: e2e/staff-gate.spec.ts (3 tests); Not repeated: e2e/submenu-look.spec.ts (6 tests); Not repeated: e2e/submenu-touch.spec.ts (4 tests); Not repeated: e2e/submenu.spec.ts (7 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/user-guides.spec.ts (10 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat by id: e2e/admin-services.spec.ts — SV-4 (1 of 24 tests, the ids on lines this push changed); Repeat by id: e2e/shops-deny.spec.ts — SHN-1, SHN-2 (2 of 4 tests, the ids on lines this push changed); Repeat cost: weights from run 51560562547 (2026-12-24), docs/tracking/branches/lovable/next/lane-weights.json at evidence dbc3a1a90 (run 51560562547; 0 of 61 files unread); mean 6.4 s a repeated test, 552.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 4 test-project measures at the weights' median 2.9 s (e2e/shops-deny.spec.ts); Repeat: each 2 on both projects; 1781 tests selected, 86 repeated; budget 1106 s at 6.4 s a test; directly changed: 10 of 19 repeated; importers of a changed helper: 2 of 138; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 13, webkit 12, 1 15, 2 11, 3 16, 4 12, 5 14, 6 15, 7 11, 8 14, 9 14, 10 9, 11 17, 12 16, 13 12, 14 9, 15 12, 16 16, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 159 files, weights from run 51560562547 (2026-12-24), docs/tracking/branches/lovable/next/lane-weights.json at evidence dbc3a1a90 (run 51560562547; 0 of 61 files unread); mean 1104 s, largest 1106 s (+0 %); alone: none; unweighed (median 39 s): shops-deny.spec.ts, shops.spec.ts, staff-inbox.spec.ts, staff-read-conversations.spec.ts; repeat budget 1106 s; planned/test seconds: 1 1104/727, 2 1104/549, 3 1105/669, 4 1105/532, 5 1105/714, 6 1105/651, 7 1103/508, 8 1103/568, 9 1105/598, 10 1104/507, 11 1106/730, 12 1105/745, 13 1106/593, 14 1103/551, 15 1103/571, 16 1105/665
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51605678420-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51605678420-local-webkit
  - 1: [e2e:teardown] deleted 45 user(s) owned by process 51605678420-local-1
  - 2: [e2e:teardown] deleted 25 user(s) owned by process 51605678420-local-2
  - 3: [e2e:teardown] deleted 21 user(s) owned by process 51605678420-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 51605678420-local-4
  - 5: [e2e:teardown] deleted 73 user(s) owned by process 51605678420-local-5
  - 6: [e2e:teardown] deleted 145 user(s) owned by process 51605678420-local-6
  - 7: [e2e:teardown] deleted 91 user(s) owned by process 51605678420-local-7
  - 8: [e2e:teardown] deleted 29 user(s) owned by process 51605678420-local-8
  - 9: [e2e:teardown] deleted 45 user(s) owned by process 51605678420-local-9
  - 10: [e2e:teardown] deleted 31 user(s) owned by process 51605678420-local-10
  - 11: [e2e:teardown] deleted 47 user(s) owned by process 51605678420-local-11
  - 12: [e2e:teardown] deleted 81 user(s) owned by process 51605678420-local-12
  - 13: [e2e:teardown] deleted 21 user(s) owned by process 51605678420-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 51605678420-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 51605678420-local-15
  - 16: [e2e:teardown] deleted 19 user(s) owned by process 51605678420-local-16
  - repeat: [e2e:teardown] deleted 294 user(s) owned by process 51605678420-local-repeat
- Working copy:
- skipped 20260922120000: never applied on hosted (INC-266); 20260922121913 restates it
- patched 20260830091427 (10d1e2493220 -> ec49d56298cd): the service_role proof checks each table by oid
- patched 20260830091455 (ad9ad9937fb4 -> b84ca0b721a1): the service_role census checks each table by oid
- patched 20260924084437 (e04f82beab8f -> 29f7e1b761d4): PROOF 5 reports the size instead of refusing
- patched 20261029073342 (3dd11fa31551 -> 4287abad5fa3): CL-3's ahead check reads the clock just before the call (INC-1028, DEC-316)
- fixture 00000000000001: hosted defaults: no browser-role default grants; the platform's RLS event trigger (needed by 20260911223744 and by every table created without its own ENABLE ROW LEVEL SECURITY)
- fixture 20260809010129: four accounts: the bootstrap account by its landed e-mail and id, and three plain ones ([e-mail]); the auth server's text columns '' (INC-808)
- fixture 20260917112955: the currencies of ET, US, GB, DE, KE and CA (ISO 4217), which no migration sets
- fixture 20260921092129: a 'voltage' definition with the three digit-led values the proof names
- fixture 20260927045939: home country ET for the three plain accounts
- fixture 20260929201600: the sub-city Bole under Addis Ababa
- Parity:
RLS on 164 of 164 public tables
Default grants in public: postgres | f | {postgres=X/postgres}; postgres | r | {postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}; postgres | S | {postgres=rwU/postgres,service_role=rwU/postgres}; supabase_admin | f | {postgres=X/supabase_admin,anon=X/supabase_admin,authenticated=X/supabase_admin,service_role=X/supabase_admin}; supabase_admin | r | {postgres=arwdDxtm/supabase_admin,anon=arwdDxtm/supabase_admin,authenticated=arwdDxtm/supabase_admin,service_role=arwdDxtm/supabase_admin}; supabase_admin | S | {postgres=rwU/supabase_admin,anon=rwU/supabase_admin,authenticated=rwU/supabase_admin,service_role=rwU/supabase_admin}
- Status:
certutil: present
Status variables: ANON_KEY, API_URL, DB_URL, GRAPHQL_URL, INBUCKET_URL, JWT_SECRET, MAILPIT_URL, PUBLISHABLE_KEY, REST_URL, S3_PROTOCOL_ACCESS_KEY_ID, S3_PROTOCOL_ACCESS_KEY_SECRET, S3_PROTOCOL_REGION, SECRET_KEY, SERVICE_ROLE_KEY, STORAGE_S3_URL
Keys used: ANON_KEY, SERVICE_ROLE_KEY
API: https://127.0.0.1:31321 (per-run certificate authority)
Database container: supabase_db_ethio-ci-local
pg_cron: available 1.6.4; cron.launch_active_jobs settings: 1
Restored (cron.launch_active_jobs, autovacuum, scheduler sessions): on on 1
lane seed: screening-gates.sql applied
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

## Lane smoke
- Step failure:
Step database-security-lints: outcome failure
  custom_role_holds_reserved ERROR 0
  filter_rank_on_unfilterable_type ERROR 0
  function_search_path_mutable WARN 3
  ::warning::function_search_path_mutable 3 is above its baseline 0
  impersonation_reach ERROR 0
  member_role_overreach ERROR 0
  permission_held_not_live ERROR 0
  rls_disabled_in_public ERROR 0
  security_definer_view ERROR 0
  table_writable_by_client WARN 0
  translation_ai_mark_writers ERROR 4
  ::error::translation_ai_mark_writers 4 is above its baseline 0
  public surface: 0 unlisted anon functions; 0 stale lines
- No JSON results; smoke skipped

## Lane 5
- Step failure:
Step smoke: outcome failure
  
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone / mobile-360 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-2 a question answered privately is a message to the asker and is never public / mobile-360 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-3 the public read pages two questions with one time without a gap or a repeat / mobile-360 — Error: [e2e:msg] the public read: not an object: null
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / QTA-1 the seller reads a waiting question and another seller does not / mobile-360 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone / desktop-1280 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-2 a question answered privately is a message to the asker and is never public / desktop-1280 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-3 the public read pages two questions with one time without a gap or a repeat / desktop-1280 — Error: [e2e:msg] the public read: not an object: null
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / QTA-1 the seller reads a waiting question and another seller does not / desktop-1280 — Error: [e2e:door] the question: the call failed: listingNotAvailable

## Lane 6
- Step failure:
Step smoke: outcome failure
  
- ad-translation-jobs.spec.ts / AD TRANSLATION JOBS — the queue and its two doors (stage 2, b8) / the doors are closed, and the exceptions door's rows / ATJ-7 the exceptions door answers every key of a held row and of an appeal row, the appeal row's `title` the ad's own / mobile-360 — Error: ATJ-7: the appeal row's keys
- ad-translation-jobs.spec.ts / AD TRANSLATION JOBS — the queue and its two doors (stage 2, b8) / the doors are closed, and the exceptions door's rows / ATJ-7 the exceptions door answers every key of a held row and of an appeal row, the appeal row's `title` the ad's own / desktop-1280 — Error: ATJ-7: the appeal row's keys
- screening-pipeline.spec.ts / SCREENING PIPELINE — the base (stage 2, part 1) / SCD-9 the ask for a person: refused until the second AI has upheld, then one level-2 row; a person's upheld and overturned each close it once / mobile-360 — Error: expect(received).toEqual(expected) // deep equality
- screening-pipeline.spec.ts / SCREENING PIPELINE — the base (stage 2, part 1) / SCD-9 the ask for a person: refused until the second AI has upheld, then one level-2 row; a person's upheld and overturned each close it once / desktop-1280 — Error: expect(received).toEqual(expected) // deep equality

## Lane 9
- Step failure:
Step smoke: outcome failure
  
- admin-screening.spec.ts / ADMIN SCREENING / SC-17 a reviewer without a second factor reads the facts and reveals a shown number, logged once (D129) / mobile-360 — Error: expect(received).toEqual(expected) // deep equality
- admin-screening.spec.ts / ADMIN SCREENING / SC-9 Show number: a reviewer with a fresh second factor gets the number, and one audit row names the channel and never the number / mobile-360 — Error: expect(received).toEqual(expected) // deep equality
- admin-screening.spec.ts / ADMIN SCREENING / SC-17 a reviewer without a second factor reads the facts and reveals a shown number, logged once (D129) / desktop-1280 — Error: expect(received).toEqual(expected) // deep equality
- admin-screening.spec.ts / ADMIN SCREENING / SC-9 Show number: a reviewer with a fresh second factor gets the number, and one audit row names the channel and never the number / desktop-1280 — Error: expect(received).toEqual(expected) // deep equality

## Lane 11
- Step failure:
Step smoke: outcome failure
  
- messages-safety.spec.ts / MESSAGES — the ladder, the block, the end and the report (stage 3, x1) / RPM-1 a minor report opens a staff case, and neither person's standing or conversation changes / mobile-360 — Error: RPM-1: a case open for staff at once, with no note
- messages-safety.spec.ts / MESSAGES — the ladder, the block, the end and the report (stage 3, x1) / RPM-1 a minor report opens a staff case, and neither person's standing or conversation changes / desktop-1280 — Error: RPM-1: a case open for staff at once, with no note

## Lane 12
- Step failure:
Step smoke: outcome failure
  
- admin-services.spec.ts / AI AND SAFETY — the Stage 2 screens at their real doors / ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer / mobile-360 — Error: expect(locator).toHaveText(expected) failed
- admin-services.spec.ts / AI AND SAFETY — the Stage 2 screens at their real doors / ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer / desktop-1280 — Error: expect(locator).toHaveText(expected) failed

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone / mobile-360 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-2 a question answered privately is a message to the asker and is never public / mobile-360 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-3 the public read pages two questions with one time without a gap or a repeat / mobile-360 — Error: [e2e:msg] the public read: not an object: null
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / QTA-1 the seller reads a waiting question and another seller does not / mobile-360 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone / mobile-360 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-2 a question answered privately is a message to the asker and is never public / mobile-360 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-3 the public read pages two questions with one time without a gap or a repeat / mobile-360 — Error: [e2e:msg] the public read: not an object: null
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / QTA-1 the seller reads a waiting question and another seller does not / mobile-360 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone / desktop-1280 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-2 a question answered privately is a message to the asker and is never public / desktop-1280 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-3 the public read pages two questions with one time without a gap or a repeat / desktop-1280 — Error: [e2e:msg] the public read: not an object: null
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / QTA-1 the seller reads a waiting question and another seller does not / desktop-1280 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone / desktop-1280 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-2 a question answered privately is a message to the asker and is never public / desktop-1280 — Error: [e2e:door] the question: the call failed: listingNotAvailable
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / MQS-3 the public read pages two questions with one time without a gap or a repeat / desktop-1280 — Error: [e2e:msg] the public read: not an object: null
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / QTA-1 the seller reads a waiting question and another seller does not / desktop-1280 — Error: [e2e:door] the question: the call failed: listingNotAvailable

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
