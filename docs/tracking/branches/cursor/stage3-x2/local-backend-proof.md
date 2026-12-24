# Local backend proof (non-gating)

- Commit: `152a042841d38f9a666d28ff6aba66c860986308`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51631855765

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 640 | 92 | applied 744/744 | 67 | 0 | 0 | 21 | 88 |
| email | 243 | 105 | applied 744/744 | 6 | 0 | 0 | 0 | 6 |
| webkit | 862 | 84 | applied 744/744 | 90 | 0 | 0 | 24 | 114 |
| 1 | 789 | 74 | applied 744/744 | 295 | 0 | 0 | 114 | 409 |
| 2 | 757 | 97 | applied 744/744 | 143 | 0 | 0 | 19 | 162 |
| 3 | 782 | 85 | applied 744/744 | 178 | 0 | 0 | 32 | 210 |
| 4 | 893 | 106 | applied 744/744 | 121 | 0 | 0 | 21 | 142 |
| 5 | 822 | 99 | applied 744/744 | 207 | 0 | 1 | 2 | 210 |
| 6 | 746 | 87 | applied 744/744 | 141 | 0 | 0 | 9 | 150 |
| 7 | 830 | 98 | applied 744/744 | 212 | 0 | 0 | 6 | 218 |
| 8 | 726 | 79 | applied 744/744 | 147 | 0 | 0 | 17 | 164 |
| 9 | 726 | 75 | applied 744/744 | 185 | 0 | 0 | 93 | 278 |
| 10 | 686 | 68 | applied 744/744 | 267 | 0 | 0 | 51 | 318 |
| 11 | 812 | 95 | applied 744/744 | 203 | 0 | 0 | 5 | 208 |
| 12 | 936 | 110 | applied 744/744 | 190 | 0 | 0 | 6 | 196 |
| 13 | 779 | 84 | applied 744/744 | 181 | 0 | 0 | 9 | 190 |
| 14 | 875 | 104 | applied 744/744 | 187 | 0 | 0 | 11 | 198 |
| 15 | 783 | 88 | applied 744/744 | 174 | 0 | 0 | 12 | 186 |
| 16 | 771 | 88 | applied 744/744 | 214 | 0 | 0 | 4 | 218 |
| repeat | 1213 | 86 | applied 744/744 | 330 | 0 | 0 | 2 | 332 |
| TOTAL | — | — | — | 3538 | 0 | 1 | 458 | 3997 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1213 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-monetisation.spec.ts (17 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-services.spec.ts (22 tests); Not repeated: e2e/admin-translations-console.spec.ts (24 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/my-listings-levels.spec.ts (14 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/screening-pipeline.spec.ts (23 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/shops-deny.spec.ts (4 tests); Not repeated: e2e/shops.spec.ts (3 tests); Not repeated: e2e/staff-inbox.spec.ts (5 tests); Not repeated: e2e/staff-read-conversations.spec.ts (4 tests); Not repeated: e2e/account-saved.spec.ts (2 tests); Not repeated: e2e/ad-page-doors.spec.ts (15 tests); Not repeated: e2e/ad-page-layout.spec.ts (1 tests); Not repeated: e2e/ad-page.spec.ts (41 tests); Not repeated: e2e/ad-translation-counts.spec.ts (7 tests); Not repeated: e2e/admin-ai-calls.spec.ts (1 tests); Not repeated: e2e/admin-attributes-import.spec.ts (20 tests); Not repeated: e2e/admin-attributes-library.spec.ts (21 tests); Not repeated: e2e/admin-attributes-links.spec.ts (17 tests); Not repeated: e2e/admin-attributes-safety.spec.ts (9 tests); Not repeated: e2e/admin-audit.spec.ts (9 tests); Not repeated: e2e/admin-categories-console.spec.ts (17 tests); Not repeated: e2e/admin-categories-images.spec.ts (2 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (26 tests); Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-errors.spec.ts (2 tests); Not repeated: e2e/admin-guides.spec.ts (12 tests); Not repeated: e2e/admin-listings-detail.spec.ts (2 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-roles.spec.ts (16 tests); Not repeated: e2e/admin-screening-reject.spec.ts (5 tests); Not repeated: e2e/admin-shell.spec.ts (6 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/admin-translations-governance.spec.ts (16 tests); Not repeated: e2e/admin-users.spec.ts (14 tests); Not repeated: e2e/app-worker.spec.ts (4 tests); Not repeated: e2e/auth-callback.spec.ts (4 tests); Not repeated: e2e/auth-caller-gates.spec.ts (4 tests); Not repeated: e2e/auth-google.spec.ts (2 tests); Not repeated: e2e/auth-reset.spec.ts (7 tests); Not repeated: e2e/auth-signin-errors.spec.ts (6 tests); Not repeated: e2e/auth-signout.spec.ts (23 tests); Not repeated: e2e/breadcrumbs.spec.ts (3 tests); Not repeated: e2e/category-image-routes.spec.ts (6 tests); Not repeated: e2e/category-nav.spec.ts (5 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dark-cards.spec.ts (2 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/door-refusals.spec.ts (7 tests); Not repeated: e2e/error-reports.spec.ts (2 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (10 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Not repeated: e2e/feed-bench-path.spec.ts (1 tests); Not repeated: e2e/feed-index.spec.ts (15 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/find.spec.ts (10 tests); Not repeated: e2e/fonts.spec.ts (1 tests); Not repeated: e2e/house-style.spec.ts (9 tests); Not repeated: e2e/i18n-bundle.spec.ts (3 tests); Not repeated: e2e/i18n-coverage.spec.ts (7 tests); Not repeated: e2e/i18n-layers.spec.ts (3 tests); Not repeated: e2e/i18n-sign-in-language.spec.ts (6 tests); Not repeated: e2e/layout.spec.ts (5 tests); Not repeated: e2e/legal-certify.spec.ts (25 tests); Not repeated: e2e/legal-doors.spec.ts (17 tests); Not repeated: e2e/legal-pages.spec.ts (7 tests); Not repeated: e2e/locale-format.spec.ts (1 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/mail-sender.spec.ts (5 tests); Not repeated: e2e/menu-rows.spec.ts (3 tests); Not repeated: e2e/mfa-stepup.spec.ts (13 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (18 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-screening.spec.ts (7 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/notice-control.spec.ts (7 tests); Not repeated: e2e/notifications-core.spec.ts (10 tests); Not repeated: e2e/offline.spec.ts (1 tests); Not repeated: e2e/on-demand-failure.spec.ts (1 tests); Not repeated: e2e/one-line-slots-admin.spec.ts (10 tests); Not repeated: e2e/one-line-slots.spec.ts (5 tests); Not repeated: e2e/overlay-shift.spec.ts (3 tests); Not repeated: e2e/overlays.spec.ts (4 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/permissions-move.spec.ts (3 tests); Not repeated: e2e/phone-frame.spec.ts (14 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-finder.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-recent.spec.ts (1 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-session.spec.ts (2 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-units.spec.ts (2 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (9 tests); Not repeated: e2e/posting-routes-dials.spec.ts (7 tests); Not repeated: e2e/posting-routes-identity.spec.ts (2 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/primitives-law.spec.ts (12 tests); Not repeated: e2e/public-readers.spec.ts (4 tests); Not repeated: e2e/rail-first-paint.spec.ts (2 tests); Not repeated: e2e/rbac.spec.ts (3 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-shell.spec.ts (40 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/screening-judge.spec.ts (12 tests); Not repeated: e2e/screening-photos.spec.ts (4 tests); Not repeated: e2e/screening-readings.spec.ts (7 tests); Not repeated: e2e/screening-test-sets.spec.ts (3 tests); Not repeated: e2e/screening-words.spec.ts (4 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/settings.spec.ts (16 tests); Not repeated: e2e/shell-bands.spec.ts (8 tests); Not repeated: e2e/shell-table-law.spec.ts (1 tests); Not repeated: e2e/smoke-auth-i18n.spec.ts (1 tests); Not repeated: e2e/staff-gate.spec.ts (3 tests); Not repeated: e2e/submenu-look.spec.ts (6 tests); Not repeated: e2e/submenu-touch.spec.ts (4 tests); Not repeated: e2e/submenu.spec.ts (7 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/user-guides.spec.ts (10 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat by id: e2e/admin-services.spec.ts — SV-4, ASF-3 (2 of 24 tests, the ids on lines this push changed); Repeat cost: weights from run 51608874583 (2026-12-24), docs/tracking/branches/lovable/next/lane-weights.json at evidence 08ea6318e (run 51608874583; 0 of 61 files unread); mean 6.9 s a repeated test, 573.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 2 on both projects; 1781 tests selected, 83 repeated; budget 1148 s at 6.9 s a test; directly changed: 10 of 23 repeated; importers of a changed helper: 0 of 134; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 6 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 15, webkit 10, 1 9, 2 13, 3 11, 4 15, 5 14, 6 11, 7 14, 8 10, 9 9, 10 8, 11 13, 12 16, 13 11, 14 15, 15 12, 16 12, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 159 files, weights from run 51608874583 (2026-12-24), docs/tracking/branches/lovable/next/lane-weights.json at evidence 08ea6318e (run 51608874583; 0 of 61 files unread); mean 1147 s, largest 1148 s (+0 %); alone: none; unweighed (median 42 s): shops-deny.spec.ts, shops.spec.ts, staff-inbox.spec.ts, staff-read-conversations.spec.ts; repeat budget 1148 s; planned/test seconds: 1 1148/612, 2 1147/549, 3 1148/584, 4 1148/668, 5 1147/597, 6 1147/548, 7 1148/605, 8 1147/538, 9 1148/550, 10 1147/511, 11 1147/587, 12 1148/697, 13 1148/572, 14 1147/641, 15 1147/571, 16 1147/563
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51631855765-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51631855765-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51631855765-local-webkit
  - 1: [e2e:teardown] deleted 13 user(s) owned by process 51631855765-local-1
  - 2: [e2e:teardown] deleted 101 user(s) owned by process 51631855765-local-2
  - 3: [e2e:teardown] deleted 47 user(s) owned by process 51631855765-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 51631855765-local-4
  - 5: [e2e:teardown] deleted 97 user(s) owned by process 51631855765-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 51631855765-local-6
  - 7: [e2e:teardown] deleted 59 user(s) owned by process 51631855765-local-7
  - 8: [e2e:teardown] deleted 57 user(s) owned by process 51631855765-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 51631855765-local-9
  - 10: [e2e:teardown] deleted 49 user(s) owned by process 51631855765-local-10
  - 11: [e2e:teardown] deleted 69 user(s) owned by process 51631855765-local-11
  - 12: [e2e:teardown] deleted 37 user(s) owned by process 51631855765-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 51631855765-local-13
  - 14: [e2e:teardown] deleted 57 user(s) owned by process 51631855765-local-14
  - 15: [e2e:teardown] deleted 7 user(s) owned by process 51631855765-local-15
  - 16: [e2e:teardown] deleted 37 user(s) owned by process 51631855765-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51631855765-local-repeat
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

## Lane 5
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / mobile-360 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
