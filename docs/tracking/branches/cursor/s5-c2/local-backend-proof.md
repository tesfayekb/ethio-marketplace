# Local backend proof (non-gating)

- Commit: `c2e4cc76d32624ee4dd1db4dc729126d4ddd2825`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50816495550

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | not run | 79 | applied 711/711 | 0 | 0 | 0 | 0 | 0 |
| email | 220 | 86 | applied 711/711 | 6 | 0 | 0 | 0 | 6 |
| webkit | 893 | 79 | applied 711/711 | 90 | 0 | 0 | 24 | 114 |
| 1 | 784 | 81 | applied 711/711 | 300 | 0 | 0 | 114 | 414 |
| 2 | 756 | 79 | applied 711/711 | 164 | 0 | 0 | 30 | 194 |
| 3 | 774 | 80 | applied 711/711 | 188 | 0 | 0 | 30 | 218 |
| 4 | 652 | 84 | applied 711/711 | 157 | 0 | 0 | 15 | 172 |
| 5 | 876 | 107 | applied 711/711 | 124 | 0 | 0 | 16 | 140 |
| 6 | 824 | 104 | applied 711/711 | 221 | 0 | 0 | 14 | 235 |
| 7 | 907 | 103 | applied 711/711 | 172 | 0 | 0 | 0 | 172 |
| 8 | 832 | 101 | applied 711/711 | 181 | 0 | 0 | 57 | 238 |
| 9 | 804 | 94 | applied 711/711 | 133 | 0 | 0 | 13 | 146 |
| 10 | 719 | 80 | applied 711/711 | 122 | 0 | 0 | 14 | 136 |
| 11 | 688 | 80 | applied 711/711 | 204 | 0 | 0 | 20 | 224 |
| 12 | 1010 | 101 | applied 711/711 | 281 | 0 | 0 | 1 | 282 |
| 13 | 767 | 82 | applied 711/711 | 186 | 0 | 0 | 4 | 190 |
| 14 | 801 | 86 | applied 711/711 | 155 | 0 | 0 | 65 | 220 |
| 15 | 737 | 80 | applied 711/711 | 136 | 0 | 0 | 16 | 152 |
| 16 | 921 | 102 | applied 711/711 | 244 | 0 | 0 | 2 | 246 |
| repeat | 440 | 86 | applied 711/711 | 264 | 0 | 0 | 0 | 264 |
| TOTAL | — | — | — | 3328 | 0 | 0 | 435 | 3763 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 12 1010 s
- Repeat lane (DEC-283): Repeat cost: weights from run 50773503155 (2026-12-21), docs/tracking/branches/lovable/next/lane-weights.json at evidence b78a58443 (run 50773503155; 0 of 57 files unread); mean 3.5 s a repeated test, 76.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 8 test-project measures at the weights' median 3.2 s (e2e/public-readers.spec.ts); Repeat: each 6 on both projects; 22 tests selected, 22 repeated; budget 1099 s at 3.5 s a test; directly changed: 2 of 2 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 10, email 11, webkit 10, 1 10, 2 9, 3 10, 4 11, 5 15, 6 15, 7 14, 8 14, 9 13, 10 10, 11 10, 12 14, 13 11, 14 11, 15 9, 16 14, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 154 files, weights from run 50773503155 (2026-12-21), docs/tracking/branches/lovable/next/lane-weights.json at evidence b78a58443 (run 50773503155; 0 of 57 files unread); mean 1098 s, largest 1099 s (+0 %); alone: none; unweighed (median 42 s): public-readers.spec.ts; repeat budget 1099 s; planned/test seconds: 1 1099/609, 2 1098/550, 3 1097/580, 4 1097/459, 5 1097/635, 6 1098/600, 7 1099/654, 8 1098/614, 9 1097/585, 10 1099/541, 11 1099/517, 12 1097/783, 13 1099/571, 14 1098/587, 15 1097/548, 16 1098/702
- Teardown:
  - smoke: not found
  - email: [e2e:teardown] deleted 3 user(s) owned by process 50816495550-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 50816495550-local-webkit
  - 1: [e2e:teardown] deleted 97 user(s) owned by process 50816495550-local-1
  - 2: [e2e:teardown] deleted 27 user(s) owned by process 50816495550-local-2
  - 3: [e2e:teardown] deleted 71 user(s) owned by process 50816495550-local-3
  - 4: [e2e:teardown] deleted 23 user(s) owned by process 50816495550-local-4
  - 5: [e2e:teardown] deleted 3 user(s) owned by process 50816495550-local-5
  - 6: [e2e:teardown] deleted 7 user(s) owned by process 50816495550-local-6
  - 7: [e2e:teardown] deleted 85 user(s) owned by process 50816495550-local-7
  - 8: [e2e:teardown] deleted 7 user(s) owned by process 50816495550-local-8
  - 9: [e2e:teardown] deleted 29 user(s) owned by process 50816495550-local-9
  - 10: [e2e:teardown] deleted 17 user(s) owned by process 50816495550-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 50816495550-local-11
  - 12: [e2e:teardown] deleted 31 user(s) owned by process 50816495550-local-12
  - 13: [e2e:teardown] deleted 33 user(s) owned by process 50816495550-local-13
  - 14: [e2e:teardown] deleted 19 user(s) owned by process 50816495550-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 50816495550-local-15
  - 16: [e2e:teardown] deleted 43 user(s) owned by process 50816495550-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 50816495550-local-repeat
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

## Lane smoke
- Step failure:
Step door-guard: outcome failure
  check-doors self-test OK: 36 finding kinds fired on their planted fixtures, the clean pair fired nothing
  check-doors live FAIL: class-mismatch edit_my_listing(uuid,jsonb,uuid[],text) — codes badShape,badValue,contactInNote,directionsTooLong,draftNotEdited,inReview,listingNotEditable,listingNotFound,notEditable,notYourListing,nothingChanged,postingHeld,renewFirst,staleAppeal,streetTooLong,unknownDial fo
- No JSON results; smoke skipped

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
