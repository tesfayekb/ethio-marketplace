# Local backend proof (non-gating)

- Commit: `39793da1f8c832397d3c2f3261d5d63a743e5f31`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52260863232

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 662 | 113 | applied 787/787 | 67 | 0 | 0 | 21 | 88 |
| email | 225 | 101 | applied 787/787 | 6 | 0 | 0 | 0 | 6 |
| webkit | 988 | 94 | applied 787/787 | 92 | 0 | 0 | 24 | 116 |
| 1 | 892 | 102 | applied 787/787 | 133 | 0 | 0 | 77 | 210 |
| 2 | 856 | 96 | applied 787/787 | 327 | 0 | 0 | 71 | 398 |
| 3 | 943 | 117 | applied 787/787 | 98 | 0 | 0 | 38 | 136 |
| 4 | 895 | 120 | applied 787/787 | 157 | 0 | 0 | 9 | 166 |
| 5 | 729 | 77 | applied 787/787 | 188 | 0 | 0 | 10 | 198 |
| 6 | 984 | 115 | applied 787/787 | 214 | 0 | 0 | 68 | 282 |
| 7 | 1004 | 136 | applied 787/787 | 266 | 0 | 0 | 2 | 268 |
| 8 | 964 | 128 | applied 787/787 | 199 | 0 | 0 | 5 | 204 |
| 9 | 970 | 133 | applied 787/787 | 225 | 0 | 0 | 1 | 226 |
| 10 | 867 | 94 | applied 787/787 | 240 | 0 | 0 | 22 | 262 |
| 11 | 911 | 109 | applied 787/787 | 207 | 0 | 0 | 11 | 218 |
| 12 | 742 | 91 | applied 787/787 | 231 | 0 | 0 | 15 | 246 |
| 13 | 832 | 96 | applied 787/787 | 170 | 0 | 0 | 44 | 214 |
| 14 | 1055 | 136 | applied 787/787 | 214 | 0 | 0 | 32 | 246 |
| 15 | 1032 | 128 | applied 787/787 | 209 | 0 | 0 | 0 | 209 |
| 16 | 921 | 121 | applied 787/787 | 140 | 0 | 0 | 26 | 166 |
| repeat | 1271 | 117 | applied 787/787 | 114 | 0 | 0 | 6 | 120 |
| TOTAL | — | — | — | 3497 | 0 | 0 | 482 | 3979 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1271 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (10 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (15 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (11 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (9 tests); Not repeated: e2e/failure-crawl-public.spec.ts (17 tests); Repeat by id: e2e/failure-crawl-member-public.spec.ts — FCR-117 (1 of 10 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-public.spec.ts — FCR-116 (1 of 18 tests, the ids on lines this push changed); Repeat cost: weights from run 52237961753 (2026-12-28), docs/tracking/branches/cursor/s5-e/lane-weights.json at evidence d8b9800e4 (run 52237961753; 0 of 71 files unread); mean 18.5 s a repeated test, 553.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.5 s; Repeat: each 2 on both projects; 125 tests selected, 30 repeated; budget 1124 s at 18.5 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 3 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 17, email 14, webkit 13, 1 14, 2 13, 3 17, 4 18, 5 10, 6 17, 7 21, 8 20, 9 21, 10 13, 11 16, 12 12, 13 13, 14 21, 15 19, 16 18, repeat 17
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52237961753 (2026-12-28), docs/tracking/branches/cursor/s5-e/lane-weights.json at evidence d8b9800e4 (run 52237961753; 0 of 71 files unread); mean 1123 s, largest 1124 s (+0 %); alone: none; unweighed (median 31 s): none; repeat budget 1124 s; planned/test seconds: 1 1124/697, 2 1122/646, 3 1124/706, 4 1124/658, 5 1122/541, 6 1122/735, 7 1122/744, 8 1122/704, 9 1123/712, 10 1124/654, 11 1122/677, 12 1123/568, 13 1122/616, 14 1122/800, 15 1124/774, 16 1124/667
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52260863232-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52260863232-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52260863232-local-webkit
  - 1: [e2e:teardown] deleted 45 user(s) owned by process 52260863232-local-1
  - 2: [e2e:teardown] deleted 125 user(s) owned by process 52260863232-local-2
  - 3: [e2e:teardown] deleted 29 user(s) owned by process 52260863232-local-3
  - 4: [e2e:teardown] deleted 33 user(s) owned by process 52260863232-local-4
  - 5: [e2e:teardown] deleted 17 user(s) owned by process 52260863232-local-5
  - 6: [e2e:teardown] deleted 17 user(s) owned by process 52260863232-local-6
  - 7: [e2e:teardown] deleted 123 user(s) owned by process 52260863232-local-7
  - 8: [e2e:teardown] deleted 29 user(s) owned by process 52260863232-local-8
  - 9: [e2e:teardown] deleted 99 user(s) owned by process 52260863232-local-9
  - 10: [e2e:teardown] deleted 47 user(s) owned by process 52260863232-local-10
  - 11: [e2e:teardown] deleted 45 user(s) owned by process 52260863232-local-11
  - 12: [e2e:teardown] deleted 27 user(s) owned by process 52260863232-local-12
  - 13: [e2e:teardown] deleted 35 user(s) owned by process 52260863232-local-13
  - 14: [e2e:teardown] deleted 43 user(s) owned by process 52260863232-local-14
  - 15: [e2e:teardown] deleted 7 user(s) owned by process 52260863232-local-15
  - 16: [e2e:teardown] deleted 11 user(s) owned by process 52260863232-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52260863232-local-repeat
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
RLS on 198 of 198 public tables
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
