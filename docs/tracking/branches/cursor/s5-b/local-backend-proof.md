# Local backend proof (non-gating)

- Commit: `83236782b54834afccd53b2f37a90d80c222786d`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51877229357

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 660 | 112 | applied 755/755 | 67 | 0 | 0 | 21 | 88 |
| email | 226 | 91 | applied 755/755 | 6 | 0 | 0 | 0 | 6 |
| webkit | 971 | 88 | applied 755/755 | 90 | 0 | 0 | 24 | 114 |
| 1 | 868 | 89 | applied 755/755 | 280 | 0 | 0 | 118 | 398 |
| 2 | 744 | 88 | applied 755/755 | 115 | 0 | 0 | 13 | 128 |
| 3 | 763 | 72 | applied 755/755 | 176 | 0 | 0 | 18 | 194 |
| 4 | 936 | 113 | applied 755/755 | 140 | 0 | 0 | 34 | 174 |
| 5 | 778 | 88 | applied 755/755 | 130 | 0 | 0 | 12 | 142 |
| 6 | 990 | 111 | applied 755/755 | 282 | 0 | 0 | 2 | 284 |
| 7 | 833 | 89 | applied 755/755 | 258 | 0 | 0 | 40 | 298 |
| 8 | 891 | 112 | applied 755/755 | 154 | 0 | 0 | 4 | 158 |
| 9 | 702 | 89 | applied 755/755 | 273 | 0 | 0 | 8 | 281 |
| 10 | 866 | 112 | applied 755/755 | 136 | 0 | 0 | 48 | 184 |
| 11 | 778 | 78 | applied 755/755 | 178 | 0 | 0 | 24 | 202 |
| 12 | 659 | 72 | applied 755/755 | 145 | 0 | 0 | 69 | 214 |
| 13 | 988 | 114 | applied 755/755 | 281 | 0 | 0 | 5 | 286 |
| 14 | 857 | 109 | applied 755/755 | 185 | 0 | 0 | 9 | 194 |
| 15 | 803 | 98 | applied 755/755 | 152 | 0 | 0 | 12 | 164 |
| 16 | 712 | 71 | applied 755/755 | 217 | 0 | 0 | 7 | 224 |
| repeat | 309 | 93 | applied 755/755 | 108 | 0 | 0 | 0 | 108 |
| TOTAL | — | — | — | 3373 | 0 | 0 | 468 | 3841 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 6 990 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51844284165 (2026-12-25), docs/tracking/branches/lovable/next/lane-weights.json at evidence faaefb274 (run 51844284165; 0 of 65 files unread); mean 5.8 s a repeated test, 52.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 18 test-project measures at the weights' median 2.9 s (e2e/search.spec.ts); Repeat: each 6 on both projects; 9 tests selected, 9 repeated; budget 1121 s at 5.8 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 17, email 12, webkit 12, 1 12, 2 11, 3 9, 4 16, 5 12, 6 16, 7 12, 8 16, 9 11, 10 16, 11 10, 12 9, 13 17, 14 16, 15 13, 16 9, repeat 13
- Lane plan (DEC-375 b): 16 lanes over 162 files, weights from run 51844284165 (2026-12-25), docs/tracking/branches/lovable/next/lane-weights.json at evidence faaefb274 (run 51844284165; 0 of 65 files unread); mean 1120 s, largest 1121 s (+0 %); alone: none; unweighed (median 37 s): search.spec.ts; repeat budget 1121 s; planned/test seconds: 1 1119/662, 2 1120/548, 3 1119/592, 4 1120/704, 5 1120/573, 6 1121/749, 7 1119/628, 8 1119/642, 9 1119/514, 10 1119/634, 11 1121/589, 12 1120/486, 13 1119/748, 14 1119/626, 15 1119/566, 16 1120/536
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51877229357-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51877229357-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51877229357-local-webkit
  - 1: [e2e:teardown] deleted 57 user(s) owned by process 51877229357-local-1
  - 2: [e2e:teardown] deleted 37 user(s) owned by process 51877229357-local-2
  - 3: [e2e:teardown] deleted 99 user(s) owned by process 51877229357-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 51877229357-local-4
  - 5: [e2e:teardown] deleted 25 user(s) owned by process 51877229357-local-5
  - 6: [e2e:teardown] deleted 103 user(s) owned by process 51877229357-local-6
  - 7: [e2e:teardown] deleted 15 user(s) owned by process 51877229357-local-7
  - 8: [e2e:teardown] deleted 23 user(s) owned by process 51877229357-local-8
  - 9: [e2e:teardown] deleted 9 user(s) owned by process 51877229357-local-9
  - 10: [e2e:teardown] deleted 51 user(s) owned by process 51877229357-local-10
  - 11: [e2e:teardown] deleted 75 user(s) owned by process 51877229357-local-11
  - 12: [e2e:teardown] deleted 27 user(s) owned by process 51877229357-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 51877229357-local-13
  - 14: [e2e:teardown] deleted 19 user(s) owned by process 51877229357-local-14
  - 15: [e2e:teardown] deleted 19 user(s) owned by process 51877229357-local-15
  - 16: [e2e:teardown] deleted 77 user(s) owned by process 51877229357-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51877229357-local-repeat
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
