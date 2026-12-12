# Local backend proof (non-gating)

- Commit: `64c166354ba8085588a8343f44f879fcf4cedeaf`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48902630283

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 542 | 67 | applied 667/667 | 73 | 0 | 0 | 17 | 90 |
| email | 187 | 65 | applied 667/667 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1127 | 97 | applied 667/667 | 90 | 0 | 0 | 24 | 114 |
| 1 | 858 | 75 | applied 667/667 | 114 | 0 | 0 | 16 | 130 |
| 2 | 690 | 61 | applied 667/667 | 305 | 0 | 0 | 69 | 374 |
| 3 | 736 | 78 | applied 667/667 | 141 | 0 | 0 | 11 | 152 |
| 4 | 665 | 75 | applied 667/667 | 109 | 0 | 0 | 5 | 114 |
| 5 | 671 | 69 | applied 667/667 | 136 | 0 | 0 | 60 | 196 |
| 6 | 711 | 74 | applied 667/667 | 140 | 0 | 0 | 24 | 164 |
| 7 | 678 | 78 | applied 667/667 | 159 | 0 | 0 | 11 | 170 |
| 8 | 648 | 64 | applied 667/667 | 142 | 0 | 0 | 24 | 166 |
| 9 | 706 | 69 | applied 667/667 | 128 | 0 | 0 | 14 | 142 |
| 10 | 791 | 87 | applied 667/667 | 201 | 0 | 0 | 21 | 222 |
| 11 | 655 | 75 | applied 667/667 | 132 | 0 | 0 | 7 | 139 |
| 12 | 683 | 75 | applied 667/667 | 238 | 0 | 0 | 10 | 248 |
| 13 | 823 | 88 | applied 667/667 | 190 | 0 | 0 | 2 | 192 |
| 14 | 729 | 76 | applied 667/667 | 228 | 0 | 0 | 48 | 276 |
| 15 | 779 | 75 | applied 667/667 | 252 | 0 | 0 | 16 | 268 |
| 16 | 687 | 75 | applied 667/667 | 219 | 0 | 0 | 63 | 282 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3003 | 0 | 0 | 442 | 3445 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1127 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 8, email 8, webkit 14, 1 9, 2 7, 3 10, 4 9, 5 8, 6 9, 7 9, 8 7, 9 8, 10 12, 11 9, 12 9, 13 12, 14 9, 15 9, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 141 files, weights from run 48877237518 (2026-12-11), docs/tracking/branches/cursor/stage2-b9/lane-weights.json at evidence cd0601183 (run 48877237518; 0 of 39 files unread); mean 1003 s, largest 1004 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1004 s; planned/test seconds: 1 1002/659, 2 1002/525, 3 1002/531, 4 1003/496, 5 1003/495, 6 1003/504, 7 1003/494, 8 1003/480, 9 1004/530, 10 1003/579, 11 1002/464, 12 1002/473, 13 1002/610, 14 1003/523, 15 1003/578, 16 1003/519
- Teardown:
  - smoke: [e2e:teardown] deleted 18 user(s) owned by process 48902630283-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48902630283-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48902630283-local-webkit
  - 1: [e2e:teardown] deleted 17 user(s) owned by process 48902630283-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48902630283-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 48902630283-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 48902630283-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 48902630283-local-5
  - 6: [e2e:teardown] deleted 13 user(s) owned by process 48902630283-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 48902630283-local-7
  - 8: [e2e:teardown] deleted 47 user(s) owned by process 48902630283-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 48902630283-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 48902630283-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 48902630283-local-11
  - 12: [e2e:teardown] deleted 91 user(s) owned by process 48902630283-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 48902630283-local-13
  - 14: [e2e:teardown] deleted 17 user(s) owned by process 48902630283-local-14
  - 15: [e2e:teardown] deleted 27 user(s) owned by process 48902630283-local-15
  - 16: [e2e:teardown] deleted 13 user(s) owned by process 48902630283-local-16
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
RLS on 115 of 115 public tables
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
