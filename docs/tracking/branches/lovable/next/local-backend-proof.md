# Local backend proof (non-gating)

- Commit: `bc0768ae3c26c4149a4cac4f301b2b80ef2afc73`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46285536313

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 471 | 69 | applied 570/570 | 41 | 0 | 0 | 17 | 58 |
| email | 189 | 61 | applied 570/570 | 6 | 0 | 0 | 0 | 6 |
| webkit | 887 | 68 | applied 570/570 | 80 | 2 | 0 | 24 | 106 |
| 1 | 599 | 57 | applied 570/570 | 243 | 0 | 0 | 89 | 332 |
| 2 | 859 | 88 | applied 570/570 | 96 | 0 | 1 | 13 | 110 |
| 3 | 655 | 71 | applied 570/570 | 95 | 0 | 0 | 29 | 124 |
| 4 | 711 | 85 | applied 570/570 | 109 | 0 | 0 | 55 | 164 |
| 5 | 634 | 61 | applied 570/570 | 158 | 0 | 0 | 14 | 172 |
| 6 | 620 | 59 | applied 570/570 | 161 | 0 | 0 | 9 | 170 |
| 7 | 568 | 57 | applied 570/570 | 134 | 0 | 0 | 74 | 208 |
| 8 | 735 | 87 | applied 570/570 | 130 | 0 | 0 | 0 | 130 |
| 9 | 579 | 67 | applied 570/570 | 201 | 0 | 0 | 3 | 204 |
| 10 | 651 | 66 | applied 570/570 | 147 | 0 | 0 | 8 | 155 |
| 11 | 692 | 70 | applied 570/570 | 178 | 0 | 0 | 0 | 178 |
| 12 | 664 | 64 | applied 570/570 | 195 | 2 | 0 | 15 | 212 |
| 13 | 729 | 92 | applied 570/570 | 138 | 0 | 0 | 14 | 152 |
| 14 | 637 | 67 | applied 570/570 | 222 | 0 | 0 | 46 | 268 |
| 15 | 883 | 88 | applied 570/570 | 185 | 0 | 0 | 3 | 188 |
| 16 | 585 | 68 | applied 570/570 | 230 | 0 | 0 | 8 | 238 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 2749 | 4 | 1 | 421 | 3175 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 887 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 8, email 6, webkit 7, 1 6, 2 12, 3 8, 4 11, 5 6, 6 6, 7 6, 8 12, 9 7, 10 7, 11 8, 12 7, 13 12, 14 7, 15 12, 16 7, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 130 files, weights from run 46269172825 (2026-11-29), docs/tracking/branches/cursor/bundle-c2a/lane-weights.json at evidence b98b61a46 (run 46269172825; 0 of 10 files unread); mean 903 s, largest 905 s (+0 %); alone: none; unweighed (median 49 s): none; repeat budget 905 s; planned/test seconds: 1 903/441, 2 905/653, 3 904/464, 4 903/513, 5 903/469, 6 903/458, 7 904/416, 8 903/522, 9 903/421, 10 903/489, 11 903/505, 12 903/493, 13 903/507, 14 903/479, 15 903/678, 16 903/424
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46285536313-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46285536313-local-webkit
  - 1: [e2e:teardown] deleted 7 user(s) owned by process 46285536313-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 46285536313-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-7
  - 8: [e2e:teardown] deleted 17 user(s) owned by process 46285536313-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 46285536313-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 46285536313-local-10
  - 11: [e2e:teardown] deleted 27 user(s) owned by process 46285536313-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 46285536313-local-12
  - 13: [e2e:teardown] deleted 15 user(s) owned by process 46285536313-local-13
  - 14: [e2e:teardown] deleted 9 user(s) owned by process 46285536313-local-14
  - 15: [e2e:teardown] deleted 31 user(s) owned by process 46285536313-local-15
  - 16: [e2e:teardown] deleted 47 user(s) owned by process 46285536313-local-16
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
RLS on 94 of 94 public tables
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

## Lane webkit
- Step failure:
Step smoke: outcome failure
  
- dialogs.spec.ts / a Filters panel in rows (Lovable bundle 3) / DLG-E12 a filter row's list opens in the panel's flow under its row with its choices in view above the footer; one press opens another row's list; Escape closes the list, then the panel / webkit-1280 — Error: expect(locator).toHaveAccessibleName(expected) failed
- dialogs.spec.ts / a Filters panel in rows (Lovable bundle 3) / DLG-E12 a filter row's list opens in the panel's flow under its row with its choices in view above the footer; one press opens another row's list; Escape closes the list, then the panel / webkit-390 — Error: expect(locator).toHaveAccessibleName(expected) failed

## Lane 2
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws; every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / mobile-360 — Error: [e2e:ag] AG-1 /admin/errors did not draw

## Lane 12
- Step failure:
Step smoke: outcome failure
  
- dialogs.spec.ts / a Filters panel in rows (Lovable bundle 3) / DLG-E12 a filter row's list opens in the panel's flow under its row with its choices in view above the footer; one press opens another row's list; Escape closes the list, then the panel / mobile-360 — Error: expect(locator).toHaveAccessibleName(expected) failed
- dialogs.spec.ts / a Filters panel in rows (Lovable bundle 3) / DLG-E12 a filter row's list opens in the panel's flow under its row with its choices in view above the footer; one press opens another row's list; Escape closes the list, then the panel / desktop-1280 — Error: expect(locator).toHaveAccessibleName(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
