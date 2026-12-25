# Local backend proof (non-gating)

- Commit: `8b965cc05173b8f061aa219ce9e82ba8a8c687eb`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51817344983

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 605 | 103 | applied 751/751 | 67 | 0 | 0 | 21 | 88 |
| email | 247 | 99 | applied 751/751 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1130 | 124 | applied 751/751 | 90 | 0 | 0 | 24 | 114 |
| 1 | 801 | 74 | applied 751/751 | 263 | 0 | 0 | 71 | 334 |
| 2 | 765 | 87 | applied 751/751 | 113 | 0 | 0 | 29 | 142 |
| 3 | 914 | 122 | applied 751/751 | 145 | 0 | 0 | 105 | 250 |
| 4 | 754 | 67 | applied 751/751 | 106 | 0 | 0 | 16 | 122 |
| 5 | 834 | 88 | applied 751/751 | 334 | 0 | 0 | 2 | 336 |
| 6 | 947 | 86 | applied 751/751 | 237 | 0 | 1 | 28 | 266 |
| 7 | 812 | 86 | applied 751/751 | 187 | 0 | 0 | 1 | 188 |
| 8 | 843 | 87 | applied 751/751 | 194 | 0 | 0 | 8 | 202 |
| 9 | 1033 | 115 | applied 751/751 | 180 | 0 | 0 | 23 | 203 |
| 10 | 935 | 111 | applied 751/751 | 143 | 0 | 0 | 17 | 160 |
| 11 | 759 | 100 | applied 751/751 | 142 | 0 | 0 | 4 | 146 |
| 12 | 739 | 85 | applied 751/751 | 249 | 0 | 0 | 1 | 250 |
| 13 | 718 | 89 | applied 751/751 | 170 | 0 | 1 | 13 | 184 |
| 14 | 897 | 115 | applied 751/751 | 172 | 0 | 0 | 64 | 236 |
| 15 | 791 | 71 | applied 751/751 | 298 | 0 | 0 | 16 | 314 |
| 16 | 837 | 115 | applied 751/751 | 148 | 0 | 0 | 24 | 172 |
| repeat | 1348 | 114 | applied 751/751 | 42 | 0 | 0 | 18 | 60 |
| TOTAL | — | — | — | 3286 | 0 | 2 | 485 | 3773 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1348 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (10 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (17 tests); Repeat by id: e2e/failure-crawl-admin-people.spec.ts — FCR-102, FCR-103, FCR-104 (3 of 12 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-member-account.spec.ts — FCR-110 (1 of 11 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-member-public.spec.ts — FCR-109 (1 of 9 tests, the ids on lines this push changed); Repeat cost: weights from run 51811859285 (2026-12-25), docs/tracking/branches/lovable/next/lane-weights.json at evidence 52b17317f (run 51811859285; 0 of 64 files unread); mean 37.4 s a repeated test, 560.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 120 tests selected, 15 repeated; budget 1124 s at 37.4 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 4 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 15, email 14, webkit 19, 1 9, 2 11, 3 18, 4 8, 5 12, 6 11, 7 11, 8 12, 9 17, 10 16, 11 14, 12 11, 13 11, 14 17, 15 9, 16 17, repeat 17
- Lane plan (DEC-375 b): 16 lanes over 161 files, weights from run 51811859285 (2026-12-25), docs/tracking/branches/lovable/next/lane-weights.json at evidence 52b17317f (run 51811859285; 0 of 64 files unread); mean 1124 s, largest 1124 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1124 s; planned/test seconds: 1 1123/620, 2 1124/562, 3 1124/672, 4 1124/586, 5 1124/630, 6 1124/747, 7 1123/607, 8 1123/642, 9 1124/781, 10 1124/695, 11 1123/538, 12 1123/546, 13 1123/513, 14 1124/663, 15 1124/618, 16 1124/587
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51817344983-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51817344983-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51817344983-local-webkit
  - 1: [e2e:teardown] deleted 35 user(s) owned by process 51817344983-local-1
  - 2: [e2e:teardown] deleted 13 user(s) owned by process 51817344983-local-2
  - 3: [e2e:teardown] deleted 31 user(s) owned by process 51817344983-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 51817344983-local-4
  - 5: [e2e:teardown] deleted 69 user(s) owned by process 51817344983-local-5
  - 6: [e2e:teardown] deleted 102 user(s) owned by process 51817344983-local-6
  - 7: [e2e:teardown] deleted 59 user(s) owned by process 51817344983-local-7
  - 8: [e2e:teardown] deleted 49 user(s) owned by process 51817344983-local-8
  - 9: [e2e:teardown] deleted 33 user(s) owned by process 51817344983-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 51817344983-local-10
  - 11: [e2e:teardown] deleted 35 user(s) owned by process 51817344983-local-11
  - 12: [e2e:teardown] deleted 89 user(s) owned by process 51817344983-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 51817344983-local-13
  - 14: [e2e:teardown] deleted 85 user(s) owned by process 51817344983-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 51817344983-local-15
  - 16: [e2e:teardown] deleted 35 user(s) owned by process 51817344983-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51817344983-local-repeat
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
RLS on 168 of 168 public tables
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

## Lane 6
- auth-caller-gates.spec.ts / CG-1 a deactivated account is refused at the doors that had no gate / desktop-1280 — Test timeout of 180000ms exceeded.

## Lane 13
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
