# Local backend proof (non-gating)

- Commit: `1a22ed3774fe2f242b05a6561bc85ac25488500e`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49076596897

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 653 | 97 | applied 673/673 | 68 | 0 | 0 | 20 | 88 |
| email | 238 | 88 | applied 673/673 | 6 | 0 | 0 | 0 | 6 |
| webkit | 882 | 77 | applied 673/673 | 90 | 0 | 0 | 24 | 114 |
| 1 | not run | 92 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 2 | not run | 76 | applied 673/673 | 0 | 0 | 0 | 0 | 0 |
| 3 | 695 | 79 | applied 673/673 | 127 | 0 | 0 | 5 | 132 |
| 4 | 633 | 77 | applied 673/673 | 243 | 0 | 1 | 22 | 266 |
| 5 | 762 | 77 | applied 673/673 | 91 | 0 | 0 | 9 | 100 |
| 6 | 640 | 76 | applied 673/673 | 213 | 0 | 0 | 1 | 214 |
| 7 | 824 | 90 | applied 673/673 | 143 | 0 | 0 | 11 | 154 |
| 8 | 682 | 79 | applied 673/673 | 123 | 0 | 0 | 11 | 134 |
| 9 | 765 | 78 | applied 673/673 | 170 | 0 | 0 | 16 | 186 |
| 10 | 791 | 96 | applied 673/673 | 141 | 0 | 0 | 23 | 164 |
| 11 | 783 | 90 | applied 673/673 | 170 | 0 | 0 | 6 | 176 |
| 12 | 680 | 77 | applied 673/673 | 163 | 0 | 0 | 87 | 250 |
| 13 | 961 | 77 | applied 673/673 | 186 | 0 | 0 | 26 | 212 |
| 14 | 709 | 76 | applied 673/673 | 232 | 0 | 0 | 27 | 259 |
| 15 | 669 | 74 | applied 673/673 | 230 | 0 | 0 | 2 | 232 |
| 16 | 813 | 80 | applied 673/673 | 284 | 0 | 0 | 58 | 342 |
| repeat | 1092 | 80 | applied 673/673 | 329 | 6 | 0 | 5 | 340 |
| TOTAL | — | — | — | 3009 | 6 | 1 | 353 | 3369 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1092 s
- Repeat lane (DEC-283): Repeat cost: weights from run 49069632102 (2026-12-13), docs/tracking/branches/cursor/stage2-b13/lane-weights.json at evidence 419fd52d1 (run 49069632102; 0 of 43 files unread); mean 5.4 s a repeated test, 182.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.3 s; Repeat: each 5 on both projects; 34 tests selected, 34 repeated; budget 1050 s at 5.4 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 5 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 13, email 12, webkit 9, 1 13, 2 9, 3 10, 4 9, 5 9, 6 9, 7 12, 8 10, 9 10, 10 13, 11 12, 12 9, 13 9, 14 9, 15 9, 16 10, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 145 files, weights from run 49069632102 (2026-12-13), docs/tracking/branches/cursor/stage2-b13/lane-weights.json at evidence 419fd52d1 (run 49069632102; 0 of 43 files unread); mean 1048 s, largest 1050 s (+0 %); alone: none; unweighed (median 47 s): failure-crawl-admin-system.spec.ts; repeat budget 1050 s; planned/test seconds: 1 1047/not run, 2 1049/not run, 3 1047/502, 4 1047/461, 5 1048/570, 6 1047/462, 7 1048/611, 8 1048/483, 9 1049/570, 10 1049/580, 11 1048/571, 12 1050/489, 13 1049/766, 14 1049/520, 15 1050/477, 16 1049/616
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49076596897-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49076596897-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49076596897-local-webkit
  - 1: not found
  - 2: not found
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 49076596897-local-3
  - 4: [e2e:teardown] deleted 23 user(s) owned by process 49076596897-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 49076596897-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 49076596897-local-6
  - 7: [e2e:teardown] deleted 21 user(s) owned by process 49076596897-local-7
  - 8: [e2e:teardown] deleted 57 user(s) owned by process 49076596897-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 49076596897-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 49076596897-local-10
  - 11: [e2e:teardown] deleted 23 user(s) owned by process 49076596897-local-11
  - 12: [e2e:teardown] deleted 19 user(s) owned by process 49076596897-local-12
  - 13: [e2e:teardown] deleted 15 user(s) owned by process 49076596897-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 49076596897-local-14
  - 15: [e2e:teardown] deleted 65 user(s) owned by process 49076596897-local-15
  - 16: [e2e:teardown] deleted 59 user(s) owned by process 49076596897-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 49076596897-local-repeat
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

## Lane 1
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 2
- Step failure:
Step smoke: outcome cancelled
  
- No JSON results; smoke cancelled

## Lane 4
- posting-routes.spec.ts / POSTING ROUTES / PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117) / mobile-360 — Error: "deadlock detected"

## Lane repeat
- Step failure:
Step smoke: outcome cancelled
  repeat-cap: failed
- legal-certify.spec.ts / Legal certification / LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today / mobile-360 — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
- legal-certify.spec.ts / Legal certification / LG-21 the statement is certified once per ad: edits, renewals and photos ask again only for a new version / mobile-360 — Error: {"data":null,"error":"deadlock detected"}
- legal-certify.spec.ts / Legal certification / LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today / mobile-360 — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
- legal-certify.spec.ts / Legal certification / LG-21 the statement is certified once per ad: edits, renewals and photos ask again only for a new version / desktop-1280 — Error: {"data":null,"error":"deadlock detected"}
- legal-certify.spec.ts / Legal certification / LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today / desktop-1280 — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
- legal-certify.spec.ts / Legal certification / LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today / desktop-1280 — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
