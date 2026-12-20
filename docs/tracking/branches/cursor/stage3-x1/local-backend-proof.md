# Local backend proof (non-gating)

- Commit: `1537de4703541860b86db9ec7284e3389ee2d4b9`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50593305216

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 520 | 77 | applied 701/701 | 67 | 0 | 0 | 21 | 88 |
| email | 207 | 79 | applied 701/701 | 6 | 0 | 0 | 0 | 6 |
| webkit | 877 | 88 | applied 701/701 | 90 | 0 | 0 | 24 | 114 |
| 1 | 1038 | 101 | applied 701/701 | 327 | 0 | 0 | 77 | 404 |
| 2 | 777 | 82 | applied 701/701 | 109 | 0 | 0 | 26 | 135 |
| 3 | 720 | 93 | applied 701/701 | 151 | 2 | 0 | 9 | 162 |
| 4 | 717 | 79 | applied 701/701 | 153 | 0 | 0 | 21 | 174 |
| 5 | 692 | 89 | applied 701/701 | 185 | 0 | 0 | 25 | 210 |
| 6 | 662 | 77 | applied 701/701 | 219 | 2 | 0 | 3 | 224 |
| 7 | 672 | 95 | applied 701/701 | 137 | 0 | 0 | 19 | 156 |
| 8 | 646 | 66 | applied 701/701 | 169 | 2 | 0 | 73 | 244 |
| 9 | 783 | 84 | applied 701/701 | 188 | 3 | 0 | 7 | 198 |
| 10 | 739 | 92 | applied 701/701 | 200 | 0 | 0 | 4 | 204 |
| 11 | 704 | 79 | applied 701/701 | 197 | 0 | 0 | 49 | 246 |
| 12 | 717 | 79 | applied 701/701 | 157 | 0 | 1 | 42 | 200 |
| 13 | 736 | 90 | applied 701/701 | 234 | 2 | 0 | 26 | 262 |
| 14 | 831 | 81 | applied 701/701 | 260 | 0 | 0 | 4 | 264 |
| 15 | 737 | 86 | applied 701/701 | 128 | 2 | 0 | 18 | 148 |
| 16 | 736 | 79 | applied 701/701 | 122 | 0 | 0 | 6 | 128 |
| repeat | 1396 | 102 | applied 701/701 | 462 | 28 | 0 | 22 | 512 |
| TOTAL | — | — | — | 3561 | 41 | 1 | 476 | 4079 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1396 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-attributes-editor.spec.ts (18 tests); Not repeated: e2e/admin-attributes-import.spec.ts (20 tests); Not repeated: e2e/admin-attributes-library.spec.ts (21 tests); Not repeated: e2e/admin-attributes-links.spec.ts (17 tests); Not repeated: e2e/admin-attributes-safety.spec.ts (9 tests); Not repeated: e2e/admin-audit.spec.ts (9 tests); Not repeated: e2e/admin-categories-console.spec.ts (17 tests); Not repeated: e2e/admin-categories-home.spec.ts (5 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (26 tests); Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-errors.spec.ts (2 tests); Not repeated: e2e/admin-guides.spec.ts (12 tests); Not repeated: e2e/admin-listings-detail.spec.ts (2 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-monetisation.spec.ts (17 tests); Not repeated: e2e/admin-roles.spec.ts (16 tests); Not repeated: e2e/admin-screening-reject.spec.ts (5 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/admin-shell.spec.ts (6 tests); Not repeated: e2e/admin-translations-console.spec.ts (24 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-translations-governance.spec.ts (16 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/app-worker.spec.ts (4 tests); Not repeated: e2e/auth-caller-gates.spec.ts (4 tests); Not repeated: e2e/auth-reset.spec.ts (7 tests); Not repeated: e2e/auth-signin-errors.spec.ts (6 tests); Not repeated: e2e/auth-signout.spec.ts (23 tests); Not repeated: e2e/breadcrumbs.spec.ts (3 tests); Not repeated: e2e/category-image-routes.spec.ts (6 tests); Not repeated: e2e/category-nav.spec.ts (5 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dark-cards.spec.ts (2 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/door-refusals.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (7 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Not repeated: e2e/feed-bench-path.spec.ts (1 tests); Not repeated: e2e/feed-index.spec.ts (15 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/fonts.spec.ts (1 tests); Not repeated: e2e/house-style.spec.ts (9 tests); Not repeated: e2e/i18n-bundle.spec.ts (3 tests); Not repeated: e2e/i18n-coverage.spec.ts (7 tests); Not repeated: e2e/i18n-layers.spec.ts (3 tests); Not repeated: e2e/i18n-sign-in-language.spec.ts (6 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/layout.spec.ts (5 tests); Not repeated: e2e/legal-accept.spec.ts (6 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/legal-certify.spec.ts (25 tests); Not repeated: e2e/legal-doors.spec.ts (17 tests); Not repeated: e2e/legal-history.spec.ts (3 tests); Not repeated: e2e/legal-pages.spec.ts (7 tests); Not repeated: e2e/locale-format.spec.ts (1 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/mail-sender.spec.ts (5 tests); Not repeated: e2e/menu-rows.spec.ts (3 tests); Not repeated: e2e/messages-deny.spec.ts (8 tests); Not repeated: e2e/mfa-stepup.spec.ts (13 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/my-listings-levels.spec.ts (14 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/my-listings-screening.spec.ts (7 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/offline.spec.ts (1 tests); Not repeated: e2e/on-demand-failure.spec.ts (1 tests); Not repeated: e2e/one-line-slots-admin.spec.ts (10 tests); Not repeated: e2e/one-line-slots.spec.ts (5 tests); Not repeated: e2e/overlay-shift.spec.ts (3 tests); Not repeated: e2e/overlays.spec.ts (4 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/permissions-move.spec.ts (3 tests); Not repeated: e2e/phone-frame.spec.ts (14 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-finder.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-recent.spec.ts (1 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-session.spec.ts (2 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-units.spec.ts (2 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (9 tests); Not repeated: e2e/posting-routes-dials.spec.ts (7 tests); Not repeated: e2e/posting-routes-identity.spec.ts (2 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/primitives-law.spec.ts (12 tests); Not repeated: e2e/rail-first-paint.spec.ts (2 tests); Not repeated: e2e/rbac.spec.ts (3 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-shell.spec.ts (40 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/screening-judge.spec.ts (12 tests); Not repeated: e2e/screening-photos.spec.ts (4 tests); Not repeated: e2e/screening-pipeline.spec.ts (23 tests); Not repeated: e2e/screening-readings.spec.ts (7 tests); Not repeated: e2e/screening-test-sets.spec.ts (3 tests); Not repeated: e2e/screening-words.spec.ts (4 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/settings.spec.ts (16 tests); Not repeated: e2e/shell-bands.spec.ts (8 tests); Not repeated: e2e/shell-table-law.spec.ts (1 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/smoke-auth-i18n.spec.ts (1 tests); Not repeated: e2e/staff-gate.spec.ts (3 tests); Not repeated: e2e/submenu-look.spec.ts (6 tests); Not repeated: e2e/submenu-touch.spec.ts (4 tests); Not repeated: e2e/submenu.spec.ts (7 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/user-guides.spec.ts (10 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat cost: weights from run 50483057327 (2026-12-19), docs/tracking/branches/cursor/stage3-b2/lane-weights.json at evidence e7c837a43 (run 50483057327; 0 of 54 files unread); mean 4.4 s a repeated test, 525.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 28 test-project measures at the weights' median 3.0 s (e2e/messages-safety.spec.ts, e2e/messages-seller-tools.spec.ts); Repeat: each 2 on both projects; 1732 tests selected, 120 repeated; budget 1053 s at 4.4 s a test; directly changed: 5 of 5 repeated; importers of a changed helper: 10 of 146; Repeat in WebKit (DEC-371): 11 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 11 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 9, webkit 11, 1 14, 2 10, 3 12, 4 9, 5 11, 6 9, 7 12, 8 8, 9 11, 10 12, 11 9, 12 10, 13 12, 14 10, 15 11, 16 9, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50483057327 (2026-12-19), docs/tracking/branches/cursor/stage3-b2/lane-weights.json at evidence e7c837a43 (run 50483057327; 0 of 54 files unread); mean 1052 s, largest 1053 s (+0 %); alone: none; unweighed (median 37 s): messages-safety.spec.ts, messages-seller-tools.spec.ts; repeat budget 1053 s; planned/test seconds: 1 1051/806, 2 1053/580, 3 1052/514, 4 1051/544, 5 1051/487, 6 1052/495, 7 1051/475, 8 1052/483, 9 1053/579, 10 1053/536, 11 1052/520, 12 1053/541, 13 1051/531, 14 1051/625, 15 1052/536, 16 1051/544
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50593305216-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50593305216-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50593305216-local-webkit
  - 1: [e2e:teardown] deleted 13 user(s) owned by process 50593305216-local-1
  - 2: [e2e:teardown] deleted 51 user(s) owned by process 50593305216-local-2
  - 3: [e2e:teardown] deleted 45 user(s) owned by process 50593305216-local-3
  - 4: [e2e:teardown] deleted 107 user(s) owned by process 50593305216-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 50593305216-local-5
  - 6: [e2e:teardown] deleted 43 user(s) owned by process 50593305216-local-6
  - 7: [e2e:teardown] deleted 13 user(s) owned by process 50593305216-local-7
  - 8: [e2e:teardown] deleted 85 user(s) owned by process 50593305216-local-8
  - 9: [e2e:teardown] deleted 20 user(s) owned by process 50593305216-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 50593305216-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 50593305216-local-11
  - 12: [e2e:teardown] deleted 17 user(s) owned by process 50593305216-local-12
  - 13: [e2e:teardown] deleted 33 user(s) owned by process 50593305216-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 50593305216-local-14
  - 15: [e2e:teardown] deleted 51 user(s) owned by process 50593305216-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 50593305216-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 50593305216-local-repeat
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

## Lane 3
- Step failure:
Step smoke: outcome failure
  
- messages-safety.spec.ts / MESSAGES — the ladder, the block, the end and the report (stage 3, x1) / STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed / mobile-360 — Error: [e2e:door] STL-1: the appeal: the call failed: personDecided
- messages-safety.spec.ts / MESSAGES — the ladder, the block, the end and the report (stage 3, x1) / STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed / desktop-1280 — Error: [e2e:door] STL-1: the appeal: the call failed: personDecided

## Lane 6
- Step failure:
Step smoke: outcome failure
  
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-5 a staff user holding services:view reads admin_notice_matrix with the eight events' control data and the channel email off; a member and a staff user without the permission are refused; a holder of services:manage after the step-up is refused a locked event's switch-off, an unknown name and a value as it stands, and the matrix reads as before; a holder of services:view alone is refused each setter / mobile-360 — Error: NCT-5: staff.item_failed's channel row
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-5 a staff user holding services:view reads admin_notice_matrix with the eight events' control data and the channel email off; a member and a staff user without the permission are refused; a holder of services:manage after the step-up is refused a locked event's switch-off, an unknown name and a value as it stands, and the matrix reads as before; a holder of services:view alone is refused each setter / desktop-1280 — Error: NCT-5: staff.item_failed's channel row

## Lane 8
- Step failure:
Step smoke: outcome failure
  
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it / mobile-360 — Error: MSJ-1: the judge was asked
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it / desktop-1280 — Error: MSJ-1: the judge was asked

## Lane 9
- Step failure:
Step smoke: outcome failure
  
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-20 the reveal by public id: the owner gets his channels with no row; a buyer gets them with one row a day; a sold or unknown ad is not available; the row carries its instant (D201 §6) / desktop-1280 — Error: expect(received).toBeNull()
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-21 the sellers cap: ten distinct sellers a day, flagged for staff (D201 §6a) / desktop-1280 — Error: [e2e:door] reveal_listing_contact: the call failed: contactHeld
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-22 a new account is held to five reveals its first day (D201 §6b) / desktop-1280 — Error: expect(received).toBeNull()

## Lane 12
- admin-categories-console.spec.ts / C2 categories console / CT-8 every verb is reachable from the editor with no horizontal scroll / desktop-1280 — Error: expect(locator).toBeVisible() failed

## Lane 13
- Step failure:
Step smoke: outcome failure
  
- legal-certify.spec.ts / Legal certification / LG-20 the contact reveal answers acceptanceRequired to a viewer who owes an acceptance; the owner still sees his own / desktop-1280 — Error: expect(received).toBeNull()
- legal-certify.spec.ts / Legal certification / LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9 / desktop-1280 — Error: expect(locator).toHaveText(expected) failed

## Lane 15
- Step failure:
Step smoke: outcome failure
  
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge / mobile-360 — Error: SLT-2: the judge was asked
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge / desktop-1280 — Error: SLT-2: the judge was asked

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-20 the reveal by public id: the owner gets his channels with no row; a buyer gets them with one row a day; a sold or unknown ad is not available; the row carries its instant (D201 §6) / mobile-360 — Error: expect(received).toBeNull()
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-21 the sellers cap: ten distinct sellers a day, flagged for staff (D201 §6a) / mobile-360 — Error: [e2e:door] reveal_listing_contact: the call failed: contactHeld
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-22 a new account is held to five reveals its first day (D201 §6b) / mobile-360 — Error: expect(received).toBeNull()
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-20 the reveal by public id: the owner gets his channels with no row; a buyer gets them with one row a day; a sold or unknown ad is not available; the row carries its instant (D201 §6) / desktop-1280 — Error: expect(received).toBeNull()
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-21 the sellers cap: ten distinct sellers a day, flagged for staff (D201 §6a) / desktop-1280 — Error: [e2e:door] reveal_listing_contact: the call failed: contactHeld
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-22 a new account is held to five reveals its first day (D201 §6b) / desktop-1280 — Error: expect(received).toBeNull()
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-20 the reveal by public id: the owner gets his channels with no row; a buyer gets them with one row a day; a sold or unknown ad is not available; the row carries its instant (D201 §6) / desktop-1280 — Error: expect(received).toBeNull()
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-21 the sellers cap: ten distinct sellers a day, flagged for staff (D201 §6a) / desktop-1280 — Error: [e2e:door] reveal_listing_contact: the call failed: contactHeld
- ad-page-doors.spec.ts / AD PAGE DOORS — M1 (bundle 19 turn 4) / AP-22 a new account is held to five reveals its first day (D201 §6b) / desktop-1280 — Error: expect(received).toBeNull()
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-23 a signed-in buyer taps Show contact; a signed-out visitor returns to the block after sign-in (D201 §6) / mobile-360 — Error: expect(locator).toHaveAttribute(expected) failed
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-23 a signed-in buyer taps Show contact; a signed-out visitor returns to the block after sign-in (D201 §6) / desktop-1280 — Error: expect(locator).toHaveAttribute(expected) failed
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-23 a signed-in buyer taps Show contact; a signed-out visitor returns to the block after sign-in (D201 §6) / desktop-1280 — Error: expect(locator).toHaveAttribute(expected) failed
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it / mobile-360 — Error: MSJ-1: the judge was asked
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it / mobile-360 — Error: MSJ-1: the judge was asked
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it / desktop-1280 — Error: MSJ-1: the judge was asked
- messages-judge.spec.ts / MESSAGES — judged before the other person reads (stage 3, b2) / MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it / desktop-1280 — Error: MSJ-1: the judge was asked
- messages-safety.spec.ts / MESSAGES — the ladder, the block, the end and the report (stage 3, x1) / STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed / mobile-360 — Error: [e2e:door] STL-1: the appeal: the call failed: personDecided
- messages-safety.spec.ts / MESSAGES — the ladder, the block, the end and the report (stage 3, x1) / STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed / mobile-360 — Error: [e2e:door] STL-1: the appeal: the call failed: personDecided
- messages-safety.spec.ts / MESSAGES — the ladder, the block, the end and the report (stage 3, x1) / STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed / desktop-1280 — Error: [e2e:door] STL-1: the appeal: the call failed: personDecided
- messages-safety.spec.ts / MESSAGES — the ladder, the block, the end and the report (stage 3, x1) / STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed / desktop-1280 — Error: [e2e:door] STL-1: the appeal: the call failed: personDecided
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge / mobile-360 — Error: SLT-2: the judge was asked
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge / mobile-360 — Error: SLT-2: the judge was asked
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge / desktop-1280 — Error: SLT-2: the judge was asked
- messages-seller-tools.spec.ts / MESSAGES — the seller's tools and the public questions (stage 3, x1) / SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge / desktop-1280 — Error: SLT-2: the judge was asked
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-5 a staff user holding services:view reads admin_notice_matrix with the eight events' control data and the channel email off; a member and a staff user without the permission are refused; a holder of services:manage after the step-up is refused a locked event's switch-off, an unknown name and a value as it stands, and the matrix reads as before; a holder of services:view alone is refused each setter / mobile-360 — Error: NCT-5: staff.item_failed's channel row
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-5 a staff user holding services:view reads admin_notice_matrix with the eight events' control data and the channel email off; a member and a staff user without the permission are refused; a holder of services:manage after the step-up is refused a locked event's switch-off, an unknown name and a value as it stands, and the matrix reads as before; a holder of services:view alone is refused each setter / mobile-360 — Error: NCT-5: staff.item_failed's channel row
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-5 a staff user holding services:view reads admin_notice_matrix with the eight events' control data and the channel email off; a member and a staff user without the permission are refused; a holder of services:manage after the step-up is refused a locked event's switch-off, an unknown name and a value as it stands, and the matrix reads as before; a holder of services:view alone is refused each setter / desktop-1280 — Error: NCT-5: staff.item_failed's channel row
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-5 a staff user holding services:view reads admin_notice_matrix with the eight events' control data and the channel email off; a member and a staff user without the permission are refused; a holder of services:manage after the step-up is refused a locked event's switch-off, an unknown name and a value as it stands, and the matrix reads as before; a holder of services:view alone is refused each setter / desktop-1280 — Error: NCT-5: staff.item_failed's channel row

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
