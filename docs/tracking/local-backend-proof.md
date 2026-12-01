# Local backend proof (non-gating)

- Commit: `eb259e08f176312ac02e2f15d6b0de88c0fadd2b`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46586282741

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 470 | 68 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 209 | 73 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 985 | 77 | applied 580/580 | 90 | 0 | 0 | 24 | 114 |
| 1 | 773 | 78 | applied 580/580 | 223 | 0 | 0 | 77 | 300 |
| 2 | 700 | 74 | applied 580/580 | 133 | 0 | 0 | 19 | 152 |
| 3 | 627 | 68 | applied 580/580 | 216 | 0 | 0 | 36 | 252 |
| 4 | 648 | 63 | applied 580/580 | 86 | 0 | 0 | 16 | 102 |
| 5 | 648 | 67 | applied 580/580 | 146 | 0 | 0 | 94 | 240 |
| 6 | 622 | 68 | applied 580/580 | 178 | 0 | 0 | 8 | 186 |
| 7 | 643 | 69 | applied 580/580 | 212 | 0 | 0 | 4 | 216 |
| 8 | 625 | 69 | applied 580/580 | 130 | 0 | 0 | 10 | 140 |
| 9 | 710 | 77 | applied 580/580 | 132 | 0 | 0 | 0 | 132 |
| 10 | 650 | 67 | applied 580/580 | 221 | 0 | 0 | 1 | 222 |
| 11 | 782 | 81 | applied 580/580 | 134 | 0 | 1 | 5 | 140 |
| 12 | 663 | 69 | applied 580/580 | 144 | 0 | 0 | 4 | 148 |
| 13 | 861 | 90 | applied 580/580 | 199 | 0 | 0 | 5 | 204 |
| 14 | 853 | 89 | applied 580/580 | 193 | 0 | 0 | 17 | 210 |
| 15 | 655 | 60 | applied 580/580 | 163 | 0 | 0 | 62 | 225 |
| 16 | 629 | 68 | applied 580/580 | 124 | 0 | 0 | 24 | 148 |
| repeat | 987 | 68 | applied 580/580 | 198 | 0 | 0 | 154 | 352 |
| TOTAL | — | — | — | 2969 | 0 | 1 | 577 | 3547 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 987 s
- Repeat lane (DEC-283): Not repeated: e2e/shell.spec.ts (117 tests); Repeat cost: weights from run 46586069434 (2026-12-01), docs/tracking/lane-weights.json at evidence 167783dd5 (run 46586069434; 0 of 18 files unread); mean 5.4 s a repeated test, 439.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.2 s; Repeat: each 2 on both projects; 199 tests selected, 82 repeated; budget 906 s at 5.4 s a test; directly changed: 6 of 7 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 6 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 9, webkit 10, 1 9, 2 9, 3 7, 4 7, 5 7, 6 7, 7 7, 8 7, 9 9, 10 7, 11 10, 12 7, 13 12, 14 12, 15 6, 16 7, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46586069434 (2026-12-01), docs/tracking/lane-weights.json at evidence 167783dd5 (run 46586069434; 0 of 18 files unread); mean 904 s, largest 906 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 906 s; planned/test seconds: 1 903/565, 2 904/495, 3 903/439, 4 905/476, 5 906/481, 6 904/445, 7 903/450, 8 903/442, 9 904/513, 10 903/488, 11 904/570, 12 904/476, 13 904/654, 14 903/646, 15 903/480, 16 903/470
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46586282741-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46586282741-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46586282741-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46586282741-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46586282741-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 46586282741-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 46586282741-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46586282741-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 46586282741-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46586282741-local-7
  - 8: [e2e:teardown] deleted 13 user(s) owned by process 46586282741-local-8
  - 9: [e2e:teardown] deleted 27 user(s) owned by process 46586282741-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 46586282741-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 46586282741-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 46586282741-local-12
  - 13: [e2e:teardown] deleted 49 user(s) owned by process 46586282741-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 46586282741-local-14
  - 15: [e2e:teardown] deleted 27 user(s) owned by process 46586282741-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 46586282741-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46586282741-local-repeat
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

## Lane 11
- app-worker.spec.ts / THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) / AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build / desktop-1280 — Error: the worker is registered before the page is read again

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
