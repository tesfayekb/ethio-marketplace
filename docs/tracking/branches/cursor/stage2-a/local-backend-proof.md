# Local backend proof (non-gating)

- Commit: `53939e7b8c0ef3eed8c8e4a5d675f3d9561eecb7`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47233734833

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 478 | 69 | applied 596/596 | 41 | 0 | 0 | 17 | 58 |
| email | 200 | 70 | applied 596/596 | 6 | 0 | 0 | 0 | 6 |
| webkit | 885 | 70 | applied 596/596 | 90 | 0 | 0 | 24 | 114 |
| 1 | 709 | 72 | applied 596/596 | 219 | 0 | 0 | 75 | 294 |
| 2 | 1323 | 90 | applied 596/596 | 85 | 0 | 0 | 53 | 138 |
| 3 | 641 | 70 | applied 596/596 | 116 | 0 | 0 | 26 | 142 |
| 4 | 742 | 63 | applied 596/596 | 100 | 0 | 0 | 24 | 124 |
| 5 | 585 | 57 | applied 596/596 | 156 | 0 | 0 | 60 | 216 |
| 6 | 640 | 68 | applied 596/596 | 152 | 0 | 0 | 2 | 154 |
| 7 | 682 | 70 | applied 596/596 | 247 | 0 | 0 | 1 | 248 |
| 8 | 653 | 72 | applied 596/596 | 161 | 0 | 0 | 2 | 163 |
| 9 | 710 | 71 | applied 596/596 | 162 | 0 | 0 | 8 | 170 |
| 10 | 662 | 69 | applied 596/596 | 198 | 0 | 0 | 58 | 256 |
| 11 | 728 | 75 | applied 596/596 | 194 | 0 | 0 | 0 | 194 |
| 12 | 729 | 71 | applied 596/596 | 185 | 0 | 0 | 5 | 190 |
| 13 | 659 | 73 | applied 596/596 | 150 | 0 | 0 | 0 | 150 |
| 14 | 684 | 71 | applied 596/596 | 97 | 0 | 0 | 11 | 108 |
| 15 | 791 | 91 | applied 596/596 | 169 | 0 | 0 | 25 | 194 |
| 16 | 706 | 72 | applied 596/596 | 266 | 0 | 0 | 32 | 298 |
| repeat | 1022 | 67 | applied 596/596 | 284 | 0 | 0 | 0 | 284 |
| TOTAL | — | — | — | 3078 | 0 | 0 | 423 | 3501 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 2 1323 s
- Repeat lane (DEC-283): Not repeated: e2e/legal-certify.spec.ts (24 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/screening-pipeline.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat by id: e2e/screening-pipeline.spec.ts — SCP-1, SCP-2 (2 of 7 tests, the ids on lines this push changed); Repeat cost: weights from run 47159254082 (2026-12-03), docs/tracking/branches/lovable/next/lane-weights.json at evidence e580578d7 (run 47159254082; 0 of 24 files unread); mean 6.9 s a repeated test, 448.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 4 test-project measures at the weights' median 3.2 s (e2e/screening-pipeline.spec.ts); Repeat: each 2 on both projects; 196 tests selected, 65 repeated; budget 909 s at 6.9 s a test; directly changed: 5 of 7 repeated; importers of a changed helper: 0 of 9; Repeat in WebKit (DEC-371): 6 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 8, webkit 8, 1 9, 2 12, 3 8, 4 7, 5 6, 6 7, 7 7, 8 8, 9 8, 10 8, 11 9, 12 8, 13 9, 14 7, 15 12, 16 8, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 135 files, weights from run 47159254082 (2026-12-03), docs/tracking/branches/lovable/next/lane-weights.json at evidence e580578d7 (run 47159254082; 0 of 24 files unread); mean 907 s, largest 909 s (+0 %); alone: none; unweighed (median 45 s): screening-pipeline.spec.ts; repeat budget 909 s; planned/test seconds: 1 907/525, 2 908/578, 3 906/466, 4 906/565, 5 906/431, 6 906/440, 7 907/477, 8 906/440, 9 907/484, 10 907/475, 11 906/532, 12 907/535, 13 906/473, 14 909/480, 15 907/575, 16 906/487
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 47233734833-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47233734833-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47233734833-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47233734833-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 47233734833-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47233734833-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 47233734833-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 47233734833-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 47233734833-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 47233734833-local-7
  - 8: [e2e:teardown] deleted 19 user(s) owned by process 47233734833-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 47233734833-local-9
  - 10: [e2e:teardown] deleted 11 user(s) owned by process 47233734833-local-10
  - 11: [e2e:teardown] deleted 9 user(s) owned by process 47233734833-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 47233734833-local-12
  - 13: [e2e:teardown] deleted 27 user(s) owned by process 47233734833-local-13
  - 14: [e2e:teardown] deleted 49 user(s) owned by process 47233734833-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 47233734833-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 47233734833-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47233734833-local-repeat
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
RLS on 103 of 103 public tables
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
