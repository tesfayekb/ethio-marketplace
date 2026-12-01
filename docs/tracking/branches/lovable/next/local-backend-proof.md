# Local backend proof (non-gating)

- Commit: `b78814dbc2db343e080a51818d28c6a188191af2`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46687216518

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 480 | 59 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 249 | 68 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1929 | 70 | applied 580/580 | 90 | 0 | 0 | 24 | 114 |
| 1 | 873 | 88 | applied 580/580 | 283 | 0 | 0 | 115 | 398 |
| 2 | 731 | 70 | applied 580/580 | 107 | 0 | 0 | 29 | 136 |
| 3 | 638 | 68 | applied 580/580 | 118 | 0 | 0 | 46 | 164 |
| 4 | 744 | 71 | applied 580/580 | 152 | 0 | 0 | 10 | 162 |
| 5 | 847 | 59 | applied 580/580 | 89 | 0 | 0 | 21 | 110 |
| 6 | 787 | 75 | applied 580/580 | 191 | 0 | 0 | 11 | 202 |
| 7 | 942 | 67 | applied 580/580 | 249 | 0 | 0 | 0 | 249 |
| 8 | 755 | 67 | applied 580/580 | 140 | 0 | 0 | 60 | 200 |
| 9 | 737 | 70 | applied 580/580 | 212 | 0 | 0 | 6 | 218 |
| 10 | 773 | 83 | applied 580/580 | 115 | 0 | 0 | 21 | 136 |
| 11 | 639 | 67 | applied 580/580 | 152 | 0 | 0 | 16 | 168 |
| 12 | 841 | 87 | applied 580/580 | 123 | 0 | 0 | 13 | 136 |
| 13 | 687 | 67 | applied 580/580 | 205 | 0 | 0 | 11 | 216 |
| 14 | 655 | 61 | applied 580/580 | 162 | 0 | 0 | 16 | 178 |
| 15 | 807 | 68 | applied 580/580 | 212 | 0 | 0 | 2 | 214 |
| 16 | 649 | 69 | applied 580/580 | 125 | 0 | 0 | 5 | 130 |
| repeat | 1168 | 68 | applied 580/580 | 140 | 0 | 0 | 0 | 140 |
| TOTAL | — | — | — | 2912 | 0 | 0 | 423 | 3335 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1929 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-categories-console.spec.ts (11 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (15 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/posting-routes.spec.ts (39 tests); Not repeated: e2e/shell.spec.ts (117 tests); Repeat by id: e2e/admin-categories-console.spec.ts — CT-2, CT-3, CT-4, CT-5, CT-6, CT-32 (6 of 17 tests, the ids on lines this push changed); Repeat by id: e2e/admin-categories-lifecycle.spec.ts — CT-12, CT-13, CT-15, CT-17, CT-18, CT-19, CT-36, CT-42, CT-37, CT-35, CT-20 (11 of 26 tests, the ids on lines this push changed); Repeat by id: e2e/posting-routes.spec.ts — PR-7 (1 of 40 tests, the ids on lines this push changed); Repeat cost: weights from run 46654235145 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 4a7302ad3 (run 46654235145; 0 of 21 files unread); mean 13.8 s a repeated test, 481.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 2 on both projects; 282 tests selected, 35 repeated; budget 967 s at 13.8 s a test; directly changed: 4 of 9 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 6, email 7, webkit 7, 1 11, 2 8, 3 7, 4 8, 5 6, 6 9, 7 7, 8 7, 9 7, 10 11, 11 7, 12 11, 13 7, 14 7, 15 7, 16 7, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46654235145 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 4a7302ad3 (run 46654235145; 0 of 21 files unread); mean 966 s, largest 967 s (+0 %); alone: none; unweighed (median 49 s): none; repeat budget 967 s; planned/test seconds: 1 966/666, 2 965/534, 3 965/438, 4 967/554, 5 967/507, 6 966/508, 7 966/493, 8 965/413, 9 965/465, 10 965/569, 11 966/443, 12 965/606, 13 965/516, 14 965/459, 15 967/513, 16 966/441
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46687216518-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46687216518-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46687216518-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46687216518-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46687216518-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46687216518-local-3
  - 4: [e2e:teardown] deleted 15 user(s) owned by process 46687216518-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46687216518-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 46687216518-local-6
  - 7: [e2e:teardown] deleted 11 user(s) owned by process 46687216518-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46687216518-local-8
  - 9: [e2e:teardown] deleted 15 user(s) owned by process 46687216518-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 46687216518-local-10
  - 11: [e2e:teardown] deleted 71 user(s) owned by process 46687216518-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 46687216518-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 46687216518-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 46687216518-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46687216518-local-15
  - 16: [e2e:teardown] deleted 35 user(s) owned by process 46687216518-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46687216518-local-repeat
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
RLS on 96 of 96 public tables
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
