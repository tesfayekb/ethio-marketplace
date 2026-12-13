# Local backend proof (non-gating)

- Commit: `7f118066003ad598a92e86f61d0c32fc1840c454`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49175421478

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 667 | 99 | applied 674/674 | 67 | 0 | 0 | 21 | 88 |
| email | 216 | 78 | applied 674/674 | 6 | 0 | 0 | 0 | 6 |
| webkit | 804 | 74 | applied 674/674 | 90 | 0 | 0 | 24 | 114 |
| 1 | 833 | 70 | applied 674/674 | 277 | 0 | 0 | 69 | 346 |
| 2 | 700 | 67 | applied 674/674 | 118 | 0 | 0 | 10 | 128 |
| 3 | 679 | 76 | applied 674/674 | 89 | 0 | 0 | 27 | 116 |
| 4 | 595 | 76 | applied 674/674 | 142 | 0 | 0 | 76 | 218 |
| 5 | 849 | 96 | applied 674/674 | 174 | 0 | 0 | 92 | 266 |
| 6 | 643 | 77 | applied 674/674 | 176 | 0 | 0 | 32 | 208 |
| 7 | 1432 | 95 | applied 674/674 | 169 | 0 | 0 | 7 | 176 |
| 8 | 900 | 75 | applied 674/674 | 207 | 0 | 1 | 6 | 214 |
| 9 | 743 | 75 | applied 674/674 | 145 | 0 | 0 | 9 | 154 |
| 10 | 770 | 88 | applied 674/674 | 125 | 0 | 0 | 15 | 140 |
| 11 | 733 | 77 | applied 674/674 | 266 | 0 | 0 | 4 | 270 |
| 12 | 666 | 77 | applied 674/674 | 187 | 0 | 0 | 15 | 202 |
| 13 | 724 | 79 | applied 674/674 | 230 | 0 | 1 | 21 | 252 |
| 14 | 789 | 79 | applied 674/674 | 208 | 0 | 0 | 1 | 209 |
| 15 | 681 | 76 | applied 674/674 | 155 | 0 | 0 | 7 | 162 |
| 16 | 682 | 78 | applied 674/674 | 195 | 0 | 0 | 13 | 208 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3026 | 0 | 2 | 449 | 3477 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 7 1432 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 14, email 9, webkit 9, 1 8, 2 8, 3 9, 4 9, 5 13, 6 9, 7 11, 8 9, 9 9, 10 12, 11 9, 12 9, 13 10, 14 10, 15 9, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49124212726 (2026-12-13), docs/tracking/branches/lovable/next/lane-weights.json at evidence 8d1230b6d (run 49124212726; 0 of 44 files unread); mean 1042 s, largest 1044 s (+0 %); alone: none; unweighed (median 44 s): none; repeat budget 1044 s; planned/test seconds: 1 1042/660, 2 1042/513, 3 1042/502, 4 1042/428, 5 1042/638, 6 1044/475, 7 1042/571, 8 1042/718, 9 1042/575, 10 1043/553, 11 1042/545, 12 1043/471, 13 1042/528, 14 1042/594, 15 1043/516, 16 1043/510
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49175421478-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49175421478-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49175421478-local-webkit
  - 1: [e2e:teardown] deleted 65 user(s) owned by process 49175421478-local-1
  - 2: [e2e:teardown] deleted 9 user(s) owned by process 49175421478-local-2
  - 3: [e2e:teardown] deleted 17 user(s) owned by process 49175421478-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 49175421478-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 49175421478-local-5
  - 6: [e2e:teardown] deleted 47 user(s) owned by process 49175421478-local-6
  - 7: [e2e:teardown] deleted 9 user(s) owned by process 49175421478-local-7
  - 8: [e2e:teardown] deleted 8 user(s) owned by process 49175421478-local-8
  - 9: [e2e:teardown] deleted 25 user(s) owned by process 49175421478-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 49175421478-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 49175421478-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 49175421478-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 49175421478-local-13
  - 14: [e2e:teardown] deleted 27 user(s) owned by process 49175421478-local-14
  - 15: [e2e:teardown] deleted 43 user(s) owned by process 49175421478-local-15
  - 16: [e2e:teardown] deleted 57 user(s) owned by process 49175421478-local-16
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
RLS on 123 of 123 public tables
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
- auth-caller-gates.spec.ts / CG-1 a deactivated account is refused at the doors that had no gate / desktop-1280 — Test timeout of 180000ms exceeded.

## Lane 13
- settings.spec.ts / ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 / mobile-360 — Test timeout of 90000ms exceeded.

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
