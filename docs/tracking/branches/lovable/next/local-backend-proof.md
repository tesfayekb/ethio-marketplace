# Local backend proof (non-gating)

- Commit: `1505fdd52bb45cdcac362fb264116fb820e9d37e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52073832308

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 553 | 89 | applied 774/774 | 67 | 0 | 0 | 21 | 88 |
| email | 254 | 96 | applied 774/774 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1109 | 112 | applied 774/774 | 90 | 0 | 0 | 24 | 114 |
| 1 | not run | 113 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 2 | 772 | 88 | applied 774/774 | 141 | 0 | 0 | 14 | 155 |
| 3 | 877 | 94 | applied 774/774 | 88 | 0 | 0 | 20 | 108 |
| 4 | 881 | 96 | applied 774/774 | 172 | 0 | 0 | 46 | 218 |
| 5 | 945 | 115 | applied 774/774 | 252 | 0 | 0 | 2 | 254 |
| 6 | 916 | 107 | applied 774/774 | 256 | 0 | 0 | 68 | 324 |
| 7 | 950 | 116 | applied 774/774 | 180 | 0 | 0 | 0 | 180 |
| 8 | 673 | 74 | applied 774/774 | 198 | 0 | 0 | 38 | 236 |
| 9 | 815 | 94 | applied 774/774 | 268 | 0 | 0 | 12 | 280 |
| 10 | 856 | 101 | applied 774/774 | 180 | 0 | 0 | 6 | 186 |
| 11 | 707 | 76 | applied 774/774 | 213 | 0 | 0 | 5 | 218 |
| 12 | 805 | 90 | applied 774/774 | 170 | 0 | 0 | 16 | 186 |
| 13 | 918 | 111 | applied 774/774 | 226 | 0 | 0 | 10 | 236 |
| 14 | 882 | 101 | applied 774/774 | 152 | 0 | 0 | 8 | 160 |
| 15 | 952 | 117 | applied 774/774 | 225 | 0 | 0 | 11 | 236 |
| 16 | 757 | 103 | applied 774/774 | 174 | 0 | 0 | 30 | 204 |
| repeat | 952 | 91 | applied 774/774 | 82 | 0 | 0 | 10 | 92 |
| TOTAL | — | — | — | 3140 | 0 | 0 | 341 | 3481 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1109 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (11 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (9 tests); Not repeated: e2e/failure-crawl-public.spec.ts (17 tests); Repeat by id: e2e/failure-crawl-admin-catalog.spec.ts — FCR-112 (1 of 10 tests, the ids on lines this push changed); Repeat cost: weights from run 52053827586 (2026-12-27), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence e17d77c46 (run 52053827586; 0 of 68 files unread); mean 18.3 s a repeated test, 420.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 134 tests selected, 23 repeated; budget 1200 s at 18.3 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 13, webkit 16, 1 17, 2 12, 3 13, 4 13, 5 17, 6 15, 7 17, 8 9, 9 13, 10 14, 11 9, 12 12, 13 16, 14 14, 15 17, 16 15, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 170 files, weights from run 52053827586 (2026-12-27), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence e17d77c46 (run 52053827586; 0 of 68 files unread); mean 1198 s, largest 1200 s (+0 %); alone: none; unweighed (median 34 s): none; repeat budget 1200 s; planned/test seconds: 1 1200/not run, 2 1198/576, 3 1199/655, 4 1199/657, 5 1199/710, 6 1197/678, 7 1198/703, 8 1199/498, 9 1197/593, 10 1198/620, 11 1200/524, 12 1200/608, 13 1198/690, 14 1199/663, 15 1198/709, 16 1198/537
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52073832308-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52073832308-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52073832308-local-webkit
  - 1: not found
  - 2: [e2e:teardown] deleted 83 user(s) owned by process 52073832308-local-2
  - 3: [e2e:teardown] deleted 51 user(s) owned by process 52073832308-local-3
  - 4: [e2e:teardown] deleted 89 user(s) owned by process 52073832308-local-4
  - 5: [e2e:teardown] deleted 83 user(s) owned by process 52073832308-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 52073832308-local-6
  - 7: [e2e:teardown] deleted 57 user(s) owned by process 52073832308-local-7
  - 8: [e2e:teardown] deleted 49 user(s) owned by process 52073832308-local-8
  - 9: [e2e:teardown] deleted 31 user(s) owned by process 52073832308-local-9
  - 10: [e2e:teardown] deleted 15 user(s) owned by process 52073832308-local-10
  - 11: [e2e:teardown] deleted 45 user(s) owned by process 52073832308-local-11
  - 12: [e2e:teardown] deleted 51 user(s) owned by process 52073832308-local-12
  - 13: [e2e:teardown] deleted 75 user(s) owned by process 52073832308-local-13
  - 14: [e2e:teardown] deleted 55 user(s) owned by process 52073832308-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 52073832308-local-15
  - 16: [e2e:teardown] deleted 7 user(s) owned by process 52073832308-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52073832308-local-repeat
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

## Lane 1
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
