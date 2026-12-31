# Local backend proof (non-gating)

- Commit: `632c74548f188e0014ab23629c9f421ec9e01949`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52917912413

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 566 | 88 | applied 823/823 | 67 | 0 | 0 | 21 | 88 |
| email | 288 | 134 | applied 823/823 | 6 | 0 | 0 | 0 | 6 |
| webkit | 998 | 108 | applied 823/823 | 92 | 0 | 0 | 24 | 116 |
| 1 | 898 | 118 | applied 823/823 | 180 | 0 | 0 | 10 | 190 |
| 2 | 1063 | 171 | applied 823/823 | 274 | 0 | 0 | 74 | 348 |
| 3 | 1043 | 134 | applied 823/823 | 191 | 0 | 0 | 15 | 206 |
| 4 | 1062 | 136 | applied 823/823 | 126 | 0 | 0 | 38 | 164 |
| 5 | 696 | 117 | applied 823/823 | 147 | 0 | 0 | 8 | 155 |
| 6 | 809 | 91 | applied 823/823 | 194 | 0 | 0 | 4 | 198 |
| 7 | 1082 | 145 | applied 823/823 | 238 | 0 | 0 | 32 | 270 |
| 8 | 924 | 128 | applied 823/823 | 229 | 0 | 0 | 21 | 250 |
| 9 | 956 | 135 | applied 823/823 | 255 | 0 | 0 | 7 | 262 |
| 10 | 1042 | 143 | applied 823/823 | 183 | 0 | 0 | 27 | 210 |
| 11 | 1040 | 157 | applied 823/823 | 239 | 0 | 0 | 107 | 346 |
| 12 | 850 | 104 | applied 823/823 | 240 | 0 | 0 | 10 | 250 |
| 13 | 739 | 91 | applied 823/823 | 147 | 0 | 0 | 21 | 168 |
| 14 | 793 | 104 | applied 823/823 | 220 | 0 | 0 | 6 | 226 |
| 15 | 1016 | 139 | applied 823/823 | 184 | 0 | 1 | 51 | 236 |
| 16 | 912 | 110 | applied 823/823 | 240 | 0 | 0 | 2 | 242 |
| repeat | 434 | 104 | applied 823/823 | 48 | 0 | 0 | 0 | 48 |
| TOTAL | — | — | — | 3500 | 0 | 1 | 478 | 3979 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 7 1082 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52908949171 (2026-12-31), docs/tracking/branches/lovable/next/lane-weights.json at evidence 31d028283 (run 52908949171; 0 of 80 files unread); mean 15.9 s a repeated test, 63.7 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 6 on both projects; 4 tests selected, 4 repeated; budget 1268 s at 15.9 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 21, webkit 15, 1 17, 2 28, 3 21, 4 21, 5 17, 6 13, 7 23, 8 20, 9 21, 10 22, 11 25, 12 15, 13 13, 14 14, 15 22, 16 16, repeat 15
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52908949171 (2026-12-31), docs/tracking/branches/lovable/next/lane-weights.json at evidence 31d028283 (run 52908949171; 0 of 80 files unread); mean 1267 s, largest 1268 s (+0 %); alone: none; unweighed (median 44 s): none; repeat budget 1268 s; planned/test seconds: 1 1267/684, 2 1267/774, 3 1266/785, 4 1268/799, 5 1267/483, 6 1268/616, 7 1268/800, 8 1267/684, 9 1267/696, 10 1267/755, 11 1267/749, 12 1268/628, 13 1267/548, 14 1268/578, 15 1267/755, 16 1267/676
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52917912413-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52917912413-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52917912413-local-webkit
  - 1: [e2e:teardown] deleted 67 user(s) owned by process 52917912413-local-1
  - 2: [e2e:teardown] deleted 37 user(s) owned by process 52917912413-local-2
  - 3: [e2e:teardown] deleted 83 user(s) owned by process 52917912413-local-3
  - 4: [e2e:teardown] deleted 39 user(s) owned by process 52917912413-local-4
  - 5: [e2e:teardown] deleted 29 user(s) owned by process 52917912413-local-5
  - 6: [e2e:teardown] deleted 59 user(s) owned by process 52917912413-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 52917912413-local-7
  - 8: [e2e:teardown] deleted 53 user(s) owned by process 52917912413-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 52917912413-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 52917912413-local-10
  - 11: [e2e:teardown] deleted 109 user(s) owned by process 52917912413-local-11
  - 12: [e2e:teardown] deleted 33 user(s) owned by process 52917912413-local-12
  - 13: [e2e:teardown] deleted 91 user(s) owned by process 52917912413-local-13
  - 14: [e2e:teardown] deleted 59 user(s) owned by process 52917912413-local-14
  - 15: [e2e:teardown] deleted 33 user(s) owned by process 52917912413-local-15
  - 16: [e2e:teardown] deleted 37 user(s) owned by process 52917912413-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 52917912413-local-repeat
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

## Lane 15
- admin-translations-data.spec.ts / U4b translations console / TR-34 the Data roster names each row's identity and changes nothing else / desktop-1280 — Error: expect(received).toEqual(expected) // deep equality

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
