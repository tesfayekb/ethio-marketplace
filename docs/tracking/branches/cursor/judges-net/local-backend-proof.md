# Local backend proof (non-gating)

- Commit: `692d19508aa6f8d087a177b32e0ae386307c3f66`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52784058946

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 561 | 102 | applied 821/821 | 67 | 0 | 0 | 21 | 88 |
| email | 273 | 122 | applied 821/821 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1171 | 131 | applied 821/821 | 92 | 0 | 0 | 24 | 116 |
| 1 | 866 | 84 | applied 821/821 | 168 | 0 | 0 | 40 | 208 |
| 2 | 1090 | 133 | applied 821/821 | 250 | 0 | 0 | 82 | 332 |
| 3 | 919 | 115 | applied 821/821 | 181 | 0 | 0 | 21 | 202 |
| 4 | 1021 | 133 | applied 821/821 | 130 | 0 | 0 | 14 | 144 |
| 5 | 990 | 135 | applied 821/821 | 182 | 0 | 0 | 6 | 188 |
| 6 | 963 | 121 | applied 821/821 | 224 | 0 | 0 | 20 | 244 |
| 7 | 972 | 122 | applied 821/821 | 268 | 0 | 0 | 16 | 284 |
| 8 | 727 | 84 | applied 821/821 | 147 | 0 | 0 | 25 | 172 |
| 9 | 782 | 83 | applied 821/821 | 275 | 0 | 0 | 39 | 314 |
| 10 | 1045 | 125 | applied 821/821 | 192 | 0 | 0 | 4 | 196 |
| 11 | 1037 | 149 | applied 821/821 | 222 | 0 | 0 | 2 | 224 |
| 12 | 861 | 91 | applied 821/821 | 199 | 0 | 0 | 17 | 216 |
| 13 | 1096 | 131 | applied 821/821 | 281 | 0 | 0 | 7 | 288 |
| 14 | 849 | 100 | applied 821/821 | 209 | 0 | 0 | 77 | 286 |
| 15 | 906 | 111 | applied 821/821 | 173 | 0 | 0 | 0 | 173 |
| 16 | 888 | 116 | applied 821/821 | 185 | 0 | 0 | 63 | 248 |
| repeat | 1252 | 137 | applied 821/821 | 216 | 0 | 0 | 8 | 224 |
| TOTAL | — | — | — | 3667 | 0 | 0 | 486 | 4153 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1252 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52733503707 (2026-12-30), docs/tracking/branches/cursor/stage3-x7/lane-weights.json at evidence 55449f13f (run 52733503707; 0 of 77 files unread); mean 8.8 s a repeated test, 495.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.9 s; Repeat: each 2 on both projects; 56 tests selected, 56 repeated; budget 1190 s at 8.8 s a test; directly changed: 4 of 4 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 14, email 18, webkit 20, 1 11, 2 21, 3 17, 4 21, 5 21, 6 18, 7 19, 8 11, 9 11, 10 19, 11 24, 12 12, 13 20, 14 14, 15 16, 16 17, repeat 21
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52733503707 (2026-12-30), docs/tracking/branches/cursor/stage3-x7/lane-weights.json at evidence 55449f13f (run 52733503707; 0 of 77 files unread); mean 1189 s, largest 1190 s (+0 %); alone: none; unweighed (median 40 s): none; repeat budget 1190 s; planned/test seconds: 1 1189/677, 2 1190/835, 3 1189/667, 4 1189/716, 5 1190/722, 6 1189/712, 7 1189/723, 8 1189/536, 9 1189/597, 10 1189/787, 11 1190/766, 12 1189/658, 13 1189/844, 14 1189/640, 15 1189/652, 16 1189/647
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52784058946-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52784058946-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52784058946-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 52784058946-local-1
  - 2: [e2e:teardown] deleted 19 user(s) owned by process 52784058946-local-2
  - 3: [e2e:teardown] deleted 59 user(s) owned by process 52784058946-local-3
  - 4: [e2e:teardown] deleted 29 user(s) owned by process 52784058946-local-4
  - 5: [e2e:teardown] deleted 31 user(s) owned by process 52784058946-local-5
  - 6: [e2e:teardown] deleted 61 user(s) owned by process 52784058946-local-6
  - 7: [e2e:teardown] deleted 9 user(s) owned by process 52784058946-local-7
  - 8: [e2e:teardown] deleted 21 user(s) owned by process 52784058946-local-8
  - 9: [e2e:teardown] deleted 61 user(s) owned by process 52784058946-local-9
  - 10: [e2e:teardown] deleted 105 user(s) owned by process 52784058946-local-10
  - 11: [e2e:teardown] deleted 45 user(s) owned by process 52784058946-local-11
  - 12: [e2e:teardown] deleted 87 user(s) owned by process 52784058946-local-12
  - 13: [e2e:teardown] deleted 61 user(s) owned by process 52784058946-local-13
  - 14: [e2e:teardown] deleted 103 user(s) owned by process 52784058946-local-14
  - 15: [e2e:teardown] deleted 41 user(s) owned by process 52784058946-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 52784058946-local-16
  - repeat: [e2e:teardown] deleted 6 user(s) owned by process 52784058946-local-repeat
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
RLS on 201 of 201 public tables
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
