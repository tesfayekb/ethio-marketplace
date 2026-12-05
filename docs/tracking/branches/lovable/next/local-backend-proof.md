# Local backend proof (non-gating)

- Commit: `37caed7ad76fde5989a666e811b3083dbc6487ab`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47556365386

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 580 | 75 | applied 606/606 | 47 | 0 | 0 | 17 | 64 |
| email | 178 | 68 | applied 606/606 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1103 | 91 | applied 606/606 | 90 | 0 | 0 | 24 | 114 |
| 1 | 819 | 92 | applied 606/606 | 228 | 0 | 0 | 82 | 310 |
| 2 | 697 | 71 | applied 606/606 | 133 | 0 | 0 | 25 | 158 |
| 3 | 779 | 92 | applied 606/606 | 88 | 0 | 0 | 46 | 134 |
| 4 | 740 | 74 | applied 606/606 | 147 | 0 | 0 | 9 | 156 |
| 5 | 815 | 86 | applied 606/606 | 168 | 0 | 0 | 9 | 177 |
| 6 | 719 | 74 | applied 606/606 | 208 | 0 | 0 | 40 | 248 |
| 7 | 744 | 77 | applied 606/606 | 169 | 0 | 0 | 3 | 172 |
| 8 | 758 | 76 | applied 606/606 | 199 | 0 | 0 | 105 | 304 |
| 9 | 677 | 71 | applied 606/606 | 216 | 3 | 0 | 3 | 222 |
| 10 | 640 | 72 | applied 606/606 | 197 | 0 | 0 | 1 | 198 |
| 11 | 752 | 75 | applied 606/606 | 136 | 0 | 0 | 14 | 150 |
| 12 | 613 | 59 | applied 606/606 | 139 | 0 | 0 | 19 | 158 |
| 13 | 640 | 71 | applied 606/606 | 170 | 0 | 0 | 10 | 180 |
| 14 | 645 | 63 | applied 606/606 | 151 | 0 | 0 | 5 | 156 |
| 15 | 757 | 81 | applied 606/606 | 201 | 0 | 0 | 3 | 204 |
| 16 | 821 | 90 | applied 606/606 | 139 | 1 | 0 | 12 | 152 |
| repeat | 976 | 70 | applied 606/606 | 136 | 0 | 0 | 0 | 136 |
| TOTAL | — | — | — | 2968 | 4 | 0 | 427 | 3399 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1103 s
- Repeat lane (DEC-283): Repeat cost: weights from run 47523708194 (2026-12-05), docs/tracking/branches/lovable/next/lane-weights.json at evidence 6f452de47 (run 47523708194; 0 of 25 files unread); mean 14.2 s a repeated test, 241.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.5 s; Repeat: each 4 on both projects; 17 tests selected, 17 repeated; budget 987 s at 14.2 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 2 of the repeated tests, @global-state, each 4 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 8, webkit 12, 1 12, 2 8, 3 12, 4 9, 5 11, 6 9, 7 9, 8 9, 9 8, 10 8, 11 9, 12 6, 13 8, 14 7, 15 10, 16 12, repeat 8
- Lane plan (DEC-375 b): 16 lanes over 135 files, weights from run 47523708194 (2026-12-05), docs/tracking/branches/lovable/next/lane-weights.json at evidence 6f452de47 (run 47523708194; 0 of 25 files unread); mean 986 s, largest 987 s (+0 %); alone: none; unweighed (median 50 s): none; repeat budget 987 s; planned/test seconds: 1 986/612, 2 987/536, 3 987/568, 4 987/546, 5 985/605, 6 986/525, 7 987/543, 8 987/570, 9 987/512, 10 986/475, 11 984/551, 12 986/460, 13 986/466, 14 986/479, 15 987/554, 16 985/606
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47556365386-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47556365386-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-3
  - 4: [e2e:teardown] deleted 11 user(s) owned by process 47556365386-local-4
  - 5: [e2e:teardown] deleted 51 user(s) owned by process 47556365386-local-5
  - 6: [e2e:teardown] deleted 11 user(s) owned by process 47556365386-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 47556365386-local-7
  - 8: [e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-10
  - 11: [e2e:teardown] deleted 7 user(s) owned by process 47556365386-local-11
  - 12: [e2e:teardown] deleted 15 user(s) owned by process 47556365386-local-12
  - 13: [e2e:teardown] deleted 37 user(s) owned by process 47556365386-local-13
  - 14: [e2e:teardown] deleted 47 user(s) owned by process 47556365386-local-14
  - 15: [e2e:teardown] deleted 23 user(s) owned by process 47556365386-local-15
  - 16: [e2e:teardown] deleted 5 user(s) owned by process 47556365386-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47556365386-local-repeat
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
RLS on 103 of 103 public tables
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

## Lane 9
- Step failure:
Step smoke: outcome failure
  
- legal-admin.spec.ts / Admin Legal / LGA-1 Legal cards, facts and the permission-gated admin menu / mobile-360 — Error: expect(received).toBeGreaterThan(expected)
- legal-admin.spec.ts / Admin Legal / LGA-1 Legal cards, facts and the permission-gated admin menu / desktop-1280 — Error: expect(received).toBeGreaterThan(expected)
- legal-admin.spec.ts / Admin Legal / LGA-17 an overdue review: the card says overdue and the admin menu's Legal entry carries the mark for its own reader; a review clears both; a person without legal:view is refused / desktop-1280 — Error: expect(received).toBeGreaterThan(expected)

## Lane 16
- Step failure:
Step smoke: outcome failure
  
- menu-rows.spec.ts / ROWS-E2 the admin menu from 768 px fits at 32 px or more, or scrolls with a visible scrollbar / desktop-1280 — Error: ROWS-E2 a panel row equals a rail row

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
