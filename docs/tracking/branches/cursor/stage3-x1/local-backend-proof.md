# Local backend proof (non-gating)

- Commit: `7537454eaa2323190e3fa173e660f7a326f0bbac`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50616762835

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 529 | 80 | applied 703/703 | 67 | 0 | 0 | 21 | 88 |
| email | 190 | 80 | applied 703/703 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1174 | 105 | applied 703/703 | 90 | 0 | 0 | 24 | 114 |
| 1 | 764 | 79 | applied 703/703 | 226 | 0 | 0 | 78 | 304 |
| 2 | 887 | 103 | applied 703/703 | 169 | 0 | 0 | 21 | 190 |
| 3 | 729 | 80 | applied 703/703 | 125 | 0 | 0 | 23 | 148 |
| 4 | 772 | 76 | applied 703/703 | 172 | 0 | 0 | 16 | 188 |
| 5 | 812 | 88 | applied 703/703 | 153 | 0 | 0 | 20 | 173 |
| 6 | 868 | 103 | applied 703/703 | 129 | 0 | 0 | 5 | 134 |
| 7 | 724 | 76 | applied 703/703 | 200 | 2 | 0 | 50 | 252 |
| 8 | 638 | 76 | applied 703/703 | 159 | 0 | 0 | 27 | 186 |
| 9 | 697 | 78 | applied 703/703 | 203 | 0 | 0 | 5 | 208 |
| 10 | 784 | 92 | applied 703/703 | 181 | 0 | 0 | 9 | 190 |
| 11 | 931 | 93 | applied 703/703 | 274 | 0 | 0 | 6 | 280 |
| 12 | 693 | 76 | applied 703/703 | 189 | 0 | 0 | 41 | 230 |
| 13 | 927 | 102 | applied 703/703 | 178 | 0 | 0 | 4 | 182 |
| 14 | 704 | 84 | applied 703/703 | 164 | 0 | 0 | 16 | 180 |
| 15 | 721 | 80 | applied 703/703 | 170 | 0 | 0 | 26 | 196 |
| 16 | 928 | 103 | applied 703/703 | 256 | 0 | 0 | 62 | 318 |
| repeat | 982 | 80 | applied 703/703 | 438 | 4 | 0 | 22 | 464 |
| TOTAL | — | — | — | 3549 | 6 | 0 | 476 | 4031 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1174 s
- Repeat lane (DEC-283): Not repeated: e2e/ad-translation-jobs.spec.ts (8 tests); Not repeated: e2e/admin-ai-calls.spec.ts (1 tests); Not repeated: e2e/admin-attributes-editor.spec.ts (18 tests); Not repeated: e2e/admin-attributes-import.spec.ts (20 tests); Not repeated: e2e/admin-attributes-library.spec.ts (21 tests); Not repeated: e2e/admin-attributes-links.spec.ts (17 tests); Not repeated: e2e/admin-attributes-safety.spec.ts (9 tests); Not repeated: e2e/admin-audit.spec.ts (9 tests); Not repeated: e2e/admin-categories-console.spec.ts (17 tests); Not repeated: e2e/admin-categories-home.spec.ts (5 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (26 tests); Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-errors.spec.ts (2 tests); Not repeated: e2e/admin-guides.spec.ts (12 tests); Not repeated: e2e/admin-listings-detail.spec.ts (2 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-monetisation.spec.ts (17 tests); Not repeated: e2e/admin-roles.spec.ts (16 tests); Not repeated: e2e/admin-screening-reject.spec.ts (5 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/admin-shell.spec.ts (6 tests); Not repeated: e2e/admin-translations-console.spec.ts (24 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-translations-governance.spec.ts (16 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/app-worker.spec.ts (4 tests); Not repeated: e2e/auth-callback.spec.ts (4 tests); Not repeated: e2e/auth-caller-gates.spec.ts (4 tests); Not repeated: e2e/auth-reset.spec.ts (7 tests); Not repeated: e2e/auth-signin-errors.spec.ts (6 tests); Not repeated: e2e/auth-signout.spec.ts (23 tests); Not repeated: e2e/breadcrumbs.spec.ts (3 tests); Not repeated: e2e/category-image-routes.spec.ts (6 tests); Not repeated: e2e/category-nav.spec.ts (5 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dark-cards.spec.ts (2 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/door-refusals.spec.ts (7 tests); Not repeated: e2e/error-reports.spec.ts (2 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (7 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Not repeated: e2e/feed-index.spec.ts (15 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/fonts.spec.ts (1 tests); Not repeated: e2e/house-style.spec.ts (9 tests); Not repeated: e2e/i18n-bundle.spec.ts (3 tests); Not repeated: e2e/i18n-coverage.spec.ts (7 tests); Not repeated: e2e/i18n-layers.spec.ts (3 tests); Not repeated: e2e/i18n-sign-in-language.spec.ts (6 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/layout.spec.ts (5 tests); Not repeated: e2e/legal-accept.spec.ts (6 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/legal-certify.spec.ts (25 tests); Not repeated: e2e/legal-doors.spec.ts (17 tests); Not repeated: e2e/legal-history.spec.ts (3 tests); Not repeated: e2e/legal-pages.spec.ts (7 tests); Not repeated: e2e/locale-format.spec.ts (1 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/mail-sender.spec.ts (5 tests); Not repeated: e2e/menu-rows.spec.ts (3 tests); Not repeated: e2e/messages-deny.spec.ts (8 tests); Not repeated: e2e/mfa-stepup.spec.ts (13 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/my-listings-levels.spec.ts (14 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/my-listings-screening.spec.ts (7 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/offline.spec.ts (1 tests); Not repeated: e2e/on-demand-failure.spec.ts (1 tests); Not repeated: e2e/one-line-slots-admin.spec.ts (10 tests); Not repeated: e2e/one-line-slots.spec.ts (5 tests); Not repeated: e2e/overlay-shift.spec.ts (3 tests); Not repeated: e2e/overlays.spec.ts (4 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/permissions-move.spec.ts (3 tests); Not repeated: e2e/phone-frame.spec.ts (14 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-finder.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-recent.spec.ts (1 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-session.spec.ts (2 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-units.spec.ts (2 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (9 tests); Not repeated: e2e/posting-routes-dials.spec.ts (7 tests); Not repeated: e2e/posting-routes-identity.spec.ts (2 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/primitives-law.spec.ts (12 tests); Not repeated: e2e/rail-first-paint.spec.ts (2 tests); Not repeated: e2e/rbac.spec.ts (3 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-shell.spec.ts (40 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/screening-judge.spec.ts (12 tests); Not repeated: e2e/screening-photos.spec.ts (4 tests); Not repeated: e2e/screening-pipeline.spec.ts (23 tests); Not repeated: e2e/screening-readings.spec.ts (7 tests); Not repeated: e2e/screening-test-sets.spec.ts (3 tests); Not repeated: e2e/screening-words.spec.ts (4 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/settings.spec.ts (16 tests); Not repeated: e2e/shell-bands.spec.ts (8 tests); Not repeated: e2e/shell-table-law.spec.ts (1 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/smoke-auth-i18n.spec.ts (1 tests); Not repeated: e2e/staff-gate.spec.ts (3 tests); Not repeated: e2e/submenu-look.spec.ts (6 tests); Not repeated: e2e/submenu-touch.spec.ts (4 tests); Not repeated: e2e/submenu.spec.ts (7 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/user-guides.spec.ts (10 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat cost: weights from run 50602123762 (2026-12-20), docs/tracking/branches/lovable/next/lane-weights.json at evidence 2717ad9c0 (run 50602123762; 0 of 54 files unread); mean 4.9 s a repeated test, 518.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 28 test-project measures at the weights' median 3.0 s (e2e/messages-safety.spec.ts, e2e/messages-seller-tools.spec.ts); Repeat: each 2 on both projects; 1732 tests selected, 106 repeated; budget 1037 s at 4.9 s a test; directly changed: 5 of 5 repeated; importers of a changed helper: 7 of 146; Repeat in WebKit (DEC-371): 11 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 5 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 10, email 10, webkit 15, 1 9, 2 15, 3 10, 4 9, 5 12, 6 15, 7 9, 8 9, 9 9, 10 12, 11 13, 12 10, 13 14, 14 11, 15 9, 16 15, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50602123762 (2026-12-20), docs/tracking/branches/lovable/next/lane-weights.json at evidence 2717ad9c0 (run 50602123762; 0 of 54 files unread); mean 1035 s, largest 1037 s (+0 %); alone: none; unweighed (median 42 s): messages-safety.spec.ts, messages-seller-tools.spec.ts; repeat budget 1037 s; planned/test seconds: 1 1035/585, 2 1037/665, 3 1036/531, 4 1035/584, 5 1035/598, 6 1035/651, 7 1035/546, 8 1034/465, 9 1034/504, 10 1037/567, 11 1034/638, 12 1036/511, 13 1036/709, 14 1034/517, 15 1035/523, 16 1036/705
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50616762835-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50616762835-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50616762835-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 50616762835-local-1
  - 2: [e2e:teardown] deleted 67 user(s) owned by process 50616762835-local-2
  - 3: [e2e:teardown] deleted 65 user(s) owned by process 50616762835-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 50616762835-local-4
  - 5: [e2e:teardown] deleted 11 user(s) owned by process 50616762835-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 50616762835-local-6
  - 7: [e2e:teardown] deleted 49 user(s) owned by process 50616762835-local-7
  - 8: [e2e:teardown] deleted 47 user(s) owned by process 50616762835-local-8
  - 9: [e2e:teardown] deleted 37 user(s) owned by process 50616762835-local-9
  - 10: [e2e:teardown] deleted 31 user(s) owned by process 50616762835-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 50616762835-local-11
  - 12: [e2e:teardown] deleted 67 user(s) owned by process 50616762835-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 50616762835-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 50616762835-local-14
  - 15: [e2e:teardown] deleted 21 user(s) owned by process 50616762835-local-15
  - 16: [e2e:teardown] deleted 59 user(s) owned by process 50616762835-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 50616762835-local-repeat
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
RLS on 136 of 136 public tables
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

## Lane 7
- Step failure:
Step smoke: outcome failure
  
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven / mobile-360 — Error: MSJ-3: the fallback delivers
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven / desktop-1280 — Error: MSJ-3: the fallback delivers

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven / mobile-360 — Error: MSJ-3: the fallback delivers
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven / mobile-360 — Error: MSJ-3: the fallback delivers
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven / desktop-1280 — Error: MSJ-3: the fallback delivers
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven / desktop-1280 — Error: MSJ-3: the fallback delivers

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
