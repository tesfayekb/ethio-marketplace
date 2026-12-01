# Local backend proof (non-gating)

- Commit: `b30f21a67d1175e8cdcd069a191098fd2245399a`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46768052854

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 472 | 61 | applied 588/588 | 41 | 0 | 0 | 17 | 58 |
| email | 186 | 61 | applied 588/588 | 6 | 0 | 0 | 0 | 6 |
| webkit | 870 | 61 | applied 588/588 | 90 | 0 | 0 | 24 | 114 |
| 1 | 874 | 68 | applied 588/588 | 253 | 0 | 0 | 143 | 396 |
| 2 | 768 | 89 | applied 588/588 | 124 | 0 | 0 | 12 | 136 |
| 3 | 891 | 71 | applied 588/588 | 157 | 0 | 0 | 45 | 202 |
| 4 | 664 | 71 | applied 588/588 | 97 | 0 | 0 | 17 | 114 |
| 5 | 666 | 70 | applied 588/588 | 134 | 0 | 0 | 20 | 154 |
| 6 | 651 | 72 | applied 588/588 | 159 | 0 | 0 | 29 | 188 |
| 7 | 674 | 74 | applied 588/588 | 104 | 0 | 0 | 8 | 112 |
| 8 | 779 | 90 | applied 588/588 | 150 | 0 | 0 | 2 | 152 |
| 9 | 793 | 89 | applied 588/588 | 153 | 0 | 0 | 1 | 154 |
| 10 | 829 | 91 | applied 588/588 | 198 | 0 | 0 | 12 | 210 |
| 11 | 673 | 70 | applied 588/588 | 207 | 0 | 0 | 7 | 214 |
| 12 | 867 | 93 | applied 588/588 | 151 | 0 | 0 | 6 | 157 |
| 13 | 771 | 90 | applied 588/588 | 149 | 0 | 0 | 61 | 210 |
| 14 | 1058 | 70 | applied 588/588 | 227 | 0 | 0 | 15 | 242 |
| 15 | 866 | 70 | applied 588/588 | 191 | 0 | 0 | 1 | 192 |
| 16 | 620 | 69 | applied 588/588 | 187 | 0 | 0 | 3 | 190 |
| repeat | 991 | 73 | applied 588/588 | 182 | 0 | 0 | 2 | 184 |
| TOTAL | — | — | — | 2960 | 0 | 0 | 425 | 3385 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 14 1058 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-attributes-library.spec.ts (19 tests); Not repeated: e2e/admin-attributes-links.spec.ts (13 tests); Not repeated: e2e/admin-categories-console.spec.ts (17 tests); Not repeated: e2e/admin-categories-lifecycle.spec.ts (25 tests); Not repeated: e2e/admin-locations.spec.ts (23 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/import-security.spec.ts (18 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/locations-tree.spec.ts (4 tests); Not repeated: e2e/permissions-move.spec.ts (3 tests); Not repeated: e2e/post-wizard-place.spec.ts (20 tests); Not repeated: e2e/posting-routes.spec.ts (39 tests); Not repeated: e2e/shell.spec.ts (117 tests); Repeat by id: e2e/admin-attributes-library.spec.ts — AT-14, AT-16 (2 of 21 tests, the ids on lines this push changed); Repeat by id: e2e/admin-attributes-links.spec.ts — AT-29, AT-30, AT-37, AT-38 (4 of 17 tests, the ids on lines this push changed); Repeat by id: e2e/admin-categories-lifecycle.spec.ts — CT-12 (1 of 26 tests, the ids on lines this push changed); Repeat by id: e2e/posting-routes.spec.ts — PR-7 (1 of 40 tests, the ids on lines this push changed); Repeat cost: weights from run 46759379225 (2026-12-01), docs/tracking/branches/cursor/bundle-c10/lane-weights.json at evidence 531ebc1c3 (run 46759379225; 0 of 21 files unread); mean 10.4 s a repeated test, 477.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.5 s; Repeat: each 2 on both projects; 398 tests selected, 46 repeated; budget 957 s at 10.4 s a test; directly changed: 6 of 15 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 6, webkit 6, 1 7, 2 12, 3 7, 4 7, 5 7, 6 9, 7 9, 8 12, 9 12, 10 12, 11 8, 12 13, 13 12, 14 7, 15 8, 16 7, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 46759379225 (2026-12-01), docs/tracking/branches/cursor/bundle-c10/lane-weights.json at evidence 531ebc1c3 (run 46759379225; 0 of 21 files unread); mean 955 s, largest 957 s (+0 %); alone: none; unweighed (median 53 s): none; repeat budget 957 s; planned/test seconds: 1 953/480, 2 955/553, 3 954/465, 4 954/466, 5 957/499, 6 954/460, 7 956/481, 8 957/568, 9 957/579, 10 957/620, 11 953/474, 12 954/654, 13 954/566, 14 954/520, 15 954/465, 16 956/457
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46768052854-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46768052854-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46768052854-local-webkit
  - 1: [e2e:teardown] deleted 13 user(s) owned by process 46768052854-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46768052854-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46768052854-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46768052854-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46768052854-local-5
  - 6: [e2e:teardown] deleted 11 user(s) owned by process 46768052854-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46768052854-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 46768052854-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 46768052854-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46768052854-local-10
  - 11: [e2e:teardown] deleted 53 user(s) owned by process 46768052854-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 46768052854-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 46768052854-local-13
  - 14: [e2e:teardown] deleted 11 user(s) owned by process 46768052854-local-14
  - 15: [e2e:teardown] deleted 35 user(s) owned by process 46768052854-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 46768052854-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46768052854-local-repeat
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
