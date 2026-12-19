# Local backend proof (non-gating)

- Commit: `ce5ae71274169f4887819ce6ad09be02672da18f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50467426307

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 614 | 91 | applied 696/696 | 67 | 0 | 0 | 21 | 88 |
| email | 225 | 84 | applied 696/696 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1134 | 99 | applied 696/696 | 90 | 0 | 0 | 24 | 114 |
| 1 | 997 | 100 | applied 696/696 | 291 | 0 | 0 | 79 | 370 |
| 2 | 709 | 84 | applied 696/696 | 182 | 0 | 0 | 8 | 190 |
| 3 | 838 | 93 | applied 696/696 | 138 | 0 | 0 | 70 | 208 |
| 4 | 721 | 89 | applied 696/696 | 124 | 0 | 0 | 12 | 136 |
| 5 | 707 | 81 | applied 696/696 | 165 | 4 | 0 | 7 | 176 |
| 6 | 661 | 89 | applied 696/696 | 167 | 0 | 1 | 20 | 188 |
| 7 | 725 | 85 | applied 696/696 | 187 | 0 | 0 | 29 | 216 |
| 8 | 721 | 70 | applied 696/696 | 198 | 0 | 0 | 30 | 228 |
| 9 | 705 | 76 | applied 696/696 | 195 | 0 | 0 | 1 | 196 |
| 10 | 838 | 101 | applied 696/696 | 171 | 0 | 0 | 4 | 175 |
| 11 | 757 | 91 | applied 696/696 | 124 | 0 | 0 | 22 | 146 |
| 12 | 904 | 103 | applied 696/696 | 216 | 2 | 0 | 14 | 232 |
| 13 | 704 | 89 | applied 696/696 | 240 | 0 | 0 | 60 | 300 |
| 14 | 695 | 89 | applied 696/696 | 177 | 0 | 0 | 39 | 216 |
| 15 | 864 | 84 | applied 696/696 | 182 | 0 | 0 | 8 | 190 |
| 16 | 805 | 78 | applied 696/696 | 152 | 0 | 0 | 6 | 158 |
| repeat | 1013 | 77 | applied 696/696 | 390 | 0 | 0 | 22 | 412 |
| TOTAL | — | — | — | 3462 | 6 | 1 | 476 | 3945 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1134 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-attributes-editor.spec.ts (18 tests); Not repeated: e2e/admin-attributes-import.spec.ts (20 tests); Not repeated: e2e/admin-attributes-library.spec.ts (21 tests); Not repeated: e2e/admin-attributes-links.spec.ts (17 tests); Not repeated: e2e/admin-attributes-safety.spec.ts (9 tests); Not repeated: e2e/admin-audit.spec.ts (9 tests); Not repeated: e2e/admin-categories-console.spec.ts (17 tests); Not repeated: e2e/admin-categories-home.spec.ts (5 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (26 tests); Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-guides.spec.ts (12 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-monetisation.spec.ts (17 tests); Not repeated: e2e/admin-roles.spec.ts (16 tests); Not repeated: e2e/admin-screening-reject.spec.ts (5 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/admin-shell.spec.ts (6 tests); Not repeated: e2e/admin-translations-console.spec.ts (24 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-translations-governance.spec.ts (16 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/app-worker.spec.ts (4 tests); Not repeated: e2e/auth-callback.spec.ts (4 tests); Not repeated: e2e/auth-caller-gates.spec.ts (4 tests); Not repeated: e2e/auth-reset.spec.ts (7 tests); Not repeated: e2e/auth-signin-errors.spec.ts (6 tests); Not repeated: e2e/auth-signout.spec.ts (23 tests); Not repeated: e2e/breadcrumbs.spec.ts (3 tests); Not repeated: e2e/category-image-routes.spec.ts (6 tests); Not repeated: e2e/category-nav.spec.ts (5 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dark-cards.spec.ts (2 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/door-refusals.spec.ts (7 tests); Not repeated: e2e/error-reports.spec.ts (2 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (7 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Not repeated: e2e/feed-bench-path.spec.ts (1 tests); Not repeated: e2e/feed-index.spec.ts (15 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/house-style.spec.ts (9 tests); Not repeated: e2e/i18n-bundle.spec.ts (3 tests); Not repeated: e2e/i18n-coverage.spec.ts (7 tests); Not repeated: e2e/i18n-layers.spec.ts (3 tests); Not repeated: e2e/i18n-sign-in-language.spec.ts (6 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/layout.spec.ts (5 tests); Not repeated: e2e/legal-accept.spec.ts (6 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/legal-certify.spec.ts (25 tests); Not repeated: e2e/legal-doors.spec.ts (17 tests); Not repeated: e2e/legal-history.spec.ts (3 tests); Not repeated: e2e/legal-pages.spec.ts (7 tests); Not repeated: e2e/locale-format.spec.ts (1 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/mail-sender.spec.ts (5 tests); Not repeated: e2e/menu-rows.spec.ts (3 tests); Not repeated: e2e/mfa-stepup.spec.ts (13 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/my-listings-levels.spec.ts (14 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/my-listings-screening.spec.ts (7 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/notice-control.spec.ts (7 tests); Not repeated: e2e/notifications-core.spec.ts (10 tests); Not repeated: e2e/offline.spec.ts (1 tests); Not repeated: e2e/on-demand-failure.spec.ts (1 tests); Not repeated: e2e/one-line-slots-admin.spec.ts (10 tests); Not repeated: e2e/one-line-slots.spec.ts (5 tests); Not repeated: e2e/overlay-shift.spec.ts (3 tests); Not repeated: e2e/overlays.spec.ts (4 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/permissions-move.spec.ts (3 tests); Not repeated: e2e/phone-frame.spec.ts (14 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-finder.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-recent.spec.ts (1 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-session.spec.ts (2 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-units.spec.ts (2 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (9 tests); Not repeated: e2e/posting-routes-dials.spec.ts (7 tests); Not repeated: e2e/posting-routes-identity.spec.ts (2 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/primitives-law.spec.ts (12 tests); Not repeated: e2e/rail-first-paint.spec.ts (2 tests); Not repeated: e2e/rbac.spec.ts (3 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-shell.spec.ts (40 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/screening-judge.spec.ts (12 tests); Not repeated: e2e/screening-photos.spec.ts (4 tests); Not repeated: e2e/screening-pipeline.spec.ts (23 tests); Not repeated: e2e/screening-readings.spec.ts (7 tests); Not repeated: e2e/screening-test-sets.spec.ts (3 tests); Not repeated: e2e/screening-words.spec.ts (4 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/settings.spec.ts (16 tests); Not repeated: e2e/shell-bands.spec.ts (8 tests); Not repeated: e2e/shell-table-law.spec.ts (1 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/smoke-auth-i18n.spec.ts (1 tests); Not repeated: e2e/staff-gate.spec.ts (3 tests); Not repeated: e2e/submenu-look.spec.ts (6 tests); Not repeated: e2e/submenu-touch.spec.ts (4 tests); Not repeated: e2e/submenu.spec.ts (7 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/user-guides.spec.ts (10 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat cost: weights from run 50382863830 (2026-12-18), docs/tracking/branches/lovable/next/lane-weights.json at evidence 249d3c777 (run 50382863830; 0 of 53 files unread); mean 5.6 s a repeated test, 524.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 6 test-project measures at the weights' median 3.0 s (e2e/messages-judge.spec.ts); Repeat: each 2 on both projects; 1715 tests selected, 93 repeated; budget 1049 s at 5.6 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 11 of 147; Repeat in WebKit (DEC-371): 11 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 11 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 10, webkit 14, 1 14, 2 11, 3 13, 4 11, 5 9, 6 11, 7 11, 8 8, 9 9, 10 14, 11 12, 12 15, 13 11, 14 11, 15 11, 16 10, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 151 files, weights from run 50382863830 (2026-12-18), docs/tracking/branches/lovable/next/lane-weights.json at evidence 249d3c777 (run 50382863830; 0 of 53 files unread); mean 1048 s, largest 1049 s (+0 %); alone: none; unweighed (median 42 s): messages-judge.spec.ts; repeat budget 1049 s; planned/test seconds: 1 1047/780, 2 1049/512, 3 1049/605, 4 1047/522, 5 1048/508, 6 1049/461, 7 1048/517, 8 1047/548, 9 1048/523, 10 1047/611, 11 1049/562, 12 1047/679, 13 1048/504, 14 1048/493, 15 1047/660, 16 1049/609
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50467426307-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50467426307-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50467426307-local-webkit
  - 1: [e2e:teardown] deleted 13 user(s) owned by process 50467426307-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 50467426307-local-2
  - 3: [e2e:teardown] deleted 25 user(s) owned by process 50467426307-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 50467426307-local-4
  - 5: [e2e:teardown] deleted 43 user(s) owned by process 50467426307-local-5
  - 6: [e2e:teardown] deleted 17 user(s) owned by process 50467426307-local-6
  - 7: [e2e:teardown] deleted 75 user(s) owned by process 50467426307-local-7
  - 8: [e2e:teardown] deleted 55 user(s) owned by process 50467426307-local-8
  - 9: [e2e:teardown] deleted 13 user(s) owned by process 50467426307-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 50467426307-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 50467426307-local-11
  - 12: [e2e:teardown] deleted 47 user(s) owned by process 50467426307-local-12
  - 13: [e2e:teardown] deleted 81 user(s) owned by process 50467426307-local-13
  - 14: [e2e:teardown] deleted 33 user(s) owned by process 50467426307-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 50467426307-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 50467426307-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 50467426307-local-repeat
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
RLS on 128 of 128 public tables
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

## Lane 5
- Step failure:
Step smoke: outcome failure
  
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-4 my_notice_prefs for a member lists the five member events with their group, priority and panel and no channel while email is off, and no staff switch; a fixed row answers notEditable, an unknown event, an unknown channel and the staff word each badValue, and the column is unchanged; a staff holder's staff switch is stored off and removed on / mobile-360 — Error: NCT-4: each member event with its control data and no channel while email is off
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled / mobile-360 — Error: NCT-7: every event-channel row is enabled
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-4 my_notice_prefs for a member lists the five member events with their group, priority and panel and no channel while email is off, and no staff switch; a fixed row answers notEditable, an unknown event, an unknown channel and the staff word each badValue, and the column is unchanged; a staff holder's staff switch is stored off and removed on / desktop-1280 — Error: NCT-4: each member event with its control data and no channel while email is off
- notice-control.spec.ts / NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1) / NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled / desktop-1280 — Error: NCT-7: every event-channel row is enabled

## Lane 6
- failure-crawl-member-account.spec.ts / FAILURE CRAWL — the member's account pages (DEC-459 c) / FCR-35 /legal/accept as member: loads clean and says every failed read / mobile-360 — Error: /legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)

## Lane 12
- Step failure:
Step smoke: outcome failure
  
- notifications-core.spec.ts / NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10) / NTC-10 the rows of notice_events equal the events file and the rows of notice_audit_actions equal the yes-lines of the audit-actions file / mobile-360 — Error: NTC-10: the table holds the events file's rows
- notifications-core.spec.ts / NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10) / NTC-10 the rows of notice_events equal the events file and the rows of notice_audit_actions equal the yes-lines of the audit-actions file / desktop-1280 — Error: NTC-10: the table holds the events file's rows

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
