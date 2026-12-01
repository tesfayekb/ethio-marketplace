# Local backend proof (non-gating)

- Commit: `044774adde7ca1338d01a6390e31801cf211a7b6`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46586069434

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 907 | 71 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 196 | 61 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1088 | 82 | applied 580/580 | 90 | 0 | 0 | 24 | 114 |
| 1 | 634 | 69 | applied 580/580 | 257 | 0 | 0 | 69 | 326 |
| 2 | 618 | 55 | applied 580/580 | 58 | 0 | 0 | 20 | 78 |
| 3 | 665 | 67 | applied 580/580 | 119 | 0 | 0 | 67 | 186 |
| 4 | 661 | 69 | applied 580/580 | 128 | 0 | 0 | 26 | 154 |
| 5 | 732 | 75 | applied 580/580 | 148 | 0 | 0 | 14 | 162 |
| 6 | 842 | 92 | applied 580/580 | 149 | 0 | 0 | 9 | 158 |
| 7 | 656 | 69 | applied 580/580 | 203 | 0 | 1 | 10 | 214 |
| 8 | 619 | 67 | applied 580/580 | 119 | 0 | 0 | 8 | 127 |
| 9 | 678 | 68 | applied 580/580 | 175 | 0 | 0 | 3 | 178 |
| 10 | 738 | 89 | applied 580/580 | 155 | 0 | 0 | 39 | 194 |
| 11 | 599 | 67 | applied 580/580 | 201 | 0 | 0 | 19 | 220 |
| 12 | 743 | 70 | applied 580/580 | 241 | 0 | 0 | 5 | 246 |
| 13 | 606 | 69 | applied 580/580 | 77 | 0 | 0 | 9 | 86 |
| 14 | 665 | 67 | applied 580/580 | 205 | 0 | 0 | 15 | 220 |
| 15 | 668 | 68 | applied 580/580 | 198 | 0 | 0 | 20 | 218 |
| 16 | 667 | 67 | applied 580/580 | 201 | 0 | 0 | 49 | 250 |
| repeat | 929 | 74 | applied 580/580 | 184 | 0 | 0 | 184 | 368 |
| TOTAL | — | — | — | 2955 | 0 | 1 | 607 | 3563 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1088 s
- Repeat lane (DEC-283): Not repeated: e2e/shell.spec.ts (117 tests); Repeat cost: weights from run 46576666797 (2026-12-01), docs/tracking/branches/cursor/bundle-c7/lane-weights.json at evidence 060e32c20 (run 46576666797; 0 of 18 files unread); mean 4.0 s a repeated test, 184.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 4 on both projects; 163 tests selected, 46 repeated; budget 896 s at 4.0 s a test; directly changed: 2 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 4 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 10, 1 7, 2 6, 3 7, 4 7, 5 9, 6 12, 7 7, 8 8, 9 7, 10 12, 11 7, 12 8, 13 7, 14 7, 15 7, 16 7, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46576666797 (2026-12-01), docs/tracking/branches/cursor/bundle-c7/lane-weights.json at evidence 060e32c20 (run 46576666797; 0 of 18 files unread); mean 894 s, largest 896 s (+0 %); alone: none; unweighed (median 44 s): none; repeat budget 896 s; planned/test seconds: 1 894/465, 2 896/466, 3 896/477, 4 896/481, 5 893/534, 6 893/631, 7 894/485, 8 894/440, 9 895/496, 10 893/534, 11 894/411, 12 894/562, 13 894/438, 14 894/503, 15 894/491, 16 896/517
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46586069434-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46586069434-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46586069434-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46586069434-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46586069434-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46586069434-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 46586069434-local-4
  - 5: [e2e:teardown] deleted 11 user(s) owned by process 46586069434-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 46586069434-local-6
  - 7: [e2e:teardown] deleted 13 user(s) owned by process 46586069434-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 46586069434-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 46586069434-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46586069434-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 46586069434-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 46586069434-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 46586069434-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 46586069434-local-14
  - 15: [e2e:teardown] deleted 67 user(s) owned by process 46586069434-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 46586069434-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46586069434-local-repeat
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

## Lane 7
- app-worker.spec.ts / THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) / AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build / desktop-1280 — Error: the worker is registered before the page is read again

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
