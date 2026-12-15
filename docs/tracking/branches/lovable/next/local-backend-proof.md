# Local backend proof (non-gating)

- Commit: `abf8bddd9d55f850cb9c45b7c1d3944b7529c411`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49426633316

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 541 | 77 | applied 676/676 | 67 | 0 | 0 | 21 | 88 |
| email | 185 | 63 | applied 676/676 | 6 | 0 | 0 | 0 | 6 |
| webkit | 886 | 77 | applied 676/676 | 90 | 0 | 0 | 24 | 114 |
| 1 | 794 | 67 | applied 676/676 | 377 | 0 | 0 | 79 | 456 |
| 2 | 656 | 76 | applied 676/676 | 100 | 0 | 0 | 16 | 116 |
| 3 | 783 | 96 | applied 676/676 | 136 | 0 | 0 | 72 | 208 |
| 4 | 779 | 73 | applied 676/676 | 141 | 0 | 0 | 7 | 148 |
| 5 | 854 | 98 | applied 676/676 | 161 | 0 | 0 | 17 | 178 |
| 6 | 686 | 71 | applied 676/676 | 155 | 0 | 0 | 7 | 162 |
| 7 | 807 | 89 | applied 676/676 | 192 | 0 | 0 | 78 | 270 |
| 8 | 760 | 76 | applied 676/676 | 130 | 0 | 0 | 8 | 138 |
| 9 | 695 | 78 | applied 676/676 | 152 | 0 | 0 | 64 | 216 |
| 10 | 696 | 78 | applied 676/676 | 141 | 0 | 0 | 5 | 146 |
| 11 | 677 | 63 | applied 676/676 | 185 | 0 | 0 | 5 | 190 |
| 12 | 697 | 73 | applied 676/676 | 231 | 0 | 0 | 3 | 234 |
| 13 | 731 | 76 | applied 676/676 | 205 | 0 | 0 | 20 | 225 |
| 14 | 702 | 79 | applied 676/676 | 177 | 0 | 0 | 19 | 196 |
| 15 | 746 | 81 | applied 676/676 | 174 | 0 | 0 | 4 | 178 |
| 16 | 755 | 79 | applied 676/676 | 208 | 0 | 0 | 0 | 208 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3028 | 0 | 0 | 449 | 3477 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 886 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 7, webkit 9, 1 8, 2 9, 3 13, 4 9, 5 14, 6 8, 7 12, 8 9, 9 9, 10 9, 11 7, 12 9, 13 9, 14 9, 15 10, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49340565220 (2026-12-14), docs/tracking/branches/cursor/stage2-s2s/lane-weights.json at evidence 249cdcbb7 (run 49340565220; 0 of 47 files unread); mean 1031 s, largest 1032 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 1032 s; planned/test seconds: 1 1031/611, 2 1032/469, 3 1032/572, 4 1031/590, 5 1032/628, 6 1032/508, 7 1032/592, 8 1031/554, 9 1032/513, 10 1031/490, 11 1031/513, 12 1031/497, 13 1031/531, 14 1031/508, 15 1031/542, 16 1031/571
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49426633316-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49426633316-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49426633316-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 49426633316-local-1
  - 2: [e2e:teardown] deleted 17 user(s) owned by process 49426633316-local-2
  - 3: [e2e:teardown] deleted 9 user(s) owned by process 49426633316-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 49426633316-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 49426633316-local-5
  - 6: [e2e:teardown] deleted 99 user(s) owned by process 49426633316-local-6
  - 7: [e2e:teardown] deleted 17 user(s) owned by process 49426633316-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 49426633316-local-8
  - 9: [e2e:teardown] deleted 33 user(s) owned by process 49426633316-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 49426633316-local-10
  - 11: [e2e:teardown] deleted 27 user(s) owned by process 49426633316-local-11
  - 12: [e2e:teardown] deleted 15 user(s) owned by process 49426633316-local-12
  - 13: [e2e:teardown] deleted 15 user(s) owned by process 49426633316-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 49426633316-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 49426633316-local-15
  - 16: [e2e:teardown] deleted 75 user(s) owned by process 49426633316-local-16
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
lane seed: screening-gates.sql applied
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
