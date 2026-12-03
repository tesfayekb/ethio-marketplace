# Local backend proof (non-gating)

- Commit: `70c27d5ec6587e2b5238828a8c483342c95a49b5`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47091367753

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 530 | 74 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 180 | 61 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1108 | 89 | applied 589/589 | 90 | 0 | 0 | 24 | 114 |
| 1 | 745 | 76 | applied 589/589 | 243 | 0 | 0 | 117 | 360 |
| 2 | 809 | 89 | applied 589/589 | 115 | 0 | 0 | 17 | 132 |
| 3 | 787 | 90 | applied 589/589 | 114 | 0 | 0 | 20 | 134 |
| 4 | 679 | 69 | applied 589/589 | 80 | 0 | 0 | 17 | 97 |
| 5 | 760 | 80 | applied 589/589 | 132 | 0 | 0 | 14 | 146 |
| 6 | 729 | 84 | applied 589/589 | 149 | 0 | 0 | 3 | 152 |
| 7 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 8 | 662 | 68 | applied 589/589 | 145 | 0 | 0 | 5 | 150 |
| 9 | 610 | 69 | applied 589/589 | 94 | 0 | 0 | 6 | 100 |
| 10 | 749 | 80 | applied 589/589 | 181 | 0 | 0 | 17 | 198 |
| 11 | 683 | 59 | applied 589/589 | 192 | 0 | 0 | 0 | 192 |
| 12 | 633 | 69 | applied 589/589 | 199 | 0 | 0 | 11 | 210 |
| 13 | 650 | 70 | applied 589/589 | 185 | 0 | 1 | 8 | 194 |
| 14 | 666 | 70 | applied 589/589 | 208 | 0 | 0 | 0 | 208 |
| 15 | 739 | 88 | applied 589/589 | 127 | 0 | 0 | 65 | 192 |
| 16 | 652 | 68 | applied 589/589 | 261 | 0 | 0 | 3 | 264 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2562 | 0 | 1 | 344 | 2907 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1108 s
- Repeat lane (DEC-283): Not repeated: e2e/shell.spec.ts (117 tests); Repeat cost: weights from run 47073792433 (2026-12-03), docs/tracking/branches/lovable/next/lane-weights.json at evidence 9dfdfa995 (run 47073792433; 0 of 23 files unread); mean 0.0 s a repeated test, 0.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 2 on both projects; 117 tests selected, 0 repeated; budget 912 s at 0.0 s a test; directly changed: 0 of 1 repeated; importers of a changed helper: 0 of 0
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 12, 1 9, 2 12, 3 12, 4 7, 5 10, 6 11, 7 not run, 8 7, 9 7, 10 10, 11 6, 12 7, 13 8, 14 7, 15 12, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 47073792433 (2026-12-03), docs/tracking/branches/lovable/next/lane-weights.json at evidence 9dfdfa995 (run 47073792433; 0 of 23 files unread); mean 910 s, largest 912 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 912 s; planned/test seconds: 1 910/531, 2 910/593, 3 910/570, 4 909/522, 5 911/546, 6 911/530, 7 ?/not run, 8 912/503, 9 912/426, 10 912/535, 11 910/521, 12 910/457, 13 910/483, 14 910/493, 15 912/535, 16 910/471
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 47091367753-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47091367753-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47091367753-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47091367753-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 47091367753-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47091367753-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 47091367753-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 47091367753-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 47091367753-local-6
  - 7: not found
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 47091367753-local-8
  - 9: [e2e:teardown] deleted 23 user(s) owned by process 47091367753-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 47091367753-local-10
  - 11: [e2e:teardown] deleted 53 user(s) owned by process 47091367753-local-11
  - 12: [e2e:teardown] deleted 15 user(s) owned by process 47091367753-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47091367753-local-13
  - 14: [e2e:teardown] deleted 11 user(s) owned by process 47091367753-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 47091367753-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 47091367753-local-16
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

## Lane 7
- Step failure:
Step setup-cli: outcome failure
  (no log kept by step setup-cli)
- No JSON results; smoke skipped

## Lane 13
- app-worker.spec.ts / THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) / AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build / desktop-1280 — Error: the worker is registered before the page is read again

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
