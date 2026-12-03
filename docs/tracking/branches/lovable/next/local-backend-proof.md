# Local backend proof (non-gating)

- Commit: `7d5cbc676ff8024cb9bf4135179e3681821acad0`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47159254082

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 562 | 81 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 194 | 68 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | 915 | 67 | applied 589/589 | 90 | 0 | 0 | 24 | 114 |
| 1 | 683 | 68 | applied 589/589 | 250 | 0 | 0 | 82 | 332 |
| 2 | 1057 | 64 | applied 589/589 | 110 | 0 | 0 | 14 | 124 |
| 3 | 729 | 68 | applied 589/589 | 150 | 0 | 0 | 10 | 160 |
| 4 | 716 | 75 | applied 589/589 | 79 | 0 | 0 | 23 | 102 |
| 5 | 704 | 74 | applied 589/589 | 138 | 0 | 0 | 4 | 142 |
| 6 | 625 | 69 | applied 589/589 | 155 | 0 | 0 | 17 | 172 |
| 7 | 629 | 70 | applied 589/589 | 126 | 0 | 0 | 58 | 184 |
| 8 | 658 | 67 | applied 589/589 | 157 | 0 | 3 | 14 | 174 |
| 9 | 804 | 85 | applied 589/589 | 181 | 0 | 0 | 7 | 188 |
| 10 | 714 | 71 | applied 589/589 | 177 | 0 | 0 | 45 | 222 |
| 11 | 609 | 67 | applied 589/589 | 182 | 0 | 0 | 80 | 262 |
| 12 | 790 | 77 | applied 589/589 | 189 | 0 | 0 | 1 | 190 |
| 13 | 664 | 69 | applied 589/589 | 209 | 0 | 0 | 1 | 210 |
| 14 | 667 | 68 | applied 589/589 | 208 | 0 | 0 | 18 | 226 |
| 15 | 715 | 66 | applied 589/589 | 236 | 0 | 0 | 4 | 240 |
| 16 | 700 | 57 | applied 589/589 | 93 | 0 | 0 | 4 | 97 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2777 | 0 | 3 | 423 | 3203 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 2 1057 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 10, email 7, webkit 7, 1 7, 2 7, 3 7, 4 9, 5 9, 6 7, 7 7, 8 7, 9 11, 10 8, 11 7, 12 9, 13 7, 14 7, 15 7, 16 6, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 47091367753 (2026-12-03), docs/tracking/branches/cursor/bundle-c13/lane-weights.json at evidence 60305bae2 (run 47091367753; 0 of 24 files unread); mean 938 s, largest 940 s (+0 %); alone: none; unweighed (median 49 s): none; repeat budget 940 s; planned/test seconds: 1 938/512, 2 938/504, 3 936/527, 4 938/496, 5 938/480, 6 940/455, 7 937/455, 8 939/490, 9 938/602, 10 939/515, 11 939/434, 12 937/574, 13 939/463, 14 939/489, 15 940/511, 16 938/484
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 47159254082-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47159254082-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47159254082-local-webkit
  - 1: [e2e:teardown] deleted 11 user(s) owned by process 47159254082-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 47159254082-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47159254082-local-3
  - 4: [e2e:teardown] deleted 15 user(s) owned by process 47159254082-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 47159254082-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 47159254082-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 47159254082-local-7
  - 8: [e2e:teardown] deleted 28 user(s) owned by process 47159254082-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 47159254082-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 47159254082-local-10
  - 11: [e2e:teardown] deleted 9 user(s) owned by process 47159254082-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 47159254082-local-12
  - 13: [e2e:teardown] deleted 37 user(s) owned by process 47159254082-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 47159254082-local-14
  - 15: [e2e:teardown] deleted 47 user(s) owned by process 47159254082-local-15
  - 16: [e2e:teardown] deleted 7 user(s) owned by process 47159254082-local-16
  - repeat: not found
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

## Lane 8
- admin-users.spec.ts / U1 admin users / AU-5 seam: a deactivated account cannot write a listing / desktop-1280 — Test timeout of 60000ms exceeded.
- app-worker.spec.ts / THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) / AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build / mobile-360 — Error: the worker is registered before the page is read again
- app-worker.spec.ts / THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) / AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build / desktop-1280 — Error: the worker is registered before the page is read again

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
