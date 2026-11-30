# Local backend proof (non-gating)

- Commit: `c887f7e3eb6c97cd3ff93c864192085249f1a9fb`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46383099754

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 498 | 73 | applied 578/578 | 41 | 0 | 0 | 17 | 58 |
| email | 216 | 68 | applied 578/578 | 6 | 0 | 0 | 0 | 6 |
| webkit | 925 | 73 | applied 578/578 | 82 | 0 | 0 | 24 | 106 |
| 1 | 587 | 66 | applied 578/578 | 216 | 0 | 0 | 70 | 286 |
| 2 | 830 | 68 | applied 578/578 | 116 | 0 | 0 | 16 | 132 |
| 3 | 789 | 88 | applied 578/578 | 93 | 0 | 0 | 8 | 101 |
| 4 | 744 | 88 | applied 578/578 | 120 | 0 | 0 | 8 | 128 |
| 5 | 713 | 71 | applied 578/578 | 109 | 0 | 0 | 11 | 120 |
| 6 | 808 | 91 | applied 578/578 | 156 | 0 | 0 | 8 | 164 |
| 7 | 822 | 89 | applied 578/578 | 154 | 0 | 0 | 12 | 166 |
| 8 | 643 | 69 | applied 578/578 | 239 | 0 | 0 | 1 | 240 |
| 9 | 730 | 88 | applied 578/578 | 142 | 0 | 0 | 64 | 206 |
| 10 | 636 | 69 | applied 578/578 | 198 | 0 | 0 | 60 | 258 |
| 11 | 706 | 70 | applied 578/578 | 215 | 0 | 0 | 9 | 224 |
| 12 | 626 | 61 | applied 578/578 | 116 | 0 | 0 | 18 | 134 |
| 13 | 718 | 74 | applied 578/578 | 202 | 0 | 0 | 20 | 222 |
| 14 | 691 | 66 | applied 578/578 | 134 | 0 | 0 | 58 | 192 |
| 15 | 637 | 67 | applied 578/578 | 194 | 0 | 0 | 10 | 204 |
| 16 | 652 | 68 | applied 578/578 | 222 | 0 | 0 | 8 | 230 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2755 | 0 | 0 | 422 | 3177 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 925 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 8, webkit 9, 1 7, 2 7, 3 11, 4 12, 5 8, 6 12, 7 12, 8 7, 9 12, 10 7, 11 8, 12 6, 13 9, 14 7, 15 7, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46378377752 (2026-11-30), docs/tracking/branches/cursor/bundle-c3b/lane-weights.json at evidence 34e0e4215 (run 46378377752; 0 of 14 files unread); mean 868 s, largest 869 s (+0 %); alone: none; unweighed (median 44 s): none; repeat budget 869 s; planned/test seconds: 1 868/406, 2 868/660, 3 868/574, 4 868/536, 5 869/518, 6 868/597, 7 868/612, 8 868/489, 9 868/527, 10 868/453, 11 868/530, 12 869/453, 13 869/528, 14 869/505, 15 869/461, 16 868/464
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46383099754-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46383099754-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46383099754-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46383099754-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46383099754-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 46383099754-local-3
  - 4: [e2e:teardown] deleted 49 user(s) owned by process 46383099754-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46383099754-local-5
  - 6: [e2e:teardown] deleted 15 user(s) owned by process 46383099754-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46383099754-local-7
  - 8: [e2e:teardown] deleted 11 user(s) owned by process 46383099754-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 46383099754-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 46383099754-local-10
  - 11: [e2e:teardown] deleted 23 user(s) owned by process 46383099754-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 46383099754-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 46383099754-local-13
  - 14: [e2e:teardown] deleted 25 user(s) owned by process 46383099754-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 46383099754-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 46383099754-local-16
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
