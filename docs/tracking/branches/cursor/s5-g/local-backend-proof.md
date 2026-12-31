# Local backend proof (non-gating)

- Commit: `db2a351738de27dc387d1e43e7f1ba94cb988b61`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52897964069

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 707 | 148 | applied 823/823 | 67 | 0 | 0 | 21 | 88 |
| email | 265 | 112 | applied 823/823 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1117 | 116 | applied 823/823 | 92 | 0 | 0 | 24 | 116 |
| 1 | 916 | 101 | applied 823/823 | 143 | 0 | 0 | 15 | 158 |
| 2 | 860 | 90 | applied 823/823 | 122 | 0 | 0 | 24 | 146 |
| 3 | 1069 | 135 | applied 823/823 | 315 | 0 | 0 | 71 | 386 |
| 4 | 915 | 137 | applied 823/823 | 169 | 0 | 0 | 9 | 178 |
| 5 | 913 | 108 | applied 823/823 | 238 | 0 | 0 | 68 | 306 |
| 6 | 893 | 109 | applied 823/823 | 143 | 0 | 0 | 19 | 162 |
| 7 | 921 | 125 | applied 823/823 | 202 | 0 | 0 | 16 | 218 |
| 8 | 811 | 90 | applied 823/823 | 277 | 0 | 0 | 6 | 283 |
| 9 | 832 | 110 | applied 823/823 | 167 | 0 | 0 | 3 | 170 |
| 10 | 781 | 98 | applied 823/823 | 321 | 0 | 0 | 3 | 324 |
| 11 | 877 | 108 | applied 823/823 | 162 | 0 | 0 | 24 | 186 |
| 12 | 760 | 81 | applied 823/823 | 204 | 0 | 0 | 16 | 220 |
| 13 | 1028 | 140 | applied 823/823 | 194 | 0 | 0 | 64 | 258 |
| 14 | 1059 | 149 | applied 823/823 | 220 | 0 | 0 | 4 | 224 |
| 15 | 790 | 103 | applied 823/823 | 153 | 0 | 0 | 47 | 200 |
| 16 | 797 | 104 | applied 823/823 | 257 | 0 | 1 | 44 | 302 |
| repeat | 463 | 104 | applied 823/823 | 48 | 0 | 0 | 0 | 48 |
| TOTAL | — | — | — | 3500 | 0 | 1 | 478 | 3979 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1117 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52895266489 (2026-12-31), docs/tracking/branches/cursor/s5-g/lane-weights.json at evidence e08aad3ef (run 52895266489; 0 of 79 files unread); mean 8.9 s a repeated test, 35.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 6 on both projects; 4 tests selected, 4 repeated; budget 1176 s at 8.9 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 24, email 16, webkit 17, 1 14, 2 12, 3 21, 4 21, 5 16, 6 16, 7 19, 8 12, 9 16, 10 14, 11 16, 12 11, 13 22, 14 24, 15 14, 16 15, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52895266489 (2026-12-31), docs/tracking/branches/cursor/s5-g/lane-weights.json at evidence e08aad3ef (run 52895266489; 0 of 79 files unread); mean 1174 s, largest 1176 s (+0 %); alone: none; unweighed (median 38 s): none; repeat budget 1176 s; planned/test seconds: 1 1173/684, 2 1176/662, 3 1176/802, 4 1173/648, 5 1176/673, 6 1176/657, 7 1173/636, 8 1173/611, 9 1172/596, 10 1173/574, 11 1173/648, 12 1175/576, 13 1173/764, 14 1175/790, 15 1173/577, 16 1176/590
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52897964069-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52897964069-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52897964069-local-webkit
  - 1: [e2e:teardown] deleted 77 user(s) owned by process 52897964069-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 52897964069-local-2
  - 3: [e2e:teardown] deleted 59 user(s) owned by process 52897964069-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 52897964069-local-4
  - 5: [e2e:teardown] deleted 115 user(s) owned by process 52897964069-local-5
  - 6: [e2e:teardown] deleted 43 user(s) owned by process 52897964069-local-6
  - 7: [e2e:teardown] deleted 31 user(s) owned by process 52897964069-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 52897964069-local-8
  - 9: [e2e:teardown] deleted 31 user(s) owned by process 52897964069-local-9
  - 10: [e2e:teardown] deleted 83 user(s) owned by process 52897964069-local-10
  - 11: [e2e:teardown] deleted 69 user(s) owned by process 52897964069-local-11
  - 12: [e2e:teardown] deleted 57 user(s) owned by process 52897964069-local-12
  - 13: [e2e:teardown] deleted 47 user(s) owned by process 52897964069-local-13
  - 14: [e2e:teardown] deleted 29 user(s) owned by process 52897964069-local-14
  - 15: [e2e:teardown] deleted 53 user(s) owned by process 52897964069-local-15
  - 16: [e2e:teardown] deleted 31 user(s) owned by process 52897964069-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52897964069-local-repeat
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
RLS on 201 of 201 public tables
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

## Lane 16
- legal-certify.spec.ts / Legal certification / LGC-7 Show contact refused for an owed acceptance goes to the acceptance with the ad as next; back on the ad, a second press shows the contact (DEC-196) uf:S2.9 / mobile-360 — Test timeout of 60000ms exceeded.

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
