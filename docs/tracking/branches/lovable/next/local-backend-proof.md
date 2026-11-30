# Local backend proof (non-gating)

- Commit: `a05aced75703be978889864e5d17500dd2cceb53`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46459915260

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 554 | 85 | applied 579/579 | 41 | 0 | 0 | 17 | 58 |
| email | 217 | 68 | applied 579/579 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1044 | 63 | applied 579/579 | 82 | 0 | 0 | 24 | 106 |
| 1 | 874 | 70 | applied 579/579 | 88 | 0 | 0 | 12 | 100 |
| 2 | 755 | 89 | applied 579/579 | 248 | 0 | 0 | 70 | 318 |
| 3 | 604 | 72 | applied 579/579 | 139 | 0 | 0 | 91 | 230 |
| 4 | 772 | 80 | applied 579/579 | 148 | 0 | 0 | 16 | 164 |
| 5 | 730 | 77 | applied 579/579 | 104 | 0 | 0 | 38 | 142 |
| 6 | 682 | 69 | applied 579/579 | 137 | 0 | 0 | 21 | 158 |
| 7 | 837 | 89 | applied 579/579 | 124 | 0 | 0 | 16 | 140 |
| 8 | 773 | 74 | applied 579/579 | 195 | 0 | 0 | 69 | 264 |
| 9 | 710 | 59 | applied 579/579 | 178 | 0 | 0 | 1 | 179 |
| 10 | 643 | 68 | applied 579/579 | 170 | 0 | 0 | 2 | 172 |
| 11 | 695 | 73 | applied 579/579 | 192 | 0 | 0 | 26 | 218 |
| 12 | 606 | 66 | applied 579/579 | 153 | 0 | 0 | 3 | 156 |
| 13 | 925 | 88 | applied 579/579 | 257 | 0 | 0 | 9 | 266 |
| 14 | 681 | 65 | applied 579/579 | 171 | 0 | 0 | 1 | 172 |
| 15 | 673 | 69 | applied 579/579 | 158 | 0 | 0 | 4 | 162 |
| 16 | 939 | 94 | applied 579/579 | 165 | 0 | 0 | 3 | 168 |
| repeat | 1118 | 71 | applied 579/579 | 253 | 1 | 0 | 10 | 264 |
| TOTAL | — | — | — | 3009 | 1 | 0 | 433 | 3443 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1118 s
- Repeat lane (DEC-283): Not repeated: e2e/ad-page.spec.ts (41 tests); Not repeated: e2e/admin-attributes-editor.spec.ts (18 tests); Not repeated: e2e/admin-attributes-import.spec.ts (20 tests); Not repeated: e2e/admin-attributes-library.spec.ts (21 tests); Not repeated: e2e/admin-attributes-links.spec.ts (17 tests); Not repeated: e2e/admin-attributes-safety.spec.ts (9 tests); Not repeated: e2e/admin-audit.spec.ts (9 tests); Not repeated: e2e/admin-categories-console.spec.ts (17 tests); Not repeated: e2e/admin-categories-home.spec.ts (5 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (26 tests); Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-guides.spec.ts (7 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-monetisation.spec.ts (17 tests); Not repeated: e2e/admin-roles.spec.ts (15 tests); Not repeated: e2e/admin-screening-reject.spec.ts (5 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-shell.spec.ts (6 tests); Not repeated: e2e/admin-translations-console.spec.ts (24 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-translations-governance.spec.ts (12 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/auth-reset.spec.ts (7 tests); Not repeated: e2e/auth-signin-errors.spec.ts (6 tests); Not repeated: e2e/auth-signout.spec.ts (23 tests); Not repeated: e2e/breadcrumbs.spec.ts (3 tests); Not repeated: e2e/category-image-routes.spec.ts (6 tests); Not repeated: e2e/category-nav.spec.ts (5 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/door-refusals.spec.ts (7 tests); Not repeated: e2e/error-reports.spec.ts (2 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Not repeated: e2e/feed-index.spec.ts (15 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/fonts.spec.ts (1 tests); Not repeated: e2e/house-style.spec.ts (9 tests); Not repeated: e2e/i18n-coverage.spec.ts (7 tests); Not repeated: e2e/i18n-layers.spec.ts (3 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/layout.spec.ts (5 tests); Not repeated: e2e/legal-accept.spec.ts (6 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/legal-certify.spec.ts (24 tests); Not repeated: e2e/legal-doors.spec.ts (17 tests); Not repeated: e2e/legal-history.spec.ts (3 tests); Not repeated: e2e/legal-pages.spec.ts (7 tests); Not repeated: e2e/locale-format.spec.ts (1 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/menu-rows.spec.ts (3 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/my-listings-levels.spec.ts (14 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/offline.spec.ts (1 tests); Not repeated: e2e/on-demand-failure.spec.ts (1 tests); Not repeated: e2e/one-line-slots-admin.spec.ts (5 tests); Not repeated: e2e/overlay-shift.spec.ts (3 tests); Not repeated: e2e/overlays.spec.ts (4 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/phone-frame.spec.ts (9 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-finder.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-recent.spec.ts (1 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-session.spec.ts (2 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-units.spec.ts (2 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (9 tests); Not repeated: e2e/posting-routes-dials.spec.ts (7 tests); Not repeated: e2e/posting-routes-identity.spec.ts (2 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/primitives-law.spec.ts (12 tests); Not repeated: e2e/rail-first-paint.spec.ts (2 tests); Not repeated: e2e/rbac.spec.ts (3 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-shell.spec.ts (40 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/settings.spec.ts (16 tests); Not repeated: e2e/shell-bands.spec.ts (6 tests); Not repeated: e2e/shell-table-law.spec.ts (1 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/smoke-auth-i18n.spec.ts (1 tests); Not repeated: e2e/staff-gate.spec.ts (3 tests); Not repeated: e2e/submenu-look.spec.ts (6 tests); Not repeated: e2e/submenu-touch.spec.ts (4 tests); Not repeated: e2e/submenu.spec.ts (7 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/user-guides.spec.ts (9 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat cost: weights from run 46450055939 (2026-11-30), docs/tracking/branches/cursor/bundle-c4/lane-weights.json at evidence 9f399a8ae (run 46450055939; 0 of 15 files unread); mean 6.8 s a repeated test, 461.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 2 on both projects; 1540 tests selected, 68 repeated; budget 925 s at 6.8 s a test; directly changed: 5 of 5 repeated; importers of a changed helper: 10 of 123; Repeat in WebKit (DEC-371): 1 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 7, webkit 7, 1 7, 2 12, 3 9, 4 10, 5 9, 6 7, 7 12, 8 9, 9 6, 10 7, 11 9, 12 7, 13 12, 14 7, 15 7, 16 13, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46450055939 (2026-11-30), docs/tracking/branches/cursor/bundle-c4/lane-weights.json at evidence 9f399a8ae (run 46450055939; 0 of 15 files unread); mean 924 s, largest 925 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 925 s; planned/test seconds: 1 924/673, 2 924/546, 3 923/416, 4 923/524, 5 924/499, 6 924/498, 7 924/618, 8 922/565, 9 923/509, 10 924/473, 11 924/493, 12 924/437, 13 925/723, 14 923/490, 15 924/480, 16 924/707
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46459915260-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46459915260-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46459915260-local-webkit
  - 1: [e2e:teardown] deleted 11 user(s) owned by process 46459915260-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 46459915260-local-2
  - 3: [e2e:teardown] deleted 23 user(s) owned by process 46459915260-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46459915260-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46459915260-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 46459915260-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46459915260-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46459915260-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 46459915260-local-9
  - 10: [e2e:teardown] deleted 67 user(s) owned by process 46459915260-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 46459915260-local-11
  - 12: [e2e:teardown] deleted 11 user(s) owned by process 46459915260-local-12
  - 13: [e2e:teardown] deleted 9 user(s) owned by process 46459915260-local-13
  - 14: [e2e:teardown] deleted 5 user(s) owned by process 46459915260-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 46459915260-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 46459915260-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46459915260-local-repeat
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
RLS on 96 of 96 public tables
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

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- mfa-stepup.spec.ts / U1f step-up authentication / MF-1 enroll: QR + secret shown, a generated code activates the factor / webkit-1280 — Error: page.goto: WebKit encountered an internal error

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
