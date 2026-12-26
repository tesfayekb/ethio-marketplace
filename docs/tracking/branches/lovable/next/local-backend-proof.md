# Local backend proof (non-gating)

- Commit: `6b243e439370e285951b655a1d0b9a898deb372e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51895780186

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 680 | 121 | applied 755/755 | 67 | 0 | 0 | 21 | 88 |
| email | 198 | 73 | applied 755/755 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1176 | 111 | applied 755/755 | 90 | 0 | 0 | 24 | 114 |
| 1 | 874 | 103 | applied 755/755 | 275 | 0 | 0 | 127 | 402 |
| 2 | 773 | 88 | applied 755/755 | 163 | 0 | 0 | 11 | 174 |
| 3 | 914 | 119 | applied 755/755 | 140 | 0 | 0 | 18 | 158 |
| 4 | 943 | 117 | applied 755/755 | 130 | 0 | 0 | 28 | 158 |
| 5 | 681 | 89 | applied 755/755 | 212 | 0 | 0 | 8 | 220 |
| 6 | 689 | 72 | applied 755/755 | 248 | 0 | 0 | 6 | 254 |
| 7 | 961 | 120 | applied 755/755 | 230 | 0 | 0 | 76 | 306 |
| 8 | 900 | 111 | applied 755/755 | 170 | 0 | 0 | 24 | 194 |
| 9 | 888 | 96 | applied 755/755 | 171 | 0 | 0 | 11 | 182 |
| 10 | 661 | 86 | applied 755/755 | 222 | 0 | 0 | 48 | 270 |
| 11 | 910 | 111 | applied 755/755 | 218 | 0 | 0 | 6 | 224 |
| 12 | 942 | 116 | applied 755/755 | 186 | 0 | 0 | 6 | 192 |
| 13 | 748 | 85 | applied 755/755 | 175 | 0 | 0 | 6 | 181 |
| 14 | 839 | 90 | applied 755/755 | 173 | 0 | 0 | 9 | 182 |
| 15 | 1396 | 116 | applied 755/755 | 136 | 0 | 0 | 30 | 166 |
| 16 | 703 | 93 | applied 755/755 | 255 | 0 | 0 | 9 | 264 |
| repeat | 450 | 106 | applied 755/755 | 48 | 0 | 0 | 0 | 48 |
| TOTAL | — | — | — | 3315 | 0 | 0 | 468 | 3783 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 15 1396 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51877229357 (2026-12-26), docs/tracking/branches/cursor/s5-b/lane-weights.json at evidence 5869ec177 (run 51877229357; 0 of 65 files unread); mean 9.2 s a repeated test, 36.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 6 on both projects; 4 tests selected, 4 repeated; budget 1143 s at 9.2 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 18, email 9, webkit 16, 1 15, 2 11, 3 18, 4 17, 5 12, 6 9, 7 18, 8 16, 9 13, 10 11, 11 16, 12 17, 13 11, 14 11, 15 17, 16 12, repeat 15
- Lane plan (DEC-375 b): 16 lanes over 162 files, weights from run 51877229357 (2026-12-26), docs/tracking/branches/cursor/s5-b/lane-weights.json at evidence 5869ec177 (run 51877229357; 0 of 65 files unread); mean 1141 s, largest 1143 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1143 s; planned/test seconds: 1 1140/642, 2 1141/563, 3 1141/673, 4 1140/691, 5 1140/495, 6 1140/512, 7 1143/722, 8 1142/658, 9 1140/660, 10 1140/474, 11 1142/672, 12 1141/704, 13 1141/562, 14 1143/632, 15 1142/648, 16 1141/523
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51895780186-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51895780186-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51895780186-local-webkit
  - 1: [e2e:teardown] deleted 41 user(s) owned by process 51895780186-local-1
  - 2: [e2e:teardown] deleted 35 user(s) owned by process 51895780186-local-2
  - 3: [e2e:teardown] deleted 31 user(s) owned by process 51895780186-local-3
  - 4: [e2e:teardown] deleted 35 user(s) owned by process 51895780186-local-4
  - 5: [e2e:teardown] deleted 69 user(s) owned by process 51895780186-local-5
  - 6: [e2e:teardown] deleted 61 user(s) owned by process 51895780186-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 51895780186-local-7
  - 8: [e2e:teardown] deleted 59 user(s) owned by process 51895780186-local-8
  - 9: [e2e:teardown] deleted 79 user(s) owned by process 51895780186-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 51895780186-local-10
  - 11: [e2e:teardown] deleted 45 user(s) owned by process 51895780186-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 51895780186-local-12
  - 13: [e2e:teardown] deleted 13 user(s) owned by process 51895780186-local-13
  - 14: [e2e:teardown] deleted 25 user(s) owned by process 51895780186-local-14
  - 15: [e2e:teardown] deleted 73 user(s) owned by process 51895780186-local-15
  - 16: [e2e:teardown] deleted 69 user(s) owned by process 51895780186-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51895780186-local-repeat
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
RLS on 177 of 177 public tables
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
