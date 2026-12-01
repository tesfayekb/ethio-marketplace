# Local backend proof (non-gating)

- Commit: `da8a1b3cd7480df2b50db1598f39721333b68dbd`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46624617189

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 559 | 91 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 175 | 67 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 920 | 69 | applied 580/580 | 90 | 0 | 0 | 24 | 114 |
| 1 | 672 | 68 | applied 580/580 | 305 | 0 | 0 | 89 | 394 |
| 2 | 665 | 69 | applied 580/580 | 71 | 0 | 0 | 35 | 106 |
| 3 | 644 | 69 | applied 580/580 | 120 | 0 | 0 | 26 | 146 |
| 4 | 625 | 67 | applied 580/580 | 188 | 0 | 0 | 60 | 248 |
| 5 | 584 | 69 | applied 580/580 | 180 | 0 | 0 | 0 | 180 |
| 6 | 667 | 73 | applied 580/580 | 156 | 0 | 0 | 2 | 158 |
| 7 | 622 | 68 | applied 580/580 | 131 | 0 | 0 | 7 | 138 |
| 8 | 654 | 69 | applied 580/580 | 185 | 0 | 0 | 43 | 228 |
| 9 | 619 | 69 | applied 580/580 | 126 | 0 | 0 | 18 | 144 |
| 10 | 799 | 87 | applied 580/580 | 122 | 0 | 0 | 10 | 132 |
| 11 | 694 | 60 | applied 580/580 | 200 | 0 | 0 | 4 | 204 |
| 12 | 791 | 77 | applied 580/580 | 145 | 0 | 0 | 7 | 152 |
| 13 | 713 | 57 | applied 580/580 | 193 | 0 | 0 | 61 | 254 |
| 14 | 610 | 69 | applied 580/580 | 173 | 0 | 0 | 2 | 175 |
| 15 | 641 | 68 | applied 580/580 | 143 | 0 | 0 | 13 | 156 |
| 16 | 680 | 68 | applied 580/580 | 197 | 0 | 0 | 5 | 202 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2772 | 0 | 0 | 423 | 3195 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 920 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 12, email 7, webkit 7, 1 7, 2 7, 3 7, 4 7, 5 7, 6 9, 7 7, 8 7, 9 7, 10 12, 11 6, 12 9, 13 6, 14 7, 15 7, 16 8, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 133 files, weights from run 46603831207 (2026-12-01), docs/tracking/branches/cursor/bundle-c9/lane-weights.json at evidence 0ee183c41 (run 46603831207; 0 of 20 files unread); mean 881 s, largest 881 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 881 s; planned/test seconds: 1 881/511, 2 881/456, 3 881/465, 4 881/463, 5 881/412, 6 881/474, 7 880/430, 8 880/484, 9 881/454, 10 881/592, 11 880/462, 12 881/583, 13 881/498, 14 881/441, 15 881/464, 16 881/509
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46624617189-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46624617189-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46624617189-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46624617189-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46624617189-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 46624617189-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 46624617189-local-4
  - 5: [e2e:teardown] deleted 9 user(s) owned by process 46624617189-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 46624617189-local-6
  - 7: [e2e:teardown] deleted 57 user(s) owned by process 46624617189-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46624617189-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 46624617189-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 46624617189-local-10
  - 11: [e2e:teardown] deleted 15 user(s) owned by process 46624617189-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 46624617189-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 46624617189-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 46624617189-local-14
  - 15: [e2e:teardown] deleted 17 user(s) owned by process 46624617189-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 46624617189-local-16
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
