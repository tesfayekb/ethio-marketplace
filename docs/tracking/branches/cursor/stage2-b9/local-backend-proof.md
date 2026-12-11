# Local backend proof (non-gating)

- Commit: `094f5318ef5b01bbd98ce78ae7c329fcb4a00e07`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48877237518

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 562 | 77 | applied 667/667 | 73 | 0 | 0 | 17 | 90 |
| email | 199 | 77 | applied 667/667 | 6 | 0 | 0 | 0 | 6 |
| webkit | 845 | 76 | applied 667/667 | 90 | 0 | 0 | 24 | 114 |
| 1 | 919 | 93 | applied 667/667 | 86 | 0 | 0 | 14 | 100 |
| 2 | 763 | 75 | applied 667/667 | 294 | 0 | 0 | 71 | 365 |
| 3 | 746 | 86 | applied 667/667 | 160 | 0 | 0 | 72 | 232 |
| 4 | 816 | 83 | applied 667/667 | 119 | 0 | 0 | 5 | 124 |
| 5 | 654 | 65 | applied 667/667 | 82 | 0 | 0 | 16 | 98 |
| 6 | 679 | 77 | applied 667/667 | 183 | 0 | 0 | 19 | 202 |
| 7 | 711 | 78 | applied 667/667 | 140 | 0 | 0 | 8 | 148 |
| 8 | 831 | 99 | applied 667/667 | 163 | 0 | 0 | 39 | 202 |
| 9 | 743 | 78 | applied 667/667 | 229 | 0 | 0 | 11 | 240 |
| 10 | 795 | 88 | applied 667/667 | 211 | 0 | 0 | 5 | 216 |
| 11 | 686 | 76 | applied 667/667 | 124 | 0 | 0 | 24 | 148 |
| 12 | 711 | 75 | applied 667/667 | 194 | 0 | 0 | 16 | 210 |
| 13 | 677 | 75 | applied 667/667 | 188 | 0 | 0 | 58 | 246 |
| 14 | 676 | 75 | applied 667/667 | 212 | 0 | 0 | 28 | 240 |
| 15 | 705 | 64 | applied 667/667 | 150 | 0 | 0 | 6 | 156 |
| 16 | 741 | 81 | applied 667/667 | 299 | 0 | 0 | 9 | 308 |
| repeat | 1001 | 77 | applied 667/667 | 406 | 0 | 0 | 18 | 424 |
| TOTAL | — | — | — | 3409 | 0 | 0 | 460 | 3869 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1001 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-attributes-editor.spec.ts (18 tests); Not repeated: e2e/admin-attributes-library.spec.ts (21 tests); Not repeated: e2e/admin-attributes-links.spec.ts (17 tests); Not repeated: e2e/admin-attributes-safety.spec.ts (9 tests); Not repeated: e2e/admin-audit.spec.ts (9 tests); Not repeated: e2e/admin-categories-console.spec.ts (17 tests); Not repeated: e2e/admin-categories-home.spec.ts (5 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (26 tests); Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-errors.spec.ts (2 tests); Not repeated: e2e/admin-guides.spec.ts (12 tests); Not repeated: e2e/admin-listings-detail.spec.ts (2 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-monetisation.spec.ts (17 tests); Not repeated: e2e/admin-roles.spec.ts (16 tests); Not repeated: e2e/admin-screening-reject.spec.ts (5 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/admin-shell.spec.ts (6 tests); Not repeated: e2e/admin-translations-console.spec.ts (24 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-translations-governance.spec.ts (16 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/app-worker.spec.ts (4 tests); Not repeated: e2e/auth-callback.spec.ts (4 tests); Not repeated: e2e/auth-caller-gates.spec.ts (4 tests); Not repeated: e2e/auth-reset.spec.ts (7 tests); Not repeated: e2e/auth-signin-errors.spec.ts (6 tests); Not repeated: e2e/auth-signout.spec.ts (23 tests); Not repeated: e2e/breadcrumbs.spec.ts (3 tests); Not repeated: e2e/category-image-routes.spec.ts (6 tests); Not repeated: e2e/category-nav.spec.ts (5 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dark-cards.spec.ts (2 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/door-refusals.spec.ts (7 tests); Not repeated: e2e/error-reports.spec.ts (2 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (14 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Not repeated: e2e/feed-bench-path.spec.ts (1 tests); Not repeated: e2e/feed-index.spec.ts (15 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/fonts.spec.ts (1 tests); Not repeated: e2e/house-style.spec.ts (9 tests); Not repeated: e2e/i18n-bundle.spec.ts (3 tests); Not repeated: e2e/i18n-coverage.spec.ts (7 tests); Not repeated: e2e/i18n-layers.spec.ts (3 tests); Not repeated: e2e/i18n-sign-in-language.spec.ts (6 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/layout.spec.ts (5 tests); Not repeated: e2e/legal-accept.spec.ts (6 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/legal-certify.spec.ts (25 tests); Not repeated: e2e/legal-doors.spec.ts (17 tests); Not repeated: e2e/legal-history.spec.ts (3 tests); Not repeated: e2e/legal-pages.spec.ts (7 tests); Not repeated: e2e/locale-format.spec.ts (1 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/menu-rows.spec.ts (3 tests); Not repeated: e2e/mfa-stepup.spec.ts (13 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/my-listings-levels.spec.ts (14 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/my-listings-screening.spec.ts (7 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/offline.spec.ts (1 tests); Not repeated: e2e/on-demand-failure.spec.ts (1 tests); Not repeated: e2e/one-line-slots-admin.spec.ts (9 tests); Not repeated: e2e/one-line-slots.spec.ts (5 tests); Not repeated: e2e/overlay-shift.spec.ts (3 tests); Not repeated: e2e/overlays.spec.ts (4 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/permissions-move.spec.ts (3 tests); Not repeated: e2e/phone-frame.spec.ts (13 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-finder.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-recent.spec.ts (1 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-session.spec.ts (2 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-units.spec.ts (2 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (9 tests); Not repeated: e2e/posting-routes-dials.spec.ts (7 tests); Not repeated: e2e/posting-routes-identity.spec.ts (2 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/primitives-law.spec.ts (12 tests); Not repeated: e2e/rail-first-paint.spec.ts (2 tests); Not repeated: e2e/rbac.spec.ts (3 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-shell.spec.ts (40 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/screening-judge.spec.ts (10 tests); Not repeated: e2e/screening-pipeline.spec.ts (34 tests); Not repeated: e2e/screening-readings.spec.ts (7 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/settings.spec.ts (16 tests); Not repeated: e2e/shell-bands.spec.ts (8 tests); Not repeated: e2e/shell-table-law.spec.ts (1 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/smoke-auth-i18n.spec.ts (1 tests); Not repeated: e2e/staff-gate.spec.ts (3 tests); Not repeated: e2e/submenu-look.spec.ts (6 tests); Not repeated: e2e/submenu-touch.spec.ts (4 tests); Not repeated: e2e/submenu.spec.ts (7 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/user-guides.spec.ts (10 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat cost: weights from run 48863595246 (2026-12-11), docs/tracking/branches/lovable/next/lane-weights.json at evidence 0dd1fc36b (run 48863595246; 0 of 38 files unread); mean 5.4 s a repeated test, 516.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 12 test-project measures at the weights' median 3.5 s (e2e/ad-translation-counts.spec.ts); Repeat: each 2 on both projects; 1671 tests selected, 96 repeated; budget 1036 s at 5.4 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 7 of 137; Repeat in WebKit (DEC-371): 11 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 10 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 9, webkit 9, 1 13, 2 9, 3 11, 4 11, 5 7, 6 9, 7 9, 8 14, 9 10, 10 12, 11 9, 12 9, 13 9, 14 9, 15 7, 16 10, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 141 files, weights from run 48863595246 (2026-12-11), docs/tracking/branches/lovable/next/lane-weights.json at evidence 0dd1fc36b (run 48863595246; 0 of 38 files unread); mean 1034 s, largest 1036 s (+0 %); alone: none; unweighed (median 50 s): ad-translation-counts.spec.ts; repeat budget 1036 s; planned/test seconds: 1 1032/711, 2 1035/592, 3 1034/529, 4 1036/616, 5 1034/487, 6 1035/476, 7 1035/535, 8 1033/604, 9 1034/549, 10 1035/579, 11 1033/492, 12 1032/522, 13 1033/494, 14 1033/492, 15 1033/533, 16 1031/543
- Teardown:
  - smoke: [e2e:teardown] deleted 18 user(s) owned by process 48877237518-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48877237518-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48877237518-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 48877237518-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 48877237518-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 48877237518-local-3
  - 4: [e2e:teardown] deleted 15 user(s) owned by process 48877237518-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 48877237518-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 48877237518-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 48877237518-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 48877237518-local-8
  - 9: [e2e:teardown] deleted 15 user(s) owned by process 48877237518-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 48877237518-local-10
  - 11: [e2e:teardown] deleted 49 user(s) owned by process 48877237518-local-11
  - 12: [e2e:teardown] deleted 15 user(s) owned by process 48877237518-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 48877237518-local-13
  - 14: [e2e:teardown] deleted 17 user(s) owned by process 48877237518-local-14
  - 15: [e2e:teardown] deleted 41 user(s) owned by process 48877237518-local-15
  - 16: [e2e:teardown] deleted 97 user(s) owned by process 48877237518-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 48877237518-local-repeat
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
RLS on 115 of 115 public tables
Default grants in public: postgres | f | {postgres=X/postgres}; postgres | r | {postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}; postgres | S | {postgres=rwU/postgres,service_role=rwU/postgres}; supabase_admin | f | {postgres=X/supabase_admin,anon=X/supabase_admin,authenticated=X/supabase_admin,service_role=X/supabase_admin}; supabase_admin | r | {postgres=arwdDxtm/supabase_admin,anon=arwdDxtm/supabase_admin,authenticated=arwdDxtm/supabase_admin,service_role=arwdDxtm/supabase_admin}; supabase_admin | S | {postgres=rwU/supabase_admin,anon=rwU/supabase_admin,authenticated=rwU/supabase_admin,service_role=rwU/supabase_admin}
- Status:
certutil: present
Status variables: ANON_KEY, API_URL, DB_URL, GRAPHQL_URL, INBUCKET_URL, JWT_SECRET, MAILPIT_URL, PUBLISHABLE_KEY, REST_URL, S3_PROTOCOL_ACCESS_KEY_ID, S3_PROTOCOL_ACCESS_KEY_SECRET, S3_PROTOCOL_REGION, SECRET_KEY, SERVICE_ROLE_KEY, STORAGE_S3_URL
Keys used: ANON_KEY, SERVICE_ROLE_KEY
API: https://127.0.0.1:31321 (per-run certificate authority)
Database container: supabase_db_ethio-ci-local
pg_cron: available 1.6.4; cron.launch_active_jobs settings: 1
Restored (cron.launch_active_jobs, autovacuum, scheduler sessions): on on 1
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
