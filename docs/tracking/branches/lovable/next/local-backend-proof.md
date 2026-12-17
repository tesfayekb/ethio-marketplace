# Local backend proof (non-gating)

- Commit: `10e94cb26cf6ee63464cf55783f0655e0ccfd161`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49995467388

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 67 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| email | 213 | 75 | applied 682/682 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 80 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 80 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 78 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 91 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 76 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 67 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 82 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 87 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 82 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 80 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 79 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 82 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 80 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 99 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 82 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 80 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 91 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| repeat | not run | 79 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 6 | 0 | 0 | 0 | 6 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: email 213 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat cost: weights from run 49967837861 (2026-12-17), docs/tracking/branches/cursor/vite-817/lane-weights.json at evidence 242c229fa (run 49967837861; 0 of 51 files unread); mean 17.7 s a repeated test, 496.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 102 tests selected, 28 repeated; budget 1043 s at 17.7 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 9, webkit 10, 1 10, 2 9, 3 13, 4 9, 5 8, 6 11, 7 11, 8 11, 9 10, 10 10, 11 10, 12 10, 13 14, 14 11, 15 10, 16 12, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 148 files, weights from run 49967837861 (2026-12-17), docs/tracking/branches/cursor/vite-817/lane-weights.json at evidence 242c229fa (run 49967837861; 0 of 51 files unread); mean 1041 s, largest 1043 s (+0 %); alone: none; unweighed (median 46 s): none; repeat budget 1043 s; planned/test seconds: 1 1040/not run, 2 1040/not run, 3 1041/not run, 4 1040/not run, 5 1042/not run, 6 1041/not run, 7 1040/not run, 8 1040/not run, 9 1042/not run, 10 1040/not run, 11 1042/not run, 12 1041/not run, 13 1040/not run, 14 1040/not run, 15 1041/not run, 16 1043/not run
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49995467388-local-email
  - webkit: not found
  - 1: not found
  - 2: not found
  - 3: not found
  - 4: not found
  - 5: not found
  - 6: not found
  - 7: not found
  - 8: not found
  - 9: not found
  - 10: not found
  - 11: not found
  - 12: not found
  - 13: not found
  - 14: not found
  - 15: not found
  - 16: not found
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
RLS on 123 of 123 public tables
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

## Lane smoke
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane webkit
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 1
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 2
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 3
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 4
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 5
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 6
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 7
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 8
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 9
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 10
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 11
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 12
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 13
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 14
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 15
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 16
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane repeat
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
