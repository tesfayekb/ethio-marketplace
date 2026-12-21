# Local backend proof (non-gating)

- Commit: `6a78a0a80a0220be7a34b22f8542c71ea290ff55`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50826509883

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 622 | 86 | applied 704/704 | 67 | 0 | 0 | 21 | 88 |
| email | 267 | 107 | applied 704/704 | 6 | 0 | 0 | 0 | 6 |
| webkit | 907 | 78 | applied 704/704 | 90 | 0 | 0 | 24 | 114 |
| 1 | 825 | 81 | applied 704/704 | 311 | 0 | 0 | 107 | 418 |
| 2 | 961 | 112 | applied 704/704 | 144 | 0 | 0 | 46 | 190 |
| 3 | 765 | 87 | applied 704/704 | 170 | 0 | 0 | 14 | 184 |
| 4 | 632 | 69 | applied 704/704 | 155 | 0 | 0 | 15 | 170 |
| 5 | 832 | 71 | applied 704/704 | 114 | 0 | 0 | 10 | 124 |
| 6 | 777 | 93 | applied 704/704 | 248 | 0 | 0 | 14 | 262 |
| 7 | 911 | 111 | applied 704/704 | 189 | 0 | 0 | 5 | 194 |
| 8 | 788 | 92 | applied 704/704 | 163 | 0 | 0 | 57 | 220 |
| 9 | 817 | 100 | applied 704/704 | 135 | 0 | 0 | 23 | 158 |
| 10 | 726 | 80 | applied 704/704 | 92 | 0 | 0 | 20 | 112 |
| 11 | 699 | 78 | applied 704/704 | 223 | 0 | 0 | 11 | 234 |
| 12 | 811 | 82 | applied 704/704 | 275 | 0 | 0 | 1 | 276 |
| 13 | 767 | 80 | applied 704/704 | 174 | 0 | 0 | 5 | 179 |
| 14 | 857 | 101 | applied 704/704 | 166 | 0 | 0 | 64 | 230 |
| 15 | 793 | 91 | applied 704/704 | 129 | 0 | 0 | 17 | 146 |
| 16 | 857 | 81 | applied 704/704 | 264 | 0 | 0 | 2 | 266 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3115 | 0 | 0 | 456 | 3571 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 2 961 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 11, email 15, webkit 10, 1 10, 2 16, 3 11, 4 8, 5 8, 6 13, 7 16, 8 12, 9 14, 10 9, 11 9, 12 10, 13 10, 14 14, 15 12, 16 10, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50773503155 (2026-12-21), docs/tracking/branches/lovable/next/lane-weights.json at evidence 60d12e596 (run 50773503155; 0 of 57 files unread); mean 1095 s, largest 1097 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1097 s; planned/test seconds: 1 1094/630, 2 1095/717, 3 1096/583, 4 1097/459, 5 1095/569, 6 1095/563, 7 1094/670, 8 1095/570, 9 1095/590, 10 1097/536, 11 1095/507, 12 1095/622, 13 1097/562, 14 1095/640, 15 1095/577, 16 1095/665
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50826509883-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50826509883-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50826509883-local-webkit
  - 1: [e2e:teardown] deleted 69 user(s) owned by process 50826509883-local-1
  - 2: [e2e:teardown] deleted 25 user(s) owned by process 50826509883-local-2
  - 3: [e2e:teardown] deleted 19 user(s) owned by process 50826509883-local-3
  - 4: [e2e:teardown] deleted 23 user(s) owned by process 50826509883-local-4
  - 5: [e2e:teardown] deleted 37 user(s) owned by process 50826509883-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 50826509883-local-6
  - 7: [e2e:teardown] deleted 47 user(s) owned by process 50826509883-local-7
  - 8: [e2e:teardown] deleted 21 user(s) owned by process 50826509883-local-8
  - 9: [e2e:teardown] deleted 37 user(s) owned by process 50826509883-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 50826509883-local-10
  - 11: [e2e:teardown] deleted 47 user(s) owned by process 50826509883-local-11
  - 12: [e2e:teardown] deleted 71 user(s) owned by process 50826509883-local-12
  - 13: [e2e:teardown] deleted 19 user(s) owned by process 50826509883-local-13
  - 14: [e2e:teardown] deleted 47 user(s) owned by process 50826509883-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 50826509883-local-15
  - 16: [e2e:teardown] deleted 27 user(s) owned by process 50826509883-local-16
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
