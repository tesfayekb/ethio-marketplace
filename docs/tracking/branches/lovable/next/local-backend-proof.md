# Local backend proof (non-gating)

- Commit: `869ebefe65bb58d9778c9a1daa5d1244a6116147`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52952605013

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 679 | 130 | applied 823/823 | 67 | 0 | 0 | 21 | 88 |
| email | 252 | 114 | applied 823/823 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1189 | 133 | applied 823/823 | 92 | 0 | 0 | 24 | 116 |
| 1 | 808 | 83 | applied 823/823 | 192 | 0 | 0 | 30 | 222 |
| 2 | 822 | 85 | applied 823/823 | 157 | 0 | 0 | 19 | 176 |
| 3 | 874 | 122 | applied 823/823 | 175 | 0 | 0 | 27 | 202 |
| 4 | 1028 | 124 | applied 823/823 | 298 | 0 | 1 | 71 | 370 |
| 5 | 810 | 99 | applied 823/823 | 131 | 0 | 0 | 5 | 136 |
| 6 | 896 | 112 | applied 823/823 | 171 | 0 | 0 | 35 | 206 |
| 7 | 1147 | 147 | applied 823/823 | 272 | 0 | 0 | 6 | 278 |
| 8 | 806 | 116 | applied 823/823 | 213 | 0 | 0 | 23 | 236 |
| 9 | 980 | 134 | applied 823/823 | 178 | 0 | 0 | 3 | 181 |
| 10 | 908 | 108 | applied 823/823 | 271 | 0 | 0 | 77 | 348 |
| 11 | 891 | 114 | applied 823/823 | 246 | 0 | 0 | 2 | 248 |
| 12 | 808 | 98 | applied 823/823 | 167 | 0 | 0 | 25 | 192 |
| 13 | 911 | 109 | applied 823/823 | 286 | 0 | 0 | 2 | 288 |
| 14 | 884 | 121 | applied 823/823 | 196 | 0 | 0 | 56 | 252 |
| 15 | 795 | 103 | applied 823/823 | 192 | 0 | 0 | 40 | 232 |
| 16 | 838 | 104 | applied 823/823 | 142 | 0 | 0 | 12 | 154 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3452 | 0 | 1 | 478 | 3931 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1189 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 20, email 17, webkit 21, 1 11, 2 11, 3 19, 4 18, 5 14, 6 16, 7 23, 8 17, 9 21, 10 16, 11 17, 12 14, 13 16, 14 18, 15 14, 16 14, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52932357954 (2026-12-31), docs/tracking/branches/cursor/s5-g/lane-weights.json at evidence b02334ce6 (run 52932357954; 0 of 80 files unread); mean 1246 s, largest 1246 s (+0 %); alone: none; unweighed (median 37 s): none; repeat budget 1246 s; planned/test seconds: 1 1246/624, 2 1245/627, 3 1246/641, 4 1245/770, 5 1246/603, 6 1245/656, 7 1246/867, 8 1246/567, 9 1245/723, 10 1245/664, 11 1246/652, 12 1246/604, 13 1245/682, 14 1246/648, 15 1246/589, 16 1245/626
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52952605013-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52952605013-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52952605013-local-webkit
  - 1: [e2e:teardown] deleted 79 user(s) owned by process 52952605013-local-1
  - 2: [e2e:teardown] deleted 83 user(s) owned by process 52952605013-local-2
  - 3: [e2e:teardown] deleted 65 user(s) owned by process 52952605013-local-3
  - 4: [e2e:teardown] deleted 27 user(s) owned by process 52952605013-local-4
  - 5: [e2e:teardown] deleted 19 user(s) owned by process 52952605013-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 52952605013-local-6
  - 7: [e2e:teardown] deleted 27 user(s) owned by process 52952605013-local-7
  - 8: [e2e:teardown] deleted 13 user(s) owned by process 52952605013-local-8
  - 9: [e2e:teardown] deleted 35 user(s) owned by process 52952605013-local-9
  - 10: [e2e:teardown] deleted 103 user(s) owned by process 52952605013-local-10
  - 11: [e2e:teardown] deleted 75 user(s) owned by process 52952605013-local-11
  - 12: [e2e:teardown] deleted 17 user(s) owned by process 52952605013-local-12
  - 13: [e2e:teardown] deleted 19 user(s) owned by process 52952605013-local-13
  - 14: [e2e:teardown] deleted 71 user(s) owned by process 52952605013-local-14
  - 15: [e2e:teardown] deleted 31 user(s) owned by process 52952605013-local-15
  - 16: [e2e:teardown] deleted 71 user(s) owned by process 52952605013-local-16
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

## Lane 4
- shell.spec.ts / top band law (bundle 21 turn 2) / TB-1 the corner and the band line up / desktop-1280 — Error: expect(received).toBeLessThanOrEqual(expected)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
