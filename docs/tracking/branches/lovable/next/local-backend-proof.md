# Local backend proof (non-gating)

- Commit: `31a787a804e7992cfc87e16483b59a75faa1a45b`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48651188762

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 525 | 76 | applied 659/659 | 53 | 0 | 0 | 17 | 70 |
| email | 202 | 76 | applied 659/659 | 6 | 0 | 0 | 0 | 6 |
| webkit | 867 | 75 | applied 659/659 | 90 | 0 | 0 | 24 | 114 |
| 1 | 729 | 76 | applied 659/659 | 241 | 0 | 0 | 81 | 322 |
| 2 | 870 | 78 | applied 659/659 | 102 | 0 | 0 | 34 | 136 |
| 3 | 841 | 88 | applied 659/659 | 126 | 0 | 0 | 17 | 143 |
| 4 | 759 | 79 | applied 659/659 | 138 | 0 | 0 | 6 | 144 |
| 5 | 705 | 76 | applied 659/659 | 155 | 0 | 0 | 3 | 158 |
| 6 | 829 | 98 | applied 659/659 | 151 | 0 | 0 | 55 | 206 |
| 7 | 729 | 79 | applied 659/659 | 187 | 0 | 0 | 5 | 192 |
| 8 | 653 | 76 | applied 659/659 | 128 | 0 | 0 | 46 | 174 |
| 9 | 841 | 97 | applied 659/659 | 235 | 0 | 0 | 3 | 238 |
| 10 | 898 | 97 | applied 659/659 | 211 | 0 | 0 | 19 | 230 |
| 11 | 809 | 85 | applied 659/659 | 199 | 0 | 0 | 9 | 208 |
| 12 | 831 | 79 | applied 659/659 | 271 | 0 | 0 | 59 | 330 |
| 13 | 675 | 75 | applied 659/659 | 122 | 0 | 0 | 38 | 160 |
| 14 | 699 | 78 | applied 659/659 | 214 | 0 | 0 | 8 | 222 |
| 15 | 662 | 62 | applied 659/659 | 167 | 0 | 0 | 13 | 180 |
| 16 | 673 | 74 | applied 659/659 | 179 | 0 | 0 | 5 | 184 |
| repeat | 1370 | 94 | applied 659/659 | 122 | 0 | 0 | 2 | 124 |
| TOTAL | — | — | — | 3097 | 0 | 0 | 444 | 3541 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1370 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (13 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat by id: e2e/failure-crawl-admin-system.spec.ts — FCR-92 (1 of 14 tests, the ids on lines this push changed); Repeat cost: weights from run 48627358307 (2026-12-10), docs/tracking/branches/cursor/ctools/lane-weights.json at evidence af1fa90f7 (run 48627358307; 0 of 36 files unread); mean 16.0 s a repeated test, 495.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 2 on both projects; 103 tests selected, 31 repeated; budget 1034 s at 16.0 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 2 of 10; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 9, webkit 9, 1 9, 2 10, 3 12, 4 10, 5 9, 6 14, 7 10, 8 9, 9 13, 10 13, 11 11, 12 10, 13 9, 14 9, 15 7, 16 9, repeat 13
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48627358307 (2026-12-10), docs/tracking/branches/cursor/ctools/lane-weights.json at evidence af1fa90f7 (run 48627358307; 0 of 36 files unread); mean 1033 s, largest 1034 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 1034 s; planned/test seconds: 1 1034/555, 2 1034/677, 3 1033/585, 4 1032/562, 5 1034/507, 6 1033/607, 7 1034/533, 8 1032/460, 9 1032/615, 10 1032/674, 11 1032/599, 12 1032/577, 13 1033/474, 14 1033/497, 15 1033/501, 16 1032/503
- Teardown:
  - smoke: [e2e:teardown] deleted 14 user(s) owned by process 48651188762-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48651188762-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48651188762-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 48651188762-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48651188762-local-2
  - 3: [e2e:teardown] deleted 17 user(s) owned by process 48651188762-local-3
  - 4: [e2e:teardown] deleted 23 user(s) owned by process 48651188762-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 48651188762-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 48651188762-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 48651188762-local-7
  - 8: [e2e:teardown] deleted 29 user(s) owned by process 48651188762-local-8
  - 9: [e2e:teardown] deleted 23 user(s) owned by process 48651188762-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 48651188762-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 48651188762-local-11
  - 12: [e2e:teardown] deleted 95 user(s) owned by process 48651188762-local-12
  - 13: [e2e:teardown] deleted 47 user(s) owned by process 48651188762-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 48651188762-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 48651188762-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 48651188762-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 48651188762-local-repeat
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
RLS on 114 of 114 public tables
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
