# Local backend proof (non-gating)

- Commit: `07fa476d18481dbf86c5153121cace85d7c11496`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51970813217

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 72 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| email | 244 | 100 | applied 758/758 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 75 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 1 | not run | 112 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 91 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 3 | not run | 111 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 4 | not run | 72 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 5 | not run | 97 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 6 | not run | 94 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 7 | not run | 114 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 8 | not run | 95 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 9 | not run | 75 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 10 | not run | 91 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 11 | not run | 88 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 12 | not run | 90 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 13 | not run | 96 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 14 | not run | 106 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 15 | not run | 87 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| 16 | not run | 89 | applied 758/758 | 0 | 0 | 0 | 0 | 0 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 6 | 0 | 0 | 0 | 6 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: email 244 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 14, webkit 9, 1 16, 2 12, 3 16, 4 9, 5 13, 6 13, 7 17, 8 13, 9 9, 10 13, 11 11, 12 12, 13 13, 14 15, 15 12, 16 12, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 165 files, weights from run 51962790651 (2026-12-26), docs/tracking/branches/cursor/s5-c/lane-weights.json at evidence 548658468 (run 51962790651; 0 of 67 files unread); mean 1120 s, largest 1121 s (+0 %); alone: none; unweighed (median 37 s): none; repeat budget 1121 s; planned/test seconds: 1 ?/not run, 2 1121/not run, 3 1119/not run, 4 1119/not run, 5 1119/not run, 6 1119/not run, 7 1119/not run, 8 1121/not run, 9 1120/not run, 10 1119/not run, 11 1119/not run, 12 1120/not run, 13 1119/not run, 14 1119/not run, 15 1119/not run, 16 1121/not run
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51970813217-local-email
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
