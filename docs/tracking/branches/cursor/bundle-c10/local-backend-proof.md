# Local backend proof (non-gating)

- Commit: `992705582704c65a9ed564f6c5c9c58d814ad3b9`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46759379225

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 535 | 69 | applied 588/588 | 41 | 0 | 0 | 17 | 58 |
| email | 228 | 88 | applied 588/588 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1089 | 80 | applied 588/588 | 90 | 0 | 0 | 24 | 114 |
| 1 | 765 | 90 | applied 588/588 | 230 | 0 | 0 | 84 | 314 |
| 2 | 777 | 79 | applied 588/588 | 114 | 0 | 0 | 25 | 139 |
| 3 | 782 | 84 | applied 588/588 | 115 | 0 | 0 | 9 | 124 |
| 4 | 653 | 72 | applied 588/588 | 104 | 0 | 2 | 26 | 132 |
| 5 | 675 | 67 | applied 588/588 | 245 | 0 | 0 | 13 | 258 |
| 6 | 685 | 73 | applied 588/588 | 153 | 0 | 0 | 5 | 158 |
| 7 | 688 | 70 | applied 588/588 | 143 | 0 | 0 | 1 | 144 |
| 8 | 768 | 89 | applied 588/588 | 147 | 0 | 0 | 19 | 166 |
| 9 | 669 | 61 | applied 588/588 | 188 | 0 | 0 | 0 | 188 |
| 10 | 678 | 72 | applied 588/588 | 130 | 0 | 0 | 58 | 188 |
| 11 | 780 | 68 | applied 588/588 | 139 | 0 | 0 | 9 | 148 |
| 12 | 741 | 74 | applied 588/588 | 207 | 0 | 0 | 17 | 224 |
| 13 | 895 | 81 | applied 588/588 | 211 | 0 | 0 | 3 | 214 |
| 14 | 669 | 70 | applied 588/588 | 214 | 0 | 0 | 2 | 216 |
| 15 | 692 | 72 | applied 588/588 | 142 | 0 | 0 | 66 | 208 |
| 16 | 762 | 89 | applied 588/588 | 157 | 0 | 0 | 45 | 202 |
| repeat | 781 | 70 | applied 588/588 | 154 | 0 | 0 | 2 | 156 |
| TOTAL | — | — | — | 2930 | 0 | 2 | 425 | 3357 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1089 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-attributes-library.spec.ts (20 tests); Not repeated: e2e/admin-screening.spec.ts (30 tests); Not repeated: e2e/legal-admin.spec.ts (24 tests); Not repeated: e2e/permissions-move.spec.ts (3 tests); Repeat by id: e2e/admin-attributes-library.spec.ts — AT-14 (1 of 21 tests, the ids on lines this push changed); Repeat cost: weights from run 46687216518 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 6e7f35760 (run 46687216518; 0 of 21 files unread); mean 11.7 s a repeated test, 456.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 116 tests selected, 39 repeated; budget 920 s at 11.7 s a test; directly changed: 3 of 6 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 12, webkit 10, 1 12, 2 10, 3 11, 4 8, 5 8, 6 9, 7 8, 8 12, 9 7, 10 9, 11 8, 12 9, 13 10, 14 8, 15 9, 16 12, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 46687216518 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 6e7f35760 (run 46687216518; 0 of 21 files unread); mean 919 s, largest 920 s (+0 %); alone: none; unweighed (median 49 s): permissions-move.spec.ts; repeat budget 920 s; planned/test seconds: 1 920/550, 2 918/570, 3 919/576, 4 920/468, 5 919/499, 6 918/498, 7 919/510, 8 919/554, 9 919/493, 10 918/488, 11 918/508, 12 918/554, 13 919/687, 14 918/496, 15 918/449, 16 919/547
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46759379225-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46759379225-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46759379225-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46759379225-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 46759379225-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 46759379225-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46759379225-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46759379225-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 46759379225-local-6
  - 7: [e2e:teardown] deleted 35 user(s) owned by process 46759379225-local-7
  - 8: [e2e:teardown] deleted 9 user(s) owned by process 46759379225-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 46759379225-local-9
  - 10: [e2e:teardown] deleted 25 user(s) owned by process 46759379225-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 46759379225-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 46759379225-local-12
  - 13: [e2e:teardown] deleted 49 user(s) owned by process 46759379225-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 46759379225-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46759379225-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 46759379225-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46759379225-local-repeat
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

## Lane 4
- app-worker.spec.ts / THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) / AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build / mobile-360 — Error: the worker is registered before the page is read again
- app-worker.spec.ts / THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) / AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build / desktop-1280 — Error: the worker is registered before the page is read again

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
