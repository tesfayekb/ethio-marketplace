# Local backend proof (non-gating)

- Commit: `2d32e544bf8ae2dbc7a8d0dae5dc7c154cf2c895`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50697458360

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 516 | 93 | applied 703/703 | 67 | 0 | 0 | 21 | 88 |
| email | 257 | 132 | applied 703/703 | 6 | 0 | 0 | 0 | 6 |
| webkit | 978 | 170 | applied 703/703 | 90 | 0 | 0 | 24 | 114 |
| 1 | 1137 | 171 | applied 703/703 | 355 | 0 | 0 | 71 | 426 |
| 2 | 731 | 92 | applied 703/703 | 142 | 0 | 0 | 40 | 182 |
| 3 | 824 | 205 | applied 703/703 | 121 | 0 | 0 | 7 | 128 |
| 4 | 774 | 196 | applied 703/703 | 109 | 0 | 0 | 23 | 132 |
| 5 | 779 | 176 | applied 703/703 | 178 | 0 | 0 | 59 | 237 |
| 6 | 926 | 173 | applied 703/703 | 186 | 0 | 0 | 16 | 202 |
| 7 | 773 | 143 | applied 703/703 | 196 | 0 | 0 | 10 | 206 |
| 8 | 931 | 168 | applied 703/703 | 163 | 0 | 0 | 59 | 222 |
| 9 | 862 | 140 | applied 703/703 | 127 | 0 | 0 | 11 | 138 |
| 10 | 836 | 115 | applied 703/703 | 157 | 0 | 0 | 9 | 166 |
| 11 | 955 | 171 | applied 703/703 | 172 | 0 | 0 | 2 | 174 |
| 12 | 811 | 186 | applied 703/703 | 173 | 0 | 0 | 35 | 208 |
| 13 | 820 | 180 | applied 703/703 | 252 | 0 | 0 | 38 | 290 |
| 14 | 887 | 98 | applied 703/703 | 244 | 0 | 0 | 6 | 250 |
| 15 | 929 | 188 | applied 703/703 | 213 | 0 | 0 | 7 | 220 |
| 16 | 899 | 159 | applied 703/703 | 162 | 0 | 0 | 16 | 178 |
| repeat | 1248 | 178 | applied 703/703 | 438 | 0 | 0 | 6 | 444 |
| TOTAL | — | — | — | 3551 | 0 | 0 | 460 | 4011 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1248 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/messages-safety.spec.ts (8 tests); Not repeated: e2e/messages-seller-tools.spec.ts (6 tests); Not repeated: e2e/my-listings-doors.spec.ts (14 tests); Not repeated: e2e/my-listings-screening.spec.ts (7 tests); Not repeated: e2e/notice-control.spec.ts (7 tests); Not repeated: e2e/notifications-core.spec.ts (10 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/screening-judge.spec.ts (12 tests); Not repeated: e2e/screening-readings.spec.ts (7 tests); Not repeated: e2e/screening-words.spec.ts (4 tests); Repeat cost: weights from run 50672740112 (2026-12-20), docs/tracking/branches/cursor/stage3-x1/lane-weights.json at evidence ea6ccb8bb (run 50672740112; 0 of 55 files unread); mean 4.8 s a repeated test, 517.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.9 s; Repeat: each 2 on both projects; 248 tests selected, 109 repeated; budget 1037 s at 4.8 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 8 of 19; Repeat in WebKit (DEC-371): 2 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 12 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 13, email 21, webkit 28, 1 28, 2 13, 3 34, 4 33, 5 29, 6 28, 7 23, 8 27, 9 22, 10 17, 11 28, 12 31, 13 29, 14 14, 15 32, 16 26, repeat 29
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50672740112 (2026-12-20), docs/tracking/branches/cursor/stage3-x1/lane-weights.json at evidence ea6ccb8bb (run 50672740112; 0 of 55 files unread); mean 1036 s, largest 1037 s (+0 %); alone: none; unweighed (median 40 s): none; repeat budget 1037 s; planned/test seconds: 1 1035/846, 2 1036/533, 3 1035/531, 4 1036/479, 5 1036/497, 6 1035/634, 7 1035/518, 8 1036/640, 9 1035/589, 10 1037/599, 11 1037/666, 12 1036/512, 13 1035/528, 14 1036/668, 15 1036/642, 16 1036/610
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50697458360-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50697458360-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50697458360-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 50697458360-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 50697458360-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 50697458360-local-3
  - 4: [e2e:teardown] deleted 25 user(s) owned by process 50697458360-local-4
  - 5: [e2e:teardown] deleted 41 user(s) owned by process 50697458360-local-5
  - 6: [e2e:teardown] deleted 35 user(s) owned by process 50697458360-local-6
  - 7: [e2e:teardown] deleted 23 user(s) owned by process 50697458360-local-7
  - 8: [e2e:teardown] deleted 29 user(s) owned by process 50697458360-local-8
  - 9: [e2e:teardown] deleted 81 user(s) owned by process 50697458360-local-9
  - 10: [e2e:teardown] deleted 37 user(s) owned by process 50697458360-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 50697458360-local-11
  - 12: [e2e:teardown] deleted 37 user(s) owned by process 50697458360-local-12
  - 13: [e2e:teardown] deleted 9 user(s) owned by process 50697458360-local-13
  - 14: [e2e:teardown] deleted 67 user(s) owned by process 50697458360-local-14
  - 15: [e2e:teardown] deleted 29 user(s) owned by process 50697458360-local-15
  - 16: [e2e:teardown] deleted 69 user(s) owned by process 50697458360-local-16
  - repeat: [e2e:teardown] deleted 14 user(s) owned by process 50697458360-local-repeat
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
RLS on 136 of 136 public tables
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
