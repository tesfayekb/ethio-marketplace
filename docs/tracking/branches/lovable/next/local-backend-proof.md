# Local backend proof (non-gating)

- Commit: `a84bcd1c65f4cce481f713d9f243725d7cdc71a6`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52077386030

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 582 | 91 | applied 774/774 | 67 | 0 | 0 | 21 | 88 |
| email | 254 | 99 | applied 774/774 | 6 | 0 | 0 | 0 | 6 |
| webkit | 948 | 91 | applied 774/774 | 90 | 0 | 0 | 24 | 114 |
| 1 | 831 | 104 | applied 774/774 | 287 | 0 | 0 | 139 | 426 |
| 2 | 750 | 88 | applied 774/774 | 141 | 0 | 0 | 14 | 155 |
| 3 | 827 | 90 | applied 774/774 | 88 | 0 | 0 | 20 | 108 |
| 4 | 803 | 91 | applied 774/774 | 172 | 0 | 0 | 46 | 218 |
| 5 | 752 | 76 | applied 774/774 | 252 | 0 | 0 | 2 | 254 |
| 6 | 835 | 93 | applied 774/774 | 256 | 0 | 0 | 68 | 324 |
| 7 | 753 | 76 | applied 774/774 | 180 | 0 | 0 | 0 | 180 |
| 8 | 742 | 103 | applied 774/774 | 198 | 0 | 0 | 38 | 236 |
| 9 | 763 | 92 | applied 774/774 | 268 | 0 | 0 | 12 | 280 |
| 10 | 719 | 92 | applied 774/774 | 180 | 0 | 0 | 6 | 186 |
| 11 | 770 | 91 | applied 774/774 | 213 | 0 | 0 | 5 | 218 |
| 12 | 872 | 92 | applied 774/774 | 170 | 0 | 0 | 16 | 186 |
| 13 | 716 | 71 | applied 774/774 | 226 | 0 | 0 | 10 | 236 |
| 14 | 827 | 75 | applied 774/774 | 152 | 0 | 0 | 8 | 160 |
| 15 | 719 | 76 | applied 774/774 | 225 | 0 | 0 | 11 | 236 |
| 16 | 689 | 95 | applied 774/774 | 174 | 0 | 0 | 30 | 204 |
| repeat | 943 | 96 | applied 774/774 | 82 | 0 | 0 | 10 | 92 |
| TOTAL | — | — | — | 3427 | 0 | 0 | 480 | 3907 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 948 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (11 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (9 tests); Not repeated: e2e/failure-crawl-public.spec.ts (17 tests); Repeat by id: e2e/failure-crawl-admin-catalog.spec.ts — FCR-112 (1 of 10 tests, the ids on lines this push changed); Repeat cost: weights from run 52053827586 (2026-12-27), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence d602f95fe (run 52053827586; 0 of 68 files unread); mean 18.3 s a repeated test, 420.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 134 tests selected, 23 repeated; budget 1200 s at 18.3 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 14, webkit 12, 1 15, 2 11, 3 12, 4 12, 5 10, 6 13, 7 10, 8 14, 9 12, 10 12, 11 13, 12 12, 13 9, 14 9, 15 10, 16 13, repeat 13
- Lane plan (DEC-375 b): 16 lanes over 170 files, weights from run 52053827586 (2026-12-27), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence d602f95fe (run 52053827586; 0 of 68 files unread); mean 1198 s, largest 1200 s (+0 %); alone: none; unweighed (median 34 s): none; repeat budget 1200 s; planned/test seconds: 1 1200/604, 2 1198/566, 3 1199/624, 4 1199/624, 5 1199/571, 6 1197/620, 7 1198/575, 8 1199/517, 9 1197/563, 10 1198/531, 11 1200/561, 12 1200/665, 13 1198/552, 14 1199/651, 15 1198/531, 16 1198/498
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52077386030-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52077386030-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52077386030-local-webkit
  - 1: [e2e:teardown] deleted 19 user(s) owned by process 52077386030-local-1
  - 2: [e2e:teardown] deleted 83 user(s) owned by process 52077386030-local-2
  - 3: [e2e:teardown] deleted 51 user(s) owned by process 52077386030-local-3
  - 4: [e2e:teardown] deleted 89 user(s) owned by process 52077386030-local-4
  - 5: [e2e:teardown] deleted 83 user(s) owned by process 52077386030-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 52077386030-local-6
  - 7: [e2e:teardown] deleted 57 user(s) owned by process 52077386030-local-7
  - 8: [e2e:teardown] deleted 49 user(s) owned by process 52077386030-local-8
  - 9: [e2e:teardown] deleted 31 user(s) owned by process 52077386030-local-9
  - 10: [e2e:teardown] deleted 15 user(s) owned by process 52077386030-local-10
  - 11: [e2e:teardown] deleted 45 user(s) owned by process 52077386030-local-11
  - 12: [e2e:teardown] deleted 51 user(s) owned by process 52077386030-local-12
  - 13: [e2e:teardown] deleted 75 user(s) owned by process 52077386030-local-13
  - 14: [e2e:teardown] deleted 55 user(s) owned by process 52077386030-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 52077386030-local-15
  - 16: [e2e:teardown] deleted 7 user(s) owned by process 52077386030-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52077386030-local-repeat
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
RLS on 188 of 188 public tables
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
