# Local backend proof (non-gating)

- Commit: `cd1e9426c20165dc8bc1f792252593d382bebd23`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52228301121

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 626 | 94 | applied 784/784 | 67 | 0 | 0 | 21 | 88 |
| email | 258 | 105 | applied 784/784 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1171 | 111 | applied 784/784 | 92 | 0 | 0 | 24 | 116 |
| 1 | 804 | 89 | applied 784/784 | 320 | 0 | 0 | 70 | 390 |
| 2 | 801 | 92 | applied 784/784 | 168 | 0 | 0 | 12 | 180 |
| 3 | 896 | 99 | applied 784/784 | 174 | 0 | 0 | 20 | 194 |
| 4 | 1156 | 97 | applied 784/784 | 141 | 0 | 0 | 67 | 208 |
| 5 | 845 | 99 | applied 784/784 | 243 | 0 | 0 | 7 | 250 |
| 6 | 920 | 113 | applied 784/784 | 159 | 0 | 0 | 47 | 206 |
| 7 | 856 | 99 | applied 784/784 | 141 | 0 | 0 | 8 | 149 |
| 8 | 799 | 92 | applied 784/784 | 167 | 0 | 0 | 9 | 176 |
| 9 | 1047 | 115 | applied 784/784 | 229 | 0 | 0 | 59 | 288 |
| 10 | 794 | 103 | applied 784/784 | 177 | 0 | 0 | 29 | 206 |
| 11 | 752 | 93 | applied 784/784 | 236 | 0 | 0 | 2 | 238 |
| 12 | 883 | 97 | applied 784/784 | 215 | 0 | 0 | 15 | 230 |
| 13 | 786 | 90 | applied 784/784 | 176 | 0 | 0 | 8 | 184 |
| 14 | 943 | 99 | applied 784/784 | 178 | 0 | 0 | 8 | 186 |
| 15 | 800 | 83 | applied 784/784 | 238 | 0 | 0 | 12 | 250 |
| 16 | 961 | 112 | applied 784/784 | 246 | 0 | 0 | 56 | 302 |
| repeat | 1416 | 127 | applied 784/784 | 312 | 0 | 0 | 0 | 312 |
| TOTAL | — | — | — | 3685 | 0 | 0 | 474 | 4159 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1416 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52203316927 (2026-12-28), docs/tracking/branches/lovable/next/lane-weights.json at evidence 1935a81f4 (run 52203316927; 0 of 70 files unread); mean 6.4 s a repeated test, 161.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 6 on both projects; 25 tests selected, 25 repeated; budget 1188 s at 6.4 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 1 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 13, email 15, webkit 16, 1 12, 2 12, 3 14, 4 14, 5 14, 6 17, 7 14, 8 13, 9 17, 10 15, 11 12, 12 13, 13 12, 14 14, 15 11, 16 16, repeat 19
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52203316927 (2026-12-28), docs/tracking/branches/lovable/next/lane-weights.json at evidence 1935a81f4 (run 52203316927; 0 of 70 files unread); mean 1186 s, largest 1188 s (+0 %); alone: none; unweighed (median 40 s): none; repeat budget 1188 s; planned/test seconds: 1 1185/601, 2 1185/614, 3 1187/671, 4 1187/631, 5 1185/613, 6 1185/688, 7 1185/623, 8 1185/597, 9 1188/793, 10 1187/576, 11 1185/551, 12 1187/662, 13 1188/597, 14 1187/709, 15 1187/602, 16 1187/721
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52228301121-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52228301121-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52228301121-local-webkit
  - 1: [e2e:teardown] deleted 65 user(s) owned by process 52228301121-local-1
  - 2: [e2e:teardown] deleted 71 user(s) owned by process 52228301121-local-2
  - 3: [e2e:teardown] deleted 109 user(s) owned by process 52228301121-local-3
  - 4: [e2e:teardown] deleted 25 user(s) owned by process 52228301121-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 52228301121-local-5
  - 6: [e2e:teardown] deleted 25 user(s) owned by process 52228301121-local-6
  - 7: [e2e:teardown] deleted 41 user(s) owned by process 52228301121-local-7
  - 8: [e2e:teardown] deleted 31 user(s) owned by process 52228301121-local-8
  - 9: [e2e:teardown] deleted 23 user(s) owned by process 52228301121-local-9
  - 10: [e2e:teardown] deleted 45 user(s) owned by process 52228301121-local-10
  - 11: [e2e:teardown] deleted 35 user(s) owned by process 52228301121-local-11
  - 12: [e2e:teardown] deleted 63 user(s) owned by process 52228301121-local-12
  - 13: [e2e:teardown] deleted 15 user(s) owned by process 52228301121-local-13
  - 14: [e2e:teardown] deleted 61 user(s) owned by process 52228301121-local-14
  - 15: [e2e:teardown] deleted 65 user(s) owned by process 52228301121-local-15
  - 16: [e2e:teardown] deleted 45 user(s) owned by process 52228301121-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52228301121-local-repeat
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
RLS on 197 of 197 public tables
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
