# Local backend proof (non-gating)

- Commit: `005076d66393d718297c1d1e5142ce7628003363`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49008874347

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 552 | 78 | applied 672/672 | 73 | 0 | 0 | 17 | 90 |
| email | 185 | 66 | applied 672/672 | 6 | 0 | 0 | 0 | 6 |
| webkit | 855 | 66 | applied 672/672 | 90 | 0 | 0 | 24 | 114 |
| 1 | 1109 | 103 | applied 672/672 | 99 | 0 | 0 | 19 | 118 |
| 2 | 911 | 90 | applied 672/672 | 303 | 0 | 0 | 81 | 384 |
| 3 | 768 | 81 | applied 672/672 | 170 | 0 | 0 | 22 | 192 |
| 4 | 777 | 80 | applied 672/672 | 129 | 0 | 0 | 7 | 136 |
| 5 | 820 | 97 | applied 672/672 | 126 | 0 | 0 | 81 | 207 |
| 6 | 733 | 74 | applied 672/672 | 143 | 0 | 0 | 39 | 182 |
| 7 | 668 | 77 | applied 672/672 | 206 | 0 | 0 | 74 | 280 |
| 8 | 712 | 73 | applied 672/672 | 109 | 0 | 0 | 19 | 128 |
| 9 | 780 | 87 | applied 672/672 | 188 | 0 | 0 | 2 | 190 |
| 10 | 790 | 94 | applied 672/672 | 180 | 0 | 0 | 4 | 184 |
| 11 | 782 | 84 | applied 672/672 | 253 | 0 | 0 | 3 | 256 |
| 12 | 851 | 95 | applied 672/672 | 193 | 0 | 0 | 9 | 202 |
| 13 | 704 | 70 | applied 672/672 | 134 | 0 | 0 | 12 | 146 |
| 14 | 636 | 63 | applied 672/672 | 159 | 0 | 0 | 5 | 164 |
| 15 | 795 | 79 | applied 672/672 | 250 | 0 | 0 | 16 | 266 |
| 16 | 731 | 68 | applied 672/672 | 215 | 0 | 0 | 11 | 226 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3026 | 0 | 0 | 445 | 3471 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 1109 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 8, webkit 8, 1 14, 2 12, 3 11, 4 10, 5 13, 6 9, 7 9, 8 9, 9 11, 10 13, 11 11, 12 13, 13 8, 14 7, 15 10, 16 8, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 142 files, weights from run 49005730962 (2026-12-12), docs/tracking/branches/lovable/next/lane-weights.json at evidence 778289414 (run 49005730962; 0 of 41 files unread); mean 1027 s, largest 1028 s (+0 %); alone: none; unweighed (median 46 s): none; repeat budget 1028 s; planned/test seconds: 1 1027/863, 2 1027/692, 3 1027/571, 4 1027/563, 5 1027/595, 6 1028/529, 7 1027/487, 8 1027/511, 9 1028/569, 10 1027/584, 11 1026/539, 12 1026/642, 13 1027/522, 14 1027/476, 15 1028/605, 16 1027/559
- Teardown:
  - smoke: [e2e:teardown] deleted 18 user(s) owned by process 49008874347-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49008874347-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49008874347-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 49008874347-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 49008874347-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 49008874347-local-3
  - 4: [e2e:teardown] deleted 23 user(s) owned by process 49008874347-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 49008874347-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 49008874347-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 49008874347-local-7
  - 8: [e2e:teardown] deleted 23 user(s) owned by process 49008874347-local-8
  - 9: [e2e:teardown] deleted 47 user(s) owned by process 49008874347-local-9
  - 10: [e2e:teardown] deleted 81 user(s) owned by process 49008874347-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 49008874347-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 49008874347-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 49008874347-local-13
  - 14: [e2e:teardown] deleted 37 user(s) owned by process 49008874347-local-14
  - 15: [e2e:teardown] deleted 45 user(s) owned by process 49008874347-local-15
  - 16: [e2e:teardown] deleted 7 user(s) owned by process 49008874347-local-16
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
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
