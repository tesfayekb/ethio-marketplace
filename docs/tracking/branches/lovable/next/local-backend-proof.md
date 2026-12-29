# Local backend proof (non-gating)

- Commit: `6c3e91a5e556ae8d4c9eb550a13aa5509f05d2aa`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52478424770

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 685 | 128 | applied 808/808 | 67 | 0 | 0 | 21 | 88 |
| email | 210 | 85 | applied 808/808 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1984 | 129 | applied 808/808 | 92 | 0 | 0 | 24 | 116 |
| 1 | 878 | 104 | applied 808/808 | 315 | 0 | 0 | 69 | 384 |
| 2 | 976 | 126 | applied 808/808 | 130 | 0 | 0 | 16 | 146 |
| 3 | 1029 | 117 | applied 808/808 | 145 | 0 | 1 | 10 | 156 |
| 4 | 905 | 127 | applied 808/808 | 152 | 1 | 0 | 21 | 174 |
| 5 | 973 | 134 | applied 808/808 | 198 | 0 | 0 | 38 | 236 |
| 6 | 922 | 126 | applied 808/808 | 139 | 0 | 0 | 18 | 157 |
| 7 | 1030 | 133 | applied 808/808 | 267 | 0 | 0 | 3 | 270 |
| 8 | 943 | 122 | applied 808/808 | 160 | 0 | 0 | 28 | 188 |
| 9 | 810 | 114 | applied 808/808 | 226 | 0 | 0 | 10 | 236 |
| 10 | 800 | 102 | applied 808/808 | 220 | 0 | 0 | 10 | 230 |
| 11 | 937 | 115 | applied 808/808 | 204 | 0 | 0 | 16 | 220 |
| 12 | 785 | 101 | applied 808/808 | 197 | 0 | 0 | 23 | 220 |
| 13 | 797 | 104 | applied 808/808 | 242 | 0 | 0 | 20 | 262 |
| 14 | 795 | 103 | applied 808/808 | 198 | 0 | 0 | 24 | 222 |
| 15 | 804 | 103 | applied 808/808 | 270 | 0 | 0 | 4 | 274 |
| 16 | 725 | 80 | applied 808/808 | 192 | 0 | 0 | 122 | 314 |
| repeat | 996 | 103 | applied 808/808 | 98 | 0 | 0 | 2 | 100 |
| TOTAL | — | — | — | 3518 | 1 | 1 | 479 | 3999 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1984 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52471889616 (2026-12-29), docs/tracking/branches/cursor/stage3-x5/lane-weights.json at evidence 452ea8a89 (run 52471889616; 0 of 74 files unread); mean 16.5 s a repeated test, 412.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.9 s; Repeat: each 2 on both projects; 25 tests selected, 25 repeated; budget 1187 s at 16.5 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 20, email 11, webkit 20, 1 14, 2 19, 3 17, 4 20, 5 20, 6 19, 7 21, 8 19, 9 17, 10 14, 11 17, 12 15, 13 14, 14 14, 15 14, 16 10, repeat 15
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52471889616 (2026-12-29), docs/tracking/branches/cursor/stage3-x5/lane-weights.json at evidence 452ea8a89 (run 52471889616; 0 of 74 files unread); mean 1186 s, largest 1187 s (+0 %); alone: none; unweighed (median 40 s): none; repeat budget 1187 s; planned/test seconds: 1 1186/663, 2 1186/709, 3 1186/770, 4 1186/662, 5 1187/705, 6 1186/664, 7 1186/760, 8 1186/690, 9 1186/580, 10 1186/588, 11 1186/698, 12 1187/571, 13 1186/582, 14 1186/591, 15 1187/605, 16 1185/541
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52478424770-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52478424770-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52478424770-local-webkit
  - 1: [e2e:teardown] deleted 61 user(s) owned by process 52478424770-local-1
  - 2: [e2e:teardown] deleted 47 user(s) owned by process 52478424770-local-2
  - 3: [e2e:teardown] deleted 69 user(s) owned by process 52478424770-local-3
  - 4: [e2e:teardown] deleted 15 user(s) owned by process 52478424770-local-4
  - 5: [e2e:teardown] deleted 105 user(s) owned by process 52478424770-local-5
  - 6: [e2e:teardown] deleted 29 user(s) owned by process 52478424770-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 52478424770-local-7
  - 8: [e2e:teardown] deleted 13 user(s) owned by process 52478424770-local-8
  - 9: [e2e:teardown] deleted 67 user(s) owned by process 52478424770-local-9
  - 10: [e2e:teardown] deleted 65 user(s) owned by process 52478424770-local-10
  - 11: [e2e:teardown] deleted 59 user(s) owned by process 52478424770-local-11
  - 12: [e2e:teardown] deleted 41 user(s) owned by process 52478424770-local-12
  - 13: [e2e:teardown] deleted 35 user(s) owned by process 52478424770-local-13
  - 14: [e2e:teardown] deleted 47 user(s) owned by process 52478424770-local-14
  - 15: [e2e:teardown] deleted 73 user(s) owned by process 52478424770-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 52478424770-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52478424770-local-repeat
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

## Lane 3
- search.spec.ts / SEARCH ROUTE / SRCH-7 an ad is found by its place's names beside its own word; an everyday word and a phrase of its category answer it, and once an ad of the category writes the word that ad alone does / desktop-1280 — Error: expect(received).toMatchObject(expected)

## Lane 4
- Step failure:
Step smoke: outcome failure
  
- failure-crawl-member-account.spec.ts / FAILURE CRAWL — the member's account pages (DEC-459 c) / FCR-35 /legal/accept as member: loads clean and says every failed read / mobile-360 — Error: /legal/accept rpc saved_state (network): the read failed and the screen said nothing (no failure notice)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
