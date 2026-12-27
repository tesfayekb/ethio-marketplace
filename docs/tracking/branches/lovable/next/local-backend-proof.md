# Local backend proof (non-gating)

- Commit: `ba4ce37e2ffd7f9e62f4c0c0a1ba7b75a80844ff`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52036274498

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 83 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| email | 238 | 94 | applied 758/758 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 88 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 91 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 111 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 88 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 69 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 98 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 97 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 106 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 86 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 115 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 77 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 109 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 110 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 87 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 104 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| repeat | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 6 | 0 | 0 | 0 | 6 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: email 238 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52027489836 (2026-12-26), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence ae41588b8 (run 52027489836; 0 of 68 files unread); mean 3.8 s a repeated test, 64.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.7 s; Repeat: each 6 on both projects; 17 tests selected, 17 repeated; budget 1148 s at 3.8 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 13, webkit 11, 1 12, 2 16, 3 11, 4 8, 5 not run, 6 13, 7 14, 8 not run, 9 15, 10 11, 11 17, 12 10, 13 16, 14 16, 15 11, 16 15, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 165 files, weights from run 52027489836 (2026-12-26), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence ae41588b8 (run 52027489836; 0 of 68 files unread); mean 1147 s, largest 1148 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1148 s; planned/test seconds: 1 1147/not run, 2 1147/not run, 3 1148/not run, 4 1147/not run, 5 ?/not run, 6 1147/not run, 7 1147/not run, 8 ?/not run, 9 1146/not run, 10 1147/not run, 11 1147/not run, 12 1146/not run, 13 1147/not run, 14 1146/not run, 15 1146/not run, 16 1146/not run
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52036274498-local-email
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
RLS on 177 of 177 public tables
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
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 5
## Migration/start failure
Last migration line: Applying migration 20261223135121_996b2473-a007-481d-92f7-664952196044.sql...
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
Applying migration 20261221062100_3876c0e2-0737-4a4f-809a-cb5a55b1a7b6.sql...
Applying migration 20261221234510_fb9ead33-c105-47df-834b-99dc3726d5b1.sql...
Applying migration 20261221234520_ac3e313e-ac81-4e1e-b0e5-20b554ca62bb.sql...
Applying migration 20261221234530_3afac905-aac4-4d87-b679-16272ac7f191.sql...
Applying migration 20261221234540_9cad2290-cdce-453a-957a-9f8c73a7363a.sql...
Applying migration 20261221234550_83c110d5-8337-458a-ba92-8cddc1e86977.sql...
Applying migration 20261222150000_4b901512-1a5b-410e-8958-65d9b49b950c.sql...
Applying migration 20261222150100_b742f8cc-c8a0-48c1-b129-0a63371499fd.sql...
Applying migration 20261222150200_078759d5-b2db-4388-8307-ae75c4784f54.sql...
Applying migration 20261222150300_25f6ddfc-7bac-42ca-85cf-4a9187265a56.sql...
Applying migration 20261222150400_f2b5a340-3419-4073-a098-41bcd3743380.sql...
Applying migration 20261222150500_815d953a-cc40-4fdc-b724-b8b570b6b211.sql...
Applying migration 20261222150600_9e6d9d4e-06f6-4011-8159-5ac798b162bd.sql...
Applying migration 20261222150700_1fc57625-f196-468d-b12b-5fffcbb610d2.sql...
Applying migration 20261222150800_7cea8c0d-f1f7-41db-8631-f855bf24365e.sql...
Applying migration 20261222150900_0443d16a-eeb0-4bba-b9ea-7da1da92c805.sql...
Applying migration 20261222151000_634ae7cc-1110-4f41-8b02-e2053a12b5d4.sql...
Applying migration 20261222205000_5b0c7f2e-9a41-4d8e-b3f6-2c1d8a7e4f90.sql...
Applying migration 20261223050400_d81d8e25-abd6-4152-a22e-3ee275a9fa84.sql...
Applying migration 20261223135121_996b2473-a007-481d-92f7-664952196044.sql...
```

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
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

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
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane repeat
## Migration/start failure
Last migration line: Applying migration 20260913054138_b1a4891a-99cc-4c2b-a003-f992b41fec01.sql...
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
Applying migration 20260909035515_4a5ec49d-e5d2-4d0c-af95-6af4eaff26bb.sql...
Applying migration 20260909035656_64151ae2-b02c-475f-ad9b-3102af54053e.sql...
Applying migration 20260909045217_8ea76870-65d2-4cdc-bdc5-03b163bd62b5.sql...
Applying migration 20260909054432_c9699f59-7f36-4fbc-a49c-2511eb4bc369.sql...
Applying migration 20260909054514_45bd1869-d8bd-42a1-8807-ae67db2573c5.sql...
Applying migration 20260909140408_c8656a8a-8a87-4218-9141-f8518195f117.sql...
Applying migration 20260909142634_65d13ced-81bf-4878-b79c-6d330613df93.sql...
Applying migration 20260910042749_afcb289a-e8f9-4c0d-ace7-31fa55cc243c.sql...
Applying migration 20260910045047_1dce2042-10f1-4647-a09b-10c723a4beda.sql...
Applying migration 20260910053535_40e4ab7d-9e88-48f7-8042-3ec0916413ac.sql...
Applying migration 20260910064921_d0a7a0af-4449-48ce-9381-d885436eb956.sql...
Applying migration 20260911100932_5c1e174e-1e59-45dc-9473-552e7072e7f1.sql...
Applying migration 20260911193208_d42d6246-d70e-43af-a175-bd359b96f353.sql...
Applying migration 20260911223202_ee224de0-47c7-47de-9a97-bdec0b70f360.sql...
Applying migration 20260911223744_9d74f733-aae8-4b72-aba8-d7af77f74515.sql...
Applying migration 20260911224612_17074bc4-ca5d-4318-b0b1-9cf163743e7f.sql...
Applying migration 20260912002709_49399e15-5197-4741-a960-44e5eed52bbf.sql...
Applying migration 20260912061005_2bfcc0e7-b33b-4333-aafa-c504188a4d67.sql...
Applying migration 20260913053747_8909c981-0cff-401e-b835-58ef412f87b4.sql...
Applying migration 20260913054138_b1a4891a-99cc-4c2b-a003-f992b41fec01.sql...
```

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
