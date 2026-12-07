# Local backend proof (non-gating)

- Commit: `a3510dc29897e2c4672d301333efd3dd01c2460f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47924073310

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 537 | 74 | applied 633/633 | 49 | 0 | 0 | 17 | 66 |
| email | 226 | 76 | applied 633/633 | 6 | 0 | 0 | 0 | 6 |
| webkit | 870 | 72 | applied 633/633 | 90 | 0 | 0 | 24 | 114 |
| 1 | 717 | 73 | applied 633/633 | 247 | 0 | 0 | 77 | 324 |
| 2 | 722 | 73 | applied 633/633 | 159 | 0 | 0 | 11 | 170 |
| 3 | 718 | 69 | applied 633/633 | 93 | 0 | 0 | 9 | 102 |
| 4 | 662 | 73 | applied 633/633 | 130 | 0 | 0 | 6 | 136 |
| 5 | 739 | 78 | applied 633/633 | 72 | 0 | 0 | 22 | 94 |
| 6 | 833 | 84 | applied 633/633 | 206 | 0 | 0 | 1 | 207 |
| 7 | 848 | 92 | applied 633/633 | 165 | 0 | 0 | 19 | 184 |
| 8 | 697 | 74 | applied 633/633 | 153 | 0 | 0 | 3 | 156 |
| 9 | 830 | 95 | applied 633/633 | 203 | 0 | 0 | 65 | 268 |
| 10 | 835 | 83 | applied 633/633 | 192 | 0 | 0 | 2 | 194 |
| 11 | 661 | 72 | applied 633/633 | 227 | 0 | 0 | 51 | 278 |
| 12 | 694 | 74 | applied 633/633 | 161 | 0 | 0 | 53 | 214 |
| 13 | 873 | 88 | applied 633/633 | 189 | 0 | 0 | 7 | 196 |
| 14 | 672 | 70 | applied 633/633 | 148 | 0 | 0 | 40 | 188 |
| 15 | 674 | 73 | applied 633/633 | 187 | 0 | 0 | 17 | 204 |
| 16 | 683 | 71 | applied 633/633 | 235 | 0 | 0 | 7 | 242 |
| repeat | 1079 | 77 | applied 633/633 | 136 | 0 | 0 | 4 | 140 |
| TOTAL | — | — | — | 3048 | 0 | 0 | 435 | 3483 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1079 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (11 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat by id: e2e/failure-crawl-member-public.spec.ts — FCR-90 (1 of 8 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-public.spec.ts — FCR-89 (1 of 15 tests, the ids on lines this push changed); Repeat cost: weights from run 47912230367 (2026-12-07), docs/tracking/branches/lovable/next/lane-weights.json at evidence 16c8c307f (run 47912230367; 0 of 29 files unread); mean 11.5 s a repeated test, 403.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 103 tests selected, 35 repeated; budget 949 s at 11.5 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 3 of 10; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 9, webkit 8, 1 9, 2 8, 3 8, 4 8, 5 10, 6 11, 7 12, 8 9, 9 13, 10 11, 11 8, 12 8, 13 12, 14 8, 15 8, 16 8, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 47912230367 (2026-12-07), docs/tracking/branches/lovable/next/lane-weights.json at evidence 16c8c307f (run 47912230367; 0 of 29 files unread); mean 947 s, largest 949 s (+0 %); alone: none; unweighed (median 43 s): screening-readings.spec.ts; repeat budget 949 s; planned/test seconds: 1 947/537, 2 948/551, 3 946/514, 4 946/492, 5 948/534, 6 948/611, 7 947/638, 8 949/507, 9 947/622, 10 947/600, 11 946/476, 12 946/523, 13 947/647, 14 946/491, 15 947/482, 16 947/492
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47924073310-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47924073310-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47924073310-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 47924073310-local-1
  - 2: [e2e:teardown] deleted 21 user(s) owned by process 47924073310-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 47924073310-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 47924073310-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 47924073310-local-5
  - 6: [e2e:teardown] deleted 11 user(s) owned by process 47924073310-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 47924073310-local-7
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 47924073310-local-8
  - 9: [e2e:teardown] deleted 19 user(s) owned by process 47924073310-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 47924073310-local-10
  - 11: [e2e:teardown] deleted 55 user(s) owned by process 47924073310-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 47924073310-local-12
  - 13: [e2e:teardown] deleted 51 user(s) owned by process 47924073310-local-13
  - 14: [e2e:teardown] deleted 5 user(s) owned by process 47924073310-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 47924073310-local-15
  - 16: [e2e:teardown] deleted 17 user(s) owned by process 47924073310-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47924073310-local-repeat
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
RLS on 107 of 107 public tables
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
