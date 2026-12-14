# Local backend proof (non-gating)

- Commit: `a751a355bc06048c84e9315db700d5de7b358b76`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49197905186

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 501 | 63 | applied 675/675 | 67 | 0 | 0 | 21 | 88 |
| email | 213 | 77 | applied 675/675 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1153 | 100 | applied 675/675 | 90 | 0 | 0 | 24 | 114 |
| 1 | 792 | 65 | applied 675/675 | 282 | 0 | 0 | 72 | 354 |
| 2 | 824 | 100 | applied 675/675 | 117 | 0 | 0 | 19 | 136 |
| 3 | 747 | 80 | applied 675/675 | 115 | 0 | 0 | 31 | 146 |
| 4 | 658 | 76 | applied 675/675 | 131 | 0 | 0 | 21 | 152 |
| 5 | 678 | 76 | applied 675/675 | 240 | 0 | 0 | 72 | 312 |
| 6 | 677 | 76 | applied 675/675 | 181 | 0 | 0 | 39 | 220 |
| 7 | 689 | 63 | applied 675/675 | 170 | 0 | 0 | 0 | 170 |
| 8 | 763 | 78 | applied 675/675 | 169 | 0 | 0 | 7 | 176 |
| 9 | 634 | 77 | applied 675/675 | 170 | 0 | 0 | 2 | 172 |
| 10 | 742 | 81 | applied 675/675 | 203 | 0 | 0 | 11 | 214 |
| 11 | 784 | 88 | applied 675/675 | 200 | 0 | 0 | 2 | 202 |
| 12 | 799 | 92 | applied 675/675 | 168 | 0 | 0 | 6 | 174 |
| 13 | 714 | 75 | applied 675/675 | 113 | 0 | 0 | 70 | 183 |
| 14 | 657 | 76 | applied 675/675 | 181 | 0 | 0 | 43 | 224 |
| 15 | 1000 | 101 | applied 675/675 | 235 | 1 | 0 | 4 | 240 |
| 16 | 745 | 78 | applied 675/675 | 189 | 0 | 0 | 5 | 194 |
| repeat | 758 | 98 | applied 675/675 | 270 | 0 | 0 | 6 | 276 |
| TOTAL | — | — | — | 3297 | 1 | 0 | 455 | 3753 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1153 s
- Repeat lane (DEC-283): Repeat cost: weights from run 49193582568 (2026-12-14), docs/tracking/branches/cursor/stage2-b15/lane-weights.json at evidence a05765944 (run 49193582568; 0 of 45 files unread); mean 2.4 s a repeated test, 56.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.9 s; Repeat: each 6 on both projects; 23 tests selected, 23 repeated; budget 1012 s at 2.4 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 9, webkit 14, 1 7, 2 14, 3 10, 4 9, 5 9, 6 9, 7 7, 8 10, 9 9, 10 10, 11 12, 12 13, 13 9, 14 9, 15 14, 16 9, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49193582568 (2026-12-14), docs/tracking/branches/cursor/stage2-b15/lane-weights.json at evidence a05765944 (run 49193582568; 0 of 45 files unread); mean 1011 s, largest 1012 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1012 s; planned/test seconds: 1 1010/618, 2 1011/601, 3 1012/540, 4 1011/490, 5 1011/485, 6 1011/503, 7 1010/529, 8 1010/568, 9 1011/448, 10 1012/539, 11 1011/574, 12 1011/605, 13 1011/539, 14 1011/490, 15 1011/779, 16 1011/555
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49197905186-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49197905186-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49197905186-local-webkit
  - 1: [e2e:teardown] deleted 57 user(s) owned by process 49197905186-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 49197905186-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 49197905186-local-3
  - 4: [e2e:teardown] deleted 19 user(s) owned by process 49197905186-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 49197905186-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 49197905186-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 49197905186-local-7
  - 8: [e2e:teardown] deleted 89 user(s) owned by process 49197905186-local-8
  - 9: [e2e:teardown] deleted 25 user(s) owned by process 49197905186-local-9
  - 10: [e2e:teardown] deleted 35 user(s) owned by process 49197905186-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 49197905186-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 49197905186-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 49197905186-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 49197905186-local-14
  - 15: [e2e:teardown] deleted 13 user(s) owned by process 49197905186-local-15
  - 16: [e2e:teardown] deleted 29 user(s) owned by process 49197905186-local-16
  - repeat: [e2e:teardown] deleted 14 user(s) owned by process 49197905186-local-repeat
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

## Lane 15
- Step failure:
Step smoke: outcome failure
  
- admin-services.spec.ts / AI AND SAFETY — the Stage 2 screens at their real doors / ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer / desktop-1280 — Error: expect(locator).toHaveText(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
