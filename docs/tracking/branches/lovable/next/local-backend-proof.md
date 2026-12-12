# Local backend proof (non-gating)

- Commit: `a8e070986427149abd18fdc1ae558c6370270efd`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49005730962

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 551 | 72 | applied 672/672 | 73 | 0 | 0 | 17 | 90 |
| email | 200 | 69 | applied 672/672 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1167 | 100 | applied 672/672 | 90 | 0 | 0 | 24 | 114 |
| 1 | 907 | 77 | applied 672/672 | 86 | 0 | 0 | 14 | 100 |
| 2 | 780 | 77 | applied 672/672 | 267 | 0 | 0 | 69 | 336 |
| 3 | 783 | 98 | applied 672/672 | 104 | 0 | 0 | 10 | 114 |
| 4 | 695 | 77 | applied 672/672 | 146 | 0 | 0 | 12 | 158 |
| 5 | 743 | 88 | applied 672/672 | 133 | 0 | 0 | 55 | 188 |
| 6 | 692 | 75 | applied 672/672 | 103 | 0 | 0 | 27 | 130 |
| 7 | 878 | 102 | applied 672/672 | 197 | 0 | 0 | 1 | 198 |
| 8 | 801 | 93 | applied 672/672 | 202 | 0 | 0 | 5 | 207 |
| 9 | 785 | 76 | applied 672/672 | 185 | 0 | 0 | 9 | 194 |
| 10 | 787 | 82 | applied 672/672 | 203 | 0 | 0 | 19 | 222 |
| 11 | 789 | 88 | applied 672/672 | 177 | 0 | 0 | 59 | 236 |
| 12 | 652 | 76 | applied 672/672 | 244 | 0 | 0 | 40 | 284 |
| 13 | 698 | 65 | applied 672/672 | 288 | 0 | 0 | 42 | 330 |
| 14 | 829 | 97 | applied 672/672 | 199 | 0 | 0 | 3 | 202 |
| 15 | 744 | 75 | applied 672/672 | 133 | 0 | 0 | 21 | 154 |
| 16 | 751 | 77 | applied 672/672 | 187 | 0 | 0 | 15 | 202 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3023 | 0 | 0 | 442 | 3465 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1167 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 8, email 8, webkit 14, 1 9, 2 9, 3 14, 4 9, 5 12, 6 9, 7 14, 8 13, 9 10, 10 10, 11 12, 12 9, 13 7, 14 14, 15 9, 16 10, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 142 files, weights from run 49002906372 (2026-12-12), docs/tracking/branches/cursor/stage2-notices/lane-weights.json at evidence be5e86e68 (run 49002906372; 0 of 41 files unread); mean 1081 s, largest 1081 s (+0 %); alone: none; unweighed (median 51 s): none; repeat budget 1081 s; planned/test seconds: 1 1081/738, 2 1080/604, 3 1080/569, 4 1081/506, 5 1081/532, 6 1080/503, 7 1081/656, 8 1081/599, 9 1081/593, 10 1080/587, 11 1080/579, 12 1081/461, 13 1081/534, 14 1080/616, 15 1080/557, 16 1080/559
- Teardown:
  - smoke: [e2e:teardown] deleted 18 user(s) owned by process 49005730962-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49005730962-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49005730962-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 49005730962-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 49005730962-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 49005730962-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 49005730962-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 49005730962-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 49005730962-local-6
  - 7: [e2e:teardown] deleted 35 user(s) owned by process 49005730962-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 49005730962-local-8
  - 9: [e2e:teardown] deleted 13 user(s) owned by process 49005730962-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 49005730962-local-10
  - 11: [e2e:teardown] deleted 59 user(s) owned by process 49005730962-local-11
  - 12: [e2e:teardown] deleted 19 user(s) owned by process 49005730962-local-12
  - 13: [e2e:teardown] deleted 9 user(s) owned by process 49005730962-local-13
  - 14: [e2e:teardown] deleted 91 user(s) owned by process 49005730962-local-14
  - 15: [e2e:teardown] deleted 9 user(s) owned by process 49005730962-local-15
  - 16: [e2e:teardown] deleted 63 user(s) owned by process 49005730962-local-16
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
