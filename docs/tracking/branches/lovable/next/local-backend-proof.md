# Local backend proof (non-gating)

- Commit: `a536443916634af26f566fc8eb69e6067bb5acb1`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51631698464

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 665 | 117 | applied 731/731 | 67 | 0 | 0 | 21 | 88 |
| email | 236 | 86 | applied 731/731 | 6 | 0 | 0 | 0 | 6 |
| webkit | 994 | 90 | applied 731/731 | 90 | 0 | 0 | 24 | 114 |
| 1 | 730 | 69 | applied 731/731 | 304 | 0 | 0 | 112 | 416 |
| 2 | 768 | 84 | applied 731/731 | 106 | 0 | 0 | 22 | 128 |
| 3 | 730 | 77 | applied 731/731 | 142 | 0 | 0 | 18 | 160 |
| 4 | 757 | 90 | applied 731/731 | 116 | 0 | 0 | 26 | 142 |
| 5 | 743 | 85 | applied 731/731 | 214 | 0 | 0 | 2 | 216 |
| 6 | 725 | 81 | applied 731/731 | 140 | 0 | 0 | 4 | 144 |
| 7 | 801 | 94 | applied 731/731 | 220 | 0 | 0 | 6 | 226 |
| 8 | 764 | 82 | applied 731/731 | 124 | 0 | 0 | 20 | 144 |
| 9 | 765 | 84 | applied 731/731 | 201 | 0 | 0 | 93 | 294 |
| 10 | 929 | 104 | applied 731/731 | 273 | 0 | 0 | 51 | 324 |
| 11 | 898 | 100 | applied 731/731 | 219 | 0 | 0 | 23 | 242 |
| 12 | 948 | 101 | applied 731/731 | 193 | 0 | 0 | 5 | 198 |
| 13 | 761 | 73 | applied 731/731 | 182 | 0 | 0 | 10 | 192 |
| 14 | 760 | 83 | applied 731/731 | 193 | 0 | 0 | 7 | 200 |
| 15 | 799 | 92 | applied 731/731 | 152 | 0 | 0 | 10 | 162 |
| 16 | 743 | 84 | applied 731/731 | 229 | 0 | 0 | 2 | 231 |
| repeat | 1965 | 100 | applied 731/731 | 138 | 0 | 0 | 2 | 140 |
| TOTAL | — | — | — | 3309 | 0 | 0 | 458 | 3767 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1965 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-attributes-library.spec.ts (21 tests); Not repeated: e2e/find.spec.ts (12 tests); Repeat cost: weights from run 51608874583 (2026-12-24), docs/tracking/branches/lovable/next/lane-weights.json at evidence 08ea6318e (run 51608874583; 0 of 61 files unread); mean 16.2 s a repeated test, 568.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 2 on both projects; 68 tests selected, 35 repeated; budget 1138 s at 16.2 s a test; directly changed: 2 of 4 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 17, email 11, webkit 12, 1 8, 2 11, 3 10, 4 12, 5 11, 6 10, 7 13, 8 11, 9 11, 10 15, 11 14, 12 14, 13 9, 14 10, 15 12, 16 11, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 155 files, weights from run 51608874583 (2026-12-24), docs/tracking/branches/lovable/next/lane-weights.json at evidence 08ea6318e (run 51608874583; 0 of 61 files unread); mean 1137 s, largest 1138 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1138 s; planned/test seconds: 1 1138/554, 2 1136/569, 3 1137/550, 4 1138/559, 5 1136/542, 6 1137/536, 7 1136/582, 8 1137/570, 9 1138/561, 10 1136/692, 11 1138/681, 12 1136/727, 13 1136/579, 14 1138/564, 15 1137/594, 16 1137/547
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51631698464-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51631698464-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51631698464-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 51631698464-local-1
  - 2: [e2e:teardown] deleted 17 user(s) owned by process 51631698464-local-2
  - 3: [e2e:teardown] deleted 35 user(s) owned by process 51631698464-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 51631698464-local-4
  - 5: [e2e:teardown] deleted 127 user(s) owned by process 51631698464-local-5
  - 6: [e2e:teardown] deleted 15 user(s) owned by process 51631698464-local-6
  - 7: [e2e:teardown] deleted 65 user(s) owned by process 51631698464-local-7
  - 8: [e2e:teardown] deleted 19 user(s) owned by process 51631698464-local-8
  - 9: [e2e:teardown] deleted 43 user(s) owned by process 51631698464-local-9
  - 10: [e2e:teardown] deleted 17 user(s) owned by process 51631698464-local-10
  - 11: [e2e:teardown] deleted 31 user(s) owned by process 51631698464-local-11
  - 12: [e2e:teardown] deleted 17 user(s) owned by process 51631698464-local-12
  - 13: [e2e:teardown] deleted 21 user(s) owned by process 51631698464-local-13
  - 14: [e2e:teardown] deleted 97 user(s) owned by process 51631698464-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 51631698464-local-15
  - 16: [e2e:teardown] deleted 17 user(s) owned by process 51631698464-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51631698464-local-repeat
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
RLS on 143 of 143 public tables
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
