# Local backend proof (non-gating)

- Commit: `15800ec7b9bd5223f142c2fa737238217b76ba14`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51962790651

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 638 | 96 | applied 758/758 | 67 | 0 | 0 | 21 | 88 |
| email | 208 | 80 | applied 758/758 | 6 | 0 | 0 | 0 | 6 |
| webkit | 845 | 90 | applied 758/758 | 90 | 0 | 0 | 24 | 114 |
| 1 | 756 | 90 | applied 758/758 | 123 | 0 | 0 | 47 | 170 |
| 2 | 865 | 88 | applied 758/758 | 297 | 0 | 0 | 73 | 370 |
| 3 | 821 | 98 | applied 758/758 | 153 | 0 | 0 | 39 | 192 |
| 4 | 860 | 95 | applied 758/758 | 200 | 0 | 0 | 10 | 210 |
| 5 | 795 | 94 | applied 758/758 | 157 | 0 | 0 | 5 | 162 |
| 6 | 784 | 97 | applied 758/758 | 202 | 0 | 0 | 14 | 216 |
| 7 | 698 | 87 | applied 758/758 | 288 | 0 | 0 | 8 | 296 |
| 8 | 786 | 85 | applied 758/758 | 169 | 0 | 0 | 18 | 187 |
| 9 | 720 | 90 | applied 758/758 | 189 | 0 | 0 | 7 | 196 |
| 10 | 860 | 104 | applied 758/758 | 141 | 0 | 0 | 63 | 204 |
| 11 | 811 | 99 | applied 758/758 | 173 | 0 | 0 | 5 | 178 |
| 12 | 946 | 112 | applied 758/758 | 178 | 0 | 0 | 28 | 206 |
| 13 | 1031 | 118 | applied 758/758 | 242 | 0 | 0 | 60 | 302 |
| 14 | 712 | 72 | applied 758/758 | 193 | 0 | 0 | 23 | 216 |
| 15 | 822 | 92 | applied 758/758 | 209 | 0 | 0 | 11 | 220 |
| 16 | 924 | 98 | applied 758/758 | 218 | 0 | 0 | 12 | 230 |
| repeat | 328 | 94 | applied 758/758 | 24 | 0 | 0 | 0 | 24 |
| TOTAL | — | — | — | 3319 | 0 | 0 | 468 | 3787 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 13 1031 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51937728840 (2026-12-26), docs/tracking/lane-weights.json at evidence e2da83605 (run 51937728840; 0 of 66 files unread); mean 6.0 s a repeated test, 12.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 4 test-project measures at the weights' median 3.0 s (e2e/search-rules.spec.ts); Repeat: each 6 on both projects; 2 tests selected, 2 repeated; budget 1156 s at 6.0 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 13, email 10, webkit 11, 1 12, 2 12, 3 14, 4 13, 5 13, 6 13, 7 11, 8 11, 9 11, 10 14, 11 14, 12 16, 13 17, 14 9, 15 12, 16 14, repeat 13
- Lane plan (DEC-375 b): 16 lanes over 165 files, weights from run 51937728840 (2026-12-26), docs/tracking/lane-weights.json at evidence e2da83605 (run 51937728840; 0 of 66 files unread); mean 1155 s, largest 1156 s (+0 %); alone: none; unweighed (median 40 s): search-rules.spec.ts; repeat budget 1156 s; planned/test seconds: 1 1155/551, 2 1155/670, 3 1154/601, 4 1155/644, 5 1155/571, 6 1155/560, 7 1156/497, 8 1155/594, 9 1156/540, 10 1155/618, 11 1155/599, 12 1154/628, 13 1155/769, 14 1155/535, 15 1155/608, 16 1155/699
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51962790651-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51962790651-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51962790651-local-webkit
  - 1: [e2e:teardown] deleted 23 user(s) owned by process 51962790651-local-1
  - 2: [e2e:teardown] deleted 29 user(s) owned by process 51962790651-local-2
  - 3: [e2e:teardown] deleted 71 user(s) owned by process 51962790651-local-3
  - 4: [e2e:teardown] deleted 11 user(s) owned by process 51962790651-local-4
  - 5: [e2e:teardown] deleted 33 user(s) owned by process 51962790651-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 51962790651-local-6
  - 7: [e2e:teardown] deleted 77 user(s) owned by process 51962790651-local-7
  - 8: [e2e:teardown] deleted 21 user(s) owned by process 51962790651-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 51962790651-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 51962790651-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 51962790651-local-11
  - 12: [e2e:teardown] deleted 71 user(s) owned by process 51962790651-local-12
  - 13: [e2e:teardown] deleted 163 user(s) owned by process 51962790651-local-13
  - 14: [e2e:teardown] deleted 45 user(s) owned by process 51962790651-local-14
  - 15: [e2e:teardown] deleted 79 user(s) owned by process 51962790651-local-15
  - 16: [e2e:teardown] deleted 19 user(s) owned by process 51962790651-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 51962790651-local-repeat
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
RLS on 177 of 177 public tables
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
