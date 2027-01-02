# Local backend proof (non-gating)

- Commit: `06d9cb20f3a3b6c31e4506c7f09bc15ad021e27a`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53249473641

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 609 | 107 | applied 838/838 | 67 | 0 | 0 | 21 | 88 |
| email | 228 | 115 | applied 838/838 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1201 | 136 | applied 838/838 | 91 | 0 | 1 | 24 | 116 |
| 1 | 982 | 103 | applied 838/838 | 176 | 0 | 0 | 74 | 250 |
| 2 | 909 | 109 | applied 838/838 | 132 | 0 | 0 | 12 | 144 |
| 3 | 874 | 106 | applied 838/838 | 261 | 0 | 0 | 69 | 330 |
| 4 | 967 | 128 | applied 838/838 | 140 | 0 | 0 | 60 | 200 |
| 5 | 744 | 107 | applied 838/838 | 210 | 0 | 0 | 14 | 224 |
| 6 | 795 | 105 | applied 838/838 | 204 | 0 | 0 | 34 | 238 |
| 7 | 743 | 85 | applied 838/838 | 165 | 0 | 0 | 15 | 180 |
| 8 | 948 | 138 | applied 838/838 | 182 | 0 | 0 | 6 | 188 |
| 9 | 896 | 117 | applied 838/838 | 257 | 0 | 0 | 17 | 274 |
| 10 | 869 | 86 | applied 838/838 | 188 | 0 | 0 | 9 | 197 |
| 11 | 805 | 104 | applied 838/838 | 275 | 0 | 1 | 2 | 278 |
| 12 | 938 | 112 | applied 838/838 | 220 | 0 | 0 | 48 | 268 |
| 13 | 779 | 90 | applied 838/838 | 177 | 0 | 0 | 31 | 208 |
| 14 | 835 | 110 | applied 838/838 | 160 | 0 | 0 | 26 | 186 |
| 15 | 1097 | 127 | applied 838/838 | 328 | 0 | 0 | 2 | 330 |
| 16 | 1110 | 122 | applied 838/838 | 224 | 0 | 0 | 14 | 238 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3463 | 0 | 2 | 478 | 3943 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1201 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 15, email 17, webkit 21, 1 15, 2 16, 3 15, 4 19, 5 15, 6 15, 7 11, 8 21, 9 17, 10 12, 11 14, 12 16, 13 12, 14 16, 15 19, 16 18, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53246140881 (2027-01-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 0b6128b06 (run 53246140881; 0 of 83 files unread); mean 1207 s, largest 1208 s (+0 %); alone: none; unweighed (median 37 s): none; repeat budget 1208 s; planned/test seconds: 1 1206/770, 2 1207/686, 3 1207/662, 4 1207/701, 5 1207/537, 6 1207/583, 7 1207/554, 8 1208/689, 9 1208/650, 10 1208/680, 11 1207/594, 12 1207/698, 13 1207/581, 14 1207/608, 15 1207/829, 16 1208/726
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53249473641-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53249473641-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53249473641-local-webkit
  - 1: [e2e:teardown] deleted 69 user(s) owned by process 53249473641-local-1
  - 2: [e2e:teardown] deleted 53 user(s) owned by process 53249473641-local-2
  - 3: [e2e:teardown] deleted 25 user(s) owned by process 53249473641-local-3
  - 4: [e2e:teardown] deleted 9 user(s) owned by process 53249473641-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 53249473641-local-5
  - 6: [e2e:teardown] deleted 41 user(s) owned by process 53249473641-local-6
  - 7: [e2e:teardown] deleted 59 user(s) owned by process 53249473641-local-7
  - 8: [e2e:teardown] deleted 97 user(s) owned by process 53249473641-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 53249473641-local-9
  - 10: [e2e:teardown] deleted 59 user(s) owned by process 53249473641-local-10
  - 11: [e2e:teardown] deleted 73 user(s) owned by process 53249473641-local-11
  - 12: [e2e:teardown] deleted 73 user(s) owned by process 53249473641-local-12
  - 13: [e2e:teardown] deleted 75 user(s) owned by process 53249473641-local-13
  - 14: [e2e:teardown] deleted 59 user(s) owned by process 53249473641-local-14
  - 15: [e2e:teardown] deleted 41 user(s) owned by process 53249473641-local-15
  - 16: [e2e:teardown] deleted 25 user(s) owned by process 53249473641-local-16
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
RLS on 202 of 202 public tables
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

## Lane webkit
- sage-cards.spec.ts / Sage cards at 1440, light / SCS-1 heading and card read their tokens (1440, light) / webkit-1280 — Error: page.goto: WebKit encountered an internal error

## Lane 11
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
