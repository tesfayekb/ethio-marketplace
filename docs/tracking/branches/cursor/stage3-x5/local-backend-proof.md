# Local backend proof (non-gating)

- Commit: `3e545d811d65551f27734ddf547c409dd946c2e3`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52471889616

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 518 | 81 | applied 811/811 | 67 | 0 | 0 | 21 | 88 |
| email | 227 | 103 | applied 811/811 | 6 | 0 | 0 | 0 | 6 |
| webkit | 950 | 104 | applied 811/811 | 92 | 0 | 0 | 24 | 116 |
| 1 | 1081 | 143 | applied 811/811 | 312 | 0 | 0 | 90 | 402 |
| 2 | 840 | 87 | applied 811/811 | 175 | 0 | 0 | 25 | 200 |
| 3 | 865 | 118 | applied 811/811 | 165 | 0 | 0 | 13 | 178 |
| 4 | 988 | 138 | applied 811/811 | 103 | 0 | 0 | 37 | 140 |
| 5 | 796 | 107 | applied 811/811 | 183 | 0 | 0 | 9 | 192 |
| 6 | 946 | 138 | applied 811/811 | 172 | 0 | 0 | 2 | 174 |
| 7 | 836 | 102 | applied 811/811 | 167 | 0 | 0 | 9 | 176 |
| 8 | 802 | 103 | applied 811/811 | 142 | 0 | 0 | 68 | 210 |
| 9 | 883 | 135 | applied 811/811 | 169 | 0 | 0 | 63 | 232 |
| 10 | 779 | 90 | applied 811/811 | 280 | 0 | 0 | 0 | 280 |
| 11 | 894 | 108 | applied 811/811 | 319 | 0 | 0 | 3 | 322 |
| 12 | 784 | 103 | applied 811/811 | 181 | 0 | 0 | 25 | 206 |
| 13 | 865 | 108 | applied 811/811 | 181 | 0 | 0 | 5 | 186 |
| 14 | 846 | 84 | applied 811/811 | 251 | 0 | 0 | 41 | 292 |
| 15 | 1010 | 133 | applied 811/811 | 209 | 0 | 1 | 30 | 240 |
| 16 | 906 | 107 | applied 811/811 | 245 | 0 | 0 | 12 | 257 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3419 | 0 | 1 | 477 | 3897 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 1081 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 11, email 14, webkit 14, 1 22, 2 12, 3 17, 4 21, 5 15, 6 22, 7 14, 8 14, 9 21, 10 12, 11 16, 12 14, 13 16, 14 11, 15 20, 16 16, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52438446397 (2026-12-29), docs/tracking/branches/cursor/wider-market-files/lane-weights.json at evidence 972a3b8ba (run 52438446397; 0 of 73 files unread); mean 1186 s, largest 1188 s (+0 %); alone: none; unweighed (median 36 s): none; repeat budget 1188 s; planned/test seconds: 1 1185/816, 2 1187/654, 3 1187/637, 4 1186/718, 5 1186/562, 6 1186/689, 7 1187/613, 8 1186/584, 9 1186/622, 10 1186/584, 11 1186/671, 12 1186/577, 13 1188/625, 14 1186/658, 15 1186/753, 16 1186/678
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52471889616-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52471889616-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52471889616-local-webkit
  - 1: [e2e:teardown] deleted 27 user(s) owned by process 52471889616-local-1
  - 2: [e2e:teardown] deleted 123 user(s) owned by process 52471889616-local-2
  - 3: [e2e:teardown] deleted 15 user(s) owned by process 52471889616-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 52471889616-local-4
  - 5: [e2e:teardown] deleted 59 user(s) owned by process 52471889616-local-5
  - 6: [e2e:teardown] deleted 19 user(s) owned by process 52471889616-local-6
  - 7: [e2e:teardown] deleted 57 user(s) owned by process 52471889616-local-7
  - 8: [e2e:teardown] deleted 59 user(s) owned by process 52471889616-local-8
  - 9: [e2e:teardown] deleted 37 user(s) owned by process 52471889616-local-9
  - 10: [e2e:teardown] deleted 71 user(s) owned by process 52471889616-local-10
  - 11: [e2e:teardown] deleted 49 user(s) owned by process 52471889616-local-11
  - 12: [e2e:teardown] deleted 57 user(s) owned by process 52471889616-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 52471889616-local-13
  - 14: [e2e:teardown] deleted 97 user(s) owned by process 52471889616-local-14
  - 15: [e2e:teardown] deleted 17 user(s) owned by process 52471889616-local-15
  - 16: [e2e:teardown] deleted 31 user(s) owned by process 52471889616-local-16
  - repeat: not found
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

## Lane 15
- search.spec.ts / SEARCH ROUTE / SRCH-7 an ad is found by its place's names beside its own word; an everyday word and a phrase of its category answer it, and once an ad of the category writes the word that ad alone does / desktop-1280 — Error: expect(received).toMatchObject(expected)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
