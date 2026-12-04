# Local backend proof (non-gating)

- Commit: `c03c6995d190d8ff6a28ee8b065f9b00851a23b2`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47262777459

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 476 | 69 | applied 596/596 | 41 | 0 | 0 | 17 | 58 |
| email | 211 | 71 | applied 596/596 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1131 | 86 | applied 596/596 | 90 | 0 | 0 | 24 | 114 |
| 1 | 735 | 66 | applied 596/596 | 260 | 0 | 0 | 72 | 332 |
| 2 | 667 | 69 | applied 596/596 | 129 | 0 | 0 | 61 | 190 |
| 3 | 709 | 72 | applied 596/596 | 131 | 0 | 0 | 29 | 160 |
| 4 | 705 | 72 | applied 596/596 | 105 | 0 | 0 | 5 | 110 |
| 5 | 779 | 91 | applied 596/596 | 160 | 0 | 0 | 12 | 172 |
| 6 | 1268 | 81 | applied 596/596 | 197 | 0 | 0 | 1 | 198 |
| 7 | 617 | 56 | applied 596/596 | 158 | 0 | 0 | 16 | 174 |
| 8 | 687 | 71 | applied 596/596 | 145 | 0 | 0 | 39 | 184 |
| 9 | 744 | 78 | applied 596/596 | 140 | 0 | 0 | 14 | 154 |
| 10 | 734 | 74 | applied 596/596 | 164 | 0 | 0 | 12 | 176 |
| 11 | 652 | 70 | applied 596/596 | 116 | 0 | 0 | 10 | 126 |
| 12 | 690 | 70 | applied 596/596 | 234 | 0 | 0 | 2 | 236 |
| 13 | 619 | 66 | applied 596/596 | 168 | 0 | 0 | 14 | 182 |
| 14 | 796 | 78 | applied 596/596 | 211 | 0 | 0 | 61 | 272 |
| 15 | 731 | 78 | applied 596/596 | 178 | 0 | 0 | 10 | 188 |
| 16 | 732 | 74 | applied 596/596 | 161 | 0 | 0 | 24 | 185 |
| repeat | 1139 | 89 | applied 596/596 | 240 | 0 | 0 | 0 | 240 |
| TOTAL | — | — | — | 3034 | 0 | 0 | 423 | 3457 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 6 1268 s
- Repeat lane (DEC-283): Not repeated: e2e/legal-certify.spec.ts (24 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/screening-pipeline.spec.ts (2 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat by id: e2e/screening-pipeline.spec.ts — SCP-1, SCP-2, SCP-3, SCP-4, SCP-5 (5 of 7 tests, the ids on lines this push changed); Repeat cost: weights from run 47240874374 (2026-12-04), docs/tracking/branches/cursor/stage2-a/lane-weights.json at evidence a058d9b32 (run 47240874374; 0 of 25 files unread); mean 8.7 s a repeated test, 467.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 196 tests selected, 54 repeated; budget 939 s at 8.7 s a test; directly changed: 4 of 7 repeated; importers of a changed helper: 0 of 9; Repeat in WebKit (DEC-371): 6 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 9, webkit 11, 1 8, 2 8, 3 9, 4 9, 5 12, 6 11, 7 6, 8 8, 9 10, 10 9, 11 8, 12 8, 13 7, 14 10, 15 10, 16 9, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 135 files, weights from run 47240874374 (2026-12-04), docs/tracking/branches/cursor/stage2-a/lane-weights.json at evidence a058d9b32 (run 47240874374; 0 of 25 files unread); mean 938 s, largest 939 s (+0 %); alone: none; unweighed (median 49 s): none; repeat budget 939 s; planned/test seconds: 1 938/558, 2 938/463, 3 938/530, 4 939/526, 5 939/560, 6 938/531, 7 938/466, 8 938/517, 9 938/546, 10 937/541, 11 937/455, 12 938/519, 13 938/464, 14 939/593, 15 938/532, 16 938/528
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 47262777459-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47262777459-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47262777459-local-webkit
  - 1: [e2e:teardown] deleted 9 user(s) owned by process 47262777459-local-1
  - 2: [e2e:teardown] deleted 11 user(s) owned by process 47262777459-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47262777459-local-3
  - 4: [e2e:teardown] deleted 57 user(s) owned by process 47262777459-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 47262777459-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 47262777459-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 47262777459-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 47262777459-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 47262777459-local-9
  - 10: [e2e:teardown] deleted 27 user(s) owned by process 47262777459-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 47262777459-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 47262777459-local-12
  - 13: [e2e:teardown] deleted 5 user(s) owned by process 47262777459-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 47262777459-local-14
  - 15: [e2e:teardown] deleted 17 user(s) owned by process 47262777459-local-15
  - 16: [e2e:teardown] deleted 7 user(s) owned by process 47262777459-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47262777459-local-repeat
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
