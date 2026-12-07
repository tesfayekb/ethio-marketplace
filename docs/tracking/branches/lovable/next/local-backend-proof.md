# Local backend proof (non-gating)

- Commit: `8f8589f3abdc346b8f1e98a0cbcb831b2363bab4`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47909122920

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 93 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| email | 352 | 78 | applied 623/623 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 73 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 70 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 71 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 81 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 74 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 79 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 82 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 7 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 8 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 72 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 93 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 75 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 92 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 62 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 77 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| repeat | not run | 61 | applied 623/623 | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 6 | 0 | 0 | 0 | 6 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: email 352 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system.spec.ts (11 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (5 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (7 tests); Not repeated: e2e/failure-crawl-public.spec.ts (14 tests); Repeat by id: e2e/failure-crawl-member-public.spec.ts — FCR-90 (1 of 8 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-public.spec.ts — FCR-89 (1 of 15 tests, the ids on lines this push changed); Repeat cost: weights from run 47756664449 (2026-12-07), docs/tracking/branches/lovable/next/lane-weights.json at evidence 9cf837644 (run 47756664449; 0 of 28 files unread); mean 11.6 s a repeated test, 476.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 10 test-project measures at the weights' median 3.3 s (e2e/my-listings-screening.spec.ts); Repeat: each 2 on both projects; 101 tests selected, 41 repeated; budget 957 s at 11.6 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 4 of 10; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 13, email 10, webkit 8, 1 8, 2 8, 3 10, 4 9, 5 9, 6 11, 8 not run, 9 8, 10 not run, 11 13, 12 9, 13 13, 14 not run, 15 7, 16 10, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 138 files, weights from run 47756664449 (2026-12-07), docs/tracking/branches/lovable/next/lane-weights.json at evidence 9cf837644 (run 47756664449; 0 of 28 files unread); mean 955 s, largest 957 s (+0 %); alone: none; unweighed (median 41 s): my-listings-screening.spec.ts; repeat budget 957 s; planned/test seconds: 1 954/not run, 2 957/not run, 3 953/not run, 4 954/not run, 5 955/not run, 6 955/not run, 7 ?/?, 8 ?/not run, 9 954/not run, 10 ?/not run, 11 957/not run, 12 955/not run, 13 953/not run, 14 ?/not run, 15 957/not run, 16 957/not run
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47909122920-local-email
  - webkit: not found
  - 1: not found
  - 2: not found
  - 3: not found
  - 4: not found
  - 5: not found
  - 6: not found
  - 7: no evidence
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
RLS on 107 of 107 public tables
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

## Lane 8
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 9
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 10
- Step failure:
Step backend: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 10
## Migration/start failure
Last migration line: no migration reached
Cause:
```text
no ERROR/SQLSTATE line in the log
```
Server record (DEC-340): not captured (the apply did not begin)
Statement:
```text
no statement echo in the log
```
Last 20 lines:
```text
WARN: config section [inbucket] is deprecated. Please use [local_smtp] instead.
Starting database...
Initialising schema...
Seeding globals from roles.sql...
Starting containers...
Waiting for health checks...
```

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
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 14
## Migration/start failure
Last migration line: Applying migration 20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql...
Cause:
```text
no ERROR/SQLSTATE line in the log
```
Server record (DEC-340): not captured (the apply did not begin)
Statement:
```text
no statement echo in the log
```
Last 20 lines:
```text
Applying migration 20261130162100_c4197d5c-0eaf-4279-a5cc-ee9b358b39d7.sql...
Applying migration 20261201104800_bc5b236c-be5a-4c71-80de-4a477010b589.sql...
Applying migration 20261201144200_401f8781-11f4-4b42-8cb6-b3b19ed7cc74.sql...
Applying migration 20261201144300_cc6d5176-30fd-4e14-b655-20fd5667614c.sql...
Applying migration 20261201144400_44bfbb59-ad61-46b3-af66-1b0f4c35a9c7.sql...
Applying migration 20261201144500_314bed3b-2379-4fe8-9219-d308943d1f3a.sql...
Applying migration 20261201144600_d7e02c17-14c3-4d26-9704-eb85083efd96.sql...
Applying migration 20261201144700_6db91e8e-161f-4abb-8ace-5870ee857489.sql...
Applying migration 20261201144800_754cd574-230b-4358-bf18-1aa67a5bdc5c.sql...
Applying migration 20261201234700_c8e80c57-da69-4c05-b098-f60fc6e02296.sql...
Applying migration 20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql...
Applying migration 20261203150100_c4f51cd8-e379-4b65-903e-ee8f9fe0e177.sql...
Applying migration 20261203150200_4fcfd50d-3b22-4f50-b677-ce38a2e53dc1.sql...
Applying migration 20261203150300_3f1e98c6-b77a-4541-86eb-90805b7b40a8.sql...
Applying migration 20261203150400_b2fd5828-6975-4bba-ab85-2dd495beb8d3.sql...
Applying migration 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql...
Applying migration 20261203150600_d7e2a9b4-5c31-4f08-9a76-1b3c8e5f0d27.sql...
Applying migration 20261204060000_a09fe317-4b0d-410d-a7be-6d794e6263e9.sql...
Applying migration 20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql...
Applying migration 20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql...
```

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
