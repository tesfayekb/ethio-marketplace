# Local backend proof (non-gating)

- Commit: `6ea825504490ecbd79033a82a47d3f7711df0799`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52816387226

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 643 | 105 | applied 821/821 | 67 | 0 | 0 | 21 | 88 |
| email | 269 | 127 | applied 821/821 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1037 | 105 | applied 821/821 | 92 | 0 | 0 | 24 | 116 |
| 1 | 972 | 145 | applied 821/821 | 94 | 0 | 1 | 13 | 108 |
| 2 | 916 | 104 | applied 821/821 | 324 | 0 | 0 | 82 | 406 |
| 3 | 941 | 103 | applied 821/821 | 138 | 0 | 0 | 12 | 150 |
| 4 | 879 | 104 | applied 821/821 | 132 | 0 | 0 | 18 | 150 |
| 5 | 900 | 111 | applied 821/821 | 179 | 0 | 0 | 103 | 282 |
| 6 | 786 | 89 | applied 821/821 | 223 | 0 | 0 | 47 | 270 |
| 7 | 763 | 105 | applied 821/821 | 253 | 0 | 0 | 1 | 254 |
| 8 | 813 | 105 | applied 821/821 | 164 | 0 | 0 | 44 | 208 |
| 9 | 894 | 132 | applied 821/821 | 274 | 0 | 0 | 6 | 280 |
| 10 | 821 | 104 | applied 821/821 | 223 | 0 | 0 | 21 | 244 |
| 11 | 996 | 143 | applied 821/821 | 204 | 0 | 0 | 20 | 224 |
| 12 | 813 | 102 | applied 821/821 | 234 | 0 | 0 | 20 | 254 |
| 13 | 789 | 91 | applied 821/821 | 213 | 0 | 0 | 1 | 214 |
| 14 | 793 | 87 | applied 821/821 | 161 | 0 | 0 | 28 | 189 |
| 15 | 1039 | 130 | applied 821/821 | 219 | 0 | 0 | 5 | 224 |
| 16 | 1039 | 125 | applied 821/821 | 250 | 0 | 0 | 12 | 262 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3450 | 0 | 1 | 478 | 3929 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 15 1039 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 15, email 19, webkit 15, 1 23, 2 15, 3 15, 4 14, 5 16, 6 12, 7 14, 8 15, 9 19, 10 14, 11 22, 12 14, 13 13, 14 12, 15 20, 16 19, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 52789726431 (2026-12-30), docs/tracking/branches/cursor/judges-net/lane-weights.json at evidence 89481b483 (run 52789726431; 0 of 78 files unread); mean 1196 s, largest 1196 s (+0 %); alone: none; unweighed (median 39 s): none; repeat budget 1196 s; planned/test seconds: 1 1195/706, 2 1196/693, 3 1196/719, 4 1195/676, 5 1196/672, 6 1196/585, 7 1195/543, 8 1195/589, 9 1195/632, 10 1196/604, 11 1196/732, 12 1195/592, 13 1196/594, 14 1196/601, 15 1196/763, 16 1196/783
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52816387226-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52816387226-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52816387226-local-webkit
  - 1: [e2e:teardown] deleted 61 user(s) owned by process 52816387226-local-1
  - 2: [e2e:teardown] deleted 95 user(s) owned by process 52816387226-local-2
  - 3: [e2e:teardown] deleted 33 user(s) owned by process 52816387226-local-3
  - 4: [e2e:teardown] deleted 15 user(s) owned by process 52816387226-local-4
  - 5: [e2e:teardown] deleted 29 user(s) owned by process 52816387226-local-5
  - 6: [e2e:teardown] deleted 35 user(s) owned by process 52816387226-local-6
  - 7: [e2e:teardown] deleted 61 user(s) owned by process 52816387226-local-7
  - 8: [e2e:teardown] deleted 93 user(s) owned by process 52816387226-local-8
  - 9: [e2e:teardown] deleted 79 user(s) owned by process 52816387226-local-9
  - 10: [e2e:teardown] deleted 15 user(s) owned by process 52816387226-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 52816387226-local-11
  - 12: [e2e:teardown] deleted 37 user(s) owned by process 52816387226-local-12
  - 13: [e2e:teardown] deleted 55 user(s) owned by process 52816387226-local-13
  - 14: [e2e:teardown] deleted 27 user(s) owned by process 52816387226-local-14
  - 15: [e2e:teardown] deleted 91 user(s) owned by process 52816387226-local-15
  - 16: [e2e:teardown] deleted 11 user(s) owned by process 52816387226-local-16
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

## Lane 1
- failure-crawl-admin-content.spec.ts / FAILURE CRAWL — the staff console's content pages (DEC-459 c) / FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read / mobile-360 — Error: /admin/listings/$listingId at 1280px: [client-error] Failed to load resource: net::ERR_FAILED

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
