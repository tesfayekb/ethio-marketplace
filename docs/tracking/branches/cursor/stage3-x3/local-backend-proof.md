# Local backend proof (non-gating)

- Commit: `c4801c111ebcad10073b2256789be03b31964438`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52038853071

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 669 | 120 | applied 773/773 | 67 | 0 | 0 | 21 | 88 |
| email | 207 | 78 | applied 773/773 | 6 | 0 | 0 | 0 | 6 |
| webkit | 982 | 95 | applied 773/773 | 90 | 0 | 0 | 24 | 114 |
| 1 | 869 | 113 | applied 773/773 | 142 | 0 | 0 | 54 | 196 |
| 2 | 911 | 124 | applied 773/773 | 143 | 0 | 0 | 9 | 152 |
| 3 | 1068 | 111 | applied 773/773 | 254 | 0 | 0 | 80 | 334 |
| 4 | 784 | 89 | applied 773/773 | 135 | 0 | 0 | 21 | 156 |
| 5 | 726 | 91 | applied 773/773 | 204 | 0 | 0 | 17 | 221 |
| 6 | 887 | 119 | applied 773/773 | 154 | 0 | 0 | 16 | 170 |
| 7 | 751 | 90 | applied 773/773 | 197 | 0 | 0 | 1 | 198 |
| 8 | 966 | 121 | applied 773/773 | 235 | 0 | 0 | 3 | 238 |
| 9 | 928 | 114 | applied 773/773 | 234 | 0 | 0 | 16 | 250 |
| 10 | 734 | 89 | applied 773/773 | 165 | 0 | 0 | 13 | 178 |
| 11 | 1003 | 112 | applied 773/773 | 193 | 0 | 0 | 79 | 272 |
| 12 | 764 | 79 | applied 773/773 | 214 | 0 | 0 | 36 | 250 |
| 13 | 724 | 90 | applied 773/773 | 226 | 0 | 0 | 18 | 244 |
| 14 | 748 | 98 | applied 773/773 | 242 | 0 | 0 | 2 | 244 |
| 15 | 920 | 125 | applied 773/773 | 263 | 0 | 0 | 47 | 310 |
| 16 | 890 | 92 | applied 773/773 | 167 | 0 | 0 | 11 | 178 |
| repeat | 753 | 106 | applied 773/773 | 358 | 2 | 0 | 0 | 360 |
| TOTAL | — | — | — | 3689 | 2 | 0 | 468 | 4159 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 3 1068 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52027489836 (2026-12-26), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence e380dfdd3 (run 52027489836; 0 of 68 files unread); mean 2.6 s a repeated test, 77.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.7 s; Repeat: each 6 on both projects; 30 tests selected, 30 repeated; budget 1149 s at 2.6 s a test; directly changed: 7 of 7 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 18, email 10, webkit 13, 1 16, 2 19, 3 16, 4 12, 5 12, 6 18, 7 12, 8 18, 9 17, 10 12, 11 17, 12 10, 13 12, 14 13, 15 19, 16 12, repeat 15
- Lane plan (DEC-375 b): 16 lanes over 170 files, weights from run 52027489836 (2026-12-26), docs/tracking/branches/cursor/stage3-x3/lane-weights.json at evidence e380dfdd3 (run 52027489836; 0 of 68 files unread); mean 1148 s, largest 1149 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1149 s; planned/test seconds: 1 1148/628, 2 1148/667, 3 1149/840, 4 1148/586, 5 1148/541, 6 1149/633, 7 1149/557, 8 1149/714, 9 1148/695, 10 1148/530, 11 1148/770, 12 1148/579, 13 1148/529, 14 1147/553, 15 1148/678, 16 1148/671
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52038853071-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52038853071-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52038853071-local-webkit
  - 1: [e2e:teardown] deleted 73 user(s) owned by process 52038853071-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 52038853071-local-2
  - 3: [e2e:teardown] deleted 81 user(s) owned by process 52038853071-local-3
  - 4: [e2e:teardown] deleted 11 user(s) owned by process 52038853071-local-4
  - 5: [e2e:teardown] deleted 63 user(s) owned by process 52038853071-local-5
  - 6: [e2e:teardown] deleted 49 user(s) owned by process 52038853071-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 52038853071-local-7
  - 8: [e2e:teardown] deleted 15 user(s) owned by process 52038853071-local-8
  - 9: [e2e:teardown] deleted 57 user(s) owned by process 52038853071-local-9
  - 10: [e2e:teardown] deleted 15 user(s) owned by process 52038853071-local-10
  - 11: [e2e:teardown] deleted 15 user(s) owned by process 52038853071-local-11
  - 12: [e2e:teardown] deleted 83 user(s) owned by process 52038853071-local-12
  - 13: [e2e:teardown] deleted 99 user(s) owned by process 52038853071-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 52038853071-local-14
  - 15: [e2e:teardown] deleted 77 user(s) owned by process 52038853071-local-15
  - 16: [e2e:teardown] deleted 61 user(s) owned by process 52038853071-local-16
  - repeat: [e2e:teardown] deleted 746 user(s) owned by process 52038853071-local-repeat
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
RLS on 188 of 188 public tables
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

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- staff-inbox.spec.ts / STAFF — the desks' cases and the under-18 rule (stage 3, x2) / SIB-3 a signed-out Contact case is unanswerable until its address confirms / desktop-1280 — Error: SIB-3: the link
- staff-inbox.spec.ts / STAFF — the desks' cases and the under-18 rule (stage 3, x2) / SIB-3 a signed-out Contact case is unanswerable until its address confirms / desktop-1280 — Error: SIB-3: the link

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
