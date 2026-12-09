# Local backend proof (non-gating)

- Commit: `d2e33770ba0108fe3dacd373ba2b304bc62c3bec`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48289059556

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 502 | 74 | applied 648/648 | 49 | 0 | 0 | 17 | 66 |
| email | 227 | 82 | applied 648/648 | 6 | 0 | 0 | 0 | 6 |
| webkit | 839 | 74 | applied 648/648 | 90 | 0 | 0 | 24 | 114 |
| 1 | 900 | 96 | applied 648/648 | 227 | 0 | 0 | 69 | 296 |
| 2 | 831 | 74 | applied 648/648 | 93 | 0 | 0 | 77 | 170 |
| 3 | 695 | 62 | applied 648/648 | 180 | 0 | 0 | 67 | 247 |
| 4 | 792 | 95 | applied 648/648 | 165 | 0 | 0 | 5 | 170 |
| 5 | 720 | 73 | applied 648/648 | 218 | 0 | 0 | 18 | 236 |
| 6 | 787 | 83 | applied 648/648 | 183 | 0 | 0 | 1 | 184 |
| 7 | 902 | 99 | applied 648/648 | 247 | 0 | 0 | 7 | 254 |
| 8 | 769 | 76 | applied 648/648 | 120 | 0 | 0 | 2 | 122 |
| 9 | 710 | 75 | applied 648/648 | 147 | 0 | 0 | 25 | 172 |
| 10 | 667 | 75 | applied 648/648 | 106 | 0 | 0 | 8 | 114 |
| 11 | 737 | 77 | applied 648/648 | 125 | 0 | 0 | 15 | 140 |
| 12 | 662 | 75 | applied 648/648 | 208 | 0 | 0 | 16 | 224 |
| 13 | 747 | 64 | applied 648/648 | 161 | 0 | 1 | 8 | 170 |
| 14 | 711 | 74 | applied 648/648 | 240 | 0 | 0 | 40 | 280 |
| 15 | 793 | 88 | applied 648/648 | 145 | 0 | 0 | 27 | 172 |
| 16 | 726 | 76 | applied 648/648 | 228 | 0 | 0 | 6 | 234 |
| repeat | 1250 | 92 | applied 648/648 | 324 | 0 | 0 | 0 | 324 |
| TOTAL | — | — | — | 3262 | 0 | 1 | 432 | 3695 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1250 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/my-listings-screening.spec.ts (7 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/screening-judge.spec.ts (10 tests); Repeat cost: weights from run 48200739761 (2026-12-09), docs/tracking/branches/lovable/next/lane-weights.json at evidence df51af5c7 (run 48200739761; 0 of 31 files unread); mean 5.9 s a repeated test, 463.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 174 tests selected, 79 repeated; budget 977 s at 5.9 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 2 of 7; Repeat in WebKit (DEC-371): 2 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 11, webkit 8, 1 13, 2 9, 3 7, 4 13, 5 8, 6 11, 7 14, 8 9, 9 9, 10 8, 11 10, 12 9, 13 7, 14 9, 15 12, 16 9, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48200739761 (2026-12-09), docs/tracking/branches/lovable/next/lane-weights.json at evidence df51af5c7 (run 48200739761; 0 of 31 files unread); mean 976 s, largest 977 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 977 s; planned/test seconds: 1 976/684, 2 976/630, 3 977/526, 4 976/576, 5 977/515, 6 976/585, 7 977/671, 8 976/570, 9 976/513, 10 976/467, 11 976/537, 12 976/467, 13 976/577, 14 977/512, 15 976/570, 16 976/536
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 48289059556-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48289059556-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48289059556-local-webkit
  - 1: [e2e:teardown] deleted 47 user(s) owned by process 48289059556-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48289059556-local-2
  - 3: [e2e:teardown] deleted 15 user(s) owned by process 48289059556-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 48289059556-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 48289059556-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 48289059556-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 48289059556-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 48289059556-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 48289059556-local-9
  - 10: [e2e:teardown] deleted 25 user(s) owned by process 48289059556-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 48289059556-local-11
  - 12: [e2e:teardown] deleted 87 user(s) owned by process 48289059556-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 48289059556-local-13
  - 14: [e2e:teardown] deleted 33 user(s) owned by process 48289059556-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 48289059556-local-15
  - 16: [e2e:teardown] deleted 9 user(s) owned by process 48289059556-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 48289059556-local-repeat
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
RLS on 109 of 109 public tables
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

## Lane 13
- user-guides.spec.ts / The Guide on the pages people use (P-1c turn b, D315) / UG-9 every covered member route draws exactly one Guide signed in / desktop-1280 — Test timeout of 60000ms exceeded.

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
