# Local backend proof (non-gating)

- Commit: `7395ce564a805037534d2226c811aae9cf94b994`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52073231388

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| email | 221 | 84 | applied 774/774 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 118 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 108 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 89 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 106 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 106 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 115 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 113 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 105 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 113 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 116 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 10 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 11 | not run | 97 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 112 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 115 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 113 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| 16 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| repeat | not run | 114 | applied 774/774 | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 6 | 0 | 0 | 0 | 6 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: email 221 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (24 tests); Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (11 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (9 tests); Not repeated: e2e/failure-crawl-public.spec.ts (17 tests); Repeat by id: e2e/failure-crawl-admin-catalog.spec.ts — FCR-112 (1 of 10 tests, the ids on lines this push changed); Repeat cost: weights from run 52053827586 (2026-12-27), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence e5987e7c7 (run 52053827586; 0 of 68 files unread); mean 18.3 s a repeated test, 420.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 2 on both projects; 134 tests selected, 23 repeated; budget 1200 s at 18.3 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke not run, email 11, webkit 17, 1 16, 2 11, 3 15, 4 15, 5 17, 6 17, 7 15, 8 17, 9 17, 11 13, 12 17, 13 17, 14 not run, 15 17, repeat 17
- Lane plan (DEC-375 b): 16 lanes over 170 files, weights from run 52053827586 (2026-12-27), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence e5987e7c7 (run 52053827586; 0 of 68 files unread); mean 1198 s, largest 1200 s (+0 %); alone: none; unweighed (median 34 s): none; repeat budget 1200 s; planned/test seconds: 1 1200/not run, 2 1198/not run, 3 1199/not run, 4 1199/not run, 5 1199/not run, 6 1197/not run, 7 1198/not run, 8 ?/not run, 9 1197/not run, 10 ?/?, 11 1200/not run, 12 1200/not run, 13 1198/not run, 14 ?/not run, 15 1198/not run, 16 ?/?
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52073231388-local-email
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
  - 10: no evidence
  - 11: not found
  - 12: not found
  - 13: not found
  - 14: not found
  - 15: not found
  - 16: no evidence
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
not written
- Status:
certutil: present
Status variables: ANON_KEY, API_URL, DB_URL, GRAPHQL_URL, INBUCKET_URL, JWT_SECRET, MAILPIT_URL, PUBLISHABLE_KEY, REST_URL, S3_PROTOCOL_ACCESS_KEY_ID, S3_PROTOCOL_ACCESS_KEY_SECRET, S3_PROTOCOL_REGION, SECRET_KEY, SERVICE_ROLE_KEY, STORAGE_S3_URL
Keys used: ANON_KEY, SERVICE_ROLE_KEY
API: https://127.0.0.1:31321 (per-run certificate authority)
Database container: supabase_db_ethio-ci-local
pg_cron: available 1.6.4; cron.launch_active_jobs settings: 1

## Lane smoke
- Step failure:
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane smoke
## Migration/start failure
Last migration line: Applying migration 20261207075500_ca0228d4-5fa1-4c4c-82d9-45e81823e7bf.sql...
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
Applying migration 20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql...
Applying migration 20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql...
Applying migration 20261205050000_0bcd5b11-3fe5-4724-8ba6-320874ee455c.sql...
Applying migration 20261205050100_85a3a054-20fc-44de-bab1-c543b8fc1fa2.sql...
Applying migration 20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql...
Applying migration 20261205090100_4dccc259-037b-4d47-86cc-f8cc44777adf.sql...
Applying migration 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql...
Applying migration 20261205140822_9522fcc0-ae29-461e-a8b9-d85ac1d75b33.sql...
Applying migration 20261206020000_33d5f546-da3c-463e-a0e1-a631cf8e9ab5.sql...
Applying migration 20261206020100_cb08b34b-54a4-4a85-ae4a-647bf99c04b4.sql...
Applying migration 20261206020200_8f53b1d5-f0ec-400c-a3e6-5b5bda4a1362.sql...
Applying migration 20261206020300_519bde57-eb70-4982-a0bd-1d6df207d159.sql...
Applying migration 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql...
Applying migration 20261206150143_2d8072e3-c63d-4dd3-a8b7-b9063fc2e3fc.sql...
Applying migration 20261206150243_72338c26-0636-4c94-bbf6-74f2620cefc0.sql...
Applying migration 20261206150343_91de744b-17ac-46a5-82bf-8d527f7c77ac.sql...
Applying migration 20261206150443_81313935-77b3-40b2-9782-fd1a4c457f53.sql...
Applying migration 20261206150543_70081f04-270c-4d6c-8c18-bfdecbd2ee78.sql...
Applying migration 20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql...
Applying migration 20261207075500_ca0228d4-5fa1-4c4c-82d9-45e81823e7bf.sql...
```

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
Step build: outcome cancelled
  dist/server/_libs/@supabase/storage-js+[...].mjs                119.48 kB │ gzip:  22.33 kB
  dist/server/_tanstack-start-manifest_v-CBKAgXVZ.mjs             121.40 kB │ gzip:  11.68 kB
  dist/server/_libs/lucide-react.mjs                              133.98 kB │ gzip:  25.23 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_ssr/admin.categories-BU7hUeRw.mjs                  139.82 kB │ gzip:  31.97 kB
  dist/server/_ssr/admin.monetisation-C_JuuHd9.mjs                144.57 kB │ gzip:  30.81 kB
  dist/server/_libs/zod.mjs                                       188.91 kB │ gzip:  41.52 kB
  dist/server/index.mjs                                           207.01 kB │ gzip:  40.06 kB
  dist/server/_ssr/en-admin-Db5sytPT.mjs                          224.08 kB │ gzip:  49.88 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_ssr/am-admin-DVn8lBQz.mjs                          302.60 kB │ gzip:  61.09 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/wizard-BQAoK4R5.mjs                            515.38 kB │ gzip: 133.32 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  dist/server/_ssr/router-CFsgbHcc.mjs                            890.31 kB │ gzip: 256.54 kB
  
  ✓ built in 1.85s
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
- No JSON results; smoke skipped

## Lane 9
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
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 14
## Migration/start failure
Last migration line: Applying migration 20260919134523_67ef15da-5ab5-47d6-92ef-aa219cc1b362.sql...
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
Applying migration 20260915190024_efbee3c4-309b-49b1-8292-aa8a946dc188.sql...
Applying migration 20260915232928_15bcaff9-dced-4981-8ff2-43c0dc507d97.sql...
Applying migration 20260915235233_405bc914-7e58-4892-b1d4-faf0df54c4fc.sql...
Applying migration 20260916013820_186a9cb4-cf69-4cfb-861e-7d937a728493.sql...
Applying migration 20260916215832_7fcdddce-9296-4db6-b4c3-535bcb0794df.sql...
Applying migration 20260916235955_fd11c7ab-d2b3-4fb9-b3a5-7e4bfc68b0f7.sql...
Applying migration 20260917000149_7145d6e9-e17e-4e5b-9e55-3bc347de8f6a.sql...
Applying migration 20260917112955_ci_local_country_currencies.sql...
Applying migration 20260917112956_9add760c-9af2-469c-bd79-6919089794cc.sql...
Applying migration 20260917113152_479720fb-c520-42df-a685-4460bea6d037.sql...
Applying migration 20260917205429_b76587b4-ed9b-4ec7-bc08-42da95caf653.sql...
Applying migration 20260917210006_86c1bbd7-b80c-4563-b57c-83d4def31bf7.sql...
Applying migration 20260917210349_c23b6c76-b29b-4cfe-b559-0d4abc728a9f.sql...
Applying migration 20260917210459_0aa17784-c9c2-4f20-9b60-61ef643484c2.sql...
Applying migration 20260917210704_6912f33f-1933-4d42-92d0-e8754bef56ab.sql...
Applying migration 20260917214504_776e63d7-3511-4fb8-a2c0-a57cb33b7e05.sql...
Applying migration 20260917214536_781ccb4d-2b41-41e9-b900-5dcb65f46f6b.sql...
Applying migration 20260919054044_5631bf8d-5de5-4f55-b8b8-9d811e07d82c.sql...
Applying migration 20260919061105_41548d66-c858-479a-9f88-6e960d77e4e9.sql...
Applying migration 20260919134523_67ef15da-5ab5-47d6-92ef-aa219cc1b362.sql...
```

## Lane 15
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane repeat
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
