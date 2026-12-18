# Local backend proof (non-gating)

- Commit: `1190846a0d3c1474d0f5fd88951df3903601b7ed`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50382863830

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 521 | 78 | applied 692/692 | 67 | 0 | 0 | 21 | 88 |
| email | 182 | 69 | applied 692/692 | 6 | 0 | 0 | 0 | 6 |
| webkit | 842 | 77 | applied 692/692 | 90 | 0 | 0 | 24 | 114 |
| 1 | 838 | 77 | applied 692/692 | 350 | 0 | 0 | 76 | 426 |
| 2 | 764 | 82 | applied 692/692 | 94 | 0 | 0 | 10 | 104 |
| 3 | 747 | 76 | applied 692/692 | 148 | 0 | 0 | 7 | 155 |
| 4 | 893 | 107 | applied 692/692 | 141 | 0 | 0 | 75 | 216 |
| 5 | 827 | 99 | applied 692/692 | 184 | 0 | 0 | 14 | 198 |
| 6 | 822 | 99 | applied 692/692 | 223 | 0 | 0 | 5 | 228 |
| 7 | 693 | 82 | applied 692/692 | 152 | 0 | 0 | 16 | 168 |
| 8 | 865 | 111 | applied 692/692 | 180 | 0 | 0 | 2 | 182 |
| 9 | 723 | 77 | applied 692/692 | 138 | 0 | 0 | 12 | 150 |
| 10 | 679 | 78 | applied 692/692 | 212 | 0 | 0 | 2 | 214 |
| 11 | 709 | 80 | applied 692/692 | 131 | 0 | 0 | 61 | 192 |
| 12 | 789 | 90 | applied 692/692 | 166 | 0 | 0 | 12 | 178 |
| 13 | 895 | 114 | applied 692/692 | 207 | 0 | 0 | 17 | 224 |
| 14 | 708 | 78 | applied 692/692 | 146 | 0 | 0 | 20 | 166 |
| 15 | 791 | 67 | applied 692/692 | 254 | 0 | 0 | 76 | 330 |
| 16 | 657 | 71 | applied 692/692 | 184 | 0 | 0 | 4 | 188 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3073 | 0 | 0 | 454 | 3527 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 13 895 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 8, webkit 9, 1 9, 2 10, 3 9, 4 15, 5 14, 6 14, 7 10, 8 16, 9 9, 10 9, 11 10, 12 12, 13 17, 14 9, 15 8, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 150 files, weights from run 50379165550 (2026-12-18), docs/tracking/branches/lovable/next/lane-weights.json at evidence d6a043476 (run 50379165550; 0 of 53 files unread); mean 1050 s, largest 1051 s (+0 %); alone: none; unweighed (median 44 s): none; repeat budget 1051 s; planned/test seconds: 1 1050/629, 2 1050/573, 3 1050/577, 4 1049/655, 5 1050/611, 6 1050/607, 7 1050/509, 8 1051/629, 9 1050/537, 10 1051/493, 11 1049/523, 12 1050/572, 13 1050/660, 14 1050/525, 15 1050/609, 16 1051/480
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50382863830-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50382863830-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50382863830-local-webkit
  - 1: [e2e:teardown] deleted 55 user(s) owned by process 50382863830-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 50382863830-local-2
  - 3: [e2e:teardown] deleted 11 user(s) owned by process 50382863830-local-3
  - 4: [e2e:teardown] deleted 31 user(s) owned by process 50382863830-local-4
  - 5: [e2e:teardown] deleted 39 user(s) owned by process 50382863830-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 50382863830-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 50382863830-local-7
  - 8: [e2e:teardown] deleted 49 user(s) owned by process 50382863830-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 50382863830-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 50382863830-local-10
  - 11: [e2e:teardown] deleted 35 user(s) owned by process 50382863830-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 50382863830-local-12
  - 13: [e2e:teardown] deleted 33 user(s) owned by process 50382863830-local-13
  - 14: [e2e:teardown] deleted 55 user(s) owned by process 50382863830-local-14
  - 15: [e2e:teardown] deleted 43 user(s) owned by process 50382863830-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 50382863830-local-16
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
RLS on 128 of 128 public tables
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
