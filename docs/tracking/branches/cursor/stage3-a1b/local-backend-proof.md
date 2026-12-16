# Local backend proof (non-gating)

- Commit: `e17f1d49d5fed77861dd16cb9055bf0286ec9a17`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49834837662

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 548 | 77 | applied 682/682 | 67 | 0 | 0 | 21 | 88 |
| email | 247 | 101 | applied 682/682 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1008 | 75 | applied 682/682 | 90 | 0 | 0 | 24 | 114 |
| 1 | 841 | 82 | applied 682/682 | 277 | 0 | 0 | 69 | 346 |
| 2 | 689 | 76 | applied 682/682 | 125 | 0 | 0 | 8 | 133 |
| 3 | 739 | 78 | applied 682/682 | 148 | 0 | 0 | 48 | 196 |
| 4 | 710 | 76 | applied 682/682 | 194 | 0 | 0 | 8 | 202 |
| 5 | 720 | 78 | applied 682/682 | 218 | 0 | 0 | 24 | 242 |
| 6 | 688 | 80 | applied 682/682 | 176 | 0 | 0 | 58 | 234 |
| 7 | 785 | 84 | applied 682/682 | 134 | 0 | 0 | 0 | 134 |
| 8 | 829 | 93 | applied 682/682 | 184 | 0 | 0 | 36 | 220 |
| 9 | 706 | 78 | applied 682/682 | 140 | 0 | 0 | 24 | 164 |
| 10 | 1143 | 65 | applied 682/682 | 171 | 0 | 0 | 23 | 194 |
| 11 | 904 | 99 | applied 682/682 | 212 | 0 | 0 | 28 | 240 |
| 12 | 876 | 106 | applied 682/682 | 178 | 0 | 0 | 8 | 186 |
| 13 | 836 | 83 | applied 682/682 | 151 | 0 | 0 | 9 | 160 |
| 14 | 886 | 90 | applied 682/682 | 188 | 0 | 0 | 12 | 200 |
| 15 | 845 | 93 | applied 682/682 | 174 | 0 | 0 | 4 | 178 |
| 16 | 729 | 79 | applied 682/682 | 210 | 0 | 0 | 46 | 256 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3043 | 0 | 0 | 450 | 3493 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 10 1143 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 14, webkit 9, 1 10, 2 9, 3 9, 4 9, 5 9, 6 10, 7 11, 8 13, 9 9, 10 7, 11 14, 12 15, 13 11, 14 12, 15 13, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 148 files, weights from run 49779839986 (2026-12-16), docs/tracking/branches/cursor/stage2-j1629/lane-weights.json at evidence 14862e847 (run 49779839986; 0 of 49 files unread); mean 1010 s, largest 1010 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1010 s; planned/test seconds: 1 1010/635, 2 1010/494, 3 1010/544, 4 1010/524, 5 1010/523, 6 1010/491, 7 1010/578, 8 1010/626, 9 1009/517, 10 1009/511, 11 1010/684, 12 1009/647, 13 1010/621, 14 1010/658, 15 1010/630, 16 1009/528
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49834837662-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49834837662-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49834837662-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 49834837662-local-1
  - 2: [e2e:teardown] deleted 53 user(s) owned by process 49834837662-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 49834837662-local-3
  - 4: [e2e:teardown] deleted 57 user(s) owned by process 49834837662-local-4
  - 5: [e2e:teardown] deleted 17 user(s) owned by process 49834837662-local-5
  - 6: [e2e:teardown] deleted 35 user(s) owned by process 49834837662-local-6
  - 7: [e2e:teardown] deleted 83 user(s) owned by process 49834837662-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 49834837662-local-8
  - 9: [e2e:teardown] deleted 21 user(s) owned by process 49834837662-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 49834837662-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 49834837662-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 49834837662-local-12
  - 13: [e2e:teardown] deleted 21 user(s) owned by process 49834837662-local-13
  - 14: [e2e:teardown] deleted 27 user(s) owned by process 49834837662-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 49834837662-local-15
  - 16: [e2e:teardown] deleted 25 user(s) owned by process 49834837662-local-16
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
