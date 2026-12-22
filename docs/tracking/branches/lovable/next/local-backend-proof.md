# Local backend proof (non-gating)

- Commit: `c39225abaa5676397697838e94e88794afdaa5b3`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51018950273

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 567 | 73 | applied 711/711 | 67 | 0 | 0 | 21 | 88 |
| email | 192 | 68 | applied 711/711 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1036 | 90 | applied 711/711 | 90 | 0 | 0 | 24 | 114 |
| 1 | 815 | 93 | applied 711/711 | 175 | 0 | 0 | 11 | 186 |
| 2 | 811 | 71 | applied 711/711 | 312 | 0 | 0 | 84 | 396 |
| 3 | 802 | 86 | applied 711/711 | 117 | 0 | 0 | 21 | 138 |
| 4 | 837 | 103 | applied 711/711 | 164 | 0 | 0 | 8 | 172 |
| 5 | 699 | 82 | applied 711/711 | 229 | 0 | 0 | 15 | 244 |
| 6 | 792 | 88 | applied 711/711 | 122 | 0 | 0 | 74 | 196 |
| 7 | 824 | 102 | applied 711/711 | 122 | 0 | 0 | 12 | 134 |
| 8 | 701 | 71 | applied 711/711 | 166 | 0 | 0 | 4 | 170 |
| 9 | 825 | 107 | applied 711/711 | 211 | 0 | 0 | 7 | 218 |
| 10 | 637 | 78 | applied 711/711 | 195 | 0 | 0 | 1 | 196 |
| 11 | 773 | 78 | applied 711/711 | 234 | 0 | 0 | 106 | 340 |
| 12 | 751 | 79 | applied 711/711 | 189 | 0 | 0 | 3 | 192 |
| 13 | 947 | 100 | applied 711/711 | 221 | 0 | 0 | 21 | 242 |
| 14 | 868 | 85 | applied 711/711 | 225 | 0 | 0 | 2 | 227 |
| 15 | 677 | 81 | applied 711/711 | 162 | 0 | 0 | 22 | 184 |
| 16 | 803 | 87 | applied 711/711 | 124 | 0 | 0 | 20 | 144 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3131 | 0 | 0 | 456 | 3587 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1036 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 8, webkit 12, 1 13, 2 8, 3 11, 4 15, 5 10, 6 11, 7 14, 8 8, 9 16, 10 9, 11 9, 12 10, 13 14, 14 11, 15 10, 16 11, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 50971750523 (2026-12-22), docs/tracking/branches/cursor/audit-parse5/lane-weights.json at evidence 3ca306f4e (run 50971750523; 0 of 59 files unread); mean 1111 s, largest 1111 s (+0 %); alone: none; unweighed (median 43 s): none; repeat budget 1111 s; planned/test seconds: 1 1110/594, 2 1111/631, 3 1110/597, 4 1111/609, 5 1110/494, 6 1111/589, 7 1111/596, 8 1110/523, 9 1111/601, 10 1110/475, 11 1110/573, 12 1111/558, 13 1111/722, 14 1110/651, 15 1111/501, 16 1110/598
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51018950273-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51018950273-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51018950273-local-webkit
  - 1: [e2e:teardown] deleted 75 user(s) owned by process 51018950273-local-1
  - 2: [e2e:teardown] deleted 37 user(s) owned by process 51018950273-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 51018950273-local-3
  - 4: [e2e:teardown] deleted 39 user(s) owned by process 51018950273-local-4
  - 5: [e2e:teardown] deleted 137 user(s) owned by process 51018950273-local-5
  - 6: [e2e:teardown] deleted 21 user(s) owned by process 51018950273-local-6
  - 7: [e2e:teardown] deleted 13 user(s) owned by process 51018950273-local-7
  - 8: [e2e:teardown] deleted 15 user(s) owned by process 51018950273-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 51018950273-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 51018950273-local-10
  - 11: [e2e:teardown] deleted 57 user(s) owned by process 51018950273-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 51018950273-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 51018950273-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 51018950273-local-14
  - 15: [e2e:teardown] deleted 25 user(s) owned by process 51018950273-local-15
  - 16: [e2e:teardown] deleted 37 user(s) owned by process 51018950273-local-16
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
RLS on 136 of 136 public tables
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
