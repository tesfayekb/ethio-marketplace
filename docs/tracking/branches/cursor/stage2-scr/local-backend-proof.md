# Local backend proof (non-gating)

- Commit: `d69ba343907336b68ab4f6af788079a07d3b1180`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51793108433

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 630 | 107 | applied 751/751 | 67 | 0 | 0 | 21 | 88 |
| email | 222 | 86 | applied 751/751 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1155 | 108 | applied 751/751 | 90 | 0 | 0 | 24 | 114 |
| 1 | 809 | 79 | applied 751/751 | 239 | 0 | 0 | 69 | 308 |
| 2 | 748 | 88 | applied 751/751 | 133 | 0 | 0 | 59 | 192 |
| 3 | 732 | 87 | applied 751/751 | 151 | 0 | 0 | 67 | 218 |
| 4 | 859 | 95 | applied 751/751 | 288 | 0 | 0 | 32 | 320 |
| 5 | 741 | 85 | applied 751/751 | 122 | 0 | 0 | 55 | 177 |
| 6 | 700 | 84 | applied 751/751 | 179 | 0 | 0 | 1 | 180 |
| 7 | 827 | 87 | applied 751/751 | 140 | 0 | 0 | 32 | 172 |
| 8 | 761 | 91 | applied 751/751 | 206 | 0 | 0 | 4 | 210 |
| 9 | 730 | 85 | applied 751/751 | 169 | 0 | 0 | 19 | 188 |
| 10 | 780 | 91 | applied 751/751 | 161 | 0 | 0 | 9 | 170 |
| 11 | 777 | 86 | applied 751/751 | 221 | 0 | 0 | 29 | 250 |
| 12 | 870 | 90 | applied 751/751 | 279 | 0 | 0 | 1 | 280 |
| 13 | 709 | 69 | applied 751/751 | 161 | 0 | 0 | 7 | 168 |
| 14 | 898 | 89 | applied 751/751 | 241 | 0 | 0 | 3 | 244 |
| 15 | 738 | 86 | applied 751/751 | 178 | 0 | 0 | 6 | 184 |
| 16 | 780 | 87 | applied 751/751 | 202 | 0 | 0 | 18 | 220 |
| repeat | 1125 | 92 | applied 751/751 | 158 | 0 | 0 | 2 | 160 |
| TOTAL | — | — | — | 3391 | 0 | 0 | 458 | 3849 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1155 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-translations-governance.spec.ts (17 tests); Repeat by id: e2e/admin-translations-governance.spec.ts — TR-51 (1 of 18 tests, the ids on lines this push changed); Repeat cost: weights from run 51769483640 (2026-12-25), docs/tracking/branches/lovable/next/lane-weights.json at evidence f1ed14147 (run 51769483640; 0 of 63 files unread); mean 13.4 s a repeated test, 536.3 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 16 test-project measures at the weights' median 3.1 s (e2e/admin-ai-providers.spec.ts, e2e/seller-profile.spec.ts); Repeat: each 2 on both projects; 57 tests selected, 40 repeated; budget 1112 s at 13.4 s a test; directly changed: 4 of 4 repeated; importers of a changed helper: 1 of 1; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 15, email 11, webkit 16, 1 10, 2 11, 3 11, 4 13, 5 11, 6 11, 7 12, 8 13, 9 11, 10 12, 11 11, 12 12, 13 8, 14 12, 15 11, 16 11, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 161 files, weights from run 51769483640 (2026-12-25), docs/tracking/branches/lovable/next/lane-weights.json at evidence f1ed14147 (run 51769483640; 0 of 63 files unread); mean 1112 s, largest 1112 s (+0 %); alone: none; unweighed (median 38 s): admin-ai-providers.spec.ts, seller-profile.spec.ts; repeat budget 1112 s; planned/test seconds: 1 1112/620, 2 1112/569, 3 1112/528, 4 1112/644, 5 1112/554, 6 1112/512, 7 1111/613, 8 1112/560, 9 1112/553, 10 1112/573, 11 1112/573, 12 1112/632, 13 1112/543, 14 1112/685, 15 1112/529, 16 1112/574
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51793108433-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51793108433-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51793108433-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 51793108433-local-1
  - 2: [e2e:teardown] deleted 83 user(s) owned by process 51793108433-local-2
  - 3: [e2e:teardown] deleted 35 user(s) owned by process 51793108433-local-3
  - 4: [e2e:teardown] deleted 77 user(s) owned by process 51793108433-local-4
  - 5: [e2e:teardown] deleted 51 user(s) owned by process 51793108433-local-5
  - 6: [e2e:teardown] deleted 55 user(s) owned by process 51793108433-local-6
  - 7: [e2e:teardown] deleted 57 user(s) owned by process 51793108433-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 51793108433-local-8
  - 9: [e2e:teardown] deleted 59 user(s) owned by process 51793108433-local-9
  - 10: [e2e:teardown] deleted 29 user(s) owned by process 51793108433-local-10
  - 11: [e2e:teardown] deleted 35 user(s) owned by process 51793108433-local-11
  - 12: [e2e:teardown] deleted 93 user(s) owned by process 51793108433-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 51793108433-local-13
  - 14: [e2e:teardown] deleted 43 user(s) owned by process 51793108433-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 51793108433-local-15
  - 16: [e2e:teardown] deleted 11 user(s) owned by process 51793108433-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51793108433-local-repeat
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
RLS on 168 of 168 public tables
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
