# Local backend proof (non-gating)

- Commit: `5e251a107dc794f7087a7553d9a6030f4e06fcb0`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48627358307

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 545 | 73 | applied 659/659 | 53 | 0 | 0 | 17 | 70 |
| email | 218 | 77 | applied 659/659 | 6 | 0 | 0 | 0 | 6 |
| webkit | 980 | 81 | applied 659/659 | 90 | 0 | 0 | 24 | 114 |
| 1 | 765 | 66 | applied 659/659 | 110 | 0 | 0 | 30 | 140 |
| 2 | 775 | 76 | applied 659/659 | 229 | 0 | 0 | 70 | 299 |
| 3 | 661 | 74 | applied 659/659 | 111 | 0 | 0 | 5 | 116 |
| 4 | 731 | 77 | applied 659/659 | 103 | 0 | 0 | 29 | 132 |
| 5 | 724 | 77 | applied 659/659 | 126 | 0 | 0 | 52 | 178 |
| 6 | 840 | 99 | applied 659/659 | 148 | 0 | 0 | 16 | 164 |
| 7 | 800 | 84 | applied 659/659 | 250 | 0 | 0 | 10 | 260 |
| 8 | 700 | 76 | applied 659/659 | 107 | 0 | 0 | 17 | 124 |
| 9 | 856 | 93 | applied 659/659 | 268 | 0 | 0 | 6 | 274 |
| 10 | 735 | 80 | applied 659/659 | 167 | 0 | 0 | 9 | 176 |
| 11 | 814 | 98 | applied 659/659 | 157 | 0 | 0 | 59 | 216 |
| 12 | 730 | 76 | applied 659/659 | 215 | 0 | 0 | 61 | 276 |
| 13 | 651 | 75 | applied 659/659 | 199 | 0 | 0 | 5 | 204 |
| 14 | 873 | 98 | applied 659/659 | 226 | 0 | 0 | 8 | 234 |
| 15 | 886 | 79 | applied 659/659 | 203 | 0 | 0 | 3 | 206 |
| 16 | 840 | 91 | applied 659/659 | 202 | 0 | 0 | 18 | 220 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2970 | 0 | 0 | 439 | 3409 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 980 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 10, webkit 10, 1 8, 2 9, 3 9, 4 9, 5 9, 6 14, 7 10, 8 9, 9 13, 10 10, 11 14, 12 9, 13 9, 14 14, 15 10, 16 12, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 139 files, weights from run 48583624007 (2026-12-10), docs/tracking/lane-weights.json at evidence 2ae8e4a7c (run 48583624007; 0 of 35 files unread); mean 1022 s, largest 1023 s (+0 %); alone: none; unweighed (median 50 s): none; repeat budget 1023 s; planned/test seconds: 1 1021/595, 2 1022/597, 3 1023/486, 4 1023/559, 5 1021/520, 6 1022/612, 7 1022/588, 8 1022/513, 9 1022/643, 10 1021/532, 11 1022/600, 12 1021/541, 13 1023/452, 14 1022/659, 15 1023/554, 16 1022/608
- Teardown:
  - smoke: [e2e:teardown] deleted 14 user(s) owned by process 48627358307-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48627358307-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48627358307-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 48627358307-local-1
  - 2: [e2e:teardown] deleted 51 user(s) owned by process 48627358307-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 48627358307-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 48627358307-local-4
  - 5: [e2e:teardown] deleted 25 user(s) owned by process 48627358307-local-5
  - 6: [e2e:teardown] deleted 23 user(s) owned by process 48627358307-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 48627358307-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 48627358307-local-8
  - 9: [e2e:teardown] deleted 89 user(s) owned by process 48627358307-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 48627358307-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 48627358307-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 48627358307-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 48627358307-local-13
  - 14: [e2e:teardown] deleted 11 user(s) owned by process 48627358307-local-14
  - 15: [e2e:teardown] deleted 7 user(s) owned by process 48627358307-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 48627358307-local-16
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
RLS on 114 of 114 public tables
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
