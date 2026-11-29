# Local backend proof (non-gating)

- Commit: `8afb74f1961495e4fa66a97f18304b206d51af16`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46232572480

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 550 | 86 | applied 565/565 | 41 | 0 | 0 | 17 | 58 |
| email | 194 | 63 | applied 565/565 | 6 | 0 | 0 | 0 | 6 |
| webkit | 782 | 67 | applied 565/565 | 82 | 0 | 0 | 24 | 106 |
| 1 | 797 | 70 | applied 565/565 | 101 | 0 | 0 | 35 | 136 |
| 2 | 842 | 87 | applied 565/565 | 250 | 0 | 0 | 116 | 366 |
| 3 | 656 | 67 | applied 565/565 | 65 | 0 | 0 | 21 | 86 |
| 4 | 690 | 69 | applied 565/565 | 85 | 0 | 0 | 13 | 98 |
| 5 | 660 | 66 | applied 565/565 | 122 | 0 | 0 | 66 | 188 |
| 6 | 635 | 68 | applied 565/565 | 213 | 0 | 0 | 3 | 216 |
| 7 | 775 | 87 | applied 565/565 | 199 | 0 | 0 | 43 | 242 |
| 8 | 646 | 66 | applied 565/565 | 261 | 0 | 0 | 1 | 262 |
| 9 | 743 | 76 | applied 565/565 | 161 | 0 | 0 | 19 | 180 |
| 10 | 724 | 87 | applied 565/565 | 129 | 0 | 0 | 17 | 146 |
| 11 | 675 | 68 | applied 565/565 | 152 | 0 | 0 | 12 | 164 |
| 12 | 747 | 86 | applied 565/565 | 134 | 0 | 0 | 8 | 142 |
| 13 | 687 | 69 | applied 565/565 | 210 | 0 | 0 | 12 | 222 |
| 14 | 627 | 67 | applied 565/565 | 164 | 0 | 0 | 9 | 173 |
| 15 | 609 | 69 | applied 565/565 | 239 | 0 | 0 | 5 | 244 |
| 16 | 660 | 67 | applied 565/565 | 139 | 0 | 1 | 0 | 140 |
| repeat | 969 | 69 | applied 565/565 | 126 | 0 | 0 | 0 | 126 |
| TOTAL | — | — | — | 2879 | 0 | 1 | 421 | 3301 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 969 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46230442948 (2026-11-29), docs/tracking/branches/lovable/next/lane-weights.json at evidence 8c5d1b999 (run 46230442948; 0 of 8 files unread); mean 13.3 s a repeated test, 279.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 6 test-project measures at the weights' median 3.2 s (e2e/security-headers.spec.ts); Repeat: each 3 on both projects; 21 tests selected, 21 repeated; budget 871 s at 13.3 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 3 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 11, email 7, webkit 7, 1 7, 2 11, 3 7, 4 7, 5 7, 6 7, 7 11, 8 7, 9 10, 10 11, 11 8, 12 11, 13 8, 14 7, 15 7, 16 7, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46230442948 (2026-11-29), docs/tracking/branches/lovable/next/lane-weights.json at evidence 8c5d1b999 (run 46230442948; 0 of 8 files unread); mean 870 s, largest 871 s (+0 %); alone: none; unweighed (median 42 s): security-headers.spec.ts; repeat budget 871 s; planned/test seconds: 1 870/631, 2 870/630, 3 870/469, 4 871/512, 5 870/493, 6 870/452, 7 870/560, 8 870/456, 9 870/543, 10 870/519, 11 870/498, 12 870/551, 13 870/498, 14 870/459, 15 871/422, 16 870/482
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46232572480-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46232572480-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46232572480-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 46232572480-local-1
  - 2: [e2e:teardown] deleted 49 user(s) owned by process 46232572480-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 46232572480-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46232572480-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46232572480-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 46232572480-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46232572480-local-7
  - 8: [e2e:teardown] deleted 13 user(s) owned by process 46232572480-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 46232572480-local-9
  - 10: [e2e:teardown] deleted 5 user(s) owned by process 46232572480-local-10
  - 11: [e2e:teardown] deleted 23 user(s) owned by process 46232572480-local-11
  - 12: [e2e:teardown] deleted 5 user(s) owned by process 46232572480-local-12
  - 13: [e2e:teardown] deleted 23 user(s) owned by process 46232572480-local-13
  - 14: [e2e:teardown] deleted 29 user(s) owned by process 46232572480-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 46232572480-local-15
  - 16: [e2e:teardown] deleted 3 user(s) owned by process 46232572480-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 46232572480-local-repeat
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
RLS on 92 of 92 public tables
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

## Lane 16
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/errors did not draw

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
