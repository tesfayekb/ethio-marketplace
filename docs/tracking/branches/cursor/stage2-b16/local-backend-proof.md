# Local backend proof (non-gating)

- Commit: `7daadbc673de7ab53187a3ccef0c9543f8f844ec`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49242745119

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 683 | 100 | applied 675/675 | 67 | 0 | 0 | 21 | 88 |
| email | 210 | 78 | applied 675/675 | 6 | 0 | 0 | 0 | 6 |
| webkit | 860 | 75 | applied 675/675 | 90 | 0 | 0 | 24 | 114 |
| 1 | 721 | 75 | applied 675/675 | 280 | 0 | 1 | 123 | 404 |
| 2 | 857 | 89 | applied 675/675 | 162 | 0 | 0 | 14 | 176 |
| 3 | 824 | 101 | applied 675/675 | 135 | 0 | 0 | 5 | 140 |
| 4 | 742 | 78 | applied 675/675 | 117 | 0 | 0 | 31 | 148 |
| 5 | 692 | 77 | applied 675/675 | 232 | 0 | 0 | 4 | 236 |
| 6 | 877 | 94 | applied 675/675 | 215 | 0 | 0 | 27 | 242 |
| 7 | 762 | 78 | applied 675/675 | 190 | 0 | 0 | 2 | 192 |
| 8 | 724 | 67 | applied 675/675 | 197 | 0 | 0 | 3 | 200 |
| 9 | 772 | 81 | applied 675/675 | 150 | 0 | 0 | 28 | 178 |
| 10 | 734 | 76 | applied 675/675 | 169 | 0 | 0 | 11 | 180 |
| 11 | 701 | 77 | applied 675/675 | 213 | 0 | 0 | 105 | 318 |
| 12 | 719 | 77 | applied 675/675 | 143 | 0 | 1 | 3 | 147 |
| 13 | 683 | 78 | applied 675/675 | 150 | 0 | 0 | 16 | 166 |
| 14 | 734 | 78 | applied 675/675 | 172 | 0 | 0 | 16 | 188 |
| 15 | 728 | 74 | applied 675/675 | 159 | 0 | 0 | 13 | 172 |
| 16 | 730 | 76 | applied 675/675 | 179 | 0 | 0 | 3 | 182 |
| repeat | 1228 | 98 | applied 675/675 | 99 | 0 | 0 | 9 | 108 |
| TOTAL | — | — | — | 3125 | 0 | 2 | 458 | 3585 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1228 s
- Repeat lane (DEC-283): Not repeated: e2e/admin-services.spec.ts (23 tests); Not repeated: e2e/admin-translations-governance.spec.ts (16 tests); Repeat by id: e2e/admin-services.spec.ts — ASF-3 (1 of 24 tests, the ids on lines this push changed); Repeat cost: weights from run 49202269725 (2026-12-14), docs/tracking/branches/lovable/next/lane-weights.json at evidence 11bd0efee (run 49202269725; 0 of 45 files unread); mean 17.0 s a repeated test, 305.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 2.8 s; Repeat: each 3 on both projects; 57 tests selected, 18 repeated; budget 990 s at 17.0 s a test; directly changed: 2 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 3 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 14, email 9, webkit 9, 1 9, 2 12, 3 14, 4 10, 5 9, 6 13, 7 10, 8 8, 9 10, 10 9, 11 9, 12 9, 13 9, 14 10, 15 9, 16 9, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49202269725 (2026-12-14), docs/tracking/branches/lovable/next/lane-weights.json at evidence 11bd0efee (run 49202269725; 0 of 45 files unread); mean 989 s, largest 990 s (+0 %); alone: none; unweighed (median 38 s): none; repeat budget 990 s; planned/test seconds: 1 989/542, 2 988/651, 3 988/602, 4 988/547, 5 988/521, 6 990/651, 7 988/571, 8 988/549, 9 988/573, 10 990/540, 11 988/519, 12 990/527, 13 988/488, 14 990/538, 15 988/543, 16 989/541
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49242745119-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49242745119-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49242745119-local-webkit
  - 1: [e2e:teardown] deleted 55 user(s) owned by process 49242745119-local-1
  - 2: [e2e:teardown] deleted 21 user(s) owned by process 49242745119-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 49242745119-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 49242745119-local-4
  - 5: [e2e:teardown] deleted 19 user(s) owned by process 49242745119-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 49242745119-local-6
  - 7: [e2e:teardown] deleted 49 user(s) owned by process 49242745119-local-7
  - 8: [e2e:teardown] deleted 47 user(s) owned by process 49242745119-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 49242745119-local-9
  - 10: [e2e:teardown] deleted 23 user(s) owned by process 49242745119-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 49242745119-local-11
  - 12: [e2e:teardown] deleted 27 user(s) owned by process 49242745119-local-12
  - 13: [e2e:teardown] deleted 5 user(s) owned by process 49242745119-local-13
  - 14: [e2e:teardown] deleted 3 user(s) owned by process 49242745119-local-14
  - 15: [e2e:teardown] deleted 33 user(s) owned by process 49242745119-local-15
  - 16: [e2e:teardown] deleted 25 user(s) owned by process 49242745119-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 49242745119-local-repeat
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
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / mobile-360 — Error: expect(locator).toHaveCount(expected) failed

## Lane 12
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
