# Local backend proof (non-gating)

- Commit: `ee93f95286738a37f85da1fb465820e652c795dc`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47073792433

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 471 | 62 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 221 | 70 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | 943 | 71 | applied 589/589 | 90 | 0 | 0 | 24 | 114 |
| 1 | 672 | 69 | applied 589/589 | 229 | 0 | 0 | 109 | 338 |
| 2 | 686 | 69 | applied 589/589 | 170 | 0 | 0 | 112 | 282 |
| 3 | 671 | 68 | applied 589/589 | 94 | 0 | 0 | 25 | 119 |
| 4 | 669 | 68 | applied 589/589 | 158 | 0 | 0 | 14 | 172 |
| 5 | 782 | 89 | applied 589/589 | 129 | 0 | 0 | 15 | 144 |
| 6 | 655 | 70 | applied 589/589 | 124 | 0 | 0 | 26 | 150 |
| 7 | 602 | 71 | applied 589/589 | 150 | 0 | 0 | 0 | 150 |
| 8 | 671 | 69 | applied 589/589 | 194 | 0 | 0 | 0 | 194 |
| 9 | 631 | 70 | applied 589/589 | 114 | 0 | 0 | 12 | 126 |
| 10 | 779 | 90 | applied 589/589 | 184 | 0 | 0 | 8 | 192 |
| 11 | 677 | 67 | applied 589/589 | 175 | 0 | 0 | 9 | 184 |
| 12 | 636 | 69 | applied 589/589 | 248 | 0 | 0 | 28 | 276 |
| 13 | 703 | 69 | applied 589/589 | 203 | 0 | 0 | 1 | 204 |
| 14 | 804 | 91 | applied 589/589 | 92 | 0 | 0 | 8 | 100 |
| 15 | 688 | 69 | applied 589/589 | 229 | 0 | 0 | 9 | 238 |
| 16 | 752 | 90 | applied 589/589 | 150 | 0 | 0 | 6 | 156 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2780 | 0 | 0 | 423 | 3203 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 943 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 7, email 7, webkit 8, 1 7, 2 7, 3 7, 4 7, 5 12, 6 8, 7 8, 8 7, 9 8, 10 12, 11 7, 12 8, 13 7, 14 12, 15 7, 16 12, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 47053658116 (2026-12-03), docs/tracking/branches/cursor/bundle-c12/lane-weights.json at evidence 6e284bec7 (run 47053658116; 0 of 23 files unread); mean 908 s, largest 909 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 909 s; planned/test seconds: 1 908/512, 2 909/488, 3 908/496, 4 906/473, 5 907/579, 6 908/464, 7 908/429, 8 908/505, 9 906/452, 10 907/544, 11 909/472, 12 909/461, 13 909/508, 14 908/583, 15 909/500, 16 908/545
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 47073792433-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47073792433-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47073792433-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47073792433-local-1
  - 2: [e2e:teardown] deleted 13 user(s) owned by process 47073792433-local-2
  - 3: [e2e:teardown] deleted 51 user(s) owned by process 47073792433-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 47073792433-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 47073792433-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 47073792433-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 47073792433-local-7
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 47073792433-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 47073792433-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 47073792433-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 47073792433-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 47073792433-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47073792433-local-13
  - 14: [e2e:teardown] deleted 33 user(s) owned by process 47073792433-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 47073792433-local-15
  - 16: [e2e:teardown] deleted 17 user(s) owned by process 47073792433-local-16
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
RLS on 96 of 96 public tables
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
