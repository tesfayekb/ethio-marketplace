# Local backend proof (non-gating)

- Commit: `53253d349f38d78155f41408ad5e84ccb8aa600d`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47516319864

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 529 | 69 | applied 606/606 | 47 | 0 | 0 | 17 | 64 |
| email | 219 | 74 | applied 606/606 | 6 | 0 | 0 | 0 | 6 |
| webkit | 973 | 75 | applied 606/606 | 90 | 0 | 0 | 24 | 114 |
| 1 | 927 | 91 | applied 606/606 | 278 | 0 | 0 | 94 | 372 |
| 2 | 768 | 91 | applied 606/606 | 144 | 0 | 0 | 56 | 200 |
| 3 | 636 | 72 | applied 606/606 | 86 | 0 | 0 | 16 | 102 |
| 4 | 745 | 73 | applied 606/606 | 88 | 0 | 0 | 6 | 94 |
| 5 | 637 | 71 | applied 606/606 | 177 | 0 | 0 | 21 | 198 |
| 6 | 833 | 91 | applied 606/606 | 231 | 0 | 0 | 17 | 248 |
| 7 | 595 | 69 | applied 606/606 | 225 | 0 | 0 | 5 | 230 |
| 8 | 670 | 65 | applied 606/606 | 164 | 0 | 0 | 10 | 174 |
| 9 | 620 | 70 | applied 606/606 | 152 | 0 | 0 | 70 | 222 |
| 10 | 685 | 69 | applied 606/606 | 183 | 0 | 0 | 17 | 200 |
| 11 | 610 | 69 | applied 606/606 | 164 | 0 | 0 | 12 | 176 |
| 12 | 875 | 91 | applied 606/606 | 91 | 0 | 0 | 17 | 108 |
| 13 | 695 | 71 | applied 606/606 | 199 | 0 | 0 | 3 | 202 |
| 14 | 713 | 71 | applied 606/606 | 182 | 2 | 1 | 0 | 185 |
| 15 | 677 | 65 | applied 606/606 | 146 | 0 | 0 | 40 | 186 |
| 16 | 752 | 72 | applied 606/606 | 178 | 2 | 0 | 2 | 182 |
| repeat | 1127 | 79 | applied 606/606 | 58 | 0 | 0 | 14 | 72 |
| TOTAL | — | — | — | 2889 | 4 | 1 | 441 | 3335 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1127 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat by id: e2e/failure-crawl-admin-system.spec.ts — FCR-83, FCR-84, FCR-85 (3 of 9 tests, the ids on lines this push changed); Repeat cost: weights from run 47462436546 (2026-12-05), docs/tracking/branches/lovable/next/lane-weights.json at evidence 3e3378a98 (run 47462436546; 0 of 25 files unread); mean 24.3 s a repeated test, 437.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.5 s; Repeat: each 2 on both projects; 77 tests selected, 18 repeated; budget 944 s at 24.3 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 2 of 9; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 9, webkit 9, 1 12, 2 12, 3 8, 4 9, 5 8, 6 12, 7 8, 8 7, 9 8, 10 8, 11 8, 12 12, 13 8, 14 8, 15 7, 16 8, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 135 files, weights from run 47462436546 (2026-12-05), docs/tracking/branches/lovable/next/lane-weights.json at evidence 3e3378a98 (run 47462436546; 0 of 25 files unread); mean 942 s, largest 944 s (+0 %); alone: none; unweighed (median 57 s): none; repeat budget 944 s; planned/test seconds: 1 943/713, 2 941/555, 3 941/464, 4 942/558, 5 944/451, 6 942/626, 7 941/412, 8 943/497, 9 943/431, 10 943/494, 11 941/443, 12 942/659, 13 942/512, 14 942/529, 15 941/507, 16 942/563
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47516319864-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47516319864-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 47516319864-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 47516319864-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 47516319864-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 47516319864-local-6
  - 7: [e2e:teardown] deleted 15 user(s) owned by process 47516319864-local-7
  - 8: [e2e:teardown] deleted 47 user(s) owned by process 47516319864-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-9
  - 10: [e2e:teardown] deleted 49 user(s) owned by process 47516319864-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 47516319864-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47516319864-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 47516319864-local-14
  - 15: [e2e:teardown] deleted 39 user(s) owned by process 47516319864-local-15
  - 16: [e2e:teardown] deleted 33 user(s) owned by process 47516319864-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47516319864-local-repeat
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

## Lane 14
- Step failure:
Step smoke: outcome failure
  
- admin-services.spec.ts / AI AND SAFETY — the Stage 2 screens at their real doors / ASF-1 Overview opens from the admin menu and draws its staff caller's door answer at 360, 768 and 1280 / mobile-360 — Error: expect(locator).toHaveText(expected) failed
- admin-shell.spec.ts / Admin shell (U0) / A-7 moderator fixture: two sections (All listings, audit), other deep links refused, admin tab still visible / mobile-360 — Error: moderator section census drifted
- admin-shell.spec.ts / Admin shell (U0) / A-7 moderator fixture: two sections (All listings, audit), other deep links refused, admin tab still visible / desktop-1280 — Error: moderator section census drifted

## Lane 16
- Step failure:
Step smoke: outcome failure
  
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / mobile-360 — Error: [e2e:ag] AG-1 /admin/safety-stop did not draw
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/safety-stop did not draw

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
