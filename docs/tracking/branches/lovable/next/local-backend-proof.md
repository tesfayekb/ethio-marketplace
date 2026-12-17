# Local backend proof (non-gating)

- Commit: `ec336361ac5aca1e09139ec0718c7e12794a273c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50017783612

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 77 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| email | not run | 82 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| webkit | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 76 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 69 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 100 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 78 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 82 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 69 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 77 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 94 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 75 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 86 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 75 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 94 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 96 | applied 682/682 | 0 | 0 | 0 | 0 | 0 |
| 16 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| repeat | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 0 | 0 | 0 | 0 | 0 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: none 0 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-account.spec.ts (9 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat cost: weights from run 49967837861 (2026-12-17), docs/tracking/branches/cursor/vite-817/lane-weights.json at evidence 0093c5aa4 (run 49967837861; 0 of 51 files unread); mean 17.7 s a repeated test, 496.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 102 tests selected, 28 repeated; budget 1043 s at 17.7 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 11, webkit not run, 1 9, 2 not run, 3 8, 4 14, 5 9, 6 10, 7 8, 8 9, 9 13, 10 9, 11 11, 12 9, 13 13, 14 not run, 15 13, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 148 files, weights from run 49967837861 (2026-12-17), docs/tracking/branches/cursor/vite-817/lane-weights.json at evidence 0093c5aa4 (run 49967837861; 0 of 51 files unread); mean 1041 s, largest 1043 s (+0 %); alone: none; unweighed (median 46 s): none; repeat budget 1043 s; planned/test seconds: 1 1040/not run, 2 ?/not run, 3 1041/not run, 4 ?/not run, 5 1042/not run, 6 ?/not run, 7 1040/not run, 8 1040/not run, 9 ?/not run, 10 ?/not run, 11 1042/not run, 12 1041/not run, 13 ?/not run, 14 ?/not run, 15 ?/not run, 16 ?/?
- Teardown:
  - smoke: not found
  - email: not found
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

## Lane email
- Step failure:
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
  
  Running kernel seems to be up-to-date.
  
  Restarting services...
  
  Service restarts being deferred:
   /etc/needrestart/restart.d/dbus.service
   systemctl restart networkd-dispatcher.service
  
  No containers need to be restarted.
  
  No user sessions are running outdated binaries.
  
  No VM guests are running outdated hypervisor (qemu) binaries on this host.
- No JSON results; smoke skipped

## Lane webkit
- Step failure:
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane webkit
## Migration/start failure
Last migration line: Applying migration 20261004144146_923dd4cb-91bb-43a1-9c0d-e4b418c23c23.sql...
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
Applying migration 20260929045106_bff9822c-6871-4c62-a147-1d9650770a90.sql...
Applying migration 20260929093107_1dc182d8-e781-4641-8df8-f566c3802c7e.sql...
Applying migration 20260929201600_ci_local_sub_city.sql...
Applying migration 20260929201601_a3a572bf-6443-453c-b0a2-f5da33829cb3.sql...
Applying migration 20260929205914_13cb1b22-957c-448d-b84d-d9660d1aaa1d.sql...
Applying migration 20260930172006_60cedbed-b971-45b7-a912-14105831be28.sql...
Applying migration 20261002013936_a35e45fa-1bd1-4eae-a750-01bc675230f1.sql...
Applying migration 20261003005802_7423f49a-182c-47a8-b92e-d6417ed57452.sql...
Applying migration 20261003012503_5c25e616-a522-42ef-90f6-2cc838596210.sql...
Applying migration 20261003215007_b9aa66a4-fa1e-4ef5-910b-31bbfc65b211.sql...
Applying migration 20261003215042_bb808e1a-2900-4781-941f-6143829efb93.sql...
Applying migration 20261003221958_2a467fcc-6190-4aec-9112-78d63f638d71.sql...
Applying migration 20261004010309_60b466e2-a6fd-4b69-9029-d8f067fbe437.sql...
Applying migration 20261004011235_18556a32-8f3e-4da5-a645-e73223e74e13.sql...
Applying migration 20261004021819_7a1fd81e-f00f-49ff-806f-7905b0b0cdb1.sql...
Applying migration 20261004034256_2f361c07-bf81-4d67-ae9d-b088f25d2858.sql...
Applying migration 20261004055007_5118f016-fe53-417c-8b4a-05ed5604676d.sql...
Applying migration 20261004055819_756bcd49-c1e6-4e83-8802-d4e12b215875.sql...
Applying migration 20261004072852_d59800cd-96f3-4a6a-a010-597b97e29208.sql...
Applying migration 20261004144146_923dd4cb-91bb-43a1-9c0d-e4b418c23c23.sql...
```

## Lane 1
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 2
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 3
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 4
- Step failure:
Step install-chromium-s-system-libraries: outcome cancelled
  update-alternatives: using /usr/share/fonts/opentype/ipafont-gothic/ipag.ttf to provide /usr/share/fonts/truetype/fonts-japanese-gothic.ttf (fonts-japanese-gothic.ttf) in auto mode
  Setting up dbus-session-bus-common (1.14.10-4ubuntu4.2) ...
  Setting up libpangoft2-1.0-0:amd64 (1.52.1+ds-1ubuntu0.24.04.1) ...
  Setting up dbus-system-bus-common (1.14.10-4ubuntu4.2) ...
  Setting up libcups2t64:amd64 (2.4.7-1.2ubuntu7.17) ...
  Setting up dbus-bin (1.14.10-4ubuntu4.2) ...
  Setting up libpangocairo-1.0-0:amd64 (1.52.1+ds-1ubuntu0.24.04.1) ...
  Setting up fonts-unifont (1:15.1.01-1build1) ...
  Setting up dbus-daemon (1.14.10-4ubuntu4.2) ...
  Setting up xfonts-utils (1:7.7+6build3) ...
  Setting up dbus-user-session (1.14.10-4ubuntu4.2) ...
  Setting up dbus (1.14.10-4ubuntu4.2) ...
  A reboot is required to replace the running dbus-daemon.
  Please reboot the system when convenient.
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
- No JSON results; smoke skipped

## Lane 5
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 6
- Step failure:
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
  
  Running kernel seems to be up-to-date.
  
  Restarting services...
  
  Service restarts being deferred:
   /etc/needrestart/restart.d/dbus.service
   systemctl restart networkd-dispatcher.service
  
  No containers need to be restarted.
  
  No user sessions are running outdated binaries.
  
  No VM guests are running outdated hypervisor (qemu) binaries on this host.
- No JSON results; smoke skipped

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
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 10
- Step failure:
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
  
  Running kernel seems to be up-to-date.
  
  Restarting services...
  
  Service restarts being deferred:
   /etc/needrestart/restart.d/dbus.service
   systemctl restart networkd-dispatcher.service
  
  No containers need to be restarted.
  
  No user sessions are running outdated binaries.
  
  No VM guests are running outdated hypervisor (qemu) binaries on this host.
- No JSON results; smoke skipped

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
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up xfonts-cyrillic (1:1.0.5+nmu1) ...
  Setting up xfonts-scalable (1:1.0.3-1.3) ...
  Processing triggers for libc-bin (2.39-0ubuntu8.12) ...
  Processing triggers for man-db (2.12.0-4build2) ...
  Not building database; man-db/auto-update is not 'true'.
  Processing triggers for fontconfig (2.15.0-1.1ubuntu2) ...
  
  Running kernel seems to be up-to-date.
  
  Restarting services...
  
  Service restarts being deferred:
   /etc/needrestart/restart.d/dbus.service
   systemctl restart networkd-dispatcher.service
  
  No containers need to be restarted.
  
  No user sessions are running outdated binaries.
  
  No VM guests are running outdated hypervisor (qemu) binaries on this host.
- No JSON results; smoke skipped

## Lane 14
- Step failure:
Step backend: outcome cancelled
  
- No JSON results; smoke skipped

## Lane 14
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
```

## Lane 15
- Step failure:
Step build: outcome cancelled
  
  [PLUGIN_TIMINGS] Your build spent significant time in plugins. Here is a breakdown:
    - tanstack-start-core:import-protection (45%)
    - vite-tsconfig-paths (39%)
    - tanstack-start-core:import-protection-transform-cache (7%)
    - tanstack-router:code-splitter:compile-reference-file (4%)
    - vite:css-post (3%)
  See https://rolldown.rs/reference/InputOptions.checks#plugintimings for more details.
  
  ✓ built in 4.35s
  [start] [nitro] Building [Nitro] (preset: `node-server`, compatibility: `2026-08-27`)
  [success] [nitro] Generated public dist/client
  vite v8.1.7 building nitro environment for production...
  [2K
transforming...✓ 3569 modules transformed.
  [info] Tracing dependencies:
  - `tslib` (2.8.1)
  [success] Traced 1 dependencies (4 files) in 58ms.
  [info] Ensure your production environment matches the builder OS and architecture (`linux-x64`) to avoid native module issues.
  rendering chunks...
  computing gzip size...
- No JSON results; smoke skipped

## Lane repeat
- Step failure:
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane repeat
## Migration/start failure
Last migration line: Applying migration 20261203150400_b2fd5828-6975-4bba-ab85-2dd495beb8d3.sql...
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
Applying migration 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql...
Applying migration 20261129145500_8ba4aab4-3af1-4696-9d7e-d4fb7ff5418f.sql...
Applying migration 20261130050700_713a024d-3804-4ca0-b91a-4b7754c40b53.sql...
Applying migration 20261130050800_8b0ca243-6136-4b79-8b46-dba8021d320d.sql...
Applying migration 20261130095700_b1f63b3d-c700-4c4b-9131-a74ab7870380.sql...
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
```

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
