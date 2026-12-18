# Local backend proof (non-gating)

- Commit: `103fc1aa907b22dcd7f31a42d6d3e53800f27623`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50248929184

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 536 | 77 | applied 687/687 | 67 | 0 | 0 | 21 | 88 |
| email | 220 | 80 | applied 687/687 | 6 | 0 | 0 | 0 | 6 |
| webkit | 984 | 83 | applied 687/687 | 90 | 0 | 0 | 24 | 114 |
| 1 | 869 | 99 | applied 687/687 | 260 | 0 | 0 | 80 | 340 |
| 2 | 824 | 99 | applied 687/687 | 139 | 0 | 0 | 9 | 148 |
| 3 | 865 | 99 | applied 687/687 | 151 | 0 | 0 | 13 | 164 |
| 4 | 889 | 99 | applied 687/687 | 100 | 0 | 0 | 20 | 120 |
| 5 | 633 | 76 | applied 687/687 | 199 | 0 | 0 | 59 | 258 |
| 6 | 728 | 76 | applied 687/687 | 139 | 0 | 0 | 25 | 164 |
| 7 | 888 | 101 | applied 687/687 | 213 | 0 | 0 | 63 | 276 |
| 8 | 695 | 76 | applied 687/687 | 246 | 0 | 0 | 18 | 264 |
| 9 | 714 | 64 | applied 687/687 | 131 | 0 | 0 | 3 | 134 |
| 10 | 690 | 80 | applied 687/687 | 134 | 0 | 0 | 8 | 142 |
| 11 | 743 | 81 | applied 687/687 | 131 | 0 | 0 | 21 | 152 |
| 12 | 699 | 77 | applied 687/687 | 219 | 0 | 0 | 3 | 222 |
| 13 | 693 | 61 | applied 687/687 | 273 | 0 | 0 | 3 | 276 |
| 14 | 767 | 81 | applied 687/687 | 158 | 0 | 0 | 2 | 160 |
| 15 | 641 | 63 | applied 687/687 | 193 | 0 | 0 | 22 | 215 |
| 16 | 921 | 94 | applied 687/687 | 208 | 0 | 0 | 60 | 268 |
| repeat | 971 | 72 | applied 687/687 | 140 | 0 | 0 | 16 | 156 |
| TOTAL | — | — | — | 3197 | 0 | 0 | 470 | 3667 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 984 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (7 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat cost: weights from run 50216346455 (2026-12-18), docs/tracking/branches/cursor/stage3-a2/lane-weights.json at evidence 3c709d2a1 (run 50216346455; 0 of 52 files unread); mean 9.4 s a repeated test, 442.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 126 tests selected, 47 repeated; budget 1048 s at 9.4 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 1 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 4 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 10, webkit 11, 1 14, 2 14, 3 14, 4 14, 5 9, 6 9, 7 14, 8 9, 9 7, 10 9, 11 10, 12 9, 13 7, 14 10, 15 7, 16 13, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 149 files, weights from run 50216346455 (2026-12-18), docs/tracking/branches/cursor/stage3-a2/lane-weights.json at evidence 3c709d2a1 (run 50216346455; 0 of 52 files unread); mean 1047 s, largest 1048 s (+0 %); alone: none; unweighed (median 43 s): none; repeat budget 1048 s; planned/test seconds: 1 1046/653, 2 1046/605, 3 1047/635, 4 1047/674, 5 1047/458, 6 1046/559, 7 1046/667, 8 1047/521, 9 1046/539, 10 1046/497, 11 1046/551, 12 1047/513, 13 1046/535, 14 1047/564, 15 1048/485, 16 1046/688
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50248929184-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50248929184-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50248929184-local-webkit
  - 1: [e2e:teardown] deleted 43 user(s) owned by process 50248929184-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 50248929184-local-2
  - 3: [e2e:teardown] deleted 23 user(s) owned by process 50248929184-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 50248929184-local-4
  - 5: [e2e:teardown] deleted 19 user(s) owned by process 50248929184-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 50248929184-local-6
  - 7: [e2e:teardown] deleted 17 user(s) owned by process 50248929184-local-7
  - 8: [e2e:teardown] deleted 45 user(s) owned by process 50248929184-local-8
  - 9: [e2e:teardown] deleted 15 user(s) owned by process 50248929184-local-9
  - 10: [e2e:teardown] deleted 59 user(s) owned by process 50248929184-local-10
  - 11: [e2e:teardown] deleted 37 user(s) owned by process 50248929184-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 50248929184-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 50248929184-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 50248929184-local-14
  - 15: [e2e:teardown] deleted 61 user(s) owned by process 50248929184-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 50248929184-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 50248929184-local-repeat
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
RLS on 125 of 125 public tables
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
