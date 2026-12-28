# Local backend proof (non-gating)

- Commit: `f1caaa30c2dc256023183ca04332849fb734f569`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52237961753

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 610 | 93 | applied 787/787 | 67 | 0 | 0 | 21 | 88 |
| email | 268 | 110 | applied 787/787 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1057 | 104 | applied 787/787 | 92 | 0 | 0 | 24 | 116 |
| 1 | 883 | 93 | applied 787/787 | 151 | 0 | 0 | 15 | 166 |
| 2 | 818 | 75 | applied 787/787 | 102 | 0 | 0 | 16 | 118 |
| 3 | 916 | 78 | applied 787/787 | 242 | 0 | 0 | 90 | 332 |
| 4 | 822 | 75 | applied 787/787 | 132 | 0 | 0 | 36 | 168 |
| 5 | 945 | 113 | applied 787/787 | 246 | 0 | 0 | 2 | 248 |
| 6 | 912 | 117 | applied 787/787 | 188 | 0 | 0 | 0 | 188 |
| 7 | 729 | 80 | applied 787/787 | 213 | 0 | 0 | 30 | 243 |
| 8 | 745 | 93 | applied 787/787 | 229 | 0 | 0 | 61 | 290 |
| 9 | 904 | 95 | applied 787/787 | 238 | 0 | 0 | 52 | 290 |
| 10 | 793 | 75 | applied 787/787 | 337 | 0 | 0 | 5 | 342 |
| 11 | 758 | 79 | applied 787/787 | 209 | 0 | 0 | 49 | 258 |
| 12 | 780 | 78 | applied 787/787 | 207 | 0 | 0 | 7 | 214 |
| 13 | 768 | 94 | applied 787/787 | 174 | 0 | 0 | 16 | 190 |
| 14 | 879 | 119 | applied 787/787 | 96 | 0 | 0 | 30 | 126 |
| 15 | 759 | 79 | applied 787/787 | 274 | 0 | 0 | 6 | 280 |
| 16 | 819 | 94 | applied 787/787 | 178 | 0 | 0 | 14 | 192 |
| repeat | 1513 | 133 | applied 787/787 | 192 | 0 | 0 | 0 | 192 |
| TOTAL | — | — | — | 3573 | 0 | 0 | 474 | 4047 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1513 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52228301121 (2026-12-28), docs/tracking/branches/lovable/next/lane-weights.json at evidence 89f4024d0 (run 52228301121; 0 of 70 files unread); mean 12.0 s a repeated test, 373.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.8 s; Repeat: each 3 on both projects; 31 tests selected, 31 repeated; budget 1160 s at 12.0 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 1 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 3 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 13, email 16, webkit 15, 1 13, 2 9, 3 10, 4 9, 5 17, 6 17, 7 10, 8 12, 9 12, 10 9, 11 10, 12 10, 13 12, 14 18, 15 10, 16 13, repeat 20
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52228301121 (2026-12-28), docs/tracking/branches/lovable/next/lane-weights.json at evidence 89f4024d0 (run 52228301121; 0 of 70 files unread); mean 1160 s, largest 1160 s (+0 %); alone: none; unweighed (median 33 s): none; repeat budget 1160 s; planned/test seconds: 1 1159/670, 2 1160/623, 3 1160/611, 4 1160/642, 5 1160/703, 6 1159/666, 7 1159/543, 8 1159/545, 9 1159/585, 10 1160/611, 11 1159/573, 12 1160/597, 13 1159/570, 14 1160/629, 15 1160/573, 16 1159/604
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52237961753-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52237961753-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52237961753-local-webkit
  - 1: [e2e:teardown] deleted 9 user(s) owned by process 52237961753-local-1
  - 2: [e2e:teardown] deleted 43 user(s) owned by process 52237961753-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 52237961753-local-3
  - 4: [e2e:teardown] deleted 39 user(s) owned by process 52237961753-local-4
  - 5: [e2e:teardown] deleted 135 user(s) owned by process 52237961753-local-5
  - 6: [e2e:teardown] deleted 59 user(s) owned by process 52237961753-local-6
  - 7: [e2e:teardown] deleted 17 user(s) owned by process 52237961753-local-7
  - 8: [e2e:teardown] deleted 27 user(s) owned by process 52237961753-local-8
  - 9: [e2e:teardown] deleted 13 user(s) owned by process 52237961753-local-9
  - 10: [e2e:teardown] deleted 147 user(s) owned by process 52237961753-local-10
  - 11: [e2e:teardown] deleted 39 user(s) owned by process 52237961753-local-11
  - 12: [e2e:teardown] deleted 11 user(s) owned by process 52237961753-local-12
  - 13: [e2e:teardown] deleted 31 user(s) owned by process 52237961753-local-13
  - 14: [e2e:teardown] deleted 55 user(s) owned by process 52237961753-local-14
  - 15: [e2e:teardown] deleted 89 user(s) owned by process 52237961753-local-15
  - 16: [e2e:teardown] deleted 13 user(s) owned by process 52237961753-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52237961753-local-repeat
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
