# Local backend proof (non-gating)

- Commit: `a67999a8859c7986aa15698eb3e8f77dab361be1`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52693978738

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 636 | 111 | applied 815/815 | 67 | 0 | 0 | 21 | 88 |
| email | 274 | 119 | applied 815/815 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1129 | 124 | applied 815/815 | 92 | 0 | 0 | 24 | 116 |
| 1 | 965 | 100 | applied 815/815 | 173 | 1 | 0 | 18 | 192 |
| 2 | 1022 | 146 | applied 815/815 | 157 | 0 | 0 | 15 | 172 |
| 3 | 818 | 84 | applied 815/815 | 151 | 0 | 0 | 13 | 164 |
| 4 | 975 | 122 | applied 815/815 | 273 | 0 | 0 | 115 | 388 |
| 5 | 907 | 133 | applied 815/815 | 148 | 0 | 0 | 3 | 151 |
| 6 | 778 | 89 | applied 815/815 | 204 | 0 | 0 | 0 | 204 |
| 7 | 784 | 111 | applied 815/815 | 263 | 0 | 0 | 3 | 266 |
| 8 | 802 | 87 | applied 815/815 | 202 | 0 | 0 | 40 | 242 |
| 9 | 764 | 82 | applied 815/815 | 191 | 0 | 0 | 15 | 206 |
| 10 | 813 | 84 | applied 815/815 | 254 | 0 | 0 | 14 | 268 |
| 11 | 770 | 83 | applied 815/815 | 157 | 0 | 0 | 41 | 198 |
| 12 | 1003 | 133 | applied 815/815 | 248 | 0 | 0 | 10 | 258 |
| 13 | 780 | 85 | applied 815/815 | 171 | 0 | 0 | 13 | 184 |
| 14 | 1030 | 149 | applied 815/815 | 259 | 0 | 0 | 53 | 312 |
| 15 | 927 | 108 | applied 815/815 | 246 | 0 | 0 | 0 | 246 |
| 16 | 1051 | 131 | applied 815/815 | 178 | 0 | 0 | 80 | 258 |
| repeat | 1549 | 124 | applied 815/815 | 149 | 0 | 0 | 3 | 152 |
| TOTAL | — | — | — | 3589 | 1 | 0 | 481 | 4071 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1549 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-attributes-library.spec.ts (20 tests); Not repeated: e2e/admin-categories-console.spec.ts (17 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (26 tests); Repeat by id: e2e/admin-attributes-library.spec.ts — AT-2 (1 of 21 tests, the ids on lines this push changed); Repeat by id: e2e/admin-categories-console.spec.ts — CT-5 (1 of 18 tests, the ids on lines this push changed); Repeat cost: weights from run 52685041568 (2026-12-30), docs/tracking/branches/cursor/s5-f/lane-weights.json at evidence 0a262c50f (run 52685041568; 0 of 76 files unread); mean 14.1 s a repeated test, 537.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.8 s; Repeat: each 2 on both projects; 101 tests selected, 38 repeated; budget 1157 s at 14.1 s a test; directly changed: 4 of 5 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 16, email 18, webkit 19, 1 14, 2 23, 3 11, 4 19, 5 21, 6 12, 7 16, 8 12, 9 11, 10 11, 11 11, 12 21, 13 11, 14 24, 15 16, 16 20, repeat 19
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52685041568 (2026-12-30), docs/tracking/branches/cursor/s5-f/lane-weights.json at evidence 0a262c50f (run 52685041568; 0 of 76 files unread); mean 1156 s, largest 1157 s (+0 %); alone: none; unweighed (median 34 s): none; repeat budget 1157 s; planned/test seconds: 1 1156/751, 2 1156/753, 3 1156/631, 4 1156/731, 5 1155/643, 6 1157/576, 7 1156/580, 8 1155/609, 9 1155/570, 10 1155/608, 11 1155/580, 12 1155/736, 13 1156/594, 14 1155/760, 15 1156/703, 16 1156/791
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52693978738-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52693978738-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52693978738-local-webkit
  - 1: [e2e:teardown] deleted 19 user(s) owned by process 52693978738-local-1
  - 2: [e2e:teardown] deleted 59 user(s) owned by process 52693978738-local-2
  - 3: [e2e:teardown] deleted 77 user(s) owned by process 52693978738-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 52693978738-local-4
  - 5: [e2e:teardown] deleted 73 user(s) owned by process 52693978738-local-5
  - 6: [e2e:teardown] deleted 77 user(s) owned by process 52693978738-local-6
  - 7: [e2e:teardown] deleted 73 user(s) owned by process 52693978738-local-7
  - 8: [e2e:teardown] deleted 51 user(s) owned by process 52693978738-local-8
  - 9: [e2e:teardown] deleted 23 user(s) owned by process 52693978738-local-9
  - 10: [e2e:teardown] deleted 31 user(s) owned by process 52693978738-local-10
  - 11: [e2e:teardown] deleted 49 user(s) owned by process 52693978738-local-11
  - 12: [e2e:teardown] deleted 91 user(s) owned by process 52693978738-local-12
  - 13: [e2e:teardown] deleted 45 user(s) owned by process 52693978738-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 52693978738-local-14
  - 15: [e2e:teardown] deleted 27 user(s) owned by process 52693978738-local-15
  - 16: [e2e:teardown] deleted 29 user(s) owned by process 52693978738-local-16
  - repeat: not found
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
RLS on 199 of 199 public tables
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

## Lane 1
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-catalog.spec.ts / FAILURE CRAWL — the staff console's catalogue pages (DEC-459 c) / FCR-50 /admin/categories as staff: loads clean and says every failed read / mobile-360 — Error: failure-crawl-allowlist.txt:69 stale allowance: read /admin/categories rest countries GET

## Lane repeat
- Outside test — Timed out waiting 1277s for the test suite to run
- Outside test — Timed out waiting 1277s for the teardown for test suite to run

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
