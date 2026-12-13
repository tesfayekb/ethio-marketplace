# Local backend proof (non-gating)

- Commit: `557e970995a14b82bf7f116594e0e7bd0817e76f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49081256027

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 586 | 67 | applied 673/673 | 68 | 0 | 0 | 20 | 88 |
| email | 187 | 64 | applied 673/673 | 6 | 0 | 0 | 0 | 6 |
| webkit | 858 | 76 | applied 673/673 | 90 | 0 | 0 | 24 | 114 |
| 1 | 912 | 99 | applied 673/673 | 242 | 0 | 0 | 78 | 320 |
| 2 | 929 | 100 | applied 673/673 | 87 | 0 | 0 | 13 | 100 |
| 3 | 969 | 96 | applied 673/673 | 69 | 0 | 0 | 43 | 112 |
| 4 | 719 | 76 | applied 673/673 | 150 | 0 | 1 | 15 | 166 |
| 5 | 794 | 68 | applied 673/673 | 184 | 0 | 0 | 20 | 204 |
| 6 | 686 | 77 | applied 673/673 | 205 | 1 | 2 | 14 | 222 |
| 7 | 623 | 61 | applied 673/673 | 196 | 0 | 0 | 40 | 236 |
| 8 | 594 | 75 | applied 673/673 | 145 | 0 | 0 | 57 | 202 |
| 9 | 792 | 79 | applied 673/673 | 235 | 0 | 0 | 3 | 238 |
| 10 | 769 | 86 | applied 673/673 | 212 | 1 | 0 | 5 | 218 |
| 11 | 662 | 77 | applied 673/673 | 213 | 0 | 0 | 11 | 224 |
| 12 | 752 | 80 | applied 673/673 | 235 | 0 | 0 | 3 | 238 |
| 13 | 777 | 80 | applied 673/673 | 179 | 0 | 0 | 3 | 182 |
| 14 | 688 | 77 | applied 673/673 | 139 | 0 | 0 | 2 | 141 |
| 15 | 901 | 98 | applied 673/673 | 176 | 0 | 0 | 58 | 234 |
| 16 | 698 | 80 | applied 673/673 | 193 | 0 | 0 | 39 | 232 |
| repeat | 1071 | 99 | applied 673/673 | 267 | 1 | 0 | 4 | 272 |
| TOTAL | — | — | — | 3291 | 3 | 3 | 452 | 3749 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1071 s
- Repeat lane (DEC-283): Repeat cost: weights from run 49078349325 (2026-12-13), docs/tracking/branches/lovable/next/lane-weights.json at evidence 670021f01 (run 49078349325; 0 of 43 files unread); mean 6.6 s a repeated test, 225.5 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.1 s; Repeat: each 4 on both projects; 34 tests selected, 34 repeated; budget 984 s at 6.6 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 4 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 7, webkit 9, 1 14, 2 14, 3 13, 4 9, 5 8, 6 9, 7 7, 8 9, 9 10, 10 11, 11 9, 12 10, 13 10, 14 9, 15 14, 16 10, repeat 14
- Lane plan (DEC-375 b): 16 lanes over 147 files, weights from run 49078349325 (2026-12-13), docs/tracking/branches/lovable/next/lane-weights.json at evidence 670021f01 (run 49078349325; 0 of 43 files unread); mean 983 s, largest 984 s (+0 %); alone: none; unweighed (median 42 s): failure-crawl-admin-system-controls.spec.ts, failure-crawl-admin-system-records.spec.ts, failure-crawl-admin-system-site.spec.ts; repeat budget 984 s; planned/test seconds: 1 984/694, 2 984/708, 3 983/754, 4 984/520, 5 984/622, 6 983/516, 7 983/468, 8 984/423, 9 983/601, 10 983/552, 11 983/478, 12 983/560, 13 984/574, 14 983/494, 15 984/673, 16 983/497
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49081256027-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49081256027-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49081256027-local-webkit
  - 1: [e2e:teardown] deleted 49 user(s) owned by process 49081256027-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 49081256027-local-2
  - 3: [e2e:teardown] deleted 45 user(s) owned by process 49081256027-local-3
  - 4: [e2e:teardown] deleted 7 user(s) owned by process 49081256027-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 49081256027-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 49081256027-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 49081256027-local-7
  - 8: [e2e:teardown] deleted 19 user(s) owned by process 49081256027-local-8
  - 9: [e2e:teardown] deleted 5 user(s) owned by process 49081256027-local-9
  - 10: [e2e:teardown] deleted 65 user(s) owned by process 49081256027-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 49081256027-local-11
  - 12: [e2e:teardown] deleted 3 user(s) owned by process 49081256027-local-12
  - 13: [e2e:teardown] deleted 27 user(s) owned by process 49081256027-local-13
  - 14: [e2e:teardown] deleted 29 user(s) owned by process 49081256027-local-14
  - 15: [e2e:teardown] deleted 13 user(s) owned by process 49081256027-local-15
  - 16: [e2e:teardown] deleted 51 user(s) owned by process 49081256027-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 49081256027-local-repeat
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

## Lane 4
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / mobile-360 — Error: expect(locator).toHaveCount(expected) failed

## Lane 6
- Step failure:
Step smoke: outcome failure
  
- posting-routes.spec.ts / POSTING ROUTES / PR-23 an ad has no end unless the seller sets a date or the category holds a limit (DEC-117) / mobile-360 — Error: "deadlock detected"
- posting-routes.spec.ts / POSTING ROUTES / PR-44 a business with its name and no first or last name publishes (INC-423) / mobile-360 — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected
- posting-routes.spec.ts / POSTING ROUTES / PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) / desktop-1280 — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

## Lane 10
- Step failure:
Step smoke: outcome failure
  
- legal-certify.spec.ts / Legal certification / LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today / mobile-360 — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- legal-certify.spec.ts / Legal certification / LG-16 publish_listing refuses without the exact certified set and records the certification; a draft with no statement publishes as today / desktop-1280 — Error: [e2e:reap] listings of seller [account id] failed: deadlock detected

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
