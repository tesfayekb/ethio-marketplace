# Local backend proof (non-gating)

- Commit: `79db97d5bbdde12c4c3ce68a2cb30d0181dcd5fc`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50724212814

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 593 | 93 | applied 703/703 | 67 | 0 | 0 | 21 | 88 |
| email | 210 | 80 | applied 703/703 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1127 | 100 | applied 703/703 | 90 | 0 | 0 | 24 | 114 |
| 1 | 844 | 95 | applied 703/703 | 256 | 0 | 0 | 94 | 350 |
| 2 | 688 | 67 | applied 703/703 | 99 | 0 | 0 | 19 | 118 |
| 3 | 844 | 104 | applied 703/703 | 213 | 0 | 0 | 27 | 240 |
| 4 | 722 | 75 | applied 703/703 | 143 | 0 | 0 | 25 | 168 |
| 5 | 862 | 100 | applied 703/703 | 193 | 0 | 0 | 57 | 250 |
| 6 | 854 | 92 | applied 703/703 | 200 | 0 | 0 | 8 | 208 |
| 7 | 844 | 91 | applied 703/703 | 169 | 0 | 0 | 69 | 238 |
| 8 | 696 | 64 | applied 703/703 | 186 | 0 | 0 | 13 | 199 |
| 9 | 871 | 104 | applied 703/703 | 132 | 0 | 0 | 8 | 140 |
| 10 | 711 | 88 | applied 703/703 | 177 | 0 | 1 | 6 | 184 |
| 11 | 800 | 83 | applied 703/703 | 193 | 0 | 0 | 3 | 196 |
| 12 | 851 | 107 | applied 703/703 | 191 | 0 | 0 | 3 | 194 |
| 13 | 696 | 68 | applied 703/703 | 185 | 0 | 0 | 13 | 198 |
| 14 | 731 | 80 | applied 703/703 | 226 | 0 | 0 | 0 | 226 |
| 15 | 959 | 104 | applied 703/703 | 238 | 0 | 0 | 48 | 286 |
| 16 | 832 | 95 | applied 703/703 | 148 | 0 | 0 | 16 | 164 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3112 | 0 | 1 | 454 | 3567 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1127 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 13, email 9, webkit 14, 1 13, 2 8, 3 14, 4 9, 5 14, 6 13, 7 12, 8 7, 9 15, 10 12, 11 11, 12 16, 13 8, 14 10, 15 15, 16 13, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50697458360 (2026-12-21), docs/tracking/branches/cursor/stage2-1642/lane-weights.json at evidence 13e4f577a (run 50697458360; 0 of 56 files unread); mean 1093 s, largest 1094 s (+0 %); alone: none; unweighed (median 41 s): none; repeat budget 1094 s; planned/test seconds: 1 1094/622, 2 1092/519, 3 1094/612, 4 1094/543, 5 1093/647, 6 1094/628, 7 1093/629, 8 1094/513, 9 1094/621, 10 1094/519, 11 1093/589, 12 1093/629, 13 1094/525, 14 1093/563, 15 1093/723, 16 1094/607
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50724212814-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50724212814-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50724212814-local-webkit
  - 1: [e2e:teardown] deleted 45 user(s) owned by process 50724212814-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 50724212814-local-2
  - 3: [e2e:teardown] deleted 43 user(s) owned by process 50724212814-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 50724212814-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 50724212814-local-5
  - 6: [e2e:teardown] deleted 17 user(s) owned by process 50724212814-local-6
  - 7: [e2e:teardown] deleted 19 user(s) owned by process 50724212814-local-7
  - 8: [e2e:teardown] deleted 15 user(s) owned by process 50724212814-local-8
  - 9: [e2e:teardown] deleted 41 user(s) owned by process 50724212814-local-9
  - 10: [e2e:teardown] deleted 21 user(s) owned by process 50724212814-local-10
  - 11: [e2e:teardown] deleted 13 user(s) owned by process 50724212814-local-11
  - 12: [e2e:teardown] deleted 83 user(s) owned by process 50724212814-local-12
  - 13: [e2e:teardown] deleted 33 user(s) owned by process 50724212814-local-13
  - 14: [e2e:teardown] deleted 77 user(s) owned by process 50724212814-local-14
  - 15: [e2e:teardown] deleted 33 user(s) owned by process 50724212814-local-15
  - 16: [e2e:teardown] deleted 47 user(s) owned by process 50724212814-local-16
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

## Lane 10
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
