# Local backend proof (non-gating)

- Commit: `0d96207c7892be5addebe998eda7d5811b34775c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46378377752

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 486 | 71 | applied 578/578 | 41 | 0 | 0 | 17 | 58 |
| email | 201 | 66 | applied 578/578 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1077 | 89 | applied 578/578 | 82 | 0 | 0 | 24 | 106 |
| 1 | 806 | 75 | applied 578/578 | 75 | 0 | 0 | 19 | 94 |
| 2 | 843 | 88 | applied 578/578 | 238 | 0 | 0 | 112 | 350 |
| 3 | 624 | 67 | applied 578/578 | 153 | 0 | 0 | 25 | 178 |
| 4 | 619 | 65 | applied 578/578 | 135 | 0 | 0 | 17 | 152 |
| 5 | 645 | 69 | applied 578/578 | 102 | 0 | 0 | 14 | 116 |
| 6 | 624 | 69 | applied 578/578 | 176 | 0 | 0 | 0 | 176 |
| 7 | 709 | 69 | applied 578/578 | 179 | 0 | 0 | 1 | 180 |
| 8 | 595 | 68 | applied 578/578 | 197 | 0 | 0 | 83 | 280 |
| 9 | 689 | 76 | applied 578/578 | 200 | 0 | 0 | 22 | 222 |
| 10 | 658 | 68 | applied 578/578 | 190 | 0 | 0 | 4 | 194 |
| 11 | 700 | 71 | applied 578/578 | 147 | 0 | 1 | 7 | 155 |
| 12 | 648 | 67 | applied 578/578 | 181 | 0 | 0 | 3 | 184 |
| 13 | 632 | 69 | applied 578/578 | 164 | 0 | 0 | 48 | 212 |
| 14 | 626 | 58 | applied 578/578 | 114 | 0 | 0 | 20 | 134 |
| 15 | 579 | 57 | applied 578/578 | 221 | 0 | 0 | 1 | 222 |
| 16 | 675 | 72 | applied 578/578 | 152 | 0 | 0 | 4 | 156 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2753 | 0 | 1 | 421 | 3175 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1077 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 8, email 7, webkit 12, 1 9, 2 12, 3 7, 4 7, 5 7, 6 7, 7 7, 8 7, 9 9, 10 7, 11 8, 12 7, 13 7, 14 6, 15 6, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46375826987 (2026-11-30), docs/tracking/branches/lovable/next/lane-weights.json at evidence c41df82c2 (run 46375826987; 0 of 13 files unread); mean 985 s, largest 986 s (+0 %); alone: none; unweighed (median 49 s): none; repeat budget 986 s; planned/test seconds: 1 986/616, 2 984/640, 3 986/441, 4 984/446, 5 986/462, 6 984/448, 7 984/534, 8 985/434, 9 985/476, 10 984/468, 11 985/515, 12 985/465, 13 985/444, 14 986/460, 15 984/409, 16 984/490
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46378377752-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46378377752-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46378377752-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46378377752-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46378377752-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 46378377752-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 46378377752-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 46378377752-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46378377752-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46378377752-local-7
  - 8: [e2e:teardown] deleted 9 user(s) owned by process 46378377752-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 46378377752-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46378377752-local-10
  - 11: [e2e:teardown] deleted 27 user(s) owned by process 46378377752-local-11
  - 12: [e2e:teardown] deleted 33 user(s) owned by process 46378377752-local-12
  - 13: [e2e:teardown] deleted 29 user(s) owned by process 46378377752-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 46378377752-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46378377752-local-15
  - 16: [e2e:teardown] deleted 47 user(s) owned by process 46378377752-local-16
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
RLS on 96 of 96 public tables
Default grants in public: postgres | f | {postgres=X/postgres}; postgres | r | {postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}; postgres | S | {postgres=rwU/postgres,service_role=rwU/postgres}; supabase_admin | f | {postgres=X/supabase_admin,anon=X/supabase_admin,authenticated=X/supabase_admin,service_role=X/supabase_admin}; supabase_admin | r | {postgres=arwdDxtm/supabase_admin,anon=arwdDxtm/supabase_admin,authenticated=arwdDxtm/supabase_admin,service_role=arwdDxtm/supabase_admin}; supabase_admin | S | {postgres=rwU/supabase_admin,anon=rwU/supabase_admin,authenticated=rwU/supabase_admin,service_role=rwU/supabase_admin}
- Status:
certutil: present
Status variables: ANON_KEY, API_URL, DB_URL, GRAPHQL_URL, INBUCKET_URL, JWT_SECRET, MAILPIT_URL, PUBLISHABLE_KEY, REST_URL, S3_PROTOCOL_ACCESS_KEY_ID, S3_PROTOCOL_ACCESS_KEY_SECRET, S3_PROTOCOL_REGION, SECRET_KEY, SERVICE_ROLE_KEY, STORAGE_S3_URL
Keys used: ANON_KEY, SERVICE_ROLE_KEY
API: https://127.0.0.1:31321 (per-run certificate authority)
Database container: supabase_db_ethio-ci-local
pg_cron: available 1.6.4; cron.launch_active_jobs settings: 1
Restored (cron.launch_active_jobs, autovacuum, scheduler sessions): on on 1
Start proofs (DEC-313): PostgREST serves job_runs; the sign-up hook answered 200

## Lane 11
- dialogs.spec.ts / one dialog look (turn S6-1) / DLG-E5 focus goes in on open and back to the trigger on Escape; the page does not move / desktop-1280 — Error: style-dialog: the page did not scroll

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
