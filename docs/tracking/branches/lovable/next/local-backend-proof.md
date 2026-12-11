# Local backend proof (non-gating)

- Commit: `8068ca6e1e9e6b428b3de15231fbdb63ebd48707`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48797397155

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 662 | 80 | applied 664/664 | 63 | 0 | 0 | 17 | 80 |
| email | 198 | 76 | applied 664/664 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1109 | 99 | applied 664/664 | 90 | 0 | 0 | 24 | 114 |
| 1 | 875 | 74 | applied 664/664 | 98 | 0 | 0 | 14 | 112 |
| 2 | 884 | 97 | applied 664/664 | 259 | 0 | 0 | 85 | 344 |
| 3 | 780 | 93 | applied 664/664 | 187 | 0 | 0 | 7 | 194 |
| 4 | 762 | 78 | applied 664/664 | 98 | 0 | 0 | 10 | 108 |
| 5 | 789 | 84 | applied 664/664 | 132 | 0 | 0 | 35 | 167 |
| 6 | 769 | 83 | applied 664/664 | 167 | 0 | 0 | 19 | 186 |
| 7 | 919 | 98 | applied 664/664 | 119 | 0 | 0 | 1 | 120 |
| 8 | 756 | 78 | applied 664/664 | 250 | 0 | 0 | 8 | 258 |
| 9 | 853 | 99 | applied 664/664 | 166 | 0 | 0 | 58 | 224 |
| 10 | 770 | 86 | applied 664/664 | 212 | 0 | 0 | 4 | 216 |
| 11 | 788 | 99 | applied 664/664 | 215 | 0 | 0 | 33 | 248 |
| 12 | 837 | 89 | applied 664/664 | 120 | 0 | 0 | 20 | 140 |
| 13 | 699 | 78 | applied 664/664 | 242 | 0 | 0 | 60 | 302 |
| 14 | 749 | 76 | applied 664/664 | 176 | 0 | 0 | 8 | 184 |
| 15 | 719 | 65 | applied 664/664 | 210 | 0 | 0 | 38 | 248 |
| 16 | 807 | 86 | applied 664/664 | 179 | 0 | 0 | 1 | 180 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2989 | 0 | 0 | 442 | 3431 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1109 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 10, email 9, webkit 14, 1 9, 2 13, 3 13, 4 9, 5 10, 6 10, 7 14, 8 10, 9 14, 10 11, 11 14, 12 12, 13 9, 14 9, 15 7, 16 11, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 140 files, weights from run 48764491053 (2026-12-11), docs/tracking/branches/cursor/stage2-b8/lane-weights.json at evidence a4be40e7c (run 48764491053; 0 of 38 files unread); mean 992 s, largest 993 s (+0 %); alone: none; unweighed (median 46 s): none; repeat budget 993 s; planned/test seconds: 1 992/688, 2 992/658, 3 992/569, 4 992/576, 5 992/571, 6 992/549, 7 992/627, 8 993/554, 9 992/625, 10 992/557, 11 991/565, 12 992/559, 13 993/520, 14 991/561, 15 992/548, 16 992/560
- Teardown:
  - smoke: [e2e:teardown] deleted 14 user(s) owned by process 48797397155-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 48797397155-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 48797397155-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 48797397155-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 48797397155-local-2
  - 3: [e2e:teardown] deleted 21 user(s) owned by process 48797397155-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 48797397155-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 48797397155-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 48797397155-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 48797397155-local-7
  - 8: [e2e:teardown] deleted 27 user(s) owned by process 48797397155-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 48797397155-local-9
  - 10: [e2e:teardown] deleted 75 user(s) owned by process 48797397155-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 48797397155-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 48797397155-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 48797397155-local-13
  - 14: [e2e:teardown] deleted 19 user(s) owned by process 48797397155-local-14
  - 15: [e2e:teardown] deleted 51 user(s) owned by process 48797397155-local-15
  - 16: [e2e:teardown] deleted 47 user(s) owned by process 48797397155-local-16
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
RLS on 115 of 115 public tables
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
