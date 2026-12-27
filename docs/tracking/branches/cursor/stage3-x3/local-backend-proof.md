# Local backend proof (non-gating)

- Commit: `8c097e6a2afd9149f801c64780151d80e53f719f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52027489836

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 566 | 80 | applied 773/773 | 67 | 0 | 0 | 21 | 88 |
| email | 224 | 90 | applied 773/773 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1186 | 163 | applied 773/773 | 90 | 0 | 0 | 24 | 114 |
| 1 | 766 | 89 | applied 773/773 | 281 | 0 | 0 | 74 | 355 |
| 2 | 829 | 110 | applied 773/773 | 153 | 0 | 0 | 11 | 164 |
| 3 | 1074 | 115 | applied 773/773 | 180 | 0 | 0 | 60 | 240 |
| 4 | 804 | 142 | applied 773/773 | 102 | 0 | 0 | 24 | 126 |
| 5 | 947 | 106 | applied 773/773 | 256 | 0 | 0 | 38 | 294 |
| 6 | 880 | 93 | applied 773/773 | 164 | 0 | 0 | 16 | 180 |
| 7 | 719 | 72 | applied 773/773 | 225 | 0 | 0 | 5 | 230 |
| 8 | 906 | 98 | applied 773/773 | 190 | 0 | 0 | 4 | 194 |
| 9 | 825 | 99 | applied 773/773 | 157 | 0 | 0 | 37 | 194 |
| 10 | 957 | 113 | applied 773/773 | 159 | 0 | 0 | 23 | 182 |
| 11 | 844 | 92 | applied 773/773 | 218 | 0 | 0 | 18 | 236 |
| 12 | 821 | 90 | applied 773/773 | 261 | 0 | 0 | 9 | 270 |
| 13 | 712 | 89 | applied 773/773 | 181 | 0 | 0 | 11 | 192 |
| 14 | 952 | 113 | applied 773/773 | 172 | 0 | 0 | 2 | 174 |
| 15 | 825 | 92 | applied 773/773 | 246 | 0 | 0 | 22 | 268 |
| 16 | 824 | 91 | applied 773/773 | 223 | 0 | 0 | 69 | 292 |
| repeat | 556 | 78 | applied 773/773 | 360 | 0 | 0 | 0 | 360 |
| TOTAL | — | — | — | 3691 | 0 | 0 | 468 | 4159 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1186 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51996494612 (2026-12-26), docs/tracking/branches/lovable/next/lane-weights.json at evidence a15fde8f7 (run 51996494612; 0 of 67 files unread); mean 3.4 s a repeated test, 101.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 22 test-project measures at the weights' median 2.9 s (e2e/help-page.spec.ts, e2e/records-hold.spec.ts, e2e/site-channels.spec.ts, e2e/telegram-deny.spec.ts, e2e/telegram-link.spec.ts); Repeat: each 6 on both projects; 30 tests selected, 30 repeated; budget 1125 s at 3.4 s a test; directly changed: 7 of 7 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 10, email 12, webkit 27, 1 12, 2 16, 3 17, 4 23, 5 15, 6 13, 7 9, 8 14, 9 14, 10 16, 11 13, 12 12, 13 12, 14 17, 15 12, 16 12, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 170 files, weights from run 51996494612 (2026-12-26), docs/tracking/branches/lovable/next/lane-weights.json at evidence a15fde8f7 (run 51996494612; 0 of 67 files unread); mean 1124 s, largest 1125 s (+0 %); alone: none; unweighed (median 36 s): help-page.spec.ts, records-hold.spec.ts, site-channels.spec.ts, telegram-deny.spec.ts, telegram-link.spec.ts; repeat budget 1125 s; planned/test seconds: 1 1123/588, 2 1123/602, 3 1123/733, 4 1123/557, 5 1124/705, 6 1124/667, 7 1123/542, 8 1123/678, 9 1123/595, 10 1124/715, 11 1123/622, 12 1124/610, 13 1125/516, 14 1124/718, 15 1123/615, 16 1124/619
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52027489836-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52027489836-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52027489836-local-webkit
  - 1: [e2e:teardown] deleted 47 user(s) owned by process 52027489836-local-1
  - 2: [e2e:teardown] deleted 77 user(s) owned by process 52027489836-local-2
  - 3: [e2e:teardown] deleted 47 user(s) owned by process 52027489836-local-3
  - 4: [e2e:teardown] deleted 19 user(s) owned by process 52027489836-local-4
  - 5: [e2e:teardown] deleted 81 user(s) owned by process 52027489836-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 52027489836-local-6
  - 7: [e2e:teardown] deleted 89 user(s) owned by process 52027489836-local-7
  - 8: [e2e:teardown] deleted 31 user(s) owned by process 52027489836-local-8
  - 9: [e2e:teardown] deleted 41 user(s) owned by process 52027489836-local-9
  - 10: [e2e:teardown] deleted 37 user(s) owned by process 52027489836-local-10
  - 11: [e2e:teardown] deleted 25 user(s) owned by process 52027489836-local-11
  - 12: [e2e:teardown] deleted 51 user(s) owned by process 52027489836-local-12
  - 13: [e2e:teardown] deleted 25 user(s) owned by process 52027489836-local-13
  - 14: [e2e:teardown] deleted 13 user(s) owned by process 52027489836-local-14
  - 15: [e2e:teardown] deleted 107 user(s) owned by process 52027489836-local-15
  - 16: [e2e:teardown] deleted 23 user(s) owned by process 52027489836-local-16
  - repeat: [e2e:teardown] deleted 746 user(s) owned by process 52027489836-local-repeat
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
