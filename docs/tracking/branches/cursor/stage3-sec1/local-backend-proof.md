# Local backend proof (non-gating)

- Commit: `9c0bb7c9ed0e6927d897113eeb654e73b2c8379e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53088814521

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 705 | 135 | applied 832/832 | 67 | 0 | 0 | 21 | 88 |
| email | 248 | 111 | applied 832/832 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1231 | 139 | applied 832/832 | 92 | 0 | 0 | 24 | 116 |
| 1 | 939 | 123 | applied 832/832 | 126 | 0 | 0 | 50 | 176 |
| 2 | 1005 | 129 | applied 832/832 | 147 | 0 | 0 | 17 | 164 |
| 3 | 977 | 134 | applied 832/832 | 115 | 0 | 0 | 41 | 156 |
| 4 | 916 | 115 | applied 832/832 | 265 | 0 | 0 | 135 | 400 |
| 5 | 898 | 139 | applied 832/832 | 185 | 0 | 0 | 3 | 188 |
| 6 | 1054 | 135 | applied 832/832 | 198 | 0 | 0 | 18 | 216 |
| 7 | 1032 | 154 | applied 832/832 | 191 | 0 | 0 | 33 | 224 |
| 8 | 877 | 131 | applied 832/832 | 135 | 0 | 0 | 5 | 140 |
| 9 | 781 | 89 | applied 832/832 | 224 | 0 | 0 | 14 | 238 |
| 10 | 782 | 86 | applied 832/832 | 223 | 0 | 0 | 3 | 226 |
| 11 | 862 | 112 | applied 832/832 | 231 | 0 | 0 | 1 | 232 |
| 12 | 834 | 106 | applied 832/832 | 234 | 0 | 0 | 2 | 236 |
| 13 | 1083 | 146 | applied 832/832 | 271 | 0 | 0 | 22 | 293 |
| 14 | 964 | 112 | applied 832/832 | 248 | 0 | 0 | 78 | 326 |
| 15 | 824 | 102 | applied 832/832 | 302 | 0 | 0 | 8 | 310 |
| 16 | 955 | 127 | applied 832/832 | 199 | 0 | 0 | 3 | 202 |
| repeat | 600 | 104 | applied 832/832 | 360 | 0 | 0 | 0 | 360 |
| TOTAL | — | — | — | 3819 | 0 | 0 | 478 | 4297 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1231 s
- Repeat lane (DEC-283): Repeat cost: weights from run 53083406079 (2027-01-01), docs/tracking/branches/cursor/stage3-sec1/lane-weights.json at evidence 4cbfc2ccc (run 53083406079; 0 of 81 files unread); mean 2.5 s a repeated test, 75.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.9 s; Repeat: each 6 on both projects; 30 tests selected, 30 repeated; budget 1200 s at 2.5 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 21, email 16, webkit 22, 1 19, 2 20, 3 21, 4 17, 5 22, 6 21, 7 25, 8 20, 9 12, 10 12, 11 16, 12 15, 13 23, 14 16, 15 14, 16 19, repeat 15
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53083406079 (2027-01-01), docs/tracking/branches/cursor/stage3-sec1/lane-weights.json at evidence 4cbfc2ccc (run 53083406079; 0 of 81 files unread); mean 1199 s, largest 1200 s (+0 %); alone: none; unweighed (median 40 s): none; repeat budget 1200 s; planned/test seconds: 1 1199/692, 2 1199/734, 3 1199/722, 4 1200/701, 5 1200/626, 6 1199/800, 7 1199/754, 8 1199/636, 9 1199/589, 10 1200/585, 11 1199/627, 12 1200/614, 13 1199/804, 14 1199/720, 15 1199/607, 16 1199/704
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53088814521-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53088814521-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53088814521-local-webkit
  - 1: [e2e:teardown] deleted 23 user(s) owned by process 53088814521-local-1
  - 2: [e2e:teardown] deleted 19 user(s) owned by process 53088814521-local-2
  - 3: [e2e:teardown] deleted 73 user(s) owned by process 53088814521-local-3
  - 4: [e2e:teardown] deleted 47 user(s) owned by process 53088814521-local-4
  - 5: [e2e:teardown] deleted 21 user(s) owned by process 53088814521-local-5
  - 6: [e2e:teardown] deleted 57 user(s) owned by process 53088814521-local-6
  - 7: [e2e:teardown] deleted 45 user(s) owned by process 53088814521-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 53088814521-local-8
  - 9: [e2e:teardown] deleted 17 user(s) owned by process 53088814521-local-9
  - 10: [e2e:teardown] deleted 133 user(s) owned by process 53088814521-local-10
  - 11: [e2e:teardown] deleted 63 user(s) owned by process 53088814521-local-11
  - 12: [e2e:teardown] deleted 57 user(s) owned by process 53088814521-local-12
  - 13: [e2e:teardown] deleted 93 user(s) owned by process 53088814521-local-13
  - 14: [e2e:teardown] deleted 5 user(s) owned by process 53088814521-local-14
  - 15: [e2e:teardown] deleted 61 user(s) owned by process 53088814521-local-15
  - 16: [e2e:teardown] deleted 35 user(s) owned by process 53088814521-local-16
  - repeat: [e2e:teardown] deleted 854 user(s) owned by process 53088814521-local-repeat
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
