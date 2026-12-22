# Local backend proof (non-gating)

- Commit: `963c400d21e7450d0a2c295da80b750d9f1bd02b`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51051207766

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 567 | 79 | applied 716/716 | 67 | 0 | 0 | 21 | 88 |
| email | 207 | 75 | applied 716/716 | 6 | 0 | 0 | 0 | 6 |
| webkit | 877 | 81 | applied 716/716 | 90 | 0 | 0 | 24 | 114 |
| 1 | 760 | 90 | applied 716/716 | 293 | 0 | 0 | 74 | 367 |
| 2 | 831 | 101 | applied 716/716 | 180 | 0 | 0 | 36 | 216 |
| 3 | 929 | 112 | applied 716/716 | 108 | 0 | 0 | 78 | 186 |
| 4 | 754 | 82 | applied 716/716 | 123 | 0 | 0 | 25 | 148 |
| 5 | 679 | 81 | applied 716/716 | 152 | 0 | 1 | 11 | 164 |
| 6 | 706 | 79 | applied 716/716 | 159 | 0 | 0 | 1 | 160 |
| 7 | 884 | 102 | applied 716/716 | 189 | 0 | 0 | 55 | 244 |
| 8 | 809 | 89 | applied 716/716 | 134 | 0 | 0 | 6 | 140 |
| 9 | 783 | 83 | applied 716/716 | 206 | 0 | 0 | 10 | 216 |
| 10 | 655 | 86 | applied 716/716 | 143 | 0 | 0 | 13 | 156 |
| 11 | 942 | 101 | applied 716/716 | 288 | 0 | 0 | 54 | 342 |
| 12 | 908 | 117 | applied 716/716 | 200 | 0 | 0 | 2 | 202 |
| 13 | 705 | 66 | applied 716/716 | 267 | 0 | 0 | 1 | 268 |
| 14 | 831 | 97 | applied 716/716 | 179 | 0 | 0 | 11 | 190 |
| 15 | 870 | 118 | applied 716/716 | 183 | 0 | 0 | 5 | 188 |
| 16 | 722 | 82 | applied 716/716 | 179 | 0 | 0 | 29 | 208 |
| repeat | 578 | 79 | applied 716/716 | 444 | 0 | 0 | 0 | 444 |
| TOTAL | — | — | — | 3590 | 0 | 1 | 456 | 4047 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 11 942 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51018950273 (2026-12-22), docs/tracking/branches/lovable/next/lane-weights.json at evidence 5c257f800 (run 51018950273; 0 of 59 files unread); mean 2.1 s a repeated test, 77.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 6 on both projects; 37 tests selected, 37 repeated; budget 1071 s at 2.1 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 1 of 1; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 10, email 9, webkit 10, 1 11, 2 14, 3 16, 4 11, 5 10, 6 10, 7 14, 8 12, 9 11, 10 11, 11 14, 12 17, 13 7, 14 13, 15 18, 16 11, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 51018950273 (2026-12-22), docs/tracking/branches/lovable/next/lane-weights.json at evidence 5c257f800 (run 51018950273; 0 of 59 files unread); mean 1070 s, largest 1071 s (+0 %); alone: none; unweighed (median 39 s): none; repeat budget 1071 s; planned/test seconds: 1 1070/574, 2 1070/612, 3 1070/687, 4 1070/544, 5 1070/504, 6 1070/532, 7 1070/659, 8 1071/598, 9 1071/586, 10 1071/470, 11 1071/725, 12 1070/670, 13 1070/534, 14 1070/603, 15 1071/632, 16 1070/538
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51051207766-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51051207766-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51051207766-local-webkit
  - 1: [e2e:teardown] deleted 15 user(s) owned by process 51051207766-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 51051207766-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 51051207766-local-3
  - 4: [e2e:teardown] deleted 65 user(s) owned by process 51051207766-local-4
  - 5: [e2e:teardown] deleted 45 user(s) owned by process 51051207766-local-5
  - 6: [e2e:teardown] deleted 61 user(s) owned by process 51051207766-local-6
  - 7: [e2e:teardown] deleted 43 user(s) owned by process 51051207766-local-7
  - 8: [e2e:teardown] deleted 81 user(s) owned by process 51051207766-local-8
  - 9: [e2e:teardown] deleted 43 user(s) owned by process 51051207766-local-9
  - 10: [e2e:teardown] deleted 15 user(s) owned by process 51051207766-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 51051207766-local-11
  - 12: [e2e:teardown] deleted 19 user(s) owned by process 51051207766-local-12
  - 13: [e2e:teardown] deleted 49 user(s) owned by process 51051207766-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 51051207766-local-14
  - 15: [e2e:teardown] deleted 57 user(s) owned by process 51051207766-local-15
  - 16: [e2e:teardown] deleted 7 user(s) owned by process 51051207766-local-16
  - repeat: [e2e:teardown] deleted 938 user(s) owned by process 51051207766-local-repeat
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

## Lane 5
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
