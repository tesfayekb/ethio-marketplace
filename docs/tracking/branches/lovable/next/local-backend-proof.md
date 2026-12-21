# Local backend proof (non-gating)

- Commit: `95918e65e7059a933dc7d514ee02ab793d3802db`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50753573693

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 534 | 78 | applied 704/704 | 67 | 0 | 0 | 21 | 88 |
| email | 196 | 82 | applied 704/704 | 6 | 0 | 0 | 0 | 6 |
| webkit | 845 | 78 | applied 704/704 | 90 | 0 | 0 | 24 | 114 |
| 1 | 866 | 100 | applied 704/704 | 263 | 0 | 0 | 69 | 332 |
| 2 | 702 | 78 | applied 704/704 | 133 | 0 | 0 | 25 | 158 |
| 3 | 709 | 82 | applied 704/704 | 167 | 0 | 0 | 11 | 178 |
| 4 | 863 | 92 | applied 704/704 | 107 | 0 | 0 | 9 | 116 |
| 5 | 708 | 69 | applied 704/704 | 202 | 0 | 0 | 4 | 206 |
| 6 | 831 | 91 | applied 704/704 | 182 | 0 | 0 | 2 | 184 |
| 7 | 766 | 93 | applied 704/704 | 172 | 0 | 0 | 10 | 182 |
| 8 | 823 | 84 | applied 704/704 | 115 | 0 | 0 | 79 | 194 |
| 9 | 871 | 95 | applied 704/704 | 195 | 0 | 0 | 11 | 206 |
| 10 | 764 | 95 | applied 704/704 | 194 | 0 | 0 | 44 | 238 |
| 11 | 716 | 68 | applied 704/704 | 213 | 0 | 0 | 63 | 276 |
| 12 | 787 | 86 | applied 704/704 | 172 | 0 | 0 | 38 | 210 |
| 13 | 797 | 85 | applied 704/704 | 275 | 0 | 0 | 17 | 292 |
| 14 | 733 | 66 | applied 704/704 | 189 | 0 | 0 | 22 | 211 |
| 15 | 989 | 107 | applied 704/704 | 165 | 0 | 1 | 2 | 168 |
| 16 | 673 | 90 | applied 704/704 | 207 | 0 | 0 | 5 | 212 |
| repeat | 1136 | 68 | applied 704/704 | 114 | 0 | 0 | 22 | 136 |
| TOTAL | — | — | — | 3228 | 0 | 1 | 478 | 3707 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1136 s
- Repeat lane (DEC-283): Not repeated: e2e/failure-crawl-admin-catalog.spec.ts (9 tests); Not repeated: e2e/failure-crawl-admin-content.spec.ts (4 tests); Not repeated: e2e/failure-crawl-admin-legal.spec.ts (3 tests); Not repeated: e2e/failure-crawl-admin-people.spec.ts (7 tests); Not repeated: e2e/failure-crawl-admin-system-controls.spec.ts (5 tests); Not repeated: e2e/failure-crawl-admin-system-records.spec.ts (6 tests); Not repeated: e2e/failure-crawl-admin-system-site.spec.ts (6 tests); Not repeated: e2e/failure-crawl-member-listings.spec.ts (8 tests); Not repeated: e2e/failure-crawl-member-public.spec.ts (8 tests); Not repeated: e2e/failure-crawl-public.spec.ts (15 tests); Repeat cost: weights from run 50748863999 (2026-12-21), docs/tracking/branches/lovable/next/lane-weights.json at evidence b1403e555 (run 50748863999; 0 of 57 files unread); mean 14.8 s a repeated test, 503.8 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 2 on both projects; 105 tests selected, 34 repeated; budget 1078 s at 14.8 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 2 of 12; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 10, email 10, webkit 9, 1 14, 2 9, 3 10, 4 12, 5 8, 6 12, 7 13, 8 11, 9 12, 10 13, 11 8, 12 11, 13 11, 14 8, 15 15, 16 11, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 153 files, weights from run 50748863999 (2026-12-21), docs/tracking/branches/lovable/next/lane-weights.json at evidence b1403e555 (run 50748863999; 0 of 57 files unread); mean 1078 s, largest 1078 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1078 s; planned/test seconds: 1 1078/649, 2 1078/512, 3 1078/525, 4 1077/649, 5 1077/532, 6 1077/615, 7 1078/548, 8 1078/615, 9 1078/636, 10 1077/555, 11 1077/535, 12 1078/580, 13 1078/574, 14 1077/569, 15 1077/750, 16 1078/490
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 50753573693-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50753573693-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50753573693-local-webkit
  - 1: [e2e:teardown] deleted 21 user(s) owned by process 50753573693-local-1
  - 2: [e2e:teardown] deleted 49 user(s) owned by process 50753573693-local-2
  - 3: [e2e:teardown] deleted 29 user(s) owned by process 50753573693-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 50753573693-local-4
  - 5: [e2e:teardown] deleted 39 user(s) owned by process 50753573693-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 50753573693-local-6
  - 7: [e2e:teardown] deleted 81 user(s) owned by process 50753573693-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 50753573693-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 50753573693-local-9
  - 10: [e2e:teardown] deleted 15 user(s) owned by process 50753573693-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 50753573693-local-11
  - 12: [e2e:teardown] deleted 37 user(s) owned by process 50753573693-local-12
  - 13: [e2e:teardown] deleted 73 user(s) owned by process 50753573693-local-13
  - 14: [e2e:teardown] deleted 9 user(s) owned by process 50753573693-local-14
  - 15: [e2e:teardown] deleted 67 user(s) owned by process 50753573693-local-15
  - 16: [e2e:teardown] deleted 57 user(s) owned by process 50753573693-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 50753573693-local-repeat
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

## Lane 15
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / mobile-360 — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
