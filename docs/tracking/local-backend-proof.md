# Local backend proof (non-gating)

- Commit: `71d6b30ca6c2e16971db1deb10aebedabea08224`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50734684306

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 522 | 79 | applied 704/704 | 67 | 0 | 0 | 21 | 88 |
| email | 242 | 101 | applied 704/704 | 6 | 0 | 0 | 0 | 6 |
| webkit | 859 | 80 | applied 704/704 | 90 | 0 | 0 | 24 | 114 |
| 1 | 916 | 91 | applied 704/704 | 271 | 0 | 0 | 109 | 380 |
| 2 | 816 | 102 | applied 704/704 | 71 | 0 | 0 | 21 | 92 |
| 3 | 813 | 90 | applied 704/704 | 118 | 0 | 0 | 24 | 142 |
| 4 | 881 | 101 | applied 704/704 | 217 | 0 | 0 | 47 | 264 |
| 5 | 904 | 104 | applied 704/704 | 246 | 0 | 0 | 2 | 248 |
| 6 | 980 | 104 | applied 704/704 | 160 | 0 | 0 | 38 | 198 |
| 7 | 717 | 79 | applied 704/704 | 118 | 0 | 0 | 24 | 142 |
| 8 | 656 | 78 | applied 704/704 | 160 | 0 | 0 | 2 | 162 |
| 9 | 869 | 99 | applied 704/704 | 217 | 0 | 0 | 3 | 220 |
| 10 | 960 | 111 | applied 704/704 | 223 | 0 | 0 | 15 | 238 |
| 11 | 695 | 79 | applied 704/704 | 207 | 0 | 0 | 7 | 214 |
| 12 | 696 | 81 | applied 704/704 | 169 | 0 | 1 | 2 | 172 |
| 13 | 857 | 94 | applied 704/704 | 105 | 0 | 0 | 27 | 132 |
| 14 | 923 | 112 | applied 704/704 | 224 | 0 | 0 | 20 | 244 |
| 15 | 886 | 100 | applied 704/704 | 238 | 0 | 0 | 2 | 240 |
| 16 | 1030 | 104 | applied 704/704 | 205 | 0 | 0 | 66 | 271 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3112 | 0 | 1 | 454 | 3567 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 16 1030 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 14, webkit 10, 1 12, 2 14, 3 12, 4 14, 5 15, 6 15, 7 9, 8 9, 9 14, 10 16, 11 10, 12 10, 13 13, 14 16, 15 14, 16 15, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50724212814 (2026-12-21), docs/tracking/branches/cursor/rules-4-2/lane-weights.json at evidence f9ce0496c (run 50724212814; 0 of 57 files unread); mean 1101 s, largest 1101 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1101 s; planned/test seconds: 1 1101/701, 2 1100/595, 3 1101/598, 4 1100/652, 5 1099/670, 6 1100/750, 7 1101/538, 8 1100/472, 9 1101/657, 10 1100/726, 11 1100/503, 12 1100/505, 13 1101/638, 14 1101/693, 15 1101/671, 16 1100/808
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50734684306-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50734684306-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50734684306-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 50734684306-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 50734684306-local-2
  - 3: [e2e:teardown] deleted 23 user(s) owned by process 50734684306-local-3
  - 4: [e2e:teardown] deleted 87 user(s) owned by process 50734684306-local-4
  - 5: [e2e:teardown] deleted 51 user(s) owned by process 50734684306-local-5
  - 6: [e2e:teardown] deleted 31 user(s) owned by process 50734684306-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 50734684306-local-7
  - 8: [e2e:teardown] deleted 51 user(s) owned by process 50734684306-local-8
  - 9: [e2e:teardown] deleted 63 user(s) owned by process 50734684306-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 50734684306-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 50734684306-local-11
  - 12: [e2e:teardown] deleted 29 user(s) owned by process 50734684306-local-12
  - 13: [e2e:teardown] deleted 15 user(s) owned by process 50734684306-local-13
  - 14: [e2e:teardown] deleted 35 user(s) owned by process 50734684306-local-14
  - 15: [e2e:teardown] deleted 49 user(s) owned by process 50734684306-local-15
  - 16: [e2e:teardown] deleted 43 user(s) owned by process 50734684306-local-16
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

## Lane 12
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
