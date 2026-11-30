# Local backend proof (non-gating)

- Commit: `fd7f659e83ef5811831fcf78b79cb6b66918454e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46349327808

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 458 | 69 | applied 576/576 | 41 | 0 | 0 | 17 | 58 |
| email | 207 | 69 | applied 576/576 | 6 | 0 | 0 | 0 | 6 |
| webkit | 784 | 66 | applied 576/576 | 82 | 0 | 0 | 24 | 106 |
| 1 | 616 | 68 | applied 576/576 | 224 | 0 | 0 | 80 | 304 |
| 2 | 772 | 68 | applied 576/576 | 110 | 0 | 0 | 20 | 130 |
| 3 | 688 | 70 | applied 576/576 | 120 | 0 | 0 | 12 | 132 |
| 4 | 758 | 89 | applied 576/576 | 173 | 0 | 0 | 7 | 180 |
| 5 | 757 | 88 | applied 576/576 | 99 | 0 | 0 | 17 | 116 |
| 6 | 714 | 75 | applied 576/576 | 172 | 0 | 0 | 38 | 210 |
| 7 | 873 | 89 | applied 576/576 | 192 | 0 | 0 | 20 | 212 |
| 8 | 828 | 87 | applied 576/576 | 199 | 0 | 0 | 11 | 210 |
| 9 | 824 | 80 | applied 576/576 | 137 | 0 | 0 | 1 | 138 |
| 10 | 673 | 71 | applied 576/576 | 172 | 0 | 0 | 20 | 192 |
| 11 | 636 | 67 | applied 576/576 | 184 | 0 | 0 | 6 | 190 |
| 12 | 792 | 87 | applied 576/576 | 200 | 0 | 0 | 21 | 221 |
| 13 | 695 | 78 | applied 576/576 | 125 | 0 | 0 | 7 | 132 |
| 14 | 593 | 69 | applied 576/576 | 160 | 0 | 0 | 6 | 166 |
| 15 | 754 | 78 | applied 576/576 | 188 | 0 | 0 | 6 | 194 |
| 16 | 638 | 66 | applied 576/576 | 170 | 0 | 0 | 108 | 278 |
| repeat | 925 | 71 | applied 576/576 | 230 | 0 | 0 | 2 | 232 |
| TOTAL | — | — | — | 2984 | 0 | 0 | 423 | 3407 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 925 s
- Repeat lane (DEC-283): Not repeated: e2e/legal-doors.spec.ts (17 tests); Not repeated: e2e/photo-pipeline.spec.ts (35 tests); Not repeated: e2e/account-saved.spec.ts (2 tests); Not repeated: e2e/ad-page-doors.spec.ts (15 tests); Not repeated: e2e/ad-page.spec.ts (41 tests); Not repeated: e2e/admin-audit.spec.ts (9 tests); Not repeated: e2e/admin-countries.spec.ts (10 tests); Not repeated: e2e/admin-listings-detail.spec.ts (2 tests); Not repeated: e2e/admin-listings.spec.ts (40 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-monetisation.spec.ts (17 tests); Not repeated: e2e/admin-screening-reject.spec.ts (5 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/admin-translations-data.spec.ts (5 tests); Not repeated: e2e/auth-caller-gates.spec.ts (4 tests); Not repeated: e2e/breadcrumbs.spec.ts (3 tests); Not repeated: e2e/choice-lists.spec.ts (48 tests); Not repeated: e2e/dialogs.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (11 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (13 tests); Not repeated: e2e/feed-index.spec.ts (15 tests); Not repeated: e2e/feed-route.spec.ts (11 tests); Not repeated: e2e/feed-screens.spec.ts (19 tests); Not repeated: e2e/locale-format.spec.ts (1 tests); Not repeated: e2e/my-listings-ad.spec.ts (19 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/my-listings-levels.spec.ts (14 tests); Not repeated: e2e/my-listings-page.spec.ts (11 tests); Not repeated: e2e/my-listings-promote.spec.ts (5 tests); Not repeated: e2e/name-check-queue.spec.ts (4 tests); Not repeated: e2e/one-line-slots.spec.ts (5 tests); Not repeated: e2e/page-head.spec.ts (2 tests); Not repeated: e2e/post-wizard-bundle2.spec.ts (35 tests); Not repeated: e2e/post-wizard-category.spec.ts (25 tests); Not repeated: e2e/post-wizard-details.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/post-wizard-pricing.spec.ts (26 tests); Not repeated: e2e/post-wizard-removed.spec.ts (2 tests); Not repeated: e2e/post-wizard-resets.spec.ts (17 tests); Not repeated: e2e/post-wizard-specs.spec.ts (41 tests); Not repeated: e2e/post-wizard-where.spec.ts (16 tests); Not repeated: e2e/posting-routes-catalog.spec.ts (9 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/press.spec.ts (11 tests); Not repeated: e2e/sage-ad-page.spec.ts (10 tests); Not repeated: e2e/sage-bands.spec.ts (38 tests); Not repeated: e2e/sage-cards.spec.ts (14 tests); Not repeated: e2e/sage-tiers.spec.ts (20 tests); Not repeated: e2e/security-headers.spec.ts (3 tests); Not repeated: e2e/seller-name-hidden.spec.ts (1 tests); Not repeated: e2e/shell.spec.ts (117 tests); Not repeated: e2e/supabase-door.spec.ts (6 tests); Not repeated: e2e/user-guides.spec.ts (9 tests); Not repeated: e2e/viewing-place.spec.ts (11 tests); Repeat cost: weights from run 46323453371 (2026-11-29), docs/tracking/branches/lovable/next/lane-weights.json at evidence 682efe5d6 (run 46323453371; 0 of 11 files unread); mean 7.7 s a repeated test, 446.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 2 on both projects; 1031 tests selected, 58 repeated; budget 894 s at 7.7 s a test; directly changed: 3 of 5 repeated; importers of a changed helper: 1 of 58; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 8, webkit 7, 1 7, 2 8, 3 7, 4 12, 5 11, 6 9, 7 12, 8 12, 9 10, 10 8, 11 7, 12 11, 13 10, 14 7, 15 10, 16 7, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46323453371 (2026-11-29), docs/tracking/branches/lovable/next/lane-weights.json at evidence 682efe5d6 (run 46323453371; 0 of 11 files unread); mean 893 s, largest 894 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 894 s; planned/test seconds: 1 892/456, 2 892/597, 3 894/520, 4 893/545, 5 893/544, 6 892/501, 7 894/663, 8 893/625, 9 894/610, 10 892/483, 11 894/478, 12 893/588, 13 892/494, 14 893/410, 15 894/550, 16 892/480
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46349327808-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46349327808-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46349327808-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46349327808-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46349327808-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46349327808-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46349327808-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46349327808-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 46349327808-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46349327808-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46349327808-local-8
  - 9: [e2e:teardown] deleted 49 user(s) owned by process 46349327808-local-9
  - 10: [e2e:teardown] deleted 9 user(s) owned by process 46349327808-local-10
  - 11: [e2e:teardown] deleted 23 user(s) owned by process 46349327808-local-11
  - 12: [e2e:teardown] deleted 27 user(s) owned by process 46349327808-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 46349327808-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 46349327808-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 46349327808-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 46349327808-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46349327808-local-repeat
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
