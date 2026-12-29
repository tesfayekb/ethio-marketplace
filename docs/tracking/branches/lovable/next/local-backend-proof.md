# Local backend proof (non-gating)

- Commit: `5672a4d1efeb4640de808bd4c1236196d170249d`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52571321540

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 718 | 136 | applied 811/811 | 67 | 0 | 0 | 21 | 88 |
| email | 277 | 132 | applied 811/811 | 6 | 0 | 0 | 0 | 6 |
| webkit | 934 | 108 | applied 811/811 | 92 | 0 | 0 | 24 | 116 |
| 1 | 932 | 107 | applied 811/811 | 278 | 1 | 0 | 71 | 350 |
| 2 | 941 | 116 | applied 811/811 | 167 | 0 | 0 | 89 | 256 |
| 3 | 831 | 102 | applied 811/811 | 201 | 0 | 0 | 27 | 228 |
| 4 | 802 | 105 | applied 811/811 | 140 | 0 | 0 | 16 | 156 |
| 5 | 934 | 138 | applied 811/811 | 152 | 0 | 0 | 5 | 157 |
| 6 | 879 | 121 | applied 811/811 | 112 | 0 | 0 | 24 | 136 |
| 7 | 934 | 111 | applied 811/811 | 215 | 0 | 0 | 41 | 256 |
| 8 | 757 | 88 | applied 811/811 | 192 | 0 | 0 | 20 | 212 |
| 9 | 811 | 102 | applied 811/811 | 250 | 0 | 0 | 2 | 252 |
| 10 | 776 | 103 | applied 811/811 | 256 | 0 | 0 | 2 | 258 |
| 11 | 836 | 93 | applied 811/811 | 302 | 0 | 0 | 6 | 308 |
| 12 | 1059 | 132 | applied 811/811 | 248 | 0 | 0 | 70 | 318 |
| 13 | 914 | 135 | applied 811/811 | 170 | 0 | 0 | 22 | 192 |
| 14 | 918 | 110 | applied 811/811 | 234 | 0 | 0 | 0 | 234 |
| 15 | 952 | 108 | applied 811/811 | 203 | 0 | 0 | 29 | 232 |
| 16 | 963 | 130 | applied 811/811 | 145 | 0 | 0 | 9 | 154 |
| repeat | 734 | 109 | applied 811/811 | 180 | 0 | 0 | 0 | 180 |
| TOTAL | — | — | — | 3610 | 1 | 0 | 478 | 4089 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 12 1059 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52563864507 (2026-12-29), docs/tracking/branches/cursor/stage3-x6/lane-weights.json at evidence bf4298f20 (run 52563864507; 0 of 75 files unread); mean 8.2 s a repeated test, 122.4 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 6 on both projects; 15 tests selected, 15 repeated; budget 1213 s at 8.2 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 21, email 20, webkit 15, 1 15, 2 17, 3 14, 4 15, 5 21, 6 18, 7 16, 8 12, 9 14, 10 14, 11 13, 12 20, 13 21, 14 16, 15 16, 16 20, repeat 16
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52563864507 (2026-12-29), docs/tracking/branches/cursor/stage3-x6/lane-weights.json at evidence bf4298f20 (run 52563864507; 0 of 75 files unread); mean 1213 s, largest 1213 s (+0 %); alone: none; unweighed (median 38 s): none; repeat budget 1213 s; planned/test seconds: 1 1213/705, 2 1212/680, 3 1212/632, 4 1212/594, 5 1213/670, 6 1213/632, 7 1213/683, 8 1213/565, 9 1212/590, 10 1212/564, 11 1212/634, 12 1213/799, 13 1213/655, 14 1213/678, 15 1213/723, 16 1213/708
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52571321540-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52571321540-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52571321540-local-webkit
  - 1: [e2e:teardown] deleted 41 user(s) owned by process 52571321540-local-1
  - 2: [e2e:teardown] deleted 9 user(s) owned by process 52571321540-local-2
  - 3: [e2e:teardown] deleted 55 user(s) owned by process 52571321540-local-3
  - 4: [e2e:teardown] deleted 73 user(s) owned by process 52571321540-local-4
  - 5: [e2e:teardown] deleted 39 user(s) owned by process 52571321540-local-5
  - 6: [e2e:teardown] deleted 19 user(s) owned by process 52571321540-local-6
  - 7: [e2e:teardown] deleted 15 user(s) owned by process 52571321540-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 52571321540-local-8
  - 9: [e2e:teardown] deleted 57 user(s) owned by process 52571321540-local-9
  - 10: [e2e:teardown] deleted 13 user(s) owned by process 52571321540-local-10
  - 11: [e2e:teardown] deleted 101 user(s) owned by process 52571321540-local-11
  - 12: [e2e:teardown] deleted 97 user(s) owned by process 52571321540-local-12
  - 13: [e2e:teardown] deleted 41 user(s) owned by process 52571321540-local-13
  - 14: [e2e:teardown] deleted 117 user(s) owned by process 52571321540-local-14
  - 15: [e2e:teardown] deleted 45 user(s) owned by process 52571321540-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 52571321540-local-16
  - repeat: [e2e:teardown] deleted 14 user(s) owned by process 52571321540-local-repeat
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

## Lane 1
- Step failure:
Step smoke: outcome failure
  
- shell.spec.ts / HM-3 the strip mirrors the menu's level; its back item returns it one level up / mobile-360 — Error: expect(received).toBeGreaterThan(expected)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
