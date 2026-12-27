# Local backend proof (non-gating)

- Commit: `82901083188ade066fde3db2c356999748c4b8c9`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52036910986

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 579 | 99 | applied 758/758 | 67 | 0 | 0 | 21 | 88 |
| email | 245 | 96 | applied 758/758 | 6 | 0 | 0 | 0 | 6 |
| webkit | 839 | 89 | applied 758/758 | 90 | 0 | 0 | 24 | 114 |
| 1 | 746 | 88 | applied 758/758 | 148 | 0 | 0 | 54 | 202 |
| 2 | 888 | 124 | applied 758/758 | 139 | 0 | 0 | 9 | 148 |
| 3 | 1062 | 113 | applied 758/758 | 255 | 0 | 0 | 83 | 338 |
| 4 | 1111 | 112 | applied 758/758 | 144 | 0 | 0 | 20 | 164 |
| 5 | 727 | 74 | applied 758/758 | 185 | 0 | 1 | 17 | 203 |
| 6 | 700 | 86 | applied 758/758 | 153 | 0 | 0 | 13 | 166 |
| 7 | 883 | 92 | applied 758/758 | 196 | 0 | 0 | 2 | 198 |
| 8 | 793 | 91 | applied 758/758 | 239 | 0 | 0 | 3 | 242 |
| 9 | 660 | 69 | applied 758/758 | 206 | 0 | 0 | 16 | 222 |
| 10 | 752 | 104 | applied 758/758 | 167 | 0 | 0 | 13 | 180 |
| 11 | 764 | 82 | applied 758/758 | 195 | 0 | 0 | 79 | 274 |
| 12 | 989 | 114 | applied 758/758 | 208 | 0 | 0 | 36 | 244 |
| 13 | 797 | 94 | applied 758/758 | 228 | 0 | 0 | 18 | 246 |
| 14 | 888 | 101 | applied 758/758 | 242 | 0 | 0 | 2 | 244 |
| 15 | 901 | 122 | applied 758/758 | 274 | 0 | 0 | 46 | 320 |
| 16 | 761 | 72 | applied 758/758 | 166 | 0 | 0 | 12 | 178 |
| repeat | 586 | 112 | applied 758/758 | 204 | 0 | 0 | 0 | 204 |
| TOTAL | — | — | — | 3512 | 0 | 1 | 468 | 3981 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 4 1111 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52027489836 (2026-12-26), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence bc9a3ba8c (run 52027489836; 0 of 68 files unread); mean 3.8 s a repeated test, 64.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.7 s; Repeat: each 6 on both projects; 17 tests selected, 17 repeated; budget 1148 s at 3.8 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 14, email 13, webkit 11, 1 11, 2 19, 3 16, 4 16, 5 9, 6 11, 7 12, 8 12, 9 8, 10 14, 11 11, 12 17, 13 13, 14 14, 15 18, 16 9, repeat 16
- Lane plan (DEC-375 b): 16 lanes over 165 files, weights from run 52027489836 (2026-12-26), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence bc9a3ba8c (run 52027489836; 0 of 68 files unread); mean 1147 s, largest 1148 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1148 s; planned/test seconds: 1 1147/556, 2 1147/641, 3 1148/829, 4 1147/707, 5 1147/544, 6 1147/513, 7 1147/668, 8 1148/590, 9 1146/494, 10 1147/536, 11 1147/581, 12 1146/743, 13 1147/586, 14 1146/662, 15 1146/663, 16 1146/594
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52036910986-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52036910986-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52036910986-local-webkit
  - 1: [e2e:teardown] deleted 73 user(s) owned by process 52036910986-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 52036910986-local-2
  - 3: [e2e:teardown] deleted 79 user(s) owned by process 52036910986-local-3
  - 4: [e2e:teardown] deleted 11 user(s) owned by process 52036910986-local-4
  - 5: [e2e:teardown] deleted 71 user(s) owned by process 52036910986-local-5
  - 6: [e2e:teardown] deleted 41 user(s) owned by process 52036910986-local-6
  - 7: [e2e:teardown] deleted 9 user(s) owned by process 52036910986-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 52036910986-local-8
  - 9: [e2e:teardown] deleted 53 user(s) owned by process 52036910986-local-9
  - 10: [e2e:teardown] deleted 15 user(s) owned by process 52036910986-local-10
  - 11: [e2e:teardown] deleted 43 user(s) owned by process 52036910986-local-11
  - 12: [e2e:teardown] deleted 83 user(s) owned by process 52036910986-local-12
  - 13: [e2e:teardown] deleted 63 user(s) owned by process 52036910986-local-13
  - 14: [e2e:teardown] deleted 9 user(s) owned by process 52036910986-local-14
  - 15: [e2e:teardown] deleted 47 user(s) owned by process 52036910986-local-15
  - 16: [e2e:teardown] deleted 59 user(s) owned by process 52036910986-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52036910986-local-repeat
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

## Lane 5
- my-listings-screening.spec.ts / MY LISTINGS — the seller's screening result, the appeal and the reasons page (stage 2, part C) / SSD-5 /why-refused for a visitor draws its title, the rules then the fixes, each answered code with its two lines and no severe code, at 360, 768 and 1280 in English and Amharic / mobile-360 — Error: SSD-5 en 360: e2e_rule_fjjr1k

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
