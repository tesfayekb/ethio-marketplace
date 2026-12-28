# Local backend proof (non-gating)

- Commit: `c5776ca4ab728d150e7450c724fe2be8ae1c9031`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52284200928

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 609 | 100 | applied 793/793 | 67 | 0 | 0 | 21 | 88 |
| email | 229 | 97 | applied 793/793 | 6 | 0 | 0 | 0 | 6 |
| webkit | 921 | 105 | applied 793/793 | 92 | 0 | 0 | 24 | 116 |
| 1 | 819 | 85 | applied 793/793 | 151 | 0 | 0 | 13 | 164 |
| 2 | 897 | 98 | applied 793/793 | 292 | 0 | 0 | 180 | 472 |
| 3 | 899 | 109 | applied 793/793 | 143 | 0 | 0 | 31 | 174 |
| 4 | 820 | 103 | applied 793/793 | 129 | 0 | 0 | 17 | 146 |
| 5 | 793 | 102 | applied 793/793 | 177 | 0 | 0 | 13 | 190 |
| 6 | 867 | 114 | applied 793/793 | 201 | 0 | 0 | 11 | 212 |
| 7 | 760 | 87 | applied 793/793 | 188 | 0 | 0 | 10 | 198 |
| 8 | 1020 | 136 | applied 793/793 | 230 | 0 | 0 | 14 | 244 |
| 9 | 870 | 119 | applied 793/793 | 170 | 0 | 0 | 10 | 180 |
| 10 | 891 | 101 | applied 793/793 | 202 | 0 | 0 | 7 | 209 |
| 11 | 777 | 102 | applied 793/793 | 247 | 0 | 0 | 49 | 296 |
| 12 | 787 | 100 | applied 793/793 | 207 | 0 | 0 | 1 | 208 |
| 13 | 789 | 113 | applied 793/793 | 260 | 0 | 0 | 12 | 272 |
| 14 | 812 | 99 | applied 793/793 | 221 | 0 | 0 | 21 | 242 |
| 15 | 884 | 101 | applied 793/793 | 190 | 0 | 0 | 14 | 204 |
| 16 | 938 | 122 | applied 793/793 | 220 | 0 | 0 | 28 | 248 |
| repeat | 497 | 100 | applied 793/793 | 168 | 0 | 0 | 0 | 168 |
| TOTAL | — | — | — | 3561 | 0 | 0 | 476 | 4037 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 8 1020 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52260863232 (2026-12-28), docs/tracking/branches/lovable/next/lane-weights.json at evidence 1917253e6 (run 52260863232; 0 of 71 files unread); mean 4.5 s a repeated test, 63.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 6 on both projects; 14 tests selected, 14 repeated; budget 1254 s at 4.5 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 14, email 14, webkit 15, 1 11, 2 13, 3 16, 4 15, 5 14, 6 17, 7 12, 8 21, 9 18, 10 14, 11 14, 12 14, 13 16, 14 13, 15 15, 16 18, repeat 13
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52260863232 (2026-12-28), docs/tracking/branches/lovable/next/lane-weights.json at evidence 1917253e6 (run 52260863232; 0 of 71 files unread); mean 1253 s, largest 1254 s (+0 %); alone: none; unweighed (median 41 s): none; repeat budget 1254 s; planned/test seconds: 1 1254/628, 2 1253/679, 3 1253/668, 4 1253/599, 5 1253/560, 6 1254/625, 7 1252/567, 8 1252/760, 9 1252/616, 10 1253/670, 11 1252/578, 12 1253/562, 13 1252/559, 14 1252/608, 15 1253/667, 16 1253/694
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52284200928-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52284200928-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52284200928-local-webkit
  - 1: [e2e:teardown] deleted 51 user(s) owned by process 52284200928-local-1
  - 2: [e2e:teardown] deleted 23 user(s) owned by process 52284200928-local-2
  - 3: [e2e:teardown] deleted 47 user(s) owned by process 52284200928-local-3
  - 4: [e2e:teardown] deleted 9 user(s) owned by process 52284200928-local-4
  - 5: [e2e:teardown] deleted 27 user(s) owned by process 52284200928-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 52284200928-local-6
  - 7: [e2e:teardown] deleted 11 user(s) owned by process 52284200928-local-7
  - 8: [e2e:teardown] deleted 15 user(s) owned by process 52284200928-local-8
  - 9: [e2e:teardown] deleted 39 user(s) owned by process 52284200928-local-9
  - 10: [e2e:teardown] deleted 31 user(s) owned by process 52284200928-local-10
  - 11: [e2e:teardown] deleted 125 user(s) owned by process 52284200928-local-11
  - 12: [e2e:teardown] deleted 135 user(s) owned by process 52284200928-local-12
  - 13: [e2e:teardown] deleted 71 user(s) owned by process 52284200928-local-13
  - 14: [e2e:teardown] deleted 31 user(s) owned by process 52284200928-local-14
  - 15: [e2e:teardown] deleted 95 user(s) owned by process 52284200928-local-15
  - 16: [e2e:teardown] deleted 13 user(s) owned by process 52284200928-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52284200928-local-repeat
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
