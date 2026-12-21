# Local backend proof (non-gating)

- Commit: `e6a86175ab98ea6d1ad0b8b3ecaefdf92d4adbe0`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50722285333

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 593 | 85 | applied 704/704 | 67 | 0 | 0 | 21 | 88 |
| email | 194 | 70 | applied 704/704 | 6 | 0 | 0 | 0 | 6 |
| webkit | 954 | 80 | applied 704/704 | 90 | 0 | 0 | 24 | 114 |
| 1 | 924 | 100 | applied 704/704 | 256 | 0 | 0 | 94 | 350 |
| 2 | 693 | 80 | applied 704/704 | 99 | 0 | 0 | 19 | 118 |
| 3 | 868 | 104 | applied 704/704 | 213 | 0 | 0 | 27 | 240 |
| 4 | 867 | 102 | applied 704/704 | 143 | 0 | 0 | 25 | 168 |
| 5 | 646 | 77 | applied 704/704 | 193 | 0 | 0 | 57 | 250 |
| 6 | 727 | 75 | applied 704/704 | 200 | 0 | 0 | 8 | 208 |
| 7 | 821 | 85 | applied 704/704 | 169 | 0 | 0 | 69 | 238 |
| 8 | 714 | 79 | applied 704/704 | 186 | 0 | 0 | 13 | 199 |
| 9 | 883 | 104 | applied 704/704 | 132 | 0 | 0 | 8 | 140 |
| 10 | 664 | 78 | applied 704/704 | 178 | 0 | 0 | 6 | 184 |
| 11 | 708 | 80 | applied 704/704 | 193 | 0 | 0 | 3 | 196 |
| 12 | 759 | 81 | applied 704/704 | 191 | 0 | 0 | 3 | 194 |
| 13 | 701 | 78 | applied 704/704 | 185 | 0 | 0 | 13 | 198 |
| 14 | 804 | 95 | applied 704/704 | 226 | 0 | 0 | 0 | 226 |
| 15 | 719 | 80 | applied 704/704 | 238 | 0 | 0 | 48 | 286 |
| 16 | 828 | 97 | applied 704/704 | 148 | 0 | 0 | 16 | 164 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3113 | 0 | 0 | 454 | 3567 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 954 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 11, email 8, webkit 10, 1 14, 2 10, 3 15, 4 14, 5 9, 6 10, 7 11, 8 9, 9 15, 10 10, 11 10, 12 10, 13 10, 14 13, 15 9, 16 13, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50697458360 (2026-12-21), docs/tracking/branches/cursor/stage2-1642/lane-weights.json at evidence 4c6c8d453 (run 50697458360; 0 of 56 files unread); mean 1093 s, largest 1094 s (+0 %); alone: none; unweighed (median 41 s): none; repeat budget 1094 s; planned/test seconds: 1 1094/697, 2 1092/513, 3 1094/636, 4 1094/649, 5 1093/454, 6 1094/545, 7 1093/618, 8 1094/523, 9 1094/635, 10 1094/485, 11 1093/512, 12 1093/566, 13 1094/508, 14 1093/597, 15 1093/529, 16 1094/611
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50722285333-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50722285333-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50722285333-local-webkit
  - 1: [e2e:teardown] deleted 45 user(s) owned by process 50722285333-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 50722285333-local-2
  - 3: [e2e:teardown] deleted 43 user(s) owned by process 50722285333-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 50722285333-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 50722285333-local-5
  - 6: [e2e:teardown] deleted 17 user(s) owned by process 50722285333-local-6
  - 7: [e2e:teardown] deleted 19 user(s) owned by process 50722285333-local-7
  - 8: [e2e:teardown] deleted 15 user(s) owned by process 50722285333-local-8
  - 9: [e2e:teardown] deleted 41 user(s) owned by process 50722285333-local-9
  - 10: [e2e:teardown] deleted 21 user(s) owned by process 50722285333-local-10
  - 11: [e2e:teardown] deleted 13 user(s) owned by process 50722285333-local-11
  - 12: [e2e:teardown] deleted 83 user(s) owned by process 50722285333-local-12
  - 13: [e2e:teardown] deleted 33 user(s) owned by process 50722285333-local-13
  - 14: [e2e:teardown] deleted 77 user(s) owned by process 50722285333-local-14
  - 15: [e2e:teardown] deleted 33 user(s) owned by process 50722285333-local-15
  - 16: [e2e:teardown] deleted 47 user(s) owned by process 50722285333-local-16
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
RLS on 136 of 136 public tables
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
