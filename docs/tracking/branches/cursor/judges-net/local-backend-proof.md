# Local backend proof (non-gating)

- Commit: `8b4ab40339a6ff214a1df2e615bdbe6a35c7d23b`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52789726431

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 549 | 85 | applied 821/821 | 67 | 0 | 0 | 21 | 88 |
| email | 232 | 89 | applied 821/821 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1126 | 124 | applied 821/821 | 92 | 0 | 0 | 24 | 116 |
| 1 | 930 | 108 | applied 821/821 | 266 | 0 | 1 | 85 | 352 |
| 2 | 828 | 86 | applied 821/821 | 198 | 0 | 0 | 16 | 214 |
| 3 | 1006 | 130 | applied 821/821 | 140 | 0 | 0 | 30 | 170 |
| 4 | 804 | 83 | applied 821/821 | 159 | 0 | 0 | 15 | 174 |
| 5 | 777 | 103 | applied 821/821 | 209 | 0 | 0 | 9 | 218 |
| 6 | 842 | 102 | applied 821/821 | 181 | 0 | 0 | 5 | 186 |
| 7 | 945 | 123 | applied 821/821 | 201 | 0 | 0 | 5 | 206 |
| 8 | 844 | 104 | applied 821/821 | 231 | 0 | 0 | 7 | 238 |
| 9 | 963 | 133 | applied 821/821 | 182 | 0 | 0 | 16 | 198 |
| 10 | 1038 | 132 | applied 821/821 | 221 | 0 | 1 | 16 | 238 |
| 11 | 765 | 87 | applied 821/821 | 214 | 0 | 0 | 18 | 232 |
| 12 | 796 | 103 | applied 821/821 | 250 | 0 | 0 | 162 | 412 |
| 13 | 892 | 114 | applied 821/821 | 181 | 0 | 0 | 7 | 188 |
| 14 | 839 | 84 | applied 821/821 | 291 | 0 | 0 | 5 | 296 |
| 15 | 1004 | 133 | applied 821/821 | 189 | 0 | 0 | 19 | 208 |
| 16 | 807 | 103 | applied 821/821 | 171 | 0 | 0 | 18 | 189 |
| repeat | 1002 | 103 | applied 821/821 | 216 | 0 | 0 | 8 | 224 |
| TOTAL | — | — | — | 3665 | 0 | 2 | 486 | 4153 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1126 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52784058946 (2026-12-30), docs/tracking/branches/cursor/judges-net/lane-weights.json at evidence 57b3ad7c2 (run 52784058946; 0 of 78 files unread); mean 8.4 s a repeated test, 470.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 2 on both projects; 56 tests selected, 56 repeated; budget 1272 s at 8.4 s a test; directly changed: 4 of 4 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 12, webkit 19, 1 16, 2 11, 3 20, 4 11, 5 14, 6 14, 7 19, 8 15, 9 21, 10 20, 11 12, 12 14, 13 17, 14 11, 15 20, 16 14, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52784058946 (2026-12-30), docs/tracking/branches/cursor/judges-net/lane-weights.json at evidence 57b3ad7c2 (run 52784058946; 0 of 78 files unread); mean 1270 s, largest 1272 s (+0 %); alone: none; unweighed (median 43 s): none; repeat budget 1272 s; planned/test seconds: 1 1271/687, 2 1268/631, 3 1272/754, 4 1268/610, 5 1268/572, 6 1270/623, 7 1269/692, 8 1270/612, 9 1272/698, 10 1269/783, 11 1268/557, 12 1269/590, 13 1268/644, 14 1269/639, 15 1272/734, 16 1270/582
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52789726431-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52789726431-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52789726431-local-webkit
  - 1: [e2e:teardown] deleted 11 user(s) owned by process 52789726431-local-1
  - 2: [e2e:teardown] deleted 5 user(s) owned by process 52789726431-local-2
  - 3: [e2e:teardown] deleted 15 user(s) owned by process 52789726431-local-3
  - 4: [e2e:teardown] deleted 87 user(s) owned by process 52789726431-local-4
  - 5: [e2e:teardown] deleted 43 user(s) owned by process 52789726431-local-5
  - 6: [e2e:teardown] deleted 37 user(s) owned by process 52789726431-local-6
  - 7: [e2e:teardown] deleted 99 user(s) owned by process 52789726431-local-7
  - 8: [e2e:teardown] deleted 33 user(s) owned by process 52789726431-local-8
  - 9: [e2e:teardown] deleted 23 user(s) owned by process 52789726431-local-9
  - 10: [e2e:teardown] deleted 41 user(s) owned by process 52789726431-local-10
  - 11: [e2e:teardown] deleted 109 user(s) owned by process 52789726431-local-11
  - 12: [e2e:teardown] deleted 69 user(s) owned by process 52789726431-local-12
  - 13: [e2e:teardown] deleted 19 user(s) owned by process 52789726431-local-13
  - 14: [e2e:teardown] deleted 127 user(s) owned by process 52789726431-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 52789726431-local-15
  - 16: [e2e:teardown] deleted 7 user(s) owned by process 52789726431-local-16
  - repeat: [e2e:teardown] deleted 6 user(s) owned by process 52789726431-local-repeat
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
- posting-routes-catalog.spec.ts / POSTING ROUTES — catalogue changes / CMS-6 the examples route answers a market's lines from each leading question / desktop-1280 — Error: expect(received).toEqual(expected) // deep equality

## Lane 10
- phone-frame.spec.ts / width walk (C2g.4) / admin categories at every width / desktop-1280 — Test timeout of 60000ms exceeded.

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
