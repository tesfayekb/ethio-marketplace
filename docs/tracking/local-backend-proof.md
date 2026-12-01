# Local backend proof (non-gating)

- Commit: `9c1d67ec3e9cdb312c5524f2e110278970bfc87c`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46552214329

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 569 | 90 | applied 580/580 | 41 | 0 | 0 | 17 | 58 |
| email | 220 | 83 | applied 580/580 | 6 | 0 | 0 | 0 | 6 |
| webkit | 852 | 62 | applied 580/580 | 82 | 0 | 0 | 24 | 106 |
| 1 | 928 | 89 | applied 580/580 | 107 | 0 | 0 | 13 | 120 |
| 2 | 727 | 74 | applied 580/580 | 216 | 0 | 0 | 86 | 302 |
| 3 | 673 | 73 | applied 580/580 | 97 | 0 | 0 | 7 | 104 |
| 4 | 654 | 63 | applied 580/580 | 119 | 0 | 0 | 53 | 172 |
| 5 | 652 | 70 | applied 580/580 | 133 | 0 | 0 | 15 | 148 |
| 6 | 739 | 80 | applied 580/580 | 158 | 0 | 0 | 46 | 204 |
| 7 | 588 | 57 | applied 580/580 | 157 | 0 | 0 | 3 | 160 |
| 8 | 616 | 69 | applied 580/580 | 144 | 0 | 0 | 0 | 144 |
| 9 | 781 | 74 | applied 580/580 | 192 | 0 | 0 | 0 | 192 |
| 10 | 820 | 89 | applied 580/580 | 162 | 0 | 0 | 24 | 186 |
| 11 | 604 | 70 | applied 580/580 | 234 | 0 | 0 | 12 | 246 |
| 12 | 659 | 67 | applied 580/580 | 217 | 0 | 0 | 5 | 222 |
| 13 | 625 | 68 | applied 580/580 | 187 | 0 | 0 | 17 | 204 |
| 14 | 695 | 67 | applied 580/580 | 162 | 0 | 0 | 82 | 244 |
| 15 | 732 | 70 | applied 580/580 | 172 | 0 | 0 | 16 | 188 |
| 16 | 775 | 80 | applied 580/580 | 170 | 0 | 0 | 3 | 173 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2756 | 0 | 0 | 423 | 3179 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 928 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 12, email 11, webkit 7, 1 12, 2 9, 3 9, 4 7, 5 7, 6 10, 7 6, 8 7, 9 9, 10 12, 11 7, 12 7, 13 7, 14 7, 15 8, 16 10, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46543500114 (2026-12-01), docs/tracking/branches/lovable/next/lane-weights.json at evidence d53127da7 (run 46543500114; 0 of 16 files unread); mean 918 s, largest 919 s (+0 %); alone: none; unweighed (median 46 s): none; repeat budget 919 s; planned/test seconds: 1 918/712, 2 918/518, 3 918/476, 4 919/475, 5 917/466, 6 918/518, 7 918/431, 8 919/424, 9 917/581, 10 918/600, 11 919/414, 12 917/465, 13 917/455, 14 919/525, 15 919/547, 16 918/572
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46552214329-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46552214329-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46552214329-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46552214329-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46552214329-local-2
  - 3: [e2e:teardown] deleted 5 user(s) owned by process 46552214329-local-3
  - 4: [e2e:teardown] deleted 13 user(s) owned by process 46552214329-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46552214329-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 46552214329-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46552214329-local-7
  - 8: [e2e:teardown] deleted 47 user(s) owned by process 46552214329-local-8
  - 9: [e2e:teardown] deleted 11 user(s) owned by process 46552214329-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 46552214329-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 46552214329-local-11
  - 12: [e2e:teardown] deleted 11 user(s) owned by process 46552214329-local-12
  - 13: [e2e:teardown] deleted 25 user(s) owned by process 46552214329-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 46552214329-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46552214329-local-15
  - 16: [e2e:teardown] deleted 19 user(s) owned by process 46552214329-local-16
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

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
