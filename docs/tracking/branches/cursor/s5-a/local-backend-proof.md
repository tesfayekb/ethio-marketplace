# Local backend proof (non-gating)

- Commit: `06c062ac565a3ce02c56e9d5bd503f1b2ad21616`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51396803301

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 553 | 95 | applied 730/730 | 67 | 0 | 0 | 21 | 88 |
| email | 226 | 86 | applied 730/730 | 6 | 0 | 0 | 0 | 6 |
| webkit | not run | 117 | applied 730/730 | 0 | 0 | 0 | 0 | 0 |
| 1 | 978 | 92 | applied 730/730 | 290 | 0 | 0 | 70 | 360 |
| 2 | 691 | 81 | applied 730/730 | 135 | 0 | 0 | 27 | 162 |
| 3 | 835 | 99 | applied 730/730 | 100 | 0 | 0 | 24 | 124 |
| 4 | 842 | 107 | applied 730/730 | 154 | 0 | 0 | 0 | 154 |
| 5 | 886 | 71 | applied 730/730 | 141 | 0 | 0 | 21 | 162 |
| 6 | 889 | 103 | applied 730/730 | 209 | 0 | 0 | 1 | 210 |
| 7 | 747 | 86 | applied 730/730 | 166 | 0 | 0 | 2 | 168 |
| 8 | 907 | 104 | applied 730/730 | 207 | 0 | 0 | 21 | 228 |
| 9 | 729 | 90 | applied 730/730 | 148 | 0 | 0 | 12 | 160 |
| 10 | 815 | 90 | applied 730/730 | 270 | 0 | 0 | 58 | 328 |
| 11 | 960 | 96 | applied 730/730 | 134 | 0 | 0 | 26 | 160 |
| 12 | 741 | 76 | applied 730/730 | 292 | 0 | 0 | 62 | 354 |
| 13 | 696 | 81 | applied 730/730 | 190 | 0 | 0 | 7 | 197 |
| 14 | 873 | 87 | applied 730/730 | 269 | 0 | 0 | 3 | 272 |
| 15 | 738 | 82 | applied 730/730 | 151 | 0 | 0 | 11 | 162 |
| 16 | 699 | 68 | applied 730/730 | 148 | 0 | 0 | 66 | 214 |
| repeat | 343 | 81 | applied 730/730 | 300 | 0 | 0 | 0 | 300 |
| TOTAL | — | — | — | 3377 | 0 | 0 | 432 | 3809 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 978 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51176005555 (2026-12-22), docs/tracking/branches/lovable/next/lane-weights.json at evidence a64e28a97 (run 51176005555; 0 of 60 files unread); mean 3.4 s a repeated test, 86.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 20 test-project measures at the weights' median 3.3 s (e2e/find.spec.ts); Repeat: each 6 on both projects; 25 tests selected, 25 repeated; budget 1123 s at 3.4 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 13, email 11, webkit 17, 1 12, 2 11, 3 14, 4 15, 5 8, 6 15, 7 11, 8 15, 9 12, 10 12, 11 13, 12 9, 13 10, 14 11, 15 10, 16 8, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 155 files, weights from run 51176005555 (2026-12-22), docs/tracking/branches/lovable/next/lane-weights.json at evidence a64e28a97 (run 51176005555; 0 of 60 files unread); mean 1122 s, largest 1123 s (+0 %); alone: none; unweighed (median 42 s): find.spec.ts; repeat budget 1123 s; planned/test seconds: 1 1123/737, 2 1122/504, 3 1122/606, 4 1121/603, 5 1122/543, 6 1121/665, 7 1122/564, 8 1122/682, 9 1122/523, 10 1123/588, 11 1123/670, 12 1121/556, 13 1122/520, 14 1121/651, 15 1121/566, 16 1121/525
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51396803301-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51396803301-local-email
  - webkit: not found
  - 1: [e2e:teardown] deleted 35 user(s) owned by process 51396803301-local-1
  - 2: [e2e:teardown] deleted 43 user(s) owned by process 51396803301-local-2
  - 3: [e2e:teardown] deleted 23 user(s) owned by process 51396803301-local-3
  - 4: [e2e:teardown] deleted 23 user(s) owned by process 51396803301-local-4
  - 5: [e2e:teardown] deleted 25 user(s) owned by process 51396803301-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 51396803301-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 51396803301-local-7
  - 8: [e2e:teardown] deleted 105 user(s) owned by process 51396803301-local-8
  - 9: [e2e:teardown] deleted 39 user(s) owned by process 51396803301-local-9
  - 10: [e2e:teardown] deleted 11 user(s) owned by process 51396803301-local-10
  - 11: [e2e:teardown] deleted 101 user(s) owned by process 51396803301-local-11
  - 12: [e2e:teardown] deleted 19 user(s) owned by process 51396803301-local-12
  - 13: [e2e:teardown] deleted 53 user(s) owned by process 51396803301-local-13
  - 14: [e2e:teardown] deleted 29 user(s) owned by process 51396803301-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 51396803301-local-15
  - 16: [e2e:teardown] deleted 17 user(s) owned by process 51396803301-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51396803301-local-repeat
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
RLS on 143 of 143 public tables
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

## Lane webkit
- Step failure:
Step install-chromium-s-system-libraries: outcome failure
  Get:27 http://azure.archive.ubuntu.com/ubuntu noble-updates/universe amd64 libobjc4 amd64 14.2.0-4ubuntu2~24.04.2 [47.0 kB]
  Get:28 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 lib32gcc-s1 amd64 14.2.0-4ubuntu2~24.04.2 [92.3 kB]
  Get:29 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 lib32stdc++6 amd64 14.2.0-4ubuntu2~24.04.2 [814 kB]
  Get:30 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libgcc-s1 amd64 14.2.0-4ubuntu2~24.04.2 [78.4 kB]
  Get:31 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-system-bus-common all 1.14.10-4ubuntu4.2 [82.4 kB]
  Get:32 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-session-bus-common all 1.14.10-4ubuntu4.2 [81.2 kB]
  Get:33 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-user-session amd64 1.14.10-4ubuntu4.2 [9968 B]
  Get:34 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-daemon amd64 1.14.10-4ubuntu4.2 [118 kB]
  Get:35 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus-bin amd64 1.14.10-4ubuntu4.2 [39.3 kB]
  Get:36 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 dbus amd64 1.14.10-4ubuntu4.2 [24.3 kB]
  Get:37 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libdbus-1-3 amd64 1.14.10-4ubuntu4.2 [211 kB]
  Get:38 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libicu-dev amd64 74.2-1ubuntu3.3 [11.9 MB]
  Get:39 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 icu-devtools amd64 74.2-1ubuntu3.3 [212 kB]
  Get:40 http://azure.archive.ubuntu.com/ubuntu noble-updates/main amd64 libicu74 amd64 74.2-1ubuntu3.3 [10.9 MB]
  Get:41 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2 [5641 kB]
  Get:42 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-tlwg-loma-otf all 1:0.7.3-1 [107 kB]
  Get:43 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-unifont all 1:15.1.01-1build1 [2993 kB]
  Get:44 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-wqy-zenhei all 0.9.45-8 [7472 kB]
  Terminated
  ::error title=ci-deadline::bash scripts/ci/install-browser-deps.sh webkit ran past its 1500s deadline on try 1 of 1
- No JSON results; smoke skipped

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
