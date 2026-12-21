# Local backend proof (non-gating)

- Commit: `95160c92e243b2e1771755919a276efb9abe343b`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50748863999

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 609 | 90 | applied 704/704 | 67 | 0 | 0 | 21 | 88 |
| email | 217 | 81 | applied 704/704 | 6 | 0 | 0 | 0 | 6 |
| webkit | 876 | 81 | applied 704/704 | 90 | 0 | 0 | 24 | 114 |
| 1 | 989 | 104 | applied 704/704 | 274 | 0 | 0 | 118 | 392 |
| 2 | 717 | 65 | applied 704/704 | 180 | 0 | 0 | 8 | 188 |
| 3 | 699 | 85 | applied 704/704 | 77 | 0 | 0 | 39 | 116 |
| 4 | 885 | 109 | applied 704/704 | 113 | 0 | 0 | 19 | 132 |
| 5 | 634 | 91 | applied 704/704 | 173 | 0 | 0 | 67 | 240 |
| 6 | 690 | 71 | applied 704/704 | 143 | 0 | 0 | 17 | 160 |
| 7 | 794 | 101 | applied 704/704 | 246 | 0 | 0 | 22 | 268 |
| 8 | 760 | 82 | applied 704/704 | 170 | 0 | 1 | 1 | 172 |
| 9 | 791 | 82 | applied 704/704 | 227 | 0 | 0 | 13 | 240 |
| 10 | 699 | 80 | applied 704/704 | 185 | 0 | 0 | 16 | 201 |
| 11 | 883 | 91 | applied 704/704 | 269 | 0 | 0 | 45 | 314 |
| 12 | 696 | 80 | applied 704/704 | 206 | 0 | 0 | 2 | 208 |
| 13 | 851 | 91 | applied 704/704 | 242 | 0 | 0 | 6 | 248 |
| 14 | 928 | 112 | applied 704/704 | 162 | 0 | 0 | 8 | 170 |
| 15 | 817 | 84 | applied 704/704 | 127 | 0 | 0 | 7 | 134 |
| 16 | 904 | 113 | applied 704/704 | 157 | 0 | 0 | 23 | 180 |
| repeat | 912 | 80 | applied 704/704 | 98 | 0 | 0 | 6 | 104 |
| TOTAL | — | — | — | 3212 | 0 | 1 | 462 | 3675 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 989 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (7 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat by id: e2e/failure-crawl-member-account.spec.ts — FCR-100 (1 of 10 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-member-listings.spec.ts — FCR-101 (1 of 8 tests, the ids on lines this push changed); Repeat cost: weights from run 50734684306 (2026-12-21), docs/tracking/lane-weights.json at evidence 01a13b022 (run 50734684306; 0 of 57 files unread); mean 20.7 s a repeated test, 538.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.5 s; Repeat: each 2 on both projects; 105 tests selected, 26 repeated; budget 1170 s at 20.7 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 3 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 10, webkit 10, 1 15, 2 7, 3 11, 4 16, 5 12, 6 8, 7 14, 8 10, 9 11, 10 10, 11 12, 12 9, 13 13, 14 16, 15 11, 16 17, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50734684306 (2026-12-21), docs/tracking/lane-weights.json at evidence 01a13b022 (run 50734684306; 0 of 57 files unread); mean 1168 s, largest 1170 s (+0 %); alone: none; unweighed (median 44 s): none; repeat budget 1170 s; planned/test seconds: 1 1167/753, 2 1170/549, 3 1170/522, 4 1170/655, 5 1168/454, 6 1169/513, 7 1167/568, 8 1167/569, 9 1168/598, 10 1169/505, 11 1167/648, 12 1167/510, 13 1168/640, 14 1167/699, 15 1168/610, 16 1167/674
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50748863999-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50748863999-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50748863999-local-webkit
  - 1: [e2e:teardown] deleted 13 user(s) owned by process 50748863999-local-1
  - 2: [e2e:teardown] deleted 99 user(s) owned by process 50748863999-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 50748863999-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 50748863999-local-4
  - 5: [e2e:teardown] deleted 83 user(s) owned by process 50748863999-local-5
  - 6: [e2e:teardown] deleted 55 user(s) owned by process 50748863999-local-6
  - 7: [e2e:teardown] deleted 67 user(s) owned by process 50748863999-local-7
  - 8: [e2e:teardown] deleted 39 user(s) owned by process 50748863999-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 50748863999-local-9
  - 10: [e2e:teardown] deleted 53 user(s) owned by process 50748863999-local-10
  - 11: [e2e:teardown] deleted 9 user(s) owned by process 50748863999-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 50748863999-local-12
  - 13: [e2e:teardown] deleted 5 user(s) owned by process 50748863999-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 50748863999-local-14
  - 15: [e2e:teardown] deleted 53 user(s) owned by process 50748863999-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 50748863999-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 50748863999-local-repeat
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
RLS on 136 of 136 public tables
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

## Lane 8
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / mobile-360 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
