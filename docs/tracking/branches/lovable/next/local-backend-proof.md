# Local backend proof (non-gating)

- Commit: `156ba473950c006b0a6b065e4be69b06e80e054b`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53225988439

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 622 | 122 | applied 838/838 | 67 | 0 | 0 | 21 | 88 |
| email | 220 | 104 | applied 838/838 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1058 | 120 | applied 838/838 | 92 | 0 | 0 | 24 | 116 |
| 1 | 807 | 84 | applied 838/838 | 260 | 0 | 0 | 80 | 340 |
| 2 | 1074 | 135 | applied 838/838 | 147 | 0 | 0 | 15 | 162 |
| 3 | 877 | 104 | applied 838/838 | 134 | 0 | 0 | 15 | 149 |
| 4 | 851 | 107 | applied 838/838 | 185 | 0 | 0 | 9 | 194 |
| 5 | 970 | 138 | applied 838/838 | 184 | 0 | 0 | 10 | 194 |
| 6 | 1035 | 138 | applied 838/838 | 200 | 0 | 0 | 20 | 220 |
| 7 | 1037 | 136 | applied 838/838 | 182 | 0 | 0 | 0 | 182 |
| 8 | 797 | 107 | applied 838/838 | 224 | 0 | 0 | 10 | 234 |
| 9 | 854 | 110 | applied 838/838 | 205 | 0 | 0 | 75 | 280 |
| 10 | 941 | 136 | applied 838/838 | 204 | 0 | 0 | 8 | 212 |
| 11 | 810 | 106 | applied 838/838 | 293 | 0 | 0 | 75 | 368 |
| 12 | 1039 | 135 | applied 838/838 | 249 | 0 | 0 | 3 | 252 |
| 13 | 1043 | 136 | applied 838/838 | 211 | 0 | 0 | 5 | 216 |
| 14 | 1053 | 130 | applied 838/838 | 213 | 0 | 0 | 69 | 282 |
| 15 | 879 | 94 | applied 838/838 | 191 | 0 | 0 | 39 | 230 |
| 16 | 974 | 133 | applied 838/838 | 218 | 0 | 0 | 0 | 218 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3465 | 0 | 0 | 478 | 3943 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 2 1074 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 18, email 14, webkit 18, 1 11, 2 21, 3 15, 4 15, 5 21, 6 21, 7 21, 8 16, 9 16, 10 21, 11 15, 12 21, 13 21, 14 20, 15 13, 16 21, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53210875207 (2027-01-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence 84a2a44ee (run 53210875207; 0 of 83 files unread); mean 1219 s, largest 1219 s (+0 %); alone: none; unweighed (median 39 s): none; repeat budget 1219 s; planned/test seconds: 1 1219/613, 2 1219/815, 3 1219/677, 4 1219/640, 5 1219/705, 6 1218/764, 7 1218/771, 8 1218/568, 9 1219/620, 10 1219/680, 11 1219/597, 12 1219/784, 13 1219/786, 14 1218/799, 15 1219/671, 16 1218/713
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53225988439-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53225988439-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53225988439-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 53225988439-local-1
  - 2: [e2e:teardown] deleted 53 user(s) owned by process 53225988439-local-2
  - 3: [e2e:teardown] deleted 87 user(s) owned by process 53225988439-local-3
  - 4: [e2e:teardown] deleted 45 user(s) owned by process 53225988439-local-4
  - 5: [e2e:teardown] deleted 47 user(s) owned by process 53225988439-local-5
  - 6: [e2e:teardown] deleted 23 user(s) owned by process 53225988439-local-6
  - 7: [e2e:teardown] deleted 51 user(s) owned by process 53225988439-local-7
  - 8: [e2e:teardown] deleted 17 user(s) owned by process 53225988439-local-8
  - 9: [e2e:teardown] deleted 67 user(s) owned by process 53225988439-local-9
  - 10: [e2e:teardown] deleted 51 user(s) owned by process 53225988439-local-10
  - 11: [e2e:teardown] deleted 61 user(s) owned by process 53225988439-local-11
  - 12: [e2e:teardown] deleted 57 user(s) owned by process 53225988439-local-12
  - 13: [e2e:teardown] deleted 65 user(s) owned by process 53225988439-local-13
  - 14: [e2e:teardown] deleted 29 user(s) owned by process 53225988439-local-14
  - 15: [e2e:teardown] deleted 47 user(s) owned by process 53225988439-local-15
  - 16: [e2e:teardown] deleted 65 user(s) owned by process 53225988439-local-16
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
