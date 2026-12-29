# Local backend proof (non-gating)

- Commit: `b1c7ba58e1858c345d26e058b027e70b5f38df7c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52618820842

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 585 | 100 | applied 811/811 | 67 | 0 | 0 | 21 | 88 |
| email | 253 | 106 | applied 811/811 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1204 | 133 | applied 811/811 | 92 | 0 | 0 | 24 | 116 |
| 1 | 902 | 82 | applied 811/811 | 132 | 0 | 0 | 74 | 206 |
| 2 | 883 | 101 | applied 811/811 | 300 | 0 | 0 | 74 | 374 |
| 3 | 845 | 104 | applied 811/811 | 159 | 0 | 0 | 19 | 178 |
| 4 | 919 | 103 | applied 811/811 | 141 | 0 | 0 | 21 | 162 |
| 5 | 962 | 131 | applied 811/811 | 165 | 0 | 0 | 29 | 194 |
| 6 | 957 | 130 | applied 811/811 | 263 | 0 | 0 | 1 | 264 |
| 7 | 916 | 130 | applied 811/811 | 144 | 0 | 0 | 28 | 172 |
| 8 | 995 | 125 | applied 811/811 | 188 | 0 | 0 | 0 | 188 |
| 9 | 890 | 118 | applied 811/811 | 210 | 0 | 0 | 2 | 212 |
| 10 | 782 | 101 | applied 811/811 | 319 | 0 | 0 | 1 | 320 |
| 11 | 752 | 100 | applied 811/811 | 169 | 0 | 0 | 5 | 174 |
| 12 | 820 | 111 | applied 811/811 | 198 | 0 | 0 | 30 | 228 |
| 13 | 807 | 102 | applied 811/811 | 250 | 0 | 0 | 22 | 272 |
| 14 | 986 | 131 | applied 811/811 | 217 | 0 | 0 | 14 | 231 |
| 15 | 1088 | 143 | applied 811/811 | 175 | 0 | 0 | 47 | 222 |
| 16 | 870 | 115 | applied 811/811 | 236 | 0 | 0 | 66 | 302 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3431 | 0 | 0 | 478 | 3909 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1204 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 14, email 15, webkit 20, 1 11, 2 14, 3 14, 4 15, 5 20, 6 20, 7 20, 8 19, 9 17, 10 14, 11 14, 12 16, 13 15, 14 20, 15 22, 16 17, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 172 files, weights from run 52580005990 (2026-12-29), docs/tracking/branches/lovable/next/lane-weights.json at evidence d6d871cd1 (run 52580005990; 0 of 75 files unread); mean 1209 s, largest 1211 s (+0 %); alone: none; unweighed (median 38 s): none; repeat budget 1211 s; planned/test seconds: 1 1211/640, 2 1208/665, 3 1209/636, 4 1208/705, 5 1210/713, 6 1208/703, 7 1209/670, 8 1208/737, 9 1209/631, 10 1209/562, 11 1208/549, 12 1208/585, 13 1210/594, 14 1208/735, 15 1208/804, 16 1208/621
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52618820842-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52618820842-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52618820842-local-webkit
  - 1: [e2e:teardown] deleted 43 user(s) owned by process 52618820842-local-1
  - 2: [e2e:teardown] deleted 27 user(s) owned by process 52618820842-local-2
  - 3: [e2e:teardown] deleted 75 user(s) owned by process 52618820842-local-3
  - 4: [e2e:teardown] deleted 25 user(s) owned by process 52618820842-local-4
  - 5: [e2e:teardown] deleted 97 user(s) owned by process 52618820842-local-5
  - 6: [e2e:teardown] deleted 91 user(s) owned by process 52618820842-local-6
  - 7: [e2e:teardown] deleted 13 user(s) owned by process 52618820842-local-7
  - 8: [e2e:teardown] deleted 65 user(s) owned by process 52618820842-local-8
  - 9: [e2e:teardown] deleted 35 user(s) owned by process 52618820842-local-9
  - 10: [e2e:teardown] deleted 25 user(s) owned by process 52618820842-local-10
  - 11: [e2e:teardown] deleted 59 user(s) owned by process 52618820842-local-11
  - 12: [e2e:teardown] deleted 19 user(s) owned by process 52618820842-local-12
  - 13: [e2e:teardown] deleted 19 user(s) owned by process 52618820842-local-13
  - 14: [e2e:teardown] deleted 83 user(s) owned by process 52618820842-local-14
  - 15: [e2e:teardown] deleted 51 user(s) owned by process 52618820842-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 52618820842-local-16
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
RLS on 198 of 198 public tables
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
