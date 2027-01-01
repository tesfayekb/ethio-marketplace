# Local backend proof (non-gating)

- Commit: `b11a569bafcf5011795367989a8700ea1c292f71`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53210875207

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 583 | 108 | applied 838/838 | 67 | 0 | 0 | 21 | 88 |
| email | 275 | 126 | applied 838/838 | 6 | 0 | 0 | 0 | 6 |
| webkit | 952 | 94 | applied 838/838 | 92 | 0 | 0 | 24 | 116 |
| 1 | 835 | 105 | applied 838/838 | 108 | 0 | 0 | 38 | 146 |
| 2 | 955 | 107 | applied 838/838 | 102 | 0 | 0 | 24 | 126 |
| 3 | 881 | 110 | applied 838/838 | 64 | 0 | 0 | 14 | 78 |
| 4 | 997 | 122 | applied 838/838 | 260 | 0 | 0 | 70 | 330 |
| 5 | 774 | 89 | applied 838/838 | 218 | 0 | 0 | 20 | 238 |
| 6 | 848 | 110 | applied 838/838 | 234 | 0 | 0 | 44 | 278 |
| 7 | 817 | 91 | applied 838/838 | 250 | 0 | 0 | 1 | 251 |
| 8 | 946 | 105 | applied 838/838 | 297 | 0 | 1 | 64 | 362 |
| 9 | 995 | 139 | applied 838/838 | 159 | 0 | 0 | 11 | 170 |
| 10 | 766 | 92 | applied 838/838 | 228 | 0 | 0 | 12 | 240 |
| 11 | 1024 | 144 | applied 838/838 | 182 | 0 | 0 | 26 | 208 |
| 12 | 762 | 103 | applied 838/838 | 253 | 0 | 0 | 9 | 262 |
| 13 | 829 | 103 | applied 838/838 | 240 | 0 | 0 | 18 | 258 |
| 14 | 1122 | 137 | applied 838/838 | 323 | 0 | 0 | 49 | 372 |
| 15 | 1052 | 135 | applied 838/838 | 198 | 0 | 0 | 14 | 212 |
| 16 | 905 | 128 | applied 838/838 | 183 | 0 | 0 | 19 | 202 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3464 | 0 | 1 | 478 | 3943 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 14 1122 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 15, email 19, webkit 13, 1 15, 2 16, 3 16, 4 19, 5 12, 6 16, 7 13, 8 15, 9 21, 10 13, 11 23, 12 14, 13 15, 14 21, 15 21, 16 19, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53190558560 (2027-01-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence ba087d7b0 (run 53190558560; 0 of 83 files unread); mean 1210 s, largest 1211 s (+0 %); alone: none; unweighed (median 40 s): none; repeat budget 1211 s; planned/test seconds: 1 1210/622, 2 1209/726, 3 1210/646, 4 1210/750, 5 1211/579, 6 1210/620, 7 1209/622, 8 1210/726, 9 1209/734, 10 1211/566, 11 1210/750, 12 1210/552, 13 1210/609, 14 1210/862, 15 1209/789, 16 1210/636
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53210875207-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53210875207-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53210875207-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 53210875207-local-1
  - 2: [e2e:teardown] deleted 103 user(s) owned by process 53210875207-local-2
  - 3: [e2e:teardown] deleted 11 user(s) owned by process 53210875207-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 53210875207-local-4
  - 5: [e2e:teardown] deleted 67 user(s) owned by process 53210875207-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 53210875207-local-6
  - 7: [e2e:teardown] deleted 51 user(s) owned by process 53210875207-local-7
  - 8: [e2e:teardown] deleted 83 user(s) owned by process 53210875207-local-8
  - 9: [e2e:teardown] deleted 107 user(s) owned by process 53210875207-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 53210875207-local-10
  - 11: [e2e:teardown] deleted 149 user(s) owned by process 53210875207-local-11
  - 12: [e2e:teardown] deleted 33 user(s) owned by process 53210875207-local-12
  - 13: [e2e:teardown] deleted 77 user(s) owned by process 53210875207-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 53210875207-local-14
  - 15: [e2e:teardown] deleted 35 user(s) owned by process 53210875207-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 53210875207-local-16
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
