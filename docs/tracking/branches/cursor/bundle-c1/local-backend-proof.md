# Local backend proof (non-gating)

- Commit: `405dc9bcd9b3e653ffcdf62930852d05eb3dcab5`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46231814841

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 425 | 67 | applied 565/565 | 41 | 0 | 0 | 17 | 58 |
| email | 222 | 70 | applied 565/565 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 88 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 66 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 68 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 70 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 67 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 74 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 89 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 84 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 70 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 69 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 68 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 68 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 86 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 88 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 65 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 66 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 47 | 0 | 0 | 17 | 64 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: smoke 425 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46213398614 (2026-11-29), docs/tracking/branches/cursor/bundle-8c-3c/lane-weights.json at evidence 85a13c9c4 (run 46213398614; 0 of 8 files unread); mean 11.5 s a repeated test, 57.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 6 test-project measures at the weights' median 3.0 s (e2e/security-headers.spec.ts); Repeat: each 6 on both projects; 5 tests selected, 5 repeated; budget 880 s at 11.5 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 8, webkit 11, 1 7, 2 7, 3 not run, 4 8, 5 7, 6 9, 7 12, 8 11, 9 8, 10 8, 11 7, 12 7, 13 11, 14 12, 15 7, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46213398614 (2026-11-29), docs/tracking/branches/cursor/bundle-8c-3c/lane-weights.json at evidence 85a13c9c4 (run 46213398614; 0 of 8 files unread); mean 878 s, largest 880 s (+0 %); alone: none; unweighed (median 48 s): security-headers.spec.ts; repeat budget 880 s; planned/test seconds: 1 877/not run, 2 877/not run, 3 ?/not run, 4 878/not run, 5 878/not run, 6 877/not run, 7 877/not run, 8 878/not run, 9 880/not run, 10 877/not run, 11 878/not run, 12 877/not run, 13 878/not run, 14 878/not run, 15 877/not run, 16 878/not run
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46231814841-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46231814841-local-email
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
RLS on 92 of 92 public tables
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
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 3
## Migration/start failure
Last migration line: Applying migration 20260907194932_c078fa68-6b57-473a-8bfe-79107c9388a0.sql...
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
Applying migration 20260903114705_81fd36ba-7244-4f5d-aebe-a2ce13ab0bf0.sql...
Applying migration 20260904050152_6b6fc9fb-cdaf-4cfc-ad48-92bfb9e15913.sql...
Applying migration 20260904053127_dab593ca-5601-4079-a1bb-bb93f06f3b35.sql...
Applying migration 20260905082325_2fa932b1-00ba-4549-bfb2-a56ffcf43549.sql...
Applying migration 20260906021852_230feb2f-a672-4550-be25-8255c5de4cb9.sql...
Applying migration 20260906024322_e9fde6e9-d4a3-4cdc-9e86-0dae819743ae.sql...
Applying migration 20260906033048_905601bf-5282-4d67-98e9-2f79814587f1.sql...
Applying migration 20260906035541_ed59b214-0020-464d-828d-3dd0738b4db5.sql...
Applying migration 20260906043420_0459b757-111c-4c44-be23-d6a66d2610f6.sql...
Applying migration 20260906043646_f7362a66-d476-4d69-ba2a-07b36af0dafc.sql...
Applying migration 20260906050949_eabab65b-2f42-41aa-9014-f30387fa7118.sql...
Applying migration 20260906204408_9956d40a-6937-449e-b1d8-4f170a63271e.sql...
Applying migration 20260907033910_15757c17-3c7b-401f-bc61-867d48e3c247.sql...
Applying migration 20260907050122_84bead12-f50a-4e83-b3e5-e7bc34a0ec21.sql...
Applying migration 20260907053238_2dcafad6-49fd-4ec0-bcd0-a16fb65dd0fc.sql...
Applying migration 20260907173330_5a9c6351-05ab-49f5-9adc-eb365c128aa2.sql...
Applying migration 20260907181251_b819fa09-03db-465d-b383-34530b245582.sql...
Applying migration 20260907185010_5736cb8a-7bc8-4cad-98b9-06478c377ad8.sql...
Applying migration 20260907191856_4e480e77-0ebf-4892-8758-6525f71654a5.sql...
Applying migration 20260907194932_c078fa68-6b57-473a-8bfe-79107c9388a0.sql...
```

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
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
