# Local backend proof (non-gating)

- Commit: `02d669dd30184f7302a26af016b2582c192b820a`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51996494612

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 539 | 91 | applied 758/758 | 67 | 0 | 0 | 21 | 88 |
| email | 238 | 106 | applied 758/758 | 6 | 0 | 0 | 0 | 6 |
| webkit | 844 | 77 | applied 758/758 | 90 | 0 | 0 | 24 | 114 |
| 1 | 877 | 95 | applied 758/758 | 280 | 0 | 1 | 83 | 364 |
| 2 | 853 | 104 | applied 758/758 | 114 | 0 | 0 | 64 | 178 |
| 3 | 832 | 92 | applied 758/758 | 196 | 0 | 0 | 78 | 274 |
| 4 | 859 | 118 | applied 758/758 | 158 | 0 | 0 | 26 | 184 |
| 5 | 755 | 101 | applied 758/758 | 196 | 0 | 0 | 30 | 226 |
| 6 | 747 | 89 | applied 758/758 | 203 | 0 | 0 | 9 | 212 |
| 7 | 771 | 70 | applied 758/758 | 168 | 0 | 0 | 28 | 196 |
| 8 | 801 | 90 | applied 758/758 | 275 | 0 | 0 | 25 | 300 |
| 9 | 738 | 92 | applied 758/758 | 167 | 0 | 0 | 5 | 172 |
| 10 | 775 | 90 | applied 758/758 | 204 | 0 | 0 | 43 | 247 |
| 11 | 749 | 71 | applied 758/758 | 215 | 0 | 0 | 5 | 220 |
| 12 | 789 | 90 | applied 758/758 | 213 | 0 | 0 | 9 | 222 |
| 13 | 821 | 92 | applied 758/758 | 251 | 0 | 0 | 5 | 256 |
| 14 | 898 | 113 | applied 758/758 | 147 | 0 | 0 | 3 | 150 |
| 15 | 861 | 102 | applied 758/758 | 165 | 0 | 0 | 3 | 168 |
| 16 | 711 | 69 | applied 758/758 | 189 | 0 | 0 | 7 | 196 |
| repeat | 494 | 110 | applied 758/758 | 180 | 0 | 0 | 0 | 180 |
| TOTAL | — | — | — | 3484 | 0 | 1 | 468 | 3953 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 14 898 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51971669384 (2026-12-26), docs/tracking/branches/lovable/next/lane-weights.json at evidence 0125a9786 (run 51971669384; 0 of 67 files unread); mean 1.2 s a repeated test, 18.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 6 on both projects; 15 tests selected, 15 repeated; budget 1159 s at 1.2 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 15, webkit 10, 1 13, 2 15, 3 12, 4 18, 5 14, 6 12, 7 9, 8 12, 9 12, 10 12, 11 9, 12 12, 13 13, 14 16, 15 14, 16 8, repeat 16
- Lane plan (DEC-375 b): 16 lanes over 165 files, weights from run 51971669384 (2026-12-26), docs/tracking/branches/lovable/next/lane-weights.json at evidence 0125a9786 (run 51971669384; 0 of 67 files unread); mean 1158 s, largest 1159 s (+0 %); alone: none; unweighed (median 38 s): none; repeat budget 1159 s; planned/test seconds: 1 1158/645, 2 1158/613, 3 1157/617, 4 1157/625, 5 1157/541, 6 1158/539, 7 1159/603, 8 1158/598, 9 1157/568, 10 1157/566, 11 1157/576, 12 1158/584, 13 1157/604, 14 1157/663, 15 1159/622, 16 1157/546
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51996494612-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51996494612-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51996494612-local-webkit
  - 1: [e2e:teardown] deleted 17 user(s) owned by process 51996494612-local-1
  - 2: [e2e:teardown] deleted 55 user(s) owned by process 51996494612-local-2
  - 3: [e2e:teardown] deleted 13 user(s) owned by process 51996494612-local-3
  - 4: [e2e:teardown] deleted 35 user(s) owned by process 51996494612-local-4
  - 5: [e2e:teardown] deleted 63 user(s) owned by process 51996494612-local-5
  - 6: [e2e:teardown] deleted 49 user(s) owned by process 51996494612-local-6
  - 7: [e2e:teardown] deleted 57 user(s) owned by process 51996494612-local-7
  - 8: [e2e:teardown] deleted 47 user(s) owned by process 51996494612-local-8
  - 9: [e2e:teardown] deleted 31 user(s) owned by process 51996494612-local-9
  - 10: [e2e:teardown] deleted 13 user(s) owned by process 51996494612-local-10
  - 11: [e2e:teardown] deleted 17 user(s) owned by process 51996494612-local-11
  - 12: [e2e:teardown] deleted 27 user(s) owned by process 51996494612-local-12
  - 13: [e2e:teardown] deleted 85 user(s) owned by process 51996494612-local-13
  - 14: [e2e:teardown] deleted 67 user(s) owned by process 51996494612-local-14
  - 15: [e2e:teardown] deleted 47 user(s) owned by process 51996494612-local-15
  - 16: [e2e:teardown] deleted 43 user(s) owned by process 51996494612-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51996494612-local-repeat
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

## Lane 1
- shell.spec.ts / mobile chrome / RM-1 a tap on the strip opens the menu; the row under the finger opens the category / mobile-360 — Error: expect(page).toHaveURL(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
