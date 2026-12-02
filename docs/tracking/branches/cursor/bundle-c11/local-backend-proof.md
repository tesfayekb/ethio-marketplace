# Local backend proof (non-gating)

- Commit: `947a9d90df0df2d81c5857c1544191af35cbd14a`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46797235223

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 468 | 69 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 222 | 68 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1098 | 87 | applied 589/589 | 90 | 0 | 0 | 24 | 114 |
| 1 | 844 | 69 | applied 589/589 | 249 | 0 | 0 | 69 | 318 |
| 2 | 805 | 67 | applied 589/589 | 168 | 0 | 0 | 18 | 186 |
| 3 | 815 | 70 | applied 589/589 | 100 | 0 | 0 | 16 | 116 |
| 4 | 924 | 69 | applied 589/589 | 146 | 0 | 0 | 50 | 196 |
| 5 | 689 | 69 | applied 589/589 | 105 | 0 | 0 | 17 | 122 |
| 6 | 683 | 63 | applied 589/589 | 149 | 0 | 0 | 9 | 158 |
| 7 | 708 | 71 | applied 589/589 | 105 | 2 | 0 | 7 | 114 |
| 8 | 636 | 70 | applied 589/589 | 152 | 0 | 0 | 20 | 172 |
| 9 | 746 | 83 | applied 589/589 | 145 | 0 | 0 | 51 | 196 |
| 10 | 802 | 88 | applied 589/589 | 193 | 0 | 0 | 11 | 204 |
| 11 | 648 | 58 | applied 589/589 | 188 | 0 | 0 | 21 | 209 |
| 12 | 987 | 70 | applied 589/589 | 266 | 0 | 0 | 8 | 274 |
| 13 | 617 | 70 | applied 589/589 | 157 | 0 | 0 | 71 | 228 |
| 14 | 784 | 88 | applied 589/589 | 190 | 0 | 0 | 2 | 192 |
| 15 | 907 | 70 | applied 589/589 | 123 | 0 | 0 | 11 | 134 |
| 16 | 884 | 68 | applied 589/589 | 205 | 0 | 0 | 1 | 206 |
| repeat | 1022 | 89 | applied 589/589 | 60 | 4 | 0 | 0 | 64 |
| TOTAL | — | — | — | 2838 | 6 | 0 | 423 | 3267 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1098 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46791239191 (2026-12-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence cc0f1955c (run 46791239191; 0 of 21 files unread); mean 25.3 s a repeated test, 404.1 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.4 s; Repeat: each 2 on both projects; 16 tests selected, 16 repeated; budget 950 s at 25.3 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 7, email 8, webkit 12, 1 8, 2 7, 3 8, 4 7, 5 8, 6 7, 7 8, 8 7, 9 11, 10 12, 11 6, 12 7, 13 8, 14 12, 15 7, 16 7, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 46791239191 (2026-12-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence cc0f1955c (run 46791239191; 0 of 21 files unread); mean 950 s, largest 950 s (+0 %); alone: none; unweighed (median 47 s): none; repeat budget 950 s; planned/test seconds: 1 950/507, 2 950/407, 3 949/483, 4 950/461, 5 950/522, 6 950/516, 7 950/524, 8 950/462, 9 950/548, 10 950/596, 11 949/491, 12 950/493, 13 950/454, 14 950/581, 15 950/480, 16 949/490
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 46797235223-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 46797235223-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 46797235223-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 46797235223-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-3
  - 4: [e2e:teardown] deleted 5 user(s) owned by process 46797235223-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-5
  - 6: [e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-6
  - 7: [e2e:teardown] deleted 5 user(s) owned by process 46797235223-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-8
  - 9: [e2e:teardown] deleted 15 user(s) owned by process 46797235223-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-10
  - 11: [e2e:teardown] deleted 51 user(s) owned by process 46797235223-local-11
  - 12: [e2e:teardown] deleted 9 user(s) owned by process 46797235223-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 46797235223-local-13
  - 14: [e2e:teardown] deleted 25 user(s) owned by process 46797235223-local-14
  - 15: [e2e:teardown] deleted 5 user(s) owned by process 46797235223-local-15
  - 16: [e2e:teardown] deleted 43 user(s) owned by process 46797235223-local-16
  - repeat: [e2e:teardown] deleted 6 user(s) owned by process 46797235223-local-repeat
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

## Lane 7
- Step failure:
Step smoke: outcome failure
  
- admin-roles.spec.ts / U2 roles console / RP-7 registration: DEC-016 permissions appear as grantable rows / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-roles.spec.ts / U2 roles console / RP-7 registration: DEC-016 permissions appear as grantable rows / desktop-1280 — Error: expect(locator).toBeVisible() failed

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- admin-roles.spec.ts / U2 roles console / RP-7 registration: DEC-016 permissions appear as grantable rows / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-roles.spec.ts / U2 roles console / RP-7 registration: DEC-016 permissions appear as grantable rows / mobile-360 — Error: expect(locator).toBeVisible() failed
- admin-roles.spec.ts / U2 roles console / RP-7 registration: DEC-016 permissions appear as grantable rows / desktop-1280 — Error: expect(locator).toBeVisible() failed
- admin-roles.spec.ts / U2 roles console / RP-7 registration: DEC-016 permissions appear as grantable rows / desktop-1280 — Error: expect(locator).toBeVisible() failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
