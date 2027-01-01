# Local backend proof (non-gating)

- Commit: `afb41d0115d8fb060a3a0cc61e727d158c9ad185`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53071781906

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 717 | 135 | applied 831/831 | 67 | 0 | 0 | 21 | 88 |
| email | 240 | 106 | applied 831/831 | 6 | 0 | 0 | 0 | 6 |
| webkit | 867 | 103 | applied 831/831 | 92 | 0 | 0 | 24 | 116 |
| 1 | 1024 | 139 | applied 831/831 | 137 | 2 | 0 | 15 | 154 |
| 2 | 841 | 104 | applied 831/831 | 168 | 0 | 0 | 40 | 208 |
| 3 | 1028 | 126 | applied 831/831 | 255 | 0 | 0 | 74 | 329 |
| 4 | 855 | 94 | applied 831/831 | 134 | 0 | 0 | 12 | 146 |
| 5 | 840 | 104 | applied 831/831 | 190 | 0 | 0 | 12 | 202 |
| 6 | 807 | 103 | applied 831/831 | 235 | 0 | 0 | 41 | 276 |
| 7 | 1006 | 129 | applied 831/831 | 199 | 0 | 0 | 15 | 214 |
| 8 | 842 | 106 | applied 831/831 | 269 | 0 | 1 | 6 | 276 |
| 9 | 882 | 122 | applied 831/831 | 195 | 0 | 0 | 1 | 196 |
| 10 | 844 | 108 | applied 831/831 | 197 | 0 | 0 | 65 | 262 |
| 11 | 761 | 91 | applied 831/831 | 203 | 0 | 0 | 27 | 230 |
| 12 | 812 | 83 | applied 831/831 | 207 | 0 | 0 | 25 | 232 |
| 13 | 831 | 86 | applied 831/831 | 179 | 0 | 0 | 53 | 232 |
| 14 | 900 | 110 | applied 831/831 | 284 | 0 | 0 | 22 | 306 |
| 15 | 1030 | 141 | applied 831/831 | 235 | 0 | 0 | 5 | 240 |
| 16 | 775 | 105 | applied 831/831 | 204 | 0 | 0 | 20 | 224 |
| repeat | 604 | 89 | applied 831/831 | 360 | 0 | 0 | 0 | 360 |
| TOTAL | — | — | — | 3816 | 2 | 1 | 478 | 4297 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 15 1030 s
- Repeat lane (DEC-283): Repeat cost: weights from run 53022290703 (2026-12-31), docs/tracking/branches/lovable/next/lane-weights.json at evidence 4bdabd026 (run 53022290703; 0 of 80 files unread); mean 2.4 s a repeated test, 71.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 6 on both projects; 30 tests selected, 30 repeated; budget 1252 s at 2.4 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 21, email 15, webkit 14, 1 22, 2 15, 3 19, 4 13, 5 14, 6 15, 7 20, 8 15, 9 18, 10 16, 11 13, 12 11, 13 12, 14 16, 15 22, 16 14, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53022290703 (2026-12-31), docs/tracking/branches/lovable/next/lane-weights.json at evidence 4bdabd026 (run 53022290703; 0 of 80 files unread); mean 1250 s, largest 1252 s (+0 %); alone: none; unweighed (median 39 s): none; repeat budget 1252 s; planned/test seconds: 1 1252/765, 2 1250/632, 3 1251/758, 4 1249/652, 5 1249/638, 6 1251/599, 7 1251/742, 8 1251/613, 9 1249/634, 10 1251/622, 11 1251/561, 12 1250/629, 13 1250/632, 14 1250/674, 15 1250/771, 16 1251/565
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53071781906-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53071781906-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53071781906-local-webkit
  - 1: [e2e:teardown] deleted 153 user(s) owned by process 53071781906-local-1
  - 2: [e2e:teardown] deleted 63 user(s) owned by process 53071781906-local-2
  - 3: [e2e:teardown] deleted 17 user(s) owned by process 53071781906-local-3
  - 4: [e2e:teardown] deleted 63 user(s) owned by process 53071781906-local-4
  - 5: [e2e:teardown] deleted 91 user(s) owned by process 53071781906-local-5
  - 6: [e2e:teardown] deleted 45 user(s) owned by process 53071781906-local-6
  - 7: [e2e:teardown] deleted 51 user(s) owned by process 53071781906-local-7
  - 8: [e2e:teardown] deleted 13 user(s) owned by process 53071781906-local-8
  - 9: [e2e:teardown] deleted 37 user(s) owned by process 53071781906-local-9
  - 10: [e2e:teardown] deleted 37 user(s) owned by process 53071781906-local-10
  - 11: [e2e:teardown] deleted 63 user(s) owned by process 53071781906-local-11
  - 12: [e2e:teardown] deleted 31 user(s) owned by process 53071781906-local-12
  - 13: [e2e:teardown] deleted 17 user(s) owned by process 53071781906-local-13
  - 14: [e2e:teardown] deleted 55 user(s) owned by process 53071781906-local-14
  - 15: [e2e:teardown] deleted 9 user(s) owned by process 53071781906-local-15
  - 16: [e2e:teardown] deleted 9 user(s) owned by process 53071781906-local-16
  - repeat: [e2e:teardown] deleted 854 user(s) owned by process 53071781906-local-repeat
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
RLS on 201 of 201 public tables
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
- Step failure:
Step smoke: outcome failure
  
- screening-pipeline.spec.ts / SCREENING PIPELINE — the base (stage 2, part 1) / SCD-10 a seller with an ad held in a market that decides posts nothing at any posting door, writing nothing; with the switch off or the hold released each door acts as before / mobile-360 — Error: [e2e:door] publish: the call failed: postingHeld
- screening-pipeline.spec.ts / SCREENING PIPELINE — the base (stage 2, part 1) / SCD-10 a seller with an ad held in a market that decides posts nothing at any posting door, writing nothing; with the switch off or the hold released each door acts as before / desktop-1280 — Error: [e2e:door] publish: the call failed: postingHeld

## Lane 8
- legal-certify.spec.ts / Legal certification / LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9 / mobile-360 — Test timeout of 60000ms exceeded.

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
