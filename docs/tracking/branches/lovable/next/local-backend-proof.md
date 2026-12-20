# Local backend proof (non-gating)

- Commit: `23232727ad394f68dc5ac004ccd1217f461d6e25`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50656317847

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 521 | 86 | applied 696/696 | 67 | 0 | 0 | 21 | 88 |
| email | 260 | 108 | applied 696/696 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1013 | 84 | applied 696/696 | 90 | 0 | 0 | 24 | 114 |
| 1 | 801 | 81 | applied 696/696 | 251 | 0 | 0 | 77 | 328 |
| 2 | 752 | 77 | applied 696/696 | 168 | 0 | 0 | 12 | 180 |
| 3 | 784 | 86 | applied 696/696 | 121 | 0 | 0 | 7 | 128 |
| 4 | 854 | 93 | applied 696/696 | 186 | 0 | 0 | 10 | 196 |
| 5 | 871 | 106 | applied 696/696 | 172 | 0 | 0 | 20 | 192 |
| 6 | 845 | 90 | applied 696/696 | 104 | 0 | 0 | 12 | 116 |
| 7 | 708 | 81 | applied 696/696 | 161 | 0 | 0 | 74 | 235 |
| 8 | 722 | 84 | applied 696/696 | 143 | 0 | 0 | 33 | 176 |
| 9 | 763 | 83 | applied 696/696 | 180 | 0 | 0 | 2 | 182 |
| 10 | 802 | 88 | applied 696/696 | 198 | 0 | 0 | 12 | 210 |
| 11 | 678 | 82 | applied 696/696 | 250 | 0 | 0 | 6 | 256 |
| 12 | 749 | 80 | applied 696/696 | 188 | 0 | 1 | 41 | 230 |
| 13 | 821 | 80 | applied 696/696 | 189 | 0 | 0 | 3 | 192 |
| 14 | 704 | 79 | applied 696/696 | 184 | 0 | 0 | 16 | 200 |
| 15 | 705 | 66 | applied 696/696 | 183 | 0 | 0 | 23 | 206 |
| 16 | 696 | 77 | applied 696/696 | 237 | 0 | 0 | 61 | 298 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3078 | 0 | 1 | 454 | 3533 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1013 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 11, email 16, webkit 10, 1 10, 2 9, 3 12, 4 12, 5 15, 6 12, 7 10, 8 11, 9 11, 10 12, 11 10, 12 10, 13 10, 14 9, 15 8, 16 9, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 151 files, weights from run 50602123762 (2026-12-20), docs/tracking/branches/lovable/next/lane-weights.json at evidence ec572a9c3 (run 50602123762; 0 of 54 files unread); mean 1030 s, largest 1031 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1031 s; planned/test seconds: 1 1030/603, 2 1030/563, 3 1031/578, 4 1030/613, 5 1029/637, 6 1031/637, 7 1031/512, 8 1029/527, 9 1030/566, 10 1030/598, 11 1030/492, 12 1030/556, 13 1029/623, 14 1029/535, 15 1029/524, 16 1031/507
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50656317847-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50656317847-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50656317847-local-webkit
  - 1: [e2e:teardown] deleted 21 user(s) owned by process 50656317847-local-1
  - 2: [e2e:teardown] deleted 131 user(s) owned by process 50656317847-local-2
  - 3: [e2e:teardown] deleted 47 user(s) owned by process 50656317847-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 50656317847-local-4
  - 5: [e2e:teardown] deleted 55 user(s) owned by process 50656317847-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 50656317847-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 50656317847-local-7
  - 8: [e2e:teardown] deleted 13 user(s) owned by process 50656317847-local-8
  - 9: [e2e:teardown] deleted 41 user(s) owned by process 50656317847-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 50656317847-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 50656317847-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 50656317847-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 50656317847-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 50656317847-local-14
  - 15: [e2e:teardown] deleted 19 user(s) owned by process 50656317847-local-15
  - 16: [e2e:teardown] deleted 17 user(s) owned by process 50656317847-local-16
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
RLS on 128 of 128 public tables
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

## Lane 12
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
