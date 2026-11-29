# Local backend proof (non-gating)

- Commit: `9cea92db4ecc96e2e80c5a1a5f3f720383177473`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46206913085

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 69 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| email | 248 | 87 | applied 565/565 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 68 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 60 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 66 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 80 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 88 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 68 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 65 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 67 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 68 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 67 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 66 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 68 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 86 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 74 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 69 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 56 | applied 565/565 | 0 | 0 | 0 | 0 | 0 |
| repeat | no evidence (job did not finish) | — | — | — | — | — | — | — |
| TOTAL | — | — | — | 6 | 0 | 0 | 0 | 6 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: email 248 s
- Repeat lane (DEC-283): no evidence
- Database session samples during each start (INC-944): smoke 8, email 11, webkit 7, 1 6, 2 7, 3 10, 4 12, 5 7, 6 7, 7 7, 8 7, 9 7, 10 7, 11 not run, 12 7, 13 11, 14 9, 15 8, 16 6
- Lane plan (DEC-375 b): 16 lanes over 127 files, weights from run 46189080027 (2026-11-28), docs/tracking/branches/lovable/next/lane-weights.json at evidence d50877c96 (run 46189080027; 0 of 7 files unread); mean 898 s, largest 899 s (+0 %); alone: none; unweighed (median 51 s): none; repeat budget 899 s; planned/test seconds: 1 898/not run, 2 899/not run, 3 899/not run, 4 899/not run, 5 898/not run, 6 898/not run, 7 898/not run, 8 898/not run, 9 ?/not run, 10 898/not run, 11 ?/not run, 12 899/not run, 13 ?/not run, 14 899/not run, 15 898/not run, 16 898/not run
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46206913085-local-email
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
  - repeat: no evidence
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
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up fonts-ipafont-gothic (00303-21ubuntu1) ...
  update-alternatives: using /usr/share/fonts/opentype/ipafont-gothic/ipag.ttf to provide /usr/share/fonts/truetype/fonts-japanese-gothic.ttf (fonts-japanese-gothic.ttf) in auto mode
  Setting up fonts-unifont (1:15.1.01-1build1) ...
  Setting up xfonts-utils (1:7.7+6build3) ...
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
  
  Running kernel seems to be up-to-date.
  
  No services need to be restarted.
  
  No containers need to be restarted.
  
  No user sessions are running outdated binaries.
  
  No VM guests are running outdated hypervisor (qemu) binaries on this host.
- No JSON results; smoke skipped

## Lane 10
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 11
- Step failure:
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 11
## Migration/start failure
Last migration line: Applying migration 20261115021400_e6e74b07-1ee3-4c3d-b12f-9ad8684eead4.sql...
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
Applying migration 20261114070400_7102c888-3b97-4325-b985-2b978069b94e.sql...
Applying migration 20261114070500_49f4b94e-d1ee-4c15-ba74-e341ec6dd872.sql...
Applying migration 20261114070600_76ce28de-461b-4151-9abf-0a7d50636feb.sql...
Applying migration 20261114070700_e30e4335-cc03-424b-9516-ab275a8801e1.sql...
Applying migration 20261114070800_d66e79e1-b11c-44ab-9310-f43c84d86d67.sql...
Applying migration 20261114070900_21a900de-2b3f-4734-9cc4-363614d826ee.sql...
Applying migration 20261114113500_1dd7586c-5155-4362-9ac6-c0dc51f5f822.sql...
Applying migration 20261114113600_c0e4a4ff-376e-4a62-ab9a-25d6f2a8a0fb.sql...
Applying migration 20261114113700_607adce0-991b-45c1-acef-22f458b534dc.sql...
Applying migration 20261114113800_d7031bb9-7f2e-4fbb-bf54-6f5e5870ba13.sql...
Applying migration 20261114113900_a501b0a5-9fcf-43c1-a389-d140de5bdf92.sql...
Applying migration 20261114114000_337ffc64-88cc-4dc7-91a4-bb8c9c004293.sql...
Applying migration 20261114114100_c2dc755f-2fd5-4da6-acd2-d9bd4ee5193d.sql...
Applying migration 20261114114200_0165890e-7570-4489-a6ca-c4799a469b3c.sql...
Applying migration 20261114114300_a0caf727-f58a-419d-9480-1ff877dc1e67.sql...
Applying migration 20261114114400_6eff6f7d-471f-4392-bb50-ae2dd53fa274.sql...
Applying migration 20261114114500_fedfce7d-18b0-409e-9ba2-d7f465ce3d2b.sql...
Applying migration 20261114114600_c82190dd-d206-4a98-91c8-0d4d71d5a953.sql...
Applying migration 20261114130400_5624a06f-712b-40f7-9ee6-b54df2c85364.sql...
Applying migration 20261115021400_e6e74b07-1ee3-4c3d-b12f-9ad8684eead4.sql...
```

## Lane 12
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 13
- Step failure:
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up fonts-ipafont-gothic (00303-21ubuntu1) ...
  update-alternatives: using /usr/share/fonts/opentype/ipafont-gothic/ipag.ttf to provide /usr/share/fonts/truetype/fonts-japanese-gothic.ttf (fonts-japanese-gothic.ttf) in auto mode
  Setting up fonts-unifont (1:15.1.01-1build1) ...
  Setting up xfonts-utils (1:7.7+6build3) ...
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
  
  Running kernel seems to be up-to-date.
  
  No services need to be restarted.
  
  No containers need to be restarted.
  
  No user sessions are running outdated binaries.
  
  No VM guests are running outdated hypervisor (qemu) binaries on this host.
- No JSON results; smoke skipped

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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
