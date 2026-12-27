# Local backend proof (non-gating)

- Commit: `28b95dc4d8f9948e6f05e634893b82bff9e5a223`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52042752933

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 677 | 113 | applied 773/773 | 67 | 0 | 0 | 21 | 88 |
| email | 267 | 122 | applied 773/773 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1008 | 91 | applied 773/773 | 90 | 0 | 0 | 24 | 114 |
| 1 | 1025 | 105 | applied 773/773 | 349 | 0 | 0 | 127 | 476 |
| 2 | 806 | 94 | applied 773/773 | 104 | 0 | 0 | 44 | 148 |
| 3 | 808 | 94 | applied 773/773 | 153 | 0 | 0 | 13 | 166 |
| 4 | 930 | 105 | applied 773/773 | 118 | 0 | 0 | 10 | 128 |
| 5 | 825 | 117 | applied 773/773 | 164 | 0 | 0 | 32 | 196 |
| 6 | 911 | 113 | applied 773/773 | 199 | 0 | 0 | 47 | 246 |
| 7 | 819 | 99 | applied 773/773 | 152 | 0 | 0 | 6 | 158 |
| 8 | 806 | 86 | applied 773/773 | 244 | 0 | 0 | 28 | 272 |
| 9 | 889 | 93 | applied 773/773 | 197 | 0 | 0 | 47 | 244 |
| 10 | 937 | 113 | applied 773/773 | 161 | 0 | 0 | 15 | 176 |
| 11 | 777 | 94 | applied 773/773 | 249 | 0 | 0 | 3 | 252 |
| 12 | 727 | 81 | applied 773/773 | 183 | 0 | 0 | 5 | 188 |
| 13 | 835 | 94 | applied 773/773 | 206 | 0 | 0 | 14 | 220 |
| 14 | 994 | 106 | applied 773/773 | 236 | 0 | 0 | 3 | 239 |
| 15 | 858 | 95 | applied 773/773 | 225 | 0 | 0 | 25 | 250 |
| 16 | 770 | 94 | applied 773/773 | 232 | 0 | 0 | 4 | 236 |
| repeat | 917 | 95 | applied 773/773 | 562 | 2 | 0 | 0 | 564 |
| TOTAL | — | — | — | 3897 | 2 | 0 | 468 | 4367 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 1 1025 s
- Repeat lane (DEC-283): Repeat cost: weights from run 52036910986 (2026-12-27), docs/tracking/branches/lovable/next/lane-weights.json at evidence b4b7ab064 (run 52036910986; 0 of 68 files unread); mean 3.3 s a repeated test, 156.9 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 22 test-project measures at the weights' median 3.0 s (e2e/help-page.spec.ts, e2e/records-hold.spec.ts, e2e/site-channels.spec.ts, e2e/telegram-deny.spec.ts, e2e/telegram-link.spec.ts); Repeat: each 6 on both projects; 47 tests selected, 47 repeated; budget 1153 s at 3.3 s a test; directly changed: 8 of 8 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 17, email 18, webkit 13, 1 15, 2 13, 3 13, 4 15, 5 17, 6 17, 7 14, 8 11, 9 13, 10 17, 11 13, 12 10, 13 13, 14 15, 15 13, 16 13, repeat 13
- Lane plan (DEC-375 b): 16 lanes over 170 files, weights from run 52036910986 (2026-12-27), docs/tracking/branches/lovable/next/lane-weights.json at evidence b4b7ab064 (run 52036910986; 0 of 68 files unread); mean 1151 s, largest 1153 s (+0 %); alone: none; unweighed (median 36 s): help-page.spec.ts, records-hold.spec.ts, site-channels.spec.ts, telegram-deny.spec.ts, telegram-link.spec.ts; repeat budget 1153 s; planned/test seconds: 1 1152/796, 2 1152/582, 3 1152/592, 4 1152/700, 5 1151/564, 6 1151/678, 7 1152/596, 8 1153/608, 9 1152/672, 10 1150/707, 11 1150/560, 12 1149/545, 13 1151/604, 14 1152/762, 15 1150/625, 16 1151/562
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 52042752933-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 52042752933-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 52042752933-local-webkit
  - 1: [e2e:teardown] deleted 77 user(s) owned by process 52042752933-local-1
  - 2: [e2e:teardown] deleted 3 user(s) owned by process 52042752933-local-2
  - 3: [e2e:teardown] deleted 59 user(s) owned by process 52042752933-local-3
  - 4: [e2e:teardown] deleted 73 user(s) owned by process 52042752933-local-4
  - 5: [e2e:teardown] deleted 31 user(s) owned by process 52042752933-local-5
  - 6: [e2e:teardown] deleted 27 user(s) owned by process 52042752933-local-6
  - 7: [e2e:teardown] deleted 11 user(s) owned by process 52042752933-local-7
  - 8: [e2e:teardown] deleted 105 user(s) owned by process 52042752933-local-8
  - 9: [e2e:teardown] deleted 57 user(s) owned by process 52042752933-local-9
  - 10: [e2e:teardown] deleted 101 user(s) owned by process 52042752933-local-10
  - 11: [e2e:teardown] deleted 25 user(s) owned by process 52042752933-local-11
  - 12: [e2e:teardown] deleted 19 user(s) owned by process 52042752933-local-12
  - 13: [e2e:teardown] deleted 71 user(s) owned by process 52042752933-local-13
  - 14: [e2e:teardown] deleted 9 user(s) owned by process 52042752933-local-14
  - 15: [e2e:teardown] deleted 13 user(s) owned by process 52042752933-local-15
  - 16: [e2e:teardown] deleted 35 user(s) owned by process 52042752933-local-16
  - repeat: [e2e:teardown] deleted 746 user(s) owned by process 52042752933-local-repeat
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
RLS on 188 of 188 public tables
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

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- staff-inbox.spec.ts / STAFF — the desks' cases and the under-18 rule (stage 3, x2) / SIB-3 a signed-out Contact case is unanswerable until its address confirms / desktop-1280 — Error: SIB-3: the link
- staff-inbox.spec.ts / STAFF — the desks' cases and the under-18 rule (stage 3, x2) / SIB-3 a signed-out Contact case is unanswerable until its address confirms / desktop-1280 — Error: SIB-3: the link

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
