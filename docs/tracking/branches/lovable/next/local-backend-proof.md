# Local backend proof (non-gating)

- Commit: `8875d07d8be6b7ac2df1fd3aaeb57342d61d60d4`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52525579741

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 708 | 132 | applied 811/811 | 67 | 0 | 0 | 21 | 88 |
| email | 285 | 132 | applied 811/811 | 6 | 0 | 0 | 0 | 6 |
| webkit | 934 | 101 | applied 811/811 | 92 | 0 | 0 | 24 | 116 |
| 1 | 994 | 115 | applied 811/811 | 334 | 0 | 2 | 74 | 410 |
| 2 | 905 | 105 | applied 811/811 | 136 | 0 | 0 | 12 | 148 |
| 3 | 793 | 81 | applied 811/811 | 139 | 0 | 0 | 63 | 202 |
| 4 | 943 | 132 | applied 811/811 | 189 | 0 | 1 | 14 | 204 |
| 5 | 911 | 115 | applied 811/811 | 169 | 0 | 0 | 7 | 176 |
| 6 | 893 | 116 | applied 811/811 | 261 | 0 | 0 | 79 | 340 |
| 7 | 1035 | 125 | applied 811/811 | 187 | 0 | 0 | 13 | 200 |
| 8 | 799 | 82 | applied 811/811 | 141 | 0 | 0 | 15 | 156 |
| 9 | 782 | 82 | applied 811/811 | 307 | 0 | 0 | 43 | 350 |
| 10 | 876 | 88 | applied 811/811 | 219 | 0 | 0 | 21 | 240 |
| 11 | 911 | 132 | applied 811/811 | 201 | 0 | 0 | 1 | 202 |
| 12 | 896 | 112 | applied 811/811 | 175 | 0 | 0 | 41 | 216 |
| 13 | 887 | 123 | applied 811/811 | 222 | 0 | 0 | 7 | 229 |
| 14 | 955 | 114 | applied 811/811 | 175 | 0 | 0 | 13 | 188 |
| 15 | 722 | 103 | applied 811/811 | 206 | 0 | 0 | 10 | 216 |
| 16 | 914 | 112 | applied 811/811 | 202 | 0 | 0 | 20 | 222 |
| repeat | 1001 | 79 | applied 811/811 | 156 | 0 | 0 | 4 | 160 |
| TOTAL | — | — | — | 3584 | 0 | 3 | 482 | 4069 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 7 1035 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (10 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (15 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (12 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (10 tests); Not repeated: e2e/failure-crawl-public.spec.ts (18 tests); Repeat by id: e2e/failure-crawl-public.spec.ts — FCR-119 (1 of 19 tests, the ids on lines this push changed); Repeat cost: weights from run 52496255769 (2026-12-29), docs/tracking/branches/lovable/next/lane-weights.json at evidence 5335442a0 (run 52496255769; 0 of 74 files unread); mean 12.8 s a repeated test, 511.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 138 tests selected, 40 repeated; budget 1218 s at 12.8 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 20, email 20, webkit 14, 1 17, 2 15, 3 11, 4 20, 5 17, 6 17, 7 19, 8 11, 9 11, 10 12, 11 20, 12 16, 13 19, 14 17, 15 14, 16 16, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52496255769 (2026-12-29), docs/tracking/branches/lovable/next/lane-weights.json at evidence 5335442a0 (run 52496255769; 0 of 74 files unread); mean 1217 s, largest 1218 s (+0 %); alone: none; unweighed (median 38 s): none; repeat budget 1218 s; planned/test seconds: 1 1217/741, 2 1216/672, 3 1216/612, 4 1217/688, 5 1216/657, 6 1216/653, 7 1216/775, 8 1216/609, 9 1216/598, 10 1217/683, 11 1217/647, 12 1218/645, 13 1218/634, 14 1218/711, 15 1217/526, 16 1217/658
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52525579741-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52525579741-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52525579741-local-webkit
  - 1: [e2e:teardown] deleted 19 user(s) owned by process 52525579741-local-1
  - 2: [e2e:teardown] deleted 59 user(s) owned by process 52525579741-local-2
  - 3: [e2e:teardown] deleted 101 user(s) owned by process 52525579741-local-3
  - 4: [e2e:teardown] deleted 97 user(s) owned by process 52525579741-local-4
  - 5: [e2e:teardown] deleted 17 user(s) owned by process 52525579741-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 52525579741-local-6
  - 7: [e2e:teardown] deleted 57 user(s) owned by process 52525579741-local-7
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 52525579741-local-8
  - 9: [e2e:teardown] deleted 55 user(s) owned by process 52525579741-local-9
  - 10: [e2e:teardown] deleted 71 user(s) owned by process 52525579741-local-10
  - 11: [e2e:teardown] deleted 47 user(s) owned by process 52525579741-local-11
  - 12: [e2e:teardown] deleted 29 user(s) owned by process 52525579741-local-12
  - 13: [e2e:teardown] deleted 73 user(s) owned by process 52525579741-local-13
  - 14: [e2e:teardown] deleted 9 user(s) owned by process 52525579741-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 52525579741-local-15
  - 16: [e2e:teardown] deleted 67 user(s) owned by process 52525579741-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52525579741-local-repeat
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

## Lane 1
- shell.spec.ts / HM-2 from a sub-category page, ‹ Main Menu then Home lands on / with the menu closed and the strip at the main level / mobile-360 — Error: expect(received).toBeGreaterThan(expected)
- shell.spec.ts / HM-3 the strip mirrors the menu's level; its back item returns it one level up / mobile-360 — Error: expect(received).toBeGreaterThan(expected)

## Lane 4
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
