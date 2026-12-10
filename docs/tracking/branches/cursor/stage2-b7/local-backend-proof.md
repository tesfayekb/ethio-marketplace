# Local backend proof (non-gating)

- Commit: `6fdef0c46eccdbfb052d4dd738286b180cbc266c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48563215496

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 550 | 76 | applied 659/659 | 53 | 0 | 0 | 17 | 70 |
| email | 261 | 98 | applied 659/659 | 6 | 0 | 0 | 0 | 6 |
| webkit | 905 | 76 | applied 659/659 | 90 | 0 | 0 | 24 | 114 |
| 1 | 1006 | 101 | applied 659/659 | 331 | 0 | 0 | 75 | 406 |
| 2 | 860 | 97 | applied 659/659 | 82 | 0 | 0 | 30 | 112 |
| 3 | 610 | 75 | applied 659/659 | 193 | 0 | 0 | 17 | 210 |
| 4 | 752 | 94 | applied 659/659 | 107 | 0 | 0 | 5 | 112 |
| 5 | 701 | 75 | applied 659/659 | 136 | 0 | 0 | 62 | 198 |
| 6 | 831 | 97 | applied 659/659 | 164 | 0 | 0 | 32 | 196 |
| 7 | 831 | 98 | applied 659/659 | 140 | 0 | 0 | 10 | 150 |
| 8 | 773 | 94 | applied 659/659 | 136 | 0 | 0 | 12 | 148 |
| 9 | 690 | 76 | applied 659/659 | 216 | 0 | 0 | 12 | 228 |
| 10 | 632 | 73 | applied 659/659 | 213 | 0 | 0 | 63 | 276 |
| 11 | 681 | 73 | applied 659/659 | 165 | 0 | 0 | 5 | 170 |
| 12 | 709 | 76 | applied 659/659 | 205 | 0 | 0 | 11 | 216 |
| 13 | 723 | 78 | applied 659/659 | 188 | 0 | 0 | 1 | 189 |
| 14 | 726 | 74 | applied 659/659 | 173 | 0 | 0 | 1 | 174 |
| 15 | 706 | 76 | applied 659/659 | 158 | 0 | 0 | 4 | 162 |
| 16 | 784 | 81 | applied 659/659 | 214 | 0 | 0 | 58 | 272 |
| repeat | 1059 | 64 | applied 659/659 | 272 | 0 | 0 | 0 | 272 |
| TOTAL | — | — | — | 3242 | 0 | 0 | 439 | 3681 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1059 s
- Repeat lane (DEC-283): Repeat cost: weights from run 48471325267 (2026-12-10), docs/tracking/branches/lovable/next/lane-weights.json at evidence d4082b1e4 (run 48471325267; 0 of 34 files unread); mean 7.3 s a repeated test, 499.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 2 on both projects; 68 tests selected, 68 repeated; budget 1047 s at 7.3 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 1 of 1; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 5 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 14, webkit 9, 1 14, 2 14, 3 9, 4 13, 5 9, 6 13, 7 14, 8 13, 9 9, 10 9, 11 9, 12 9, 13 10, 14 9, 15 9, 16 10, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48471325267 (2026-12-10), docs/tracking/branches/lovable/next/lane-weights.json at evidence d4082b1e4 (run 48471325267; 0 of 34 files unread); mean 1046 s, largest 1047 s (+0 %); alone: none; unweighed (median 52 s): none; repeat budget 1047 s; planned/test seconds: 1 1045/774, 2 1045/643, 3 1046/428, 4 1047/549, 5 1047/504, 6 1047/606, 7 1047/619, 8 1047/562, 9 1046/482, 10 1046/437, 11 1047/512, 12 1046/502, 13 1047/524, 14 1046/537, 15 1046/527, 16 1047/572
- Teardown:
  - smoke: [e2e:teardown] deleted 14 user(s) owned by process 48563215496-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48563215496-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48563215496-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 48563215496-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48563215496-local-2
  - 3: [e2e:teardown] deleted 35 user(s) owned by process 48563215496-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 48563215496-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 48563215496-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 48563215496-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 48563215496-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 48563215496-local-8
  - 9: [e2e:teardown] deleted 47 user(s) owned by process 48563215496-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 48563215496-local-10
  - 11: [e2e:teardown] deleted 93 user(s) owned by process 48563215496-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 48563215496-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 48563215496-local-13
  - 14: [e2e:teardown] deleted 21 user(s) owned by process 48563215496-local-14
  - 15: [e2e:teardown] deleted 11 user(s) owned by process 48563215496-local-15
  - 16: [e2e:teardown] deleted 33 user(s) owned by process 48563215496-local-16
  - repeat: [e2e:teardown] deleted 26 user(s) owned by process 48563215496-local-repeat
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
RLS on 114 of 114 public tables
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
