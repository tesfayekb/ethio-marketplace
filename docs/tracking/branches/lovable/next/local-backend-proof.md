# Local backend proof (non-gating)

- Commit: `69895fb76bb876be83de3a7779114e831cf9e87f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47462436546

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 554 | 85 | applied 606/606 | 43 | 0 | 0 | 17 | 60 |
| email | 231 | 82 | applied 606/606 | 6 | 0 | 0 | 0 | 6 |
| webkit | 948 | 73 | applied 606/606 | 90 | 0 | 0 | 24 | 114 |
| 1 | 726 | 69 | applied 606/606 | 259 | 0 | 0 | 71 | 330 |
| 2 | 819 | 92 | applied 606/606 | 133 | 0 | 0 | 19 | 152 |
| 3 | 765 | 72 | applied 606/606 | 70 | 0 | 0 | 26 | 96 |
| 4 | 639 | 72 | applied 606/606 | 123 | 0 | 0 | 17 | 140 |
| 5 | 798 | 86 | applied 606/606 | 217 | 0 | 0 | 47 | 264 |
| 6 | 680 | 71 | applied 606/606 | 117 | 0 | 0 | 1 | 118 |
| 7 | 657 | 69 | applied 606/606 | 127 | 0 | 0 | 11 | 138 |
| 8 | 670 | 68 | applied 606/606 | 270 | 0 | 0 | 0 | 270 |
| 9 | 700 | 78 | applied 606/606 | 146 | 0 | 0 | 50 | 196 |
| 10 | 765 | 82 | applied 606/606 | 161 | 0 | 0 | 34 | 195 |
| 11 | 816 | 89 | applied 606/606 | 191 | 0 | 0 | 3 | 194 |
| 12 | 692 | 74 | applied 606/606 | 199 | 0 | 0 | 17 | 216 |
| 13 | 676 | 71 | applied 606/606 | 113 | 0 | 0 | 3 | 116 |
| 14 | 684 | 73 | applied 606/606 | 204 | 0 | 0 | 22 | 226 |
| 15 | 740 | 86 | applied 606/606 | 179 | 0 | 0 | 61 | 240 |
| 16 | 672 | 70 | applied 606/606 | 174 | 0 | 0 | 0 | 174 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2822 | 0 | 0 | 423 | 3245 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 948 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 11, email 11, webkit 9, 1 8, 2 12, 3 8, 4 8, 5 11, 6 8, 7 8, 8 8, 9 10, 10 11, 11 12, 12 9, 13 8, 14 8, 15 11, 16 8, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 135 files, weights from run 47356230758 (2026-12-04), docs/tracking/branches/cursor/stage2-a/lane-weights.json at evidence da9431c92 (run 47356230758; 0 of 25 files unread); mean 922 s, largest 924 s (+0 %); alone: none; unweighed (median 44 s): none; repeat budget 924 s; planned/test seconds: 1 921/533, 2 923/609, 3 921/586, 4 922/470, 5 921/594, 6 924/507, 7 921/461, 8 921/479, 9 923/491, 10 924/556, 11 921/609, 12 924/496, 13 924/485, 14 922/486, 15 921/545, 16 923/475
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47462436546-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47462436546-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47462436546-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47462436546-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 47462436546-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47462436546-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 47462436546-local-4
  - 5: [e2e:teardown] deleted 25 user(s) owned by process 47462436546-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 47462436546-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 47462436546-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 47462436546-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 47462436546-local-9
  - 10: [e2e:teardown] deleted 11 user(s) owned by process 47462436546-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 47462436546-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 47462436546-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47462436546-local-13
  - 14: [e2e:teardown] deleted 5 user(s) owned by process 47462436546-local-14
  - 15: [e2e:teardown] deleted 79 user(s) owned by process 47462436546-local-15
  - 16: [e2e:teardown] deleted 67 user(s) owned by process 47462436546-local-16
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
RLS on 103 of 103 public tables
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
