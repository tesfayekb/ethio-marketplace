# Local backend proof (non-gating)

- Commit: `1f8dafd60d15000f1dc418e74a33a8bd6e261889`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52195389623

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 673 | 115 | applied 784/784 | 67 | 0 | 0 | 21 | 88 |
| email | 272 | 121 | applied 784/784 | 6 | 0 | 0 | 0 | 6 |
| webkit | 868 | 77 | applied 784/784 | 90 | 0 | 0 | 24 | 114 |
| 1 | 869 | 73 | applied 784/784 | 314 | 0 | 0 | 108 | 422 |
| 2 | 841 | 102 | applied 784/784 | 94 | 0 | 0 | 42 | 136 |
| 3 | 1010 | 114 | applied 784/784 | 151 | 0 | 0 | 17 | 168 |
| 4 | 858 | 93 | applied 784/784 | 124 | 0 | 0 | 70 | 194 |
| 5 | 829 | 94 | applied 784/784 | 135 | 0 | 0 | 3 | 138 |
| 6 | 886 | 108 | applied 784/784 | 188 | 0 | 0 | 2 | 190 |
| 7 | 800 | 91 | applied 784/784 | 228 | 0 | 0 | 10 | 238 |
| 8 | 863 | 98 | applied 784/784 | 230 | 0 | 0 | 12 | 242 |
| 9 | 990 | 120 | applied 784/784 | 280 | 1 | 0 | 15 | 296 |
| 10 | 967 | 119 | applied 784/784 | 230 | 0 | 0 | 4 | 234 |
| 11 | 736 | 90 | applied 784/784 | 196 | 0 | 0 | 12 | 208 |
| 12 | 719 | 71 | applied 784/784 | 229 | 0 | 0 | 15 | 244 |
| 13 | 785 | 96 | applied 784/784 | 147 | 0 | 0 | 59 | 206 |
| 14 | 841 | 107 | applied 784/784 | 235 | 0 | 0 | 19 | 254 |
| 15 | 979 | 113 | applied 784/784 | 233 | 0 | 0 | 39 | 272 |
| 16 | 1008 | 135 | applied 784/784 | 191 | 0 | 0 | 2 | 193 |
| repeat | 1493 | 115 | applied 784/784 | 96 | 0 | 0 | 4 | 100 |
| TOTAL | — | — | — | 3464 | 1 | 0 | 478 | 3943 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1493 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (10 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (14 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (11 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (9 tests); Not repeated: e2e/failure-crawl-public.spec.ts (17 tests); Repeat by id: e2e/failure-crawl-admin-people.spec.ts — FCR-115 (1 of 15 tests, the ids on lines this push changed); Repeat cost: weights from run 52172869111 (2026-12-27), docs/tracking/branches/cursor/s5-d/lane-weights.json at evidence ea9efbf67 (run 52172869111; 0 of 70 files unread); mean 22.2 s a repeated test, 555.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 119 tests selected, 25 repeated; budget 1220 s at 22.2 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 17, email 18, webkit 10, 1 9, 2 14, 3 17, 4 13, 5 13, 6 16, 7 13, 8 14, 9 18, 10 18, 11 12, 12 9, 13 13, 14 15, 15 17, 16 21, repeat 17
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52172869111 (2026-12-27), docs/tracking/branches/cursor/s5-d/lane-weights.json at evidence ea9efbf67 (run 52172869111; 0 of 70 files unread); mean 1218 s, largest 1220 s (+0 %); alone: none; unweighed (median 37 s): none; repeat budget 1220 s; planned/test seconds: 1 1219/701, 2 1218/625, 3 1219/779, 4 1220/645, 5 1218/613, 6 1218/645, 7 1218/593, 8 1217/647, 9 1218/735, 10 1217/714, 11 1220/542, 12 1218/548, 13 1217/568, 14 1220/614, 15 1218/742, 16 1218/748
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52195389623-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52195389623-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52195389623-local-webkit
  - 1: [e2e:teardown] deleted 21 user(s) owned by process 52195389623-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 52195389623-local-2
  - 3: [e2e:teardown] deleted 23 user(s) owned by process 52195389623-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 52195389623-local-4
  - 5: [e2e:teardown] deleted 41 user(s) owned by process 52195389623-local-5
  - 6: [e2e:teardown] deleted 37 user(s) owned by process 52195389623-local-6
  - 7: [e2e:teardown] deleted 15 user(s) owned by process 52195389623-local-7
  - 8: [e2e:teardown] deleted 47 user(s) owned by process 52195389623-local-8
  - 9: [e2e:teardown] deleted 103 user(s) owned by process 52195389623-local-9
  - 10: [e2e:teardown] deleted 105 user(s) owned by process 52195389623-local-10
  - 11: [e2e:teardown] deleted 109 user(s) owned by process 52195389623-local-11
  - 12: [e2e:teardown] deleted 83 user(s) owned by process 52195389623-local-12
  - 13: [e2e:teardown] deleted 57 user(s) owned by process 52195389623-local-13
  - 14: [e2e:teardown] deleted 29 user(s) owned by process 52195389623-local-14
  - 15: [e2e:teardown] deleted 45 user(s) owned by process 52195389623-local-15
  - 16: [e2e:teardown] deleted 9 user(s) owned by process 52195389623-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52195389623-local-repeat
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
RLS on 197 of 197 public tables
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

## Lane 9
- Step failure:
Step smoke: outcome failure
  
- ad-page.spec.ts / AD PAGE — the buyer's page (bundle 19 turn 5) / AP-55 offline, Enlarge: the large map's place says it did not load and offers Refresh, inside the dialog / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
