# Local backend proof (non-gating)

- Commit: `9f18795032ab0259e8c3f692a22cd7ed9e99b3e3`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47305017185

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 68 | applied 605/605 | 0 | 0 | 0 | 0 | 0 |
| email | 241 | 83 | applied 605/605 | 6 | 0 | 0 | 0 | 6 |
| webkit | 834 | 71 | applied 605/605 | 90 | 0 | 0 | 24 | 114 |
| 1 | 777 | 76 | applied 605/605 | 218 | 0 | 0 | 76 | 294 |
| 2 | 703 | 72 | applied 605/605 | 125 | 0 | 0 | 19 | 144 |
| 3 | 698 | 75 | applied 605/605 | 117 | 0 | 0 | 15 | 132 |
| 4 | 732 | 86 | applied 605/605 | 137 | 0 | 0 | 15 | 152 |
| 5 | 805 | 91 | applied 605/605 | 119 | 0 | 0 | 75 | 194 |
| 6 | 702 | 73 | applied 605/605 | 167 | 0 | 0 | 5 | 172 |
| 7 | 773 | 65 | applied 605/605 | 139 | 0 | 0 | 9 | 148 |
| 8 | 739 | 75 | applied 605/605 | 234 | 0 | 0 | 58 | 292 |
| 9 | 680 | 72 | applied 605/605 | 201 | 0 | 0 | 1 | 202 |
| 10 | 687 | 74 | applied 605/605 | 171 | 0 | 0 | 8 | 179 |
| 11 | 742 | 80 | applied 605/605 | 132 | 0 | 0 | 24 | 156 |
| 12 | 633 | 71 | applied 605/605 | 151 | 0 | 0 | 17 | 168 |
| 13 | 678 | 70 | applied 605/605 | 233 | 0 | 0 | 5 | 238 |
| 14 | 726 | 81 | applied 605/605 | 138 | 0 | 0 | 6 | 144 |
| 15 | 740 | 86 | applied 605/605 | 132 | 0 | 0 | 0 | 132 |
| 16 | 872 | 90 | applied 605/605 | 243 | 0 | 0 | 49 | 292 |
| repeat | 1081 | 75 | applied 605/605 | 304 | 0 | 0 | 0 | 304 |
| TOTAL | — | — | — | 3057 | 0 | 0 | 406 | 3463 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1081 s
- Repeat lane (DEC-283): Not repeated: e2e/legal-certify.spec.ts (24 tests); Not repeated: e2e/posting-routes.spec.ts (40 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat cost: weights from run 47262777459 (2026-12-04), docs/tracking/branches/cursor/stage2-a/lane-weights.json at evidence 8b2f0ae2d (run 47262777459; 0 of 25 files unread); mean 5.5 s a repeated test, 383.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 2 on both projects; 196 tests selected, 70 repeated; budget 938 s at 5.5 s a test; directly changed: 5 of 7 repeated; importers of a changed helper: 0 of 9; Repeat in WebKit (DEC-371): 6 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 11, webkit 8, 1 9, 2 8, 3 9, 4 11, 5 12, 6 9, 7 7, 8 9, 9 8, 10 9, 11 10, 12 8, 13 8, 14 10, 15 11, 16 12, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 135 files, weights from run 47262777459 (2026-12-04), docs/tracking/branches/cursor/stage2-a/lane-weights.json at evidence 8b2f0ae2d (run 47262777459; 0 of 25 files unread); mean 937 s, largest 938 s (+0 %); alone: none; unweighed (median 51 s): none; repeat budget 938 s; planned/test seconds: 1 935/565, 2 935/505, 3 936/496, 4 938/542, 5 937/598, 6 936/508, 7 938/562, 8 936/550, 9 937/479, 10 938/497, 11 935/534, 12 938/461, 13 936/508, 14 938/521, 15 938/529, 16 936/661
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47305017185-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47305017185-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47305017185-local-1
  - 2: [e2e:teardown] deleted 11 user(s) owned by process 47305017185-local-2
  - 3: [e2e:teardown] deleted 49 user(s) owned by process 47305017185-local-3
  - 4: [e2e:teardown] deleted 15 user(s) owned by process 47305017185-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 47305017185-local-5
  - 6: [e2e:teardown] deleted 11 user(s) owned by process 47305017185-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 47305017185-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 47305017185-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 47305017185-local-9
  - 10: [e2e:teardown] deleted 9 user(s) owned by process 47305017185-local-10
  - 11: [e2e:teardown] deleted 23 user(s) owned by process 47305017185-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 47305017185-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47305017185-local-13
  - 14: [e2e:teardown] deleted 15 user(s) owned by process 47305017185-local-14
  - 15: [e2e:teardown] deleted 25 user(s) owned by process 47305017185-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 47305017185-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47305017185-local-repeat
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
RLS on 103 of 103 public tables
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

## Lane smoke
- Step failure:
Step door-guard: outcome failure
  check-doors live FAIL: grant-without-caller appeal_listing(uuid,text) — a browser grant nothing in the tree calls by name (live:196)
  check-doors live FAIL: grant-without-caller appeal_to_person(uuid) — a browser grant nothing in the tree calls by name (live:197)
  check-doors live FAIL: grant-without-caller my_listing_result(uuid) — a browser grant nothing in the tree calls by name (live:443)
  check-doors live FAIL: grant-without-caller screening_reasons() — a browser grant nothing in the tree calls by name (live:535)
  check-doors live FAIL: missing-line admin_decide_appeal(uuid,text,text) — browser-callable, no manifest line (live:24)
  check-doors live FAIL: missing-line admin_decide_exception(uuid,text,text) — browser-callable, no manifest line (live:25)
  check-doors live FAIL: missing-line admin_open_screening_market(character,text) — browser-callable, no manifest line (live:100)
  check-doors live FAIL: missing-line admin_screening_dials() — browser-callable, no manifest line (live:130)
  check-doors live FAIL: missing-line admin_screening_exceptions(text,integer,integer) — browser-callable, no manifest line (live:131)
  check-doors live FAIL: missing-line admin_screening_log(uuid,text,timestamp with time zone,timestamp with time zone,integer,integer) — browser-callable, no manifest line (live:133)
  check-doors live FAIL: missing-line admin_screening_overview() — browser-callable, no manifest line (live:134)
  check-doors live FAIL: missing-line admin_screening_policy() — browser-callable, no manifest line (live:135)
  check-doors live FAIL: missing-line admin_seal_screening_dial(text,numeric,numeric,numeric,text) — browser-callable, no manifest line (live:137)
  check-doors live FAIL: missing-line admin_set_screening_dial(text,character,numeric,text) — browser-callable, no manifest line (live:162)
  check-doors live FAIL: missing-line admin_set_screening_policy(text,text,character,boolean,text) — browser-callable, no manifest line (live:163)
  check-doors live FAIL: missing-line admin_stop_screening(text) — browser-callable, no manifest line (live:166)
  check-doors live FAIL: missing-line appeal_listing(uuid,text) — browser-callable, no manifest line (live:196)
  check-doors live FAIL: missing-line appeal_to_person(uuid) — browser-callable, no manifest line (live:197)
  check-doors live FAIL: missing-line my_listing_result(uuid) — browser-callable, no manifest line (live:443)
  check-doors live FAIL: missing-line screening_reasons() — browser-callable, no manifest line (live:535)
- No JSON results; smoke skipped

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
