# Local backend proof (non-gating)

- Commit: `225bb800b6a8a104f0265c7b9ed1d64c0ad38112`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47756664449

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 620 | 92 | applied 623/623 | 49 | 0 | 0 | 17 | 66 |
| email | 178 | 61 | applied 623/623 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1095 | 95 | applied 623/623 | 90 | 0 | 0 | 24 | 114 |
| 1 | 749 | 71 | applied 623/623 | 242 | 0 | 0 | 72 | 314 |
| 2 | 647 | 70 | applied 623/623 | 92 | 0 | 0 | 46 | 138 |
| 3 | 665 | 72 | applied 623/623 | 105 | 0 | 0 | 7 | 112 |
| 4 | 700 | 72 | applied 623/623 | 155 | 0 | 0 | 57 | 212 |
| 5 | 761 | 73 | applied 623/623 | 147 | 0 | 1 | 13 | 161 |
| 6 | 793 | 86 | applied 623/623 | 173 | 0 | 0 | 7 | 180 |
| 7 | 777 | 82 | applied 623/623 | 153 | 0 | 0 | 17 | 170 |
| 8 | 616 | 71 | applied 623/623 | 136 | 0 | 0 | 22 | 158 |
| 9 | 715 | 75 | applied 623/623 | 152 | 0 | 0 | 8 | 160 |
| 10 | 655 | 71 | applied 623/623 | 159 | 0 | 0 | 63 | 222 |
| 11 | 644 | 70 | applied 623/623 | 185 | 0 | 0 | 1 | 186 |
| 12 | 597 | 58 | applied 623/623 | 222 | 0 | 0 | 20 | 242 |
| 13 | 870 | 96 | applied 623/623 | 234 | 0 | 0 | 10 | 244 |
| 14 | 672 | 70 | applied 623/623 | 208 | 0 | 0 | 0 | 208 |
| 15 | 729 | 70 | applied 623/623 | 231 | 0 | 0 | 39 | 270 |
| 16 | 729 | 74 | applied 623/623 | 132 | 0 | 0 | 6 | 138 |
| repeat | 967 | 59 | applied 623/623 | 96 | 0 | 0 | 4 | 100 |
| TOTAL | — | — | — | 2967 | 0 | 1 | 433 | 3401 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1095 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat by id: e2e/failure-crawl-admin-system.spec.ts — FCR-87, FCR-88 (2 of 11 tests, the ids on lines this push changed); Repeat cost: weights from run 47738960113 (2026-12-07), docs/tracking/branches/cursor/stage2-b2/lane-weights.json at evidence 44b806cb8 (run 47738960113; 0 of 28 files unread); mean 17.1 s a repeated test, 426.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 2 on both projects; 91 tests selected, 25 repeated; budget 964 s at 17.1 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 1 of 9; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 13, email 7, webkit 13, 1 8, 2 8, 3 8, 4 8, 5 8, 6 11, 7 11, 8 8, 9 9, 10 8, 11 8, 12 6, 13 13, 14 8, 15 8, 16 9, repeat 6
- Lane plan (DEC-375 b): 16 lanes over 137 files, weights from run 47738960113 (2026-12-07), docs/tracking/branches/cursor/stage2-b2/lane-weights.json at evidence 44b806cb8 (run 47738960113; 0 of 28 files unread); mean 962 s, largest 964 s (+0 %); alone: none; unweighed (median 52 s): none; repeat budget 964 s; planned/test seconds: 1 962/556, 2 962/488, 3 962/470, 4 962/503, 5 962/566, 6 963/578, 7 962/557, 8 962/449, 9 964/507, 10 962/461, 11 962/477, 12 964/441, 13 963/641, 14 963/490, 15 962/563, 16 963/536
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47756664449-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47756664449-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47756664449-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47756664449-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 47756664449-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 47756664449-local-3
  - 4: [e2e:teardown] deleted 57 user(s) owned by process 47756664449-local-4
  - 5: [e2e:teardown] deleted 9 user(s) owned by process 47756664449-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 47756664449-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 47756664449-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 47756664449-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 47756664449-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 47756664449-local-10
  - 11: [e2e:teardown] deleted 9 user(s) owned by process 47756664449-local-11
  - 12: [e2e:teardown] deleted 11 user(s) owned by process 47756664449-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47756664449-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 47756664449-local-14
  - 15: [e2e:teardown] deleted 25 user(s) owned by process 47756664449-local-15
  - 16: [e2e:teardown] deleted 63 user(s) owned by process 47756664449-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47756664449-local-repeat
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

## Lane 5
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / mobile-360 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
