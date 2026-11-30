# Local backend proof (non-gating)

- Commit: `2d345130285245804a82914d0c13b4c0b58b7a69`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46417015235

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 479 | 70 | applied 578/578 | 41 | 0 | 0 | 17 | 58 |
| email | 246 | 84 | applied 578/578 | 6 | 0 | 0 | 0 | 6 |
| webkit | 904 | 70 | applied 578/578 | 82 | 0 | 0 | 24 | 106 |
| 1 | 853 | 58 | applied 578/578 | 67 | 0 | 0 | 13 | 80 |
| 2 | 759 | 68 | applied 578/578 | 252 | 0 | 0 | 92 | 344 |
| 3 | 655 | 69 | applied 578/578 | 128 | 0 | 0 | 26 | 154 |
| 4 | 667 | 68 | applied 578/578 | 108 | 0 | 0 | 54 | 162 |
| 5 | 586 | 69 | applied 578/578 | 172 | 0 | 0 | 8 | 180 |
| 6 | 627 | 67 | applied 578/578 | 104 | 0 | 0 | 8 | 112 |
| 7 | 791 | 87 | applied 578/578 | 194 | 0 | 0 | 10 | 204 |
| 8 | 640 | 66 | applied 578/578 | 223 | 0 | 0 | 0 | 223 |
| 9 | 581 | 67 | applied 578/578 | 167 | 0 | 0 | 69 | 236 |
| 10 | 581 | 60 | applied 578/578 | 163 | 0 | 0 | 3 | 166 |
| 11 | 713 | 73 | applied 578/578 | 201 | 0 | 0 | 15 | 216 |
| 12 | 683 | 70 | applied 578/578 | 147 | 0 | 0 | 13 | 160 |
| 13 | 606 | 62 | applied 578/578 | 135 | 0 | 0 | 7 | 142 |
| 14 | 657 | 70 | applied 578/578 | 177 | 0 | 0 | 51 | 228 |
| 15 | 630 | 67 | applied 578/578 | 165 | 0 | 0 | 9 | 174 |
| 16 | 666 | 70 | applied 578/578 | 223 | 0 | 0 | 3 | 226 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2755 | 0 | 0 | 422 | 3177 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 904 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 7, email 11, webkit 8, 1 6, 2 7, 3 7, 4 7, 5 7, 6 7, 7 12, 8 7, 9 7, 10 6, 11 9, 12 7, 13 7, 14 7, 15 7, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46398393024 (2026-11-30), docs/tracking/branches/lovable/next/lane-weights.json at evidence 20d96b282 (run 46398393024; 0 of 14 files unread); mean 956 s, largest 958 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 958 s; planned/test seconds: 1 957/689, 2 956/564, 3 956/474, 4 957/478, 5 956/426, 6 956/454, 7 956/586, 8 957/469, 9 957/395, 10 956/423, 11 957/513, 12 956/518, 13 957/436, 14 958/468, 15 956/442, 16 956/478
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46417015235-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46417015235-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46417015235-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46417015235-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 46417015235-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46417015235-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46417015235-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46417015235-local-5
  - 6: [e2e:teardown] deleted 57 user(s) owned by process 46417015235-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 46417015235-local-7
  - 8: [e2e:teardown] deleted 11 user(s) owned by process 46417015235-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 46417015235-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 46417015235-local-10
  - 11: [e2e:teardown] deleted 23 user(s) owned by process 46417015235-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 46417015235-local-12
  - 13: [e2e:teardown] deleted 5 user(s) owned by process 46417015235-local-13
  - 14: [e2e:teardown] deleted 15 user(s) owned by process 46417015235-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46417015235-local-15
  - 16: [e2e:teardown] deleted 33 user(s) owned by process 46417015235-local-16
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
