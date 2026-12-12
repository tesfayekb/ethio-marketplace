# Local backend proof (non-gating)

- Commit: `d081bc20e406cc2fe8b19c849a36f75c193fa8cc`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49041140913

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 665 | 91 | applied 673/673 | 68 | 0 | 0 | 20 | 88 |
| email | 206 | 75 | applied 673/673 | 6 | 0 | 0 | 0 | 6 |
| webkit | 876 | 78 | applied 673/673 | 90 | 0 | 0 | 24 | 114 |
| 1 | 886 | 77 | applied 673/673 | 126 | 0 | 0 | 18 | 144 |
| 2 | 797 | 79 | applied 673/673 | 256 | 0 | 0 | 71 | 327 |
| 3 | 741 | 80 | applied 673/673 | 159 | 0 | 0 | 13 | 172 |
| 4 | 661 | 78 | applied 673/673 | 148 | 0 | 0 | 14 | 162 |
| 5 | 693 | 77 | applied 673/673 | 111 | 0 | 0 | 49 | 160 |
| 6 | 801 | 100 | applied 673/673 | 168 | 0 | 0 | 46 | 214 |
| 7 | 633 | 75 | applied 673/673 | 192 | 0 | 1 | 11 | 204 |
| 8 | 685 | 65 | applied 673/673 | 137 | 0 | 0 | 43 | 180 |
| 9 | 745 | 77 | applied 673/673 | 134 | 0 | 0 | 14 | 148 |
| 10 | 714 | 77 | applied 673/673 | 112 | 0 | 0 | 18 | 130 |
| 11 | 767 | 78 | applied 673/673 | 303 | 0 | 0 | 79 | 382 |
| 12 | 694 | 76 | applied 673/673 | 171 | 0 | 0 | 3 | 174 |
| 13 | 715 | 69 | applied 673/673 | 194 | 0 | 0 | 6 | 200 |
| 14 | 786 | 84 | applied 673/673 | 235 | 0 | 0 | 11 | 246 |
| 15 | 890 | 92 | applied 673/673 | 227 | 0 | 0 | 7 | 234 |
| 16 | 895 | 98 | applied 673/673 | 191 | 0 | 0 | 1 | 192 |
| repeat | 1157 | 67 | applied 673/673 | 312 | 0 | 0 | 4 | 316 |
| TOTAL | — | — | — | 3340 | 0 | 1 | 452 | 3793 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1157 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/admin-translations-governance.spec.ts (15 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/screening-judge.spec.ts (8 tests); Not repeated: e2e/screening-photos.spec.ts (4 tests); Not repeated: e2e/screening-pipeline.spec.ts (23 tests); Not repeated: e2e/screening-test-sets.spec.ts (3 tests); Not repeated: e2e/screening-words.spec.ts (4 tests); Not repeated: e2e/account-saved.spec.ts (2 tests); Not repeated: e2e/ad-page-doors.spec.ts (15 tests); Not repeated: e2e/ad-page-layout.spec.ts (1 tests); Not repeated: e2e/ad-page.spec.ts (41 tests); Not repeated: e2e/admin-ai-calls.spec.ts (1 tests); Not repeated: e2e/admin-attributes-editor.spec.ts (18 tests); Not repeated: e2e/admin-attributes-import.spec.ts (20 tests); Not repeated: e2e/admin-attributes-library.spec.ts (21 tests); Not repeated: e2e/admin-attributes-links.spec.ts (17 tests); Not repeated: e2e/admin-attributes-safety.spec.ts (9 tests); Not repeated: e2e/admin-audit.spec.ts (9 tests); Not repeated: e2e/admin-categories-console.spec.ts (17 tests); Not repeated: e2e/admin-categories-home.spec.ts (5 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (26 tests); Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-errors.spec.ts (2 tests); Not repeated: e2e/admin-guides.spec.ts (12 tests); Not repeated: e2e/admin-listings-detail.spec.ts (2 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-roles.spec.ts (16 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-translations-console.spec.ts (24 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/app-worker.spec.ts (4 tests); Not repeated: e2e/auth-callback.spec.ts (4 tests); Not repeated: e2e/auth-caller-gates.spec.ts (4 tests); Not repeated: e2e/auth-google.spec.ts (2 tests); Not repeated: e2e/auth-reset.spec.ts (7 tests); Not repeated: e2e/auth-signin-errors.spec.ts (6 tests); Not repeated: e2e/auth-signout.spec.ts (23 tests); Not repeated: e2e/breadcrumbs.spec.ts (3 tests); Not repeated: e2e/category-image-routes.spec.ts (6 tests); Not repeated: e2e/category-nav.spec.ts (5 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dark-cards.spec.ts (2 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/door-refusals.spec.ts (7 tests); Not repeated: e2e/error-reports.spec.ts (2 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (15 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Not repeated: e2e/feed-bench-path.spec.ts (1 tests); Not repeated: e2e/feed-index.spec.ts (15 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/fonts.spec.ts (1 tests); Not repeated: e2e/house-style.spec.ts (9 tests); Not repeated: e2e/i18n-bundle.spec.ts (3 tests); Not repeated: e2e/i18n-coverage.spec.ts (7 tests); Not repeated: e2e/i18n-layers.spec.ts (3 tests); Not repeated: e2e/i18n-sign-in-language.spec.ts (6 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/layout.spec.ts (5 tests); Not repeated: e2e/legal-accept.spec.ts (6 tests); Not repeated: e2e/legal-certify.spec.ts (25 tests); Not repeated: e2e/legal-history.spec.ts (3 tests); Not repeated: e2e/legal-pages.spec.ts (7 tests); Not repeated: e2e/locale-format.spec.ts (1 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/menu-rows.spec.ts (3 tests); Not repeated: e2e/mfa-stepup.spec.ts (13 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-screening.spec.ts (7 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/notifications-core.spec.ts (10 tests); Not repeated: e2e/offline.spec.ts (1 tests); Not repeated: e2e/on-demand-failure.spec.ts (1 tests); Not repeated: e2e/one-line-slots-admin.spec.ts (9 tests); Not repeated: e2e/one-line-slots.spec.ts (5 tests); Not repeated: e2e/overlay-shift.spec.ts (3 tests); Not repeated: e2e/overlays.spec.ts (4 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/permissions-move.spec.ts (3 tests); Not repeated: e2e/phone-frame.spec.ts (14 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-finder.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-recent.spec.ts (1 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-session.spec.ts (2 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-units.spec.ts (2 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (9 tests); Not repeated: e2e/posting-routes-dials.spec.ts (7 tests); Not repeated: e2e/posting-routes-identity.spec.ts (2 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/primitives-law.spec.ts (12 tests); Not repeated: e2e/rail-first-paint.spec.ts (2 tests); Not repeated: e2e/rbac.spec.ts (3 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-shell.spec.ts (40 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/screening-readings.spec.ts (7 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/settings.spec.ts (16 tests); Not repeated: e2e/shell-bands.spec.ts (8 tests); Not repeated: e2e/shell-table-law.spec.ts (1 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/smoke-auth-i18n.spec.ts (1 tests); Not repeated: e2e/staff-gate.spec.ts (3 tests); Not repeated: e2e/submenu-look.spec.ts (6 tests); Not repeated: e2e/submenu-touch.spec.ts (4 tests); Not repeated: e2e/submenu.spec.ts (7 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/user-guides.spec.ts (10 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat by id: e2e/admin-translations-governance.spec.ts — TR-46 (1 of 16 tests, the ids on lines this push changed); Repeat by id: e2e/screening-judge.spec.ts — SJA-9, SJA-13, SST-5, SST-12 (4 of 12 tests, the ids on lines this push changed); Repeat cost: weights from run 49016896316 (2026-12-12), docs/tracking/branches/lovable/next/lane-weights.json at evidence 51f2e8e89 (run 49016896316; 0 of 41 files unread); mean 6.4 s a repeated test, 508.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 2 on both projects; 1687 tests selected, 79 repeated; budget 1017 s at 6.4 s a test; directly changed: 9 of 16 repeated; importers of a changed helper: 0 of 127; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 14 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 9, webkit 9, 1 9, 2 10, 3 10, 4 9, 5 9, 6 14, 7 9, 8 7, 9 9, 10 9, 11 10, 12 9, 13 8, 14 11, 15 13, 16 14, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 145 files, weights from run 49016896316 (2026-12-12), docs/tracking/branches/lovable/next/lane-weights.json at evidence 51f2e8e89 (run 49016896316; 0 of 41 files unread); mean 1016 s, largest 1017 s (+0 %); alone: none; unweighed (median 45 s): screening-photos.spec.ts, screening-test-sets.spec.ts, screening-words.spec.ts; repeat budget 1017 s; planned/test seconds: 1 1016/712, 2 1016/609, 3 1016/544, 4 1015/486, 5 1015/499, 6 1015/584, 7 1015/464, 8 1017/511, 9 1017/570, 10 1016/528, 11 1016/573, 12 1015/512, 13 1015/537, 14 1017/585, 15 1015/684, 16 1016/674
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49041140913-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49041140913-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49041140913-local-webkit
  - 1: [e2e:teardown] deleted 57 user(s) owned by process 49041140913-local-1
  - 2: [e2e:teardown] deleted 25 user(s) owned by process 49041140913-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 49041140913-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 49041140913-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 49041140913-local-5
  - 6: [e2e:teardown] deleted 25 user(s) owned by process 49041140913-local-6
  - 7: [e2e:teardown] deleted 13 user(s) owned by process 49041140913-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 49041140913-local-8
  - 9: [e2e:teardown] deleted 51 user(s) owned by process 49041140913-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 49041140913-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 49041140913-local-11
  - 12: [e2e:teardown] deleted 15 user(s) owned by process 49041140913-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 49041140913-local-13
  - 14: [e2e:teardown] deleted 15 user(s) owned by process 49041140913-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 49041140913-local-15
  - 16: [e2e:teardown] deleted 73 user(s) owned by process 49041140913-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 49041140913-local-repeat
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
RLS on 123 of 123 public tables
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
- admin-services.spec.ts / AI AND SAFETY — the Stage 2 screens at their real doors / ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer / desktop-1280 — Error: expect(locator).toBeVisible() failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
