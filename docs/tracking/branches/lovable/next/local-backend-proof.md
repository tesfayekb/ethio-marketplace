# Local backend proof (non-gating)

- Commit: `8ffb520d5ac2be2cdbd23d6bd82f96e1988b3533`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53174948871

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 684 | 127 | applied 838/838 | 67 | 0 | 0 | 21 | 88 |
| email | 283 | 134 | applied 838/838 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1149 | 141 | applied 838/838 | 92 | 0 | 0 | 24 | 116 |
| 1 | 858 | 91 | applied 838/838 | 109 | 0 | 0 | 25 | 134 |
| 2 | 987 | 127 | applied 838/838 | 295 | 0 | 0 | 84 | 379 |
| 3 | 921 | 115 | applied 838/838 | 118 | 0 | 0 | 72 | 190 |
| 4 | 790 | 111 | applied 838/838 | 172 | 0 | 0 | 14 | 186 |
| 5 | 854 | 111 | applied 838/838 | 218 | 0 | 0 | 12 | 230 |
| 6 | 785 | 119 | applied 838/838 | 127 | 0 | 0 | 7 | 134 |
| 7 | 769 | 83 | applied 838/838 | 152 | 0 | 0 | 10 | 162 |
| 8 | 901 | 109 | applied 838/838 | 265 | 0 | 1 | 40 | 306 |
| 9 | 812 | 88 | applied 838/838 | 242 | 0 | 0 | 74 | 316 |
| 10 | 912 | 110 | applied 838/838 | 216 | 0 | 0 | 0 | 216 |
| 11 | 1014 | 116 | applied 838/838 | 268 | 0 | 0 | 12 | 280 |
| 12 | 842 | 111 | applied 838/838 | 295 | 0 | 0 | 1 | 296 |
| 13 | 991 | 138 | applied 838/838 | 176 | 0 | 0 | 14 | 190 |
| 14 | 778 | 105 | applied 838/838 | 226 | 0 | 0 | 18 | 244 |
| 15 | 733 | 100 | applied 838/838 | 183 | 0 | 0 | 27 | 210 |
| 16 | 1086 | 137 | applied 838/838 | 237 | 0 | 0 | 23 | 260 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3464 | 0 | 1 | 478 | 3943 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1149 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 19, email 21, webkit 22, 1 12, 2 19, 3 17, 4 16, 5 16, 6 18, 7 11, 8 16, 9 12, 10 16, 11 17, 12 16, 13 21, 14 15, 15 14, 16 21, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53158711033 (2027-01-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence bc4cd9304 (run 53158711033; 0 of 83 files unread); mean 1225 s, largest 1227 s (+0 %); alone: none; unweighed (median 41 s): none; repeat budget 1227 s; planned/test seconds: 1 1226/662, 2 1225/730, 3 1224/681, 4 1225/583, 5 1225/609, 6 1226/577, 7 1226/581, 8 1225/663, 9 1226/605, 10 1226/679, 11 1224/774, 12 1224/647, 13 1227/711, 14 1225/560, 15 1224/523, 16 1225/827
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53174948871-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53174948871-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53174948871-local-webkit
  - 1: [e2e:teardown] deleted 57 user(s) owned by process 53174948871-local-1
  - 2: [e2e:teardown] deleted 77 user(s) owned by process 53174948871-local-2
  - 3: [e2e:teardown] deleted 55 user(s) owned by process 53174948871-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 53174948871-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 53174948871-local-5
  - 6: [e2e:teardown] deleted 37 user(s) owned by process 53174948871-local-6
  - 7: [e2e:teardown] deleted 53 user(s) owned by process 53174948871-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 53174948871-local-8
  - 9: [e2e:teardown] deleted 55 user(s) owned by process 53174948871-local-9
  - 10: [e2e:teardown] deleted 101 user(s) owned by process 53174948871-local-10
  - 11: [e2e:teardown] deleted 39 user(s) owned by process 53174948871-local-11
  - 12: [e2e:teardown] deleted 73 user(s) owned by process 53174948871-local-12
  - 13: [e2e:teardown] deleted 89 user(s) owned by process 53174948871-local-13
  - 14: [e2e:teardown] deleted 27 user(s) owned by process 53174948871-local-14
  - 15: [e2e:teardown] deleted 35 user(s) owned by process 53174948871-local-15
  - 16: [e2e:teardown] deleted 55 user(s) owned by process 53174948871-local-16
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

## Lane 8
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
