# Local backend proof (non-gating)

- Commit: `b0c2894d699a54504b5b4cedc847e853f44af2cd`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52122755049

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 587 | 85 | applied 780/780 | 67 | 0 | 0 | 21 | 88 |
| email | 214 | 79 | applied 780/780 | 6 | 0 | 0 | 0 | 6 |
| webkit | 995 | 93 | applied 780/780 | 90 | 0 | 0 | 24 | 114 |
| 1 | 793 | 73 | applied 780/780 | 182 | 0 | 0 | 10 | 192 |
| 2 | 1038 | 107 | applied 780/780 | 169 | 2 | 0 | 19 | 190 |
| 3 | 910 | 90 | applied 780/780 | 263 | 0 | 0 | 75 | 338 |
| 4 | 763 | 79 | applied 780/780 | 129 | 0 | 0 | 17 | 146 |
| 5 | 735 | 71 | applied 780/780 | 107 | 0 | 0 | 17 | 124 |
| 6 | 938 | 122 | applied 780/780 | 178 | 0 | 0 | 1 | 179 |
| 7 | 861 | 98 | applied 780/780 | 140 | 0 | 0 | 16 | 156 |
| 8 | 802 | 93 | applied 780/780 | 192 | 0 | 0 | 4 | 196 |
| 9 | 745 | 75 | applied 780/780 | 187 | 0 | 0 | 43 | 230 |
| 10 | 850 | 108 | applied 780/780 | 241 | 0 | 0 | 7 | 248 |
| 11 | 980 | 121 | applied 780/780 | 222 | 0 | 0 | 44 | 266 |
| 12 | 1042 | 122 | applied 780/780 | 235 | 0 | 0 | 55 | 290 |
| 13 | 990 | 114 | applied 780/780 | 270 | 0 | 0 | 22 | 292 |
| 14 | 848 | 96 | applied 780/780 | 230 | 0 | 0 | 78 | 308 |
| 15 | 810 | 79 | applied 780/780 | 235 | 0 | 0 | 7 | 242 |
| 16 | 1004 | 117 | applied 780/780 | 210 | 0 | 0 | 12 | 222 |
| repeat | 1126 | 92 | applied 780/780 | 134 | 0 | 0 | 10 | 144 |
| TOTAL | — | — | — | 3487 | 2 | 0 | 482 | 3971 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1126 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (10 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (11 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (16 tests); Repeat by id: e2e/failure-crawl-admin-people.spec.ts — FCR-113, FCR-114 (2 of 14 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-member-public.spec.ts — FCR-109 (1 of 9 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-public.spec.ts — FCR-107 (1 of 17 tests, the ids on lines this push changed); Repeat cost: weights from run 52103318202 (2026-12-27), docs/tracking/branches/cursor/stage3-x4/lane-weights.json at evidence ecc8a165d (run 52103318202; 0 of 69 files unread); mean 15.6 s a repeated test, 563.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.9 s; Repeat: each 2 on both projects; 126 tests selected, 36 repeated; budget 1154 s at 15.6 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 4 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 10, webkit 13, 1 9, 2 16, 3 12, 4 10, 5 9, 6 18, 7 13, 8 12, 9 10, 10 15, 11 18, 12 18, 13 17, 14 13, 15 10, 16 17, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 171 files, weights from run 52103318202 (2026-12-27), docs/tracking/branches/cursor/stage3-x4/lane-weights.json at evidence ecc8a165d (run 52103318202; 0 of 69 files unread); mean 1153 s, largest 1154 s (+0 %); alone: none; unweighed (median 35 s): none; repeat budget 1154 s; planned/test seconds: 1 1154/618, 2 1152/803, 3 1152/701, 4 1152/579, 5 1154/563, 6 1152/683, 7 1152/613, 8 1153/614, 9 1152/556, 10 1152/596, 11 1153/726, 12 1152/790, 13 1152/756, 14 1153/617, 15 1152/624, 16 1153/768
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52122755049-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52122755049-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52122755049-local-webkit
  - 1: [e2e:teardown] deleted 55 user(s) owned by process 52122755049-local-1
  - 2: [e2e:teardown] deleted 19 user(s) owned by process 52122755049-local-2
  - 3: [e2e:teardown] deleted 83 user(s) owned by process 52122755049-local-3
  - 4: [e2e:teardown] deleted 25 user(s) owned by process 52122755049-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 52122755049-local-5
  - 6: [e2e:teardown] deleted 43 user(s) owned by process 52122755049-local-6
  - 7: [e2e:teardown] deleted 69 user(s) owned by process 52122755049-local-7
  - 8: [e2e:teardown] deleted 15 user(s) owned by process 52122755049-local-8
  - 9: [e2e:teardown] deleted 71 user(s) owned by process 52122755049-local-9
  - 10: [e2e:teardown] deleted 35 user(s) owned by process 52122755049-local-10
  - 11: [e2e:teardown] deleted 69 user(s) owned by process 52122755049-local-11
  - 12: [e2e:teardown] deleted 67 user(s) owned by process 52122755049-local-12
  - 13: [e2e:teardown] deleted 37 user(s) owned by process 52122755049-local-13
  - 14: [e2e:teardown] deleted 61 user(s) owned by process 52122755049-local-14
  - 15: [e2e:teardown] deleted 47 user(s) owned by process 52122755049-local-15
  - 16: [e2e:teardown] deleted 29 user(s) owned by process 52122755049-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52122755049-local-repeat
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
RLS on 192 of 192 public tables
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

## Lane 2
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-admin-people.spec.ts / FAILURE CRAWL — the staff console's people pages (DEC-459 c) / FCR-102 /admin/inbox as staff: loads clean and says every failed read / mobile-360 — Error: /admin/inbox rpc admin_help_topics (network): the read failed and the screen said nothing (no failure notice)
- failure-crawl-admin-people.spec.ts / FAILURE CRAWL — the staff console's people pages (DEC-459 c) / FCR-106 /admin/inbox/answers as staff: loads clean and says every failed read / mobile-360 — Error: /admin/inbox/answers rpc admin_help_topics (network): the read failed and the screen said nothing (no failure notice)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
