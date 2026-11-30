# Local backend proof (non-gating)

- Commit: `ba0acfb308a19e0641a68eccec0a3392d328804c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46530498584

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 486 | 69 | applied 579/579 | 41 | 0 | 0 | 17 | 58 |
| email | 184 | 69 | applied 579/579 | 6 | 0 | 0 | 0 | 6 |
| webkit | 850 | 69 | applied 579/579 | 82 | 0 | 0 | 24 | 106 |
| 1 | 836 | 58 | applied 579/579 | 98 | 0 | 0 | 28 | 126 |
| 2 | 725 | 68 | applied 579/579 | 250 | 0 | 0 | 70 | 320 |
| 3 | 613 | 67 | applied 579/579 | 131 | 0 | 0 | 39 | 170 |
| 4 | 603 | 55 | applied 579/579 | 126 | 0 | 0 | 46 | 172 |
| 5 | 633 | 68 | applied 579/579 | 154 | 0 | 0 | 14 | 168 |
| 6 | 639 | 62 | applied 579/579 | 151 | 0 | 0 | 21 | 172 |
| 7 | 645 | 70 | applied 579/579 | 175 | 0 | 0 | 53 | 228 |
| 8 | 701 | 72 | applied 579/579 | 160 | 0 | 0 | 2 | 162 |
| 9 | 729 | 70 | applied 579/579 | 220 | 0 | 0 | 8 | 228 |
| 10 | 775 | 88 | applied 579/579 | 192 | 0 | 0 | 8 | 200 |
| 11 | 783 | 91 | applied 579/579 | 126 | 0 | 0 | 0 | 126 |
| 12 | 634 | 57 | applied 579/579 | 196 | 0 | 0 | 8 | 204 |
| 13 | 601 | 60 | applied 579/579 | 171 | 0 | 0 | 1 | 172 |
| 14 | 832 | 88 | applied 579/579 | 129 | 0 | 0 | 16 | 145 |
| 15 | 799 | 83 | applied 579/579 | 200 | 0 | 0 | 2 | 202 |
| 16 | 651 | 62 | applied 579/579 | 148 | 0 | 0 | 66 | 214 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2756 | 0 | 0 | 423 | 3179 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 850 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 7, email 7, webkit 7, 1 6, 2 7, 3 7, 4 6, 5 7, 6 7, 7 7, 8 9, 9 8, 10 12, 11 12, 12 6, 13 6, 14 12, 15 11, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46526045270 (2026-11-30), docs/tracking/branches/cursor/bundle-c5/lane-weights.json at evidence 5a06db0f2 (run 46526045270; 0 of 16 files unread); mean 930 s, largest 930 s (+0 %); alone: none; unweighed (median 53 s): none; repeat budget 930 s; planned/test seconds: 1 929/676, 2 930/553, 3 929/455, 4 930/456, 5 930/470, 6 930/468, 7 930/459, 8 930/519, 9 930/543, 10 929/570, 11 930/575, 12 930/469, 13 930/437, 14 930/618, 15 929/594, 16 929/475
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46530498584-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46530498584-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46530498584-local-webkit
  - 1: [e2e:teardown] deleted 13 user(s) owned by process 46530498584-local-1
  - 2: [e2e:teardown] deleted 47 user(s) owned by process 46530498584-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 46530498584-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46530498584-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46530498584-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46530498584-local-6
  - 7: [e2e:teardown] deleted 15 user(s) owned by process 46530498584-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 46530498584-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 46530498584-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 46530498584-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 46530498584-local-11
  - 12: [e2e:teardown] deleted 7 user(s) owned by process 46530498584-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 46530498584-local-13
  - 14: [e2e:teardown] deleted 9 user(s) owned by process 46530498584-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46530498584-local-15
  - 16: [e2e:teardown] deleted 35 user(s) owned by process 46530498584-local-16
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
