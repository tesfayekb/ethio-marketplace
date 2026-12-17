# Local backend proof (non-gating)

- Commit: `2d0d03c425fa4e8fa9852a1499304503078d2498`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49967837861

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 522 | 78 | applied 682/682 | 67 | 0 | 0 | 21 | 88 |
| email | 226 | 83 | applied 682/682 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1062 | 88 | applied 682/682 | 90 | 0 | 0 | 24 | 114 |
| 1 | 949 | 89 | applied 682/682 | 271 | 0 | 0 | 77 | 348 |
| 2 | 684 | 77 | applied 682/682 | 161 | 0 | 0 | 47 | 208 |
| 3 | 875 | 88 | applied 682/682 | 185 | 0 | 0 | 63 | 248 |
| 4 | 754 | 93 | applied 682/682 | 186 | 0 | 0 | 12 | 198 |
| 5 | 765 | 80 | applied 682/682 | 176 | 0 | 0 | 16 | 192 |
| 6 | 709 | 78 | applied 682/682 | 185 | 0 | 0 | 11 | 196 |
| 7 | 847 | 100 | applied 682/682 | 110 | 0 | 0 | 14 | 124 |
| 8 | 919 | 102 | applied 682/682 | 232 | 0 | 0 | 2 | 234 |
| 9 | 713 | 76 | applied 682/682 | 175 | 0 | 1 | 0 | 176 |
| 10 | 768 | 80 | applied 682/682 | 162 | 0 | 0 | 25 | 187 |
| 11 | 687 | 78 | applied 682/682 | 133 | 0 | 0 | 13 | 146 |
| 12 | 751 | 78 | applied 682/682 | 140 | 0 | 0 | 18 | 158 |
| 13 | 717 | 79 | applied 682/682 | 133 | 0 | 0 | 25 | 158 |
| 14 | 723 | 78 | applied 682/682 | 186 | 0 | 0 | 78 | 264 |
| 15 | 779 | 79 | applied 682/682 | 196 | 0 | 0 | 2 | 198 |
| 16 | 826 | 85 | applied 682/682 | 247 | 0 | 1 | 2 | 250 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3041 | 0 | 2 | 450 | 3493 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1062 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 9, email 11, webkit 11, 1 12, 2 9, 3 12, 4 13, 5 10, 6 9, 7 14, 8 14, 9 9, 10 10, 11 9, 12 10, 13 9, 14 9, 15 10, 16 11, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 148 files, weights from run 49834837662 (2026-12-16), docs/tracking/branches/cursor/stage3-a1b/lane-weights.json at evidence 438c2d136 (run 49834837662; 0 of 50 files unread); mean 1036 s, largest 1036 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1036 s; planned/test seconds: 1 1036/739, 2 1036/517, 3 1036/629, 4 1036/551, 5 1036/571, 6 1036/527, 7 1036/625, 8 1036/687, 9 1035/519, 10 1036/576, 11 1035/497, 12 1036/560, 13 1036/514, 14 1036/533, 15 1036/571, 16 1036/610
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49967837861-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49967837861-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49967837861-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 49967837861-local-1
  - 2: [e2e:teardown] deleted 13 user(s) owned by process 49967837861-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 49967837861-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 49967837861-local-4
  - 5: [e2e:teardown] deleted 15 user(s) owned by process 49967837861-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 49967837861-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 49967837861-local-7
  - 8: [e2e:teardown] deleted 21 user(s) owned by process 49967837861-local-8
  - 9: [e2e:teardown] deleted 92 user(s) owned by process 49967837861-local-9
  - 10: [e2e:teardown] deleted 55 user(s) owned by process 49967837861-local-10
  - 11: [e2e:teardown] deleted 13 user(s) owned by process 49967837861-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 49967837861-local-12
  - 13: [e2e:teardown] deleted 17 user(s) owned by process 49967837861-local-13
  - 14: [e2e:teardown] deleted 57 user(s) owned by process 49967837861-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 49967837861-local-15
  - 16: [e2e:teardown] deleted 35 user(s) owned by process 49967837861-local-16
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

## Lane 9
- admin-users.spec.ts / U1 admin users / AU-5 seam: a deactivated account cannot write a listing / desktop-1280 — Test timeout of 60000ms exceeded.

## Lane 16
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
