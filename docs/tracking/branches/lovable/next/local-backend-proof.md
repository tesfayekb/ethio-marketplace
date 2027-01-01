# Local backend proof (non-gating)

- Commit: `ce6ddf5f862630e03edb6f9ab7d882f4536dbf4c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53158711033

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 699 | 135 | applied 838/838 | 67 | 0 | 0 | 21 | 88 |
| email | 207 | 86 | applied 838/838 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1044 | 107 | applied 838/838 | 92 | 0 | 0 | 24 | 116 |
| 1 | 842 | 103 | applied 838/838 | 112 | 0 | 0 | 44 | 156 |
| 2 | 1018 | 135 | applied 838/838 | 125 | 0 | 0 | 72 | 197 |
| 3 | 1074 | 131 | applied 838/838 | 255 | 0 | 0 | 97 | 352 |
| 4 | 961 | 122 | applied 838/838 | 155 | 0 | 0 | 15 | 170 |
| 5 | 751 | 100 | applied 838/838 | 195 | 0 | 0 | 1 | 196 |
| 6 | 742 | 86 | applied 838/838 | 187 | 0 | 0 | 11 | 198 |
| 7 | 922 | 111 | applied 838/838 | 239 | 0 | 0 | 3 | 242 |
| 8 | 967 | 127 | applied 838/838 | 263 | 0 | 0 | 11 | 274 |
| 9 | 894 | 125 | applied 838/838 | 261 | 0 | 0 | 41 | 302 |
| 10 | 815 | 110 | applied 838/838 | 243 | 0 | 0 | 65 | 308 |
| 11 | 1080 | 140 | applied 838/838 | 237 | 0 | 0 | 19 | 256 |
| 12 | 913 | 136 | applied 838/838 | 168 | 0 | 0 | 34 | 202 |
| 13 | 893 | 113 | applied 838/838 | 213 | 0 | 0 | 7 | 220 |
| 14 | 837 | 95 | applied 838/838 | 248 | 0 | 0 | 2 | 250 |
| 15 | 805 | 82 | applied 838/838 | 223 | 0 | 0 | 11 | 234 |
| 16 | 967 | 114 | applied 838/838 | 176 | 0 | 0 | 0 | 176 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3465 | 0 | 0 | 478 | 3943 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 11 1080 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 21, email 11, webkit 16, 1 15, 2 21, 3 20, 4 18, 5 14, 6 12, 7 16, 8 19, 9 19, 10 16, 11 22, 12 21, 13 16, 14 13, 15 11, 16 17, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53149983182 (2027-01-01), docs/tracking/branches/cursor/judges-twice/lane-weights.json at evidence b1003f9c0 (run 53149983182; 0 of 83 files unread); mean 1195 s, largest 1196 s (+0 %); alone: none; unweighed (median 41 s): none; repeat budget 1196 s; planned/test seconds: 1 1193/626, 2 1196/754, 3 1193/799, 4 1196/712, 5 1193/551, 6 1195/554, 7 1195/688, 8 1193/720, 9 1195/632, 10 1194/593, 11 1196/821, 12 1194/658, 13 1196/652, 14 1195/634, 15 1196/622, 16 1195/724
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53158711033-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53158711033-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53158711033-local-webkit
  - 1: [e2e:teardown] deleted 93 user(s) owned by process 53158711033-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 53158711033-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 53158711033-local-3
  - 4: [e2e:teardown] deleted 75 user(s) owned by process 53158711033-local-4
  - 5: [e2e:teardown] deleted 137 user(s) owned by process 53158711033-local-5
  - 6: [e2e:teardown] deleted 33 user(s) owned by process 53158711033-local-6
  - 7: [e2e:teardown] deleted 111 user(s) owned by process 53158711033-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 53158711033-local-8
  - 9: [e2e:teardown] deleted 9 user(s) owned by process 53158711033-local-9
  - 10: [e2e:teardown] deleted 57 user(s) owned by process 53158711033-local-10
  - 11: [e2e:teardown] deleted 19 user(s) owned by process 53158711033-local-11
  - 12: [e2e:teardown] deleted 33 user(s) owned by process 53158711033-local-12
  - 13: [e2e:teardown] deleted 35 user(s) owned by process 53158711033-local-13
  - 14: [e2e:teardown] deleted 49 user(s) owned by process 53158711033-local-14
  - 15: [e2e:teardown] deleted 53 user(s) owned by process 53158711033-local-15
  - 16: [e2e:teardown] deleted 51 user(s) owned by process 53158711033-local-16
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
