# Local backend proof (non-gating)

- Commit: `bb48b4d0508039617df4f0f9d53f327f198058b2`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48031343458

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 547 | 73 | applied 633/633 | 49 | 0 | 0 | 17 | 66 |
| email | 206 | 76 | applied 633/633 | 6 | 0 | 0 | 0 | 6 |
| webkit | 880 | 74 | applied 633/633 | 90 | 0 | 0 | 24 | 114 |
| 1 | 1010 | 97 | applied 633/633 | 322 | 0 | 0 | 86 | 408 |
| 2 | 924 | 100 | applied 633/633 | 86 | 0 | 0 | 12 | 98 |
| 3 | 795 | 90 | applied 633/633 | 123 | 2 | 0 | 9 | 134 |
| 4 | 857 | 93 | applied 633/633 | 144 | 0 | 0 | 24 | 168 |
| 5 | 739 | 78 | applied 633/633 | 135 | 0 | 0 | 29 | 164 |
| 6 | 630 | 71 | applied 633/633 | 168 | 0 | 0 | 6 | 174 |
| 7 | 632 | 71 | applied 633/633 | 209 | 0 | 0 | 2 | 211 |
| 8 | 794 | 93 | applied 633/633 | 184 | 0 | 0 | 6 | 190 |
| 9 | 692 | 60 | applied 633/633 | 134 | 0 | 0 | 16 | 150 |
| 10 | 720 | 71 | applied 633/633 | 208 | 0 | 0 | 48 | 256 |
| 11 | 783 | 76 | applied 633/633 | 150 | 0 | 0 | 4 | 154 |
| 12 | 681 | 72 | applied 633/633 | 223 | 0 | 0 | 3 | 226 |
| 13 | 699 | 75 | applied 633/633 | 156 | 0 | 0 | 112 | 268 |
| 14 | 772 | 76 | applied 633/633 | 186 | 0 | 0 | 0 | 186 |
| 15 | 713 | 82 | applied 633/633 | 138 | 0 | 0 | 20 | 158 |
| 16 | 824 | 79 | applied 633/633 | 212 | 0 | 0 | 14 | 226 |
| repeat | 1202 | 95 | applied 633/633 | 122 | 0 | 0 | 2 | 124 |
| TOTAL | — | — | — | 3045 | 2 | 0 | 434 | 3481 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1202 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (11 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat by id: e2e/failure-crawl-admin-system.spec.ts — FCR-91 (1 of 12 tests, the ids on lines this push changed); Repeat cost: weights from run 47924073310 (2026-12-07), docs/tracking/lane-weights.json at evidence c78f10d20 (run 47924073310; 0 of 29 files unread); mean 14.8 s a repeated test, 457.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 2 on both projects; 101 tests selected, 31 repeated; budget 999 s at 14.8 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 1 of 9; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 9, webkit 9, 1 13, 2 14, 3 12, 4 13, 5 10, 6 8, 7 8, 8 13, 9 6, 10 8, 11 9, 12 8, 13 9, 14 9, 15 10, 16 10, repeat 13
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 47924073310 (2026-12-07), docs/tracking/lane-weights.json at evidence c78f10d20 (run 47924073310; 0 of 29 files unread); mean 998 s, largest 999 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 999 s; planned/test seconds: 1 996/793, 2 998/682, 3 998/584, 4 999/651, 5 998/544, 6 998/456, 7 999/459, 8 997/584, 9 999/537, 10 997/524, 11 997/586, 12 997/522, 13 997/513, 14 997/568, 15 997/509, 16 998/610
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 48031343458-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48031343458-local-webkit
  - 1: [e2e:teardown] deleted 13 user(s) owned by process 48031343458-local-1
  - 2: [e2e:teardown] deleted 53 user(s) owned by process 48031343458-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-4
  - 5: [e2e:teardown] deleted 23 user(s) owned by process 48031343458-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 48031343458-local-6
  - 7: [e2e:teardown] deleted 11 user(s) owned by process 48031343458-local-7
  - 8: [e2e:teardown] deleted 9 user(s) owned by process 48031343458-local-8
  - 9: [e2e:teardown] deleted 57 user(s) owned by process 48031343458-local-9
  - 10: [e2e:teardown] deleted 13 user(s) owned by process 48031343458-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 48031343458-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-13
  - 14: [e2e:teardown] deleted 5 user(s) owned by process 48031343458-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 48031343458-local-15
  - 16: [e2e:teardown] deleted 53 user(s) owned by process 48031343458-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 48031343458-local-repeat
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
RLS on 107 of 107 public tables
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

## Lane 3
- Step failure:
Step smoke: outcome failure
  
- admin-shell.spec.ts / Admin shell (U0) / A-7 moderator fixture: seven sections [listings, safety, safetyExceptions, safetyLog, safetyDials, safetyPolicy, audit], other deep links refused, admin tab still visible / mobile-360 — Error: moderator section census drifted
- admin-shell.spec.ts / Admin shell (U0) / A-7 moderator fixture: seven sections [listings, safety, safetyExceptions, safetyLog, safetyDials, safetyPolicy, audit], other deep links refused, admin tab still visible / desktop-1280 — Error: moderator section census drifted

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
