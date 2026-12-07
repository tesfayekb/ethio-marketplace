# Local backend proof (non-gating)

- Commit: `0becb25537155bac908480ed421a4e131f5ac8f2`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47893386564

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 501 | 71 | applied 623/623 | 49 | 0 | 0 | 17 | 66 |
| email | 197 | 74 | applied 623/623 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1440 | 72 | applied 623/623 | 89 | 0 | 1 | 24 | 114 |
| 1 | 942 | 72 | applied 623/623 | 247 | 1 | 0 | 84 | 332 |
| 2 | 727 | 72 | applied 623/623 | 126 | 0 | 0 | 28 | 154 |
| 3 | 877 | 95 | applied 623/623 | 109 | 0 | 0 | 37 | 146 |
| 4 | 698 | 73 | applied 623/623 | 129 | 0 | 0 | 5 | 134 |
| 5 | 681 | 71 | applied 623/623 | 148 | 0 | 0 | 1 | 149 |
| 6 | 695 | 72 | applied 623/623 | 163 | 0 | 0 | 11 | 174 |
| 7 | 638 | 72 | applied 623/623 | 166 | 0 | 0 | 46 | 212 |
| 8 | 766 | 92 | applied 623/623 | 139 | 0 | 0 | 9 | 148 |
| 9 | 754 | 77 | applied 623/623 | 162 | 0 | 0 | 22 | 184 |
| 10 | 1010 | 76 | applied 623/623 | 268 | 0 | 0 | 8 | 276 |
| 11 | 666 | 70 | applied 623/623 | 175 | 0 | 0 | 61 | 236 |
| 12 | 683 | 73 | applied 623/623 | 190 | 0 | 0 | 2 | 192 |
| 13 | 613 | 64 | applied 623/623 | 184 | 0 | 0 | 4 | 188 |
| 14 | 659 | 72 | applied 623/623 | 173 | 0 | 0 | 61 | 234 |
| 15 | 731 | 72 | applied 623/623 | 223 | 0 | 0 | 7 | 230 |
| 16 | 669 | 72 | applied 623/623 | 136 | 0 | 0 | 4 | 140 |
| repeat | 1294 | 85 | applied 623/623 | 139 | 0 | 0 | 25 | 164 |
| TOTAL | — | — | — | 3021 | 1 | 1 | 456 | 3479 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1440 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (11 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat by id: e2e/failure-crawl-member-public.spec.ts — FCR-90 (1 of 8 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-public.spec.ts — FCR-89 (1 of 15 tests, the ids on lines this push changed); Repeat cost: weights from run 47756664449 (2026-12-07), docs/tracking/branches/lovable/next/lane-weights.json at evidence e43c5f836 (run 47756664449; 0 of 28 files unread); mean 11.6 s a repeated test, 476.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 10 test-project measures at the weights' median 3.3 s (e2e/my-listings-screening.spec.ts); Repeat: each 2 on both projects; 101 tests selected, 41 repeated; budget 957 s at 11.6 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 4 of 10; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass; Not repeated (time cap): admin-services.spec.ts / AI AND SAFETY — the Stage 2 screens at their real doors / ASF-4 Policy reads named codes, then adds a run-named retired scratch code, changes its kind and reads it back / desktop-1280; Not repeated (time cap): admin-services.spec.ts / AI AND SAFETY — the Stage 2 screens at their real doors / ASF-5 a stop-only staff member opens Emergency stop from the menu, gets no tabs and sees the real closed count / desktop-1280
- Database session samples during each start (INC-944): smoke 8, email 8, webkit 8, 1 8, 2 8, 3 13, 4 8, 5 8, 6 8, 7 8, 8 13, 9 10, 10 9, 11 8, 12 8, 13 7, 14 8, 15 8, 16 8, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 138 files, weights from run 47756664449 (2026-12-07), docs/tracking/branches/lovable/next/lane-weights.json at evidence e43c5f836 (run 47756664449; 0 of 28 files unread); mean 955 s, largest 957 s (+0 %); alone: none; unweighed (median 41 s): my-listings-screening.spec.ts; repeat budget 957 s; planned/test seconds: 1 954/520, 2 957/553, 3 953/651, 4 954/529, 5 955/502, 6 955/519, 7 955/466, 8 955/559, 9 954/522, 10 953/530, 11 957/486, 12 955/443, 13 953/447, 14 955/476, 15 957/555, 16 957/493
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47893386564-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47893386564-local-email
  - webkit: [e2e:teardown] deleted 5 user(s) owned by process 47893386564-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 47893386564-local-1
  - 2: [e2e:teardown] deleted 63 user(s) owned by process 47893386564-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 47893386564-local-3
  - 4: [e2e:teardown] deleted 11 user(s) owned by process 47893386564-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 47893386564-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 47893386564-local-6
  - 7: [e2e:teardown] deleted 13 user(s) owned by process 47893386564-local-7
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 47893386564-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 47893386564-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 47893386564-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 47893386564-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 47893386564-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47893386564-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 47893386564-local-14
  - 15: [e2e:teardown] deleted 47 user(s) owned by process 47893386564-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 47893386564-local-16
  - repeat: [e2e:teardown] deleted 6 user(s) owned by process 47893386564-local-repeat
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

## Lane webkit
- mfa-stepup.spec.ts / U1f step-up authentication / MF-1 enroll: QR + secret shown, a generated code activates the factor / webkit-1280 — Test timeout of 60000ms exceeded.

## Lane 1
- Step failure:
Step smoke: outcome failure
  
- shell.spec.ts / app shell / FT-1 the footer brand and three link columns fit every width / mobile-360 — Error: expect(received).toBeLessThanOrEqual(expected)

## Lane repeat
- Outside test — Timed out waiting 48s for the test suite to run
- Outside test — Timed out waiting 48s for the teardown for test suite to run

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
