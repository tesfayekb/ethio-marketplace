# Local backend proof (non-gating)

- Commit: `df74e88ec7c10599a8f102467a2be9ab3233c7e0`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48764491053

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 565 | 76 | applied 664/664 | 63 | 0 | 0 | 17 | 80 |
| email | 239 | 86 | applied 664/664 | 6 | 0 | 0 | 0 | 6 |
| webkit | 858 | 76 | applied 664/664 | 90 | 0 | 0 | 24 | 114 |
| 1 | 836 | 74 | applied 664/664 | 161 | 0 | 0 | 19 | 180 |
| 2 | 747 | 76 | applied 664/664 | 286 | 0 | 0 | 72 | 358 |
| 3 | 695 | 77 | applied 664/664 | 108 | 0 | 0 | 10 | 118 |
| 4 | 773 | 89 | applied 664/664 | 117 | 0 | 0 | 13 | 130 |
| 5 | 705 | 78 | applied 664/664 | 124 | 0 | 0 | 46 | 170 |
| 6 | 686 | 77 | applied 664/664 | 159 | 0 | 0 | 5 | 164 |
| 7 | 896 | 97 | applied 664/664 | 221 | 0 | 0 | 74 | 295 |
| 8 | 674 | 76 | applied 664/664 | 187 | 0 | 0 | 1 | 188 |
| 9 | 675 | 77 | applied 664/664 | 255 | 0 | 0 | 5 | 260 |
| 10 | 613 | 62 | applied 664/664 | 164 | 0 | 0 | 28 | 192 |
| 11 | 903 | 104 | applied 664/664 | 151 | 0 | 0 | 1 | 152 |
| 12 | 731 | 77 | applied 664/664 | 173 | 0 | 0 | 1 | 174 |
| 13 | 813 | 97 | applied 664/664 | 105 | 0 | 0 | 7 | 112 |
| 14 | 678 | 76 | applied 664/664 | 176 | 0 | 0 | 28 | 204 |
| 15 | 708 | 77 | applied 664/664 | 263 | 0 | 0 | 47 | 310 |
| 16 | 671 | 75 | applied 664/664 | 180 | 0 | 0 | 44 | 224 |
| repeat | 1026 | 90 | applied 664/664 | 124 | 0 | 0 | 0 | 124 |
| TOTAL | — | — | — | 3113 | 0 | 0 | 442 | 3555 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1026 s
- Repeat lane (DEC-283): Not repeated: e2e/screening-pipeline.spec.ts (34 tests); Repeat cost: weights from run 48673642938 (2026-12-10), docs/tracking/branches/cursor/capmtls/lane-weights.json at evidence 229e90341 (run 48673642938; 0 of 37 files unread); mean 15.3 s a repeated test, 475.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 14 test-project measures at the weights' median 3.1 s (e2e/ad-translation-jobs.spec.ts); Repeat: each 2 on both projects; 65 tests selected, 31 repeated; budget 1043 s at 15.3 s a test; directly changed: 2 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 7 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 12, webkit 9, 1 9, 2 9, 3 9, 4 12, 5 9, 6 9, 7 13, 8 9, 9 9, 10 7, 11 15, 12 9, 13 14, 14 9, 15 9, 16 9, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 140 files, weights from run 48673642938 (2026-12-10), docs/tracking/branches/cursor/capmtls/lane-weights.json at evidence 229e90341 (run 48673642938; 0 of 37 files unread); mean 1041 s, largest 1043 s (+0 %); alone: none; unweighed (median 48 s): ad-translation-jobs.spec.ts; repeat budget 1043 s; planned/test seconds: 1 1040/644, 2 1042/577, 3 1041/523, 4 1042/559, 5 1041/524, 6 1042/500, 7 1042/677, 8 1041/466, 9 1040/508, 10 1043/455, 11 1041/674, 12 1041/529, 13 1042/594, 14 1042/482, 15 1041/531, 16 1040/502
- Teardown:
  - smoke: [e2e:teardown] deleted 14 user(s) owned by process 48764491053-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48764491053-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48764491053-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 48764491053-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48764491053-local-2
  - 3: [e2e:teardown] deleted 49 user(s) owned by process 48764491053-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 48764491053-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 48764491053-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 48764491053-local-6
  - 7: [e2e:teardown] deleted 75 user(s) owned by process 48764491053-local-7
  - 8: [e2e:teardown] deleted 15 user(s) owned by process 48764491053-local-8
  - 9: [e2e:teardown] deleted 23 user(s) owned by process 48764491053-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 48764491053-local-10
  - 11: [e2e:teardown] deleted 9 user(s) owned by process 48764491053-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 48764491053-local-12
  - 13: [e2e:teardown] deleted 21 user(s) owned by process 48764491053-local-13
  - 14: [e2e:teardown] deleted 35 user(s) owned by process 48764491053-local-14
  - 15: [e2e:teardown] deleted 7 user(s) owned by process 48764491053-local-15
  - 16: [e2e:teardown] deleted 21 user(s) owned by process 48764491053-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 48764491053-local-repeat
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
RLS on 115 of 115 public tables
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
