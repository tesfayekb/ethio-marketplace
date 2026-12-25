# Local backend proof (non-gating)

- Commit: `409778d5e5ed69e03562c62f6af436be3fa37a43`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51831876307

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 86 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| email | 226 | 89 | applied 751/751 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 88 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 87 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 91 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 87 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 86 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 118 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 110 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 107 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 110 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 90 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 99 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 86 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 108 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| repeat | not run | 111 | applied 751/751 | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 6 | 0 | 0 | 0 | 6 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: email 226 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (12 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (10 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (17 tests); Repeat by id: e2e/failure-crawl-member-account.spec.ts — FCR-110 (1 of 11 tests, the ids on lines this push changed); Repeat by id: e2e/failure-crawl-member-public.spec.ts — FCR-109 (1 of 9 tests, the ids on lines this push changed); Repeat cost: weights from run 51825694115 (2026-12-25), docs/tracking/branches/cursor/s5-b/lane-weights.json at evidence c104217b5 (run 51825694115; 0 of 65 files unread); mean 16.5 s a repeated test, 526.8 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.8 s; Repeat: each 2 on both projects; 121 tests selected, 32 repeated; budget 1078 s at 16.5 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 3 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 12, webkit not run, 1 11, 2 not run, 3 not run, 4 11, 5 12, 6 12, 7 11, 8 17, 9 16, 10 15, 11 16, 12 not run, 13 12, 14 14, 15 11, 16 16, repeat 16
- Lane plan (DEC-375 b): 16 lanes over 161 files, weights from run 51825694115 (2026-12-25), docs/tracking/branches/cursor/s5-b/lane-weights.json at evidence c104217b5 (run 51825694115; 0 of 65 files unread); mean 1076 s, largest 1078 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1078 s; planned/test seconds: 1 1078/not run, 2 ?/not run, 3 ?/not run, 4 1077/not run, 5 1077/not run, 6 1076/not run, 7 1076/not run, 8 ?/not run, 9 1075/not run, 10 1075/not run, 11 1076/not run, 12 ?/not run, 13 1077/not run, 14 1078/not run, 15 1077/not run, 16 1076/not run
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51831876307-local-email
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
RLS on 168 of 168 public tables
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
Step setup-cli: outcome cancelled
  (no log kept by step setup-cli)
- No JSON results; smoke skipped

## Lane 1
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 2
- Step failure:
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 2
## Migration/start failure
Last migration line: Applying migration 20261119150100_7865816d-4bf9-4a6b-9070-a44199ee9c6e.sql...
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
Applying migration 20261117040800_ffe4d0a8-1079-418d-ae51-f4bf552fd0e9.sql...
Applying migration 20261118012100_bc29ea76-91c8-4bef-b10a-43631dce3928.sql...
Applying migration 20261118012200_8af8d6de-451a-42f7-9f4a-6d34dcd7cdc5.sql...
Applying migration 20261118012300_6aaba954-b8be-45af-9441-2568fa79849b.sql...
Applying migration 20261118012400_64aca671-da4e-4957-9b60-d2507bbdec58.sql...
Applying migration 20261118012500_f28efa6b-af25-4885-a95e-c9651318213a.sql...
Applying migration 20261118012600_f4b5a77e-d92d-434c-b464-faed97296c53.sql...
Applying migration 20261118012700_dcd3867e-e839-4780-8308-6bb9a66bf0b8.sql...
Applying migration 20261118012800_2fd5e6a5-1831-4de4-abee-3ae5c55be1ea.sql...
Applying migration 20261118012900_14117b17-8154-4c64-8cb3-0c1750236627.sql...
Applying migration 20261118013000_3d2071ff-9fcb-4ad9-bf37-b366172e9c69.sql...
Applying migration 20261119030500_302ae04a-edb0-4e52-95fd-98f8f7184799.sql...
Applying migration 20261119030600_5cdaa8d4-b7f3-44b4-983f-e621b954d059.sql...
Applying migration 20261119030700_eacb4fad-dd6e-41ad-908a-6412ceca2a87.sql...
Applying migration 20261119030800_cccdea6a-654a-4df4-8ec9-a595a9aff987.sql...
Applying migration 20261119030900_3c8a0147-71d2-4acb-9337-8a1f7285ea91.sql...
Applying migration 20261119031000_857229c6-49d4-404b-8d84-df0671d55333.sql...
Applying migration 20261119031100_ec3bd191-d4ad-4aac-8a7d-233618b93a86.sql...
Applying migration 20261119150000_1b7e8a6b-7a49-469b-918b-36a244454c88.sql...
Applying migration 20261119150100_7865816d-4bf9-4a6b-9070-a44199ee9c6e.sql...
```

## Lane 3
- Step failure:
Step setup-bun: outcome cancelled
  (no log kept by step setup-bun)
- No JSON results; smoke skipped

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
  dist/server/_ssr/am-member--A-K-NA6.mjs                         118.53 kB │ gzip:  26.86 kB
  dist/server/_libs/@supabase/storage-js+[...].mjs                119.48 kB │ gzip:  22.33 kB
  dist/server/_libs/lucide-react.mjs                              133.47 kB │ gzip:  25.15 kB
  dist/server/_libs/react-day-picker.mjs                          135.36 kB │ gzip:  26.50 kB
  dist/server/_ssr/admin.categories-BHTCr9tI.mjs                  139.67 kB │ gzip:  31.94 kB
  dist/server/_ssr/admin.monetisation-Bpo-f4m7.mjs                144.71 kB │ gzip:  30.84 kB
  dist/server/_libs/zod.mjs                                       188.57 kB │ gzip:  41.45 kB
  dist/server/index.mjs                                           203.16 kB │ gzip:  39.34 kB
  dist/server/_ssr/en-admin-ZOEPKM-i.mjs                          216.78 kB │ gzip:  48.09 kB
  dist/server/_libs/leaflet.mjs                                   242.42 kB │ gzip:  54.53 kB
  dist/server/_ssr/am-admin-BD6Wq865.mjs                          292.37 kB │ gzip:  58.94 kB
  dist/server/_libs/supabase__auth-js.mjs                         312.20 kB │ gzip:  62.77 kB
  dist/server/_libs/libphonenumber-js.mjs                         317.38 kB │ gzip:  62.73 kB
  dist/server/_ssr/wizard-kos823VU.mjs                            516.77 kB │ gzip: 133.69 kB
  dist/server/_libs/@tanstack/react-router+[...].mjs              762.20 kB │ gzip: 160.96 kB
  dist/server/_ssr/router-CGoT532U.mjs                            849.10 kB │ gzip: 244.16 kB
  
  ✓ built in 1.78s
  [info] Generated dist/nitro.json
  [success] [nitro] You can preview this build using `npx vite preview`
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
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 12
## Migration/start failure
Last migration line: Applying migration 20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql...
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
Applying migration 20261211133100_a4674180-23b6-40be-abb5-838940ec16a8.sql...
Applying migration 20261211133200_a2aba49f-a2b0-4beb-bf23-83c0bf9ee52e.sql...
Applying migration 20261211133300_98669f73-4325-484c-bff6-a83f23062847.sql...
Applying migration 20261212010600_97faa70d-9b13-4da9-9d59-35e744568455.sql...
Applying migration 20261212010700_90668941-2466-4e75-9a65-abf7d8dacc0b.sql...
Applying migration 20261212010800_93608ba0-de6b-498d-b81c-ab21b28accf0.sql...
Applying migration 20261212010900_ef4b15a2-a3b3-4d37-b9e2-864ca97fcb40.sql...
Applying migration 20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql...
Applying migration 20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql...
Applying migration 20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql...
Applying migration 20261214003538_30cad8f1-734c-4b54-85ac-8e3386180a53.sql...
Applying migration 20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql...
Applying migration 20261215030000_6c1f4c0e-3a57-4b0e-9d2e-7b1c5e0a4f21.sql...
Applying migration 20261215080100_77c7a3cd-a5b7-4ab5-a121-634fed63c62f.sql...
Applying migration 20261215080200_5591262e-d41a-47e9-8dd4-a0c153b739a4.sql...
Applying migration 20261215080300_fa56ab9d-56c0-49e1-8aab-c49ba3a48e70.sql...
Applying migration 20261215080400_2111bc95-3083-4a28-b42d-5ee99e1cef1e.sql...
Applying migration 20261216081500_d293f92d-3c65-4c4b-853b-ac7dc6ee6461.sql...
Applying migration 20261217135245_dd522916-0895-4f78-8c56-18285cc9fc5d.sql...
Applying migration 20261217135246_5268c028-b428-49ca-ab3a-6e0df3f03c96.sql...
```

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
