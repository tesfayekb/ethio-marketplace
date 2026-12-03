# Local backend proof (non-gating)

- Commit: `4ea3290f4731666019515503a634a6aa9457fd0e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47009086929

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 522 | 75 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 214 | 69 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1123 | 88 | applied 589/589 | 90 | 0 | 0 | 24 | 114 |
| 1 | 671 | 69 | applied 589/589 | 245 | 0 | 0 | 69 | 314 |
| 2 | 694 | 62 | applied 589/589 | 187 | 0 | 0 | 7 | 194 |
| 3 | 718 | 74 | applied 589/589 | 104 | 0 | 0 | 60 | 164 |
| 4 | 713 | 67 | applied 589/589 | 122 | 0 | 0 | 10 | 132 |
| 5 | 673 | 70 | applied 589/589 | 122 | 0 | 0 | 24 | 146 |
| 6 | 836 | 81 | applied 589/589 | 188 | 0 | 0 | 46 | 234 |
| 7 | 585 | 56 | applied 589/589 | 213 | 0 | 0 | 3 | 216 |
| 8 | 657 | 59 | applied 589/589 | 123 | 0 | 0 | 7 | 130 |
| 9 | 708 | 71 | applied 589/589 | 185 | 0 | 0 | 10 | 195 |
| 10 | 850 | 90 | applied 589/589 | 186 | 0 | 0 | 8 | 194 |
| 11 | 674 | 72 | applied 589/589 | 182 | 0 | 0 | 34 | 216 |
| 12 | 747 | 70 | applied 589/589 | 153 | 0 | 0 | 65 | 218 |
| 13 | 610 | 60 | applied 589/589 | 180 | 0 | 0 | 4 | 184 |
| 14 | 627 | 68 | applied 589/589 | 139 | 0 | 0 | 5 | 144 |
| 15 | 822 | 90 | applied 589/589 | 183 | 0 | 0 | 5 | 188 |
| 16 | 667 | 70 | applied 589/589 | 131 | 0 | 0 | 25 | 156 |
| repeat | 1110 | 68 | applied 589/589 | 18 | 0 | 0 | 18 | 36 |
| TOTAL | — | — | — | 2798 | 0 | 0 | 441 | 3239 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1123 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat cost: weights from run 46836596989 (2026-12-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 7fd3a1bae (run 46836596989; 0 of 22 files unread); mean 49.2 s a repeated test, 443.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 62 tests selected, 9 repeated; budget 902 s at 49.2 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 1 of 9; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 12, 1 7, 2 7, 3 9, 4 8, 5 7, 6 10, 7 6, 8 6, 9 8, 10 12, 11 9, 12 8, 13 6, 14 7, 15 12, 16 7, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 46836596989 (2026-12-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 7fd3a1bae (run 46836596989; 0 of 22 files unread); mean 900 s, largest 902 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 902 s; planned/test seconds: 1 900/489, 2 900/517, 3 901/519, 4 900/520, 5 900/482, 6 901/633, 7 901/435, 8 900/495, 9 900/527, 10 901/631, 11 902/485, 12 901/573, 13 900/445, 14 900/436, 15 900/602, 16 901/477
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 47009086929-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47009086929-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47009086929-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47009086929-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 47009086929-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47009086929-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 47009086929-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 47009086929-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 47009086929-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 47009086929-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 47009086929-local-8
  - 9: [e2e:teardown] deleted 15 user(s) owned by process 47009086929-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 47009086929-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 47009086929-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 47009086929-local-12
  - 13: [e2e:teardown] deleted 47 user(s) owned by process 47009086929-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 47009086929-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 47009086929-local-15
  - 16: [e2e:teardown] deleted 21 user(s) owned by process 47009086929-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47009086929-local-repeat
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
