# Local backend proof (non-gating)

- Commit: `5ff6d7740a99da98fa76b09c34a5131a93990a47`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52664951577

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 707 | 136 | applied 811/811 | 67 | 0 | 0 | 21 | 88 |
| email | 235 | 102 | applied 811/811 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1178 | 131 | applied 811/811 | 92 | 0 | 0 | 24 | 116 |
| 1 | 925 | 112 | applied 811/811 | 157 | 0 | 0 | 22 | 179 |
| 2 | 877 | 103 | applied 811/811 | 119 | 0 | 0 | 57 | 176 |
| 3 | 1145 | 133 | applied 811/811 | 368 | 0 | 0 | 108 | 476 |
| 4 | 826 | 85 | applied 811/811 | 161 | 0 | 0 | 9 | 170 |
| 5 | 1016 | 135 | applied 811/811 | 196 | 0 | 0 | 12 | 208 |
| 6 | 783 | 86 | applied 811/811 | 184 | 0 | 0 | 0 | 184 |
| 7 | 801 | 102 | applied 811/811 | 202 | 0 | 0 | 2 | 204 |
| 8 | 898 | 115 | applied 811/811 | 131 | 0 | 0 | 13 | 144 |
| 9 | 800 | 101 | applied 811/811 | 292 | 0 | 0 | 52 | 344 |
| 10 | 856 | 112 | applied 811/811 | 129 | 0 | 0 | 25 | 154 |
| 11 | 759 | 102 | applied 811/811 | 232 | 0 | 1 | 1 | 234 |
| 12 | 849 | 112 | applied 811/811 | 220 | 0 | 0 | 4 | 224 |
| 13 | 794 | 101 | applied 811/811 | 181 | 0 | 0 | 9 | 190 |
| 14 | 777 | 104 | applied 811/811 | 267 | 0 | 0 | 7 | 274 |
| 15 | 745 | 110 | applied 811/811 | 172 | 0 | 0 | 44 | 216 |
| 16 | 793 | 103 | applied 811/811 | 258 | 0 | 0 | 68 | 326 |
| repeat | 1271 | 86 | applied 811/811 | 138 | 0 | 0 | 0 | 138 |
| TOTAL | — | — | — | 3572 | 0 | 1 | 478 | 4051 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1271 s
- Repeat lane (DEC-283): Not repeated: e2e/post-wizard-specs.spec.ts (40 tests); Repeat by id: e2e/post-wizard-specs.spec.ts — PW-156 (1 of 41 tests, the ids on lines this push changed); Repeat cost: weights from run 52618820842 (2026-12-29), docs/tracking/lane-weights.json at evidence e262ce75c (run 52618820842; 0 of 75 files unread); mean 14.9 s a repeated test, 343.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 4 test-project measures at the weights' median 3.0 s (e2e/post-wizard-market.spec.ts); Repeat: each 3 on both projects; 63 tests selected, 23 repeated; budget 1219 s at 14.9 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 3 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 21, email 14, webkit 20, 1 17, 2 15, 3 20, 4 11, 5 21, 6 11, 7 14, 8 17, 9 14, 10 16, 11 14, 12 17, 13 14, 14 14, 15 16, 16 14, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52618820842 (2026-12-29), docs/tracking/lane-weights.json at evidence e262ce75c (run 52618820842; 0 of 75 files unread); mean 1217 s, largest 1219 s (+0 %); alone: none; unweighed (median 38 s): post-wizard-market.spec.ts; repeat budget 1219 s; planned/test seconds: 1 1219/690, 2 1217/663, 3 1217/882, 4 1217/637, 5 1217/763, 6 1218/584, 7 1216/603, 8 1217/658, 9 1219/587, 10 1218/621, 11 1217/543, 12 1218/614, 13 1217/584, 14 1217/573, 15 1217/546, 16 1217/587
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52664951577-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52664951577-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52664951577-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 52664951577-local-1
  - 2: [e2e:teardown] deleted 33 user(s) owned by process 52664951577-local-2
  - 3: [e2e:teardown] deleted 73 user(s) owned by process 52664951577-local-3
  - 4: [e2e:teardown] deleted 43 user(s) owned by process 52664951577-local-4
  - 5: [e2e:teardown] deleted 15 user(s) owned by process 52664951577-local-5
  - 6: [e2e:teardown] deleted 21 user(s) owned by process 52664951577-local-6
  - 7: [e2e:teardown] deleted 41 user(s) owned by process 52664951577-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 52664951577-local-8
  - 9: [e2e:teardown] deleted 41 user(s) owned by process 52664951577-local-9
  - 10: [e2e:teardown] deleted 13 user(s) owned by process 52664951577-local-10
  - 11: [e2e:teardown] deleted 111 user(s) owned by process 52664951577-local-11
  - 12: [e2e:teardown] deleted 9 user(s) owned by process 52664951577-local-12
  - 13: [e2e:teardown] deleted 105 user(s) owned by process 52664951577-local-13
  - 14: [e2e:teardown] deleted 19 user(s) owned by process 52664951577-local-14
  - 15: [e2e:teardown] deleted 73 user(s) owned by process 52664951577-local-15
  - 16: [e2e:teardown] deleted 121 user(s) owned by process 52664951577-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52664951577-local-repeat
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
RLS on 198 of 198 public tables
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

## Lane 11
- posting-routes-catalog.spec.ts / POSTING ROUTES — catalogue changes / CMS-6 the examples route answers a market's lines from each leading question / mobile-360 — Error: expect(received).toEqual(expected) // deep equality

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
