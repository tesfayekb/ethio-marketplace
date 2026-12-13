# Local backend proof (non-gating)

- Commit: `a8677a45b78bac06e9c2305c43a05055a10f9c16`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49073638233

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 104 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| email | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| webkit | not run | 84 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 98 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 78 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 64 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 101 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 76 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 6 | no evidence (job did not finish) | — | — | — | — | — | — | — |
| 7 | not run | 76 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 76 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 77 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 76 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 82 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | not run | not confirmed; backend cancelled | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 78 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 83 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 81 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 77 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 0 | 0 | 0 | 0 | 0 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: none 0 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 15, email not run, webkit 11, 1 14, 2 9, 3 7, 4 14, 5 9, 7 9, 8 9, 9 9, 10 9, 11 11, 12 not run, 13 10, 14 11, 15 10, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 145 files, weights from run 49069632102 (2026-12-13), docs/tracking/branches/cursor/stage2-b13/lane-weights.json at evidence f9b93716c (run 49069632102; 0 of 43 files unread); mean 1048 s, largest 1050 s (+0 %); alone: none; unweighed (median 47 s): failure-crawl-admin-system.spec.ts; repeat budget 1050 s; planned/test seconds: 1 1047/not run, 2 1049/not run, 3 1047/not run, 4 1047/not run, 5 ?/not run, 6 ?/?, 7 1048/not run, 8 1048/not run, 9 1049/not run, 10 ?/not run, 11 1048/not run, 12 ?/not run, 13 1049/not run, 14 1049/not run, 15 1050/not run, 16 1049/not run
- Teardown:
  - smoke: not found
  - email: not found
  - webkit: not found
  - 1: not found
  - 2: not found
  - 3: not found
  - 4: not found
  - 5: not found
  - 6: no evidence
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

## Lane email
- Step failure:
Step load-backend-images: outcome cancelled
  
- No JSON results; smoke skipped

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
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 10
- Step failure:
Step install-chromium-s-system-libraries: outcome cancelled
  Setting up xfonts-encodings (1:1.0.5-0ubuntu2) ...
  Setting up fonts-ipafont-gothic (00303-21ubuntu1) ...
  update-alternatives: using /usr/share/fonts/opentype/ipafont-gothic/ipag.ttf to provide /usr/share/fonts/truetype/fonts-japanese-gothic.ttf (fonts-japanese-gothic.ttf) in auto mode
  Setting up dbus-session-bus-common (1.14.10-4ubuntu4.2) ...
  Setting up dbus-system-bus-common (1.14.10-4ubuntu4.2) ...
  Setting up libcups2t64:amd64 (2.4.7-1.2ubuntu7.17) ...
  Setting up dbus-bin (1.14.10-4ubuntu4.2) ...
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
Last migration line: Applying migration 20260919061105_41548d66-c858-479a-9f88-6e960d77e4e9.sql...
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
Applying migration 20260915172839_ae6b3804-8ae1-4c95-add6-e24d10d81769.sql...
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
