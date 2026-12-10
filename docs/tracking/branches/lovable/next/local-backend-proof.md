# Local backend proof (non-gating)

- Commit: `746ec63ec692439e5e8ebc2a64886904eef4f827`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48471325267

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 523 | 73 | applied 654/654 | 49 | 0 | 0 | 17 | 66 |
| email | 191 | 65 | applied 654/654 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1112 | 95 | applied 654/654 | 90 | 0 | 0 | 24 | 114 |
| 1 | 819 | 79 | applied 654/654 | 90 | 0 | 0 | 50 | 140 |
| 2 | 755 | 75 | applied 654/654 | 298 | 0 | 0 | 72 | 370 |
| 3 | 664 | 74 | applied 654/654 | 101 | 0 | 0 | 15 | 116 |
| 4 | 709 | 69 | applied 654/654 | 210 | 0 | 0 | 16 | 226 |
| 5 | 751 | 79 | applied 654/654 | 121 | 0 | 0 | 25 | 146 |
| 6 | 819 | 97 | applied 654/654 | 198 | 0 | 0 | 46 | 244 |
| 7 | 705 | 75 | applied 654/654 | 203 | 0 | 0 | 35 | 238 |
| 8 | 726 | 80 | applied 654/654 | 121 | 0 | 0 | 33 | 154 |
| 9 | 841 | 90 | applied 654/654 | 137 | 0 | 0 | 0 | 137 |
| 10 | 766 | 80 | applied 654/654 | 178 | 0 | 0 | 2 | 180 |
| 11 | 847 | 96 | applied 654/654 | 266 | 0 | 0 | 2 | 268 |
| 12 | 666 | 74 | applied 654/654 | 133 | 0 | 0 | 7 | 140 |
| 13 | 694 | 75 | applied 654/654 | 199 | 0 | 0 | 5 | 204 |
| 14 | 877 | 97 | applied 654/654 | 154 | 0 | 0 | 0 | 154 |
| 15 | 700 | 75 | applied 654/654 | 198 | 0 | 0 | 68 | 266 |
| 16 | 946 | 95 | applied 654/654 | 212 | 0 | 0 | 22 | 234 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2964 | 0 | 0 | 439 | 3403 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1112 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 13, 1 10, 2 9, 3 9, 4 8, 5 10, 6 13, 7 9, 8 10, 9 12, 10 10, 11 13, 12 9, 13 9, 14 13, 15 9, 16 13, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48410214900 (2026-12-09), docs/tracking/branches/cursor/stage2-b6/lane-weights.json at evidence 820ba4879 (run 48410214900; 0 of 34 files unread); mean 992 s, largest 993 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 993 s; planned/test seconds: 1 991/611, 2 991/554, 3 992/499, 4 992/532, 5 992/539, 6 991/594, 7 991/511, 8 993/525, 9 992/631, 10 992/563, 11 992/619, 12 993/465, 13 993/520, 14 992/655, 15 992/520, 16 993/736
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 48471325267-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48471325267-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48471325267-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 48471325267-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 48471325267-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 48471325267-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 48471325267-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 48471325267-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 48471325267-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 48471325267-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 48471325267-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 48471325267-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 48471325267-local-10
  - 11: [e2e:teardown] deleted 65 user(s) owned by process 48471325267-local-11
  - 12: [e2e:teardown] deleted 49 user(s) owned by process 48471325267-local-12
  - 13: [e2e:teardown] deleted 41 user(s) owned by process 48471325267-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 48471325267-local-14
  - 15: [e2e:teardown] deleted 19 user(s) owned by process 48471325267-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 48471325267-local-16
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
RLS on 109 of 109 public tables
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
