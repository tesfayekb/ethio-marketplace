# Local backend proof (non-gating)

- Commit: `af1e54e2b34a0dd825ebade2d4d8a20a159ea110`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53258399365

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 576 | 107 | applied 838/838 | 67 | 0 | 0 | 21 | 88 |
| email | 296 | 138 | applied 838/838 | 6 | 0 | 0 | 0 | 6 |
| webkit | 901 | 108 | applied 838/838 | 92 | 0 | 0 | 24 | 116 |
| 1 | 998 | 114 | applied 838/838 | 158 | 0 | 0 | 20 | 178 |
| 2 | 997 | 132 | applied 838/838 | 174 | 0 | 0 | 14 | 188 |
| 3 | 868 | 99 | applied 838/838 | 122 | 0 | 0 | 22 | 144 |
| 4 | 900 | 113 | applied 838/838 | 298 | 0 | 0 | 84 | 382 |
| 5 | 806 | 100 | applied 838/838 | 268 | 0 | 0 | 70 | 338 |
| 6 | 801 | 97 | applied 838/838 | 121 | 0 | 0 | 17 | 138 |
| 7 | 774 | 85 | applied 838/838 | 238 | 0 | 0 | 44 | 282 |
| 8 | 802 | 110 | applied 838/838 | 167 | 0 | 0 | 16 | 183 |
| 9 | 753 | 87 | applied 838/838 | 203 | 0 | 0 | 89 | 292 |
| 10 | 941 | 111 | applied 838/838 | 233 | 0 | 0 | 5 | 238 |
| 11 | 871 | 109 | applied 838/838 | 227 | 0 | 0 | 1 | 228 |
| 12 | 883 | 120 | applied 838/838 | 196 | 0 | 0 | 2 | 198 |
| 13 | 993 | 135 | applied 838/838 | 208 | 0 | 0 | 26 | 234 |
| 14 | 808 | 105 | applied 838/838 | 200 | 0 | 0 | 8 | 208 |
| 15 | 836 | 110 | applied 838/838 | 259 | 0 | 0 | 9 | 268 |
| 16 | 817 | 104 | applied 838/838 | 228 | 0 | 0 | 6 | 234 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3465 | 0 | 0 | 478 | 3943 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 998 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 15, email 21, webkit 15, 1 17, 2 20, 3 14, 4 16, 5 14, 6 14, 7 11, 8 15, 9 12, 10 16, 11 15, 12 18, 13 21, 14 15, 15 16, 16 15, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53249473641 (2027-01-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence e220edde2 (run 53249473641; 0 of 83 files unread); mean 1205 s, largest 1206 s (+0 %); alone: none; unweighed (median 41 s): none; repeat budget 1206 s; planned/test seconds: 1 1205/762, 2 1205/727, 3 1205/664, 4 1206/675, 5 1205/599, 6 1205/601, 7 1206/582, 8 1205/579, 9 1205/562, 10 1205/688, 11 1205/644, 12 1205/636, 13 1205/728, 14 1205/588, 15 1205/610, 16 1205/610
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53258399365-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53258399365-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53258399365-local-webkit
  - 1: [e2e:teardown] deleted 47 user(s) owned by process 53258399365-local-1
  - 2: [e2e:teardown] deleted 85 user(s) owned by process 53258399365-local-2
  - 3: [e2e:teardown] deleted 61 user(s) owned by process 53258399365-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 53258399365-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 53258399365-local-5
  - 6: [e2e:teardown] deleted 23 user(s) owned by process 53258399365-local-6
  - 7: [e2e:teardown] deleted 157 user(s) owned by process 53258399365-local-7
  - 8: [e2e:teardown] deleted 19 user(s) owned by process 53258399365-local-8
  - 9: [e2e:teardown] deleted 17 user(s) owned by process 53258399365-local-9
  - 10: [e2e:teardown] deleted 53 user(s) owned by process 53258399365-local-10
  - 11: [e2e:teardown] deleted 27 user(s) owned by process 53258399365-local-11
  - 12: [e2e:teardown] deleted 37 user(s) owned by process 53258399365-local-12
  - 13: [e2e:teardown] deleted 51 user(s) owned by process 53258399365-local-13
  - 14: [e2e:teardown] deleted 13 user(s) owned by process 53258399365-local-14
  - 15: [e2e:teardown] deleted 163 user(s) owned by process 53258399365-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 53258399365-local-16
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
