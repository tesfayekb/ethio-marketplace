# Local backend proof (non-gating)

- Commit: `22cf1899d035a2691e2e77a620a8450c6c89b8d8`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51911554799

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 644 | 103 | applied 755/755 | 67 | 0 | 0 | 21 | 88 |
| email | 210 | 87 | applied 755/755 | 6 | 0 | 0 | 0 | 6 |
| webkit | 867 | 89 | applied 755/755 | 90 | 0 | 0 | 24 | 114 |
| 1 | 698 | 69 | applied 755/755 | 147 | 0 | 0 | 15 | 162 |
| 2 | 882 | 90 | applied 755/755 | 286 | 0 | 0 | 74 | 360 |
| 3 | 905 | 111 | applied 755/755 | 133 | 0 | 0 | 15 | 148 |
| 4 | 797 | 97 | applied 755/755 | 122 | 0 | 0 | 42 | 164 |
| 5 | 679 | 74 | applied 755/755 | 201 | 0 | 0 | 1 | 202 |
| 6 | 657 | 88 | applied 755/755 | 197 | 0 | 0 | 17 | 214 |
| 7 | 797 | 88 | applied 755/755 | 161 | 0 | 0 | 8 | 169 |
| 8 | 744 | 89 | applied 755/755 | 143 | 0 | 0 | 11 | 154 |
| 9 | 713 | 88 | applied 755/755 | 253 | 0 | 0 | 109 | 362 |
| 10 | 907 | 111 | applied 755/755 | 172 | 0 | 0 | 10 | 182 |
| 11 | 859 | 91 | applied 755/755 | 234 | 0 | 0 | 12 | 246 |
| 12 | 707 | 88 | applied 755/755 | 232 | 0 | 0 | 8 | 240 |
| 13 | 851 | 97 | applied 755/755 | 225 | 0 | 0 | 17 | 242 |
| 14 | 890 | 105 | applied 755/755 | 205 | 0 | 0 | 1 | 206 |
| 15 | 873 | 94 | applied 755/755 | 180 | 0 | 0 | 50 | 230 |
| 16 | 793 | 100 | applied 755/755 | 213 | 0 | 0 | 33 | 246 |
| repeat | 311 | 71 | applied 755/755 | 48 | 0 | 0 | 0 | 48 |
| TOTAL | — | — | — | 3315 | 0 | 0 | 468 | 3783 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 10 907 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51904091976 (2026-12-26), docs/tracking/branches/cursor/s5-t/lane-weights.json at evidence 03641eed3 (run 51904091976; 0 of 66 files unread); mean 6.3 s a repeated test, 25.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.9 s; Repeat: each 6 on both projects; 4 tests selected, 4 repeated; budget 1106 s at 6.3 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 15, email 11, webkit 11, 1 8, 2 12, 3 16, 4 13, 5 9, 6 11, 7 12, 8 11, 9 11, 10 16, 11 12, 12 11, 13 13, 14 15, 15 13, 16 14, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 162 files, weights from run 51904091976 (2026-12-26), docs/tracking/branches/cursor/s5-t/lane-weights.json at evidence 03641eed3 (run 51904091976; 0 of 66 files unread); mean 1104 s, largest 1106 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1106 s; planned/test seconds: 1 1104/534, 2 1106/677, 3 1104/672, 4 1106/584, 5 1104/498, 6 1103/477, 7 1103/599, 8 1105/546, 9 1104/530, 10 1104/677, 11 1103/635, 12 1104/511, 13 1106/622, 14 1106/649, 15 1103/650, 16 1103/577
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51911554799-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51911554799-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51911554799-local-webkit
  - 1: [e2e:teardown] deleted 55 user(s) owned by process 51911554799-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 51911554799-local-2
  - 3: [e2e:teardown] deleted 53 user(s) owned by process 51911554799-local-3
  - 4: [e2e:teardown] deleted 21 user(s) owned by process 51911554799-local-4
  - 5: [e2e:teardown] deleted 33 user(s) owned by process 51911554799-local-5
  - 6: [e2e:teardown] deleted 33 user(s) owned by process 51911554799-local-6
  - 7: [e2e:teardown] deleted 39 user(s) owned by process 51911554799-local-7
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 51911554799-local-8
  - 9: [e2e:teardown] deleted 73 user(s) owned by process 51911554799-local-9
  - 10: [e2e:teardown] deleted 73 user(s) owned by process 51911554799-local-10
  - 11: [e2e:teardown] deleted 69 user(s) owned by process 51911554799-local-11
  - 12: [e2e:teardown] deleted 29 user(s) owned by process 51911554799-local-12
  - 13: [e2e:teardown] deleted 95 user(s) owned by process 51911554799-local-13
  - 14: [e2e:teardown] deleted 17 user(s) owned by process 51911554799-local-14
  - 15: [e2e:teardown] deleted 45 user(s) owned by process 51911554799-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 51911554799-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51911554799-local-repeat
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
RLS on 177 of 177 public tables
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
