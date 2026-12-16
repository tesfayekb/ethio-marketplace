# Local backend proof (non-gating)

- Commit: `877b55e1d8e8cd21c8797bd6ceb907e66c54db34`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49779839986

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 499 | 79 | applied 682/682 | 67 | 0 | 0 | 21 | 88 |
| email | 227 | 81 | applied 682/682 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1095 | 94 | applied 682/682 | 90 | 0 | 0 | 24 | 114 |
| 1 | 833 | 89 | applied 682/682 | 211 | 0 | 0 | 79 | 290 |
| 2 | 781 | 88 | applied 682/682 | 142 | 0 | 0 | 72 | 214 |
| 3 | 714 | 76 | applied 682/682 | 85 | 0 | 0 | 9 | 94 |
| 4 | 882 | 99 | applied 682/682 | 162 | 0 | 0 | 26 | 188 |
| 5 | 665 | 77 | applied 682/682 | 204 | 0 | 0 | 14 | 218 |
| 6 | 675 | 78 | applied 682/682 | 197 | 0 | 0 | 15 | 212 |
| 7 | 668 | 75 | applied 682/682 | 184 | 0 | 0 | 4 | 188 |
| 8 | 693 | 77 | applied 682/682 | 170 | 0 | 0 | 22 | 192 |
| 9 | 658 | 76 | applied 682/682 | 136 | 0 | 0 | 16 | 152 |
| 10 | 714 | 76 | applied 682/682 | 217 | 0 | 0 | 45 | 262 |
| 11 | 681 | 67 | applied 682/682 | 145 | 0 | 0 | 9 | 154 |
| 12 | 853 | 87 | applied 682/682 | 207 | 0 | 0 | 21 | 228 |
| 13 | 959 | 90 | applied 682/682 | 270 | 0 | 1 | 61 | 332 |
| 14 | 725 | 77 | applied 682/682 | 128 | 0 | 1 | 10 | 139 |
| 15 | 727 | 64 | applied 682/682 | 262 | 0 | 1 | 1 | 264 |
| 16 | 723 | 75 | applied 682/682 | 157 | 0 | 0 | 1 | 158 |
| repeat | 767 | 76 | applied 682/682 | 402 | 0 | 0 | 6 | 408 |
| TOTAL | — | — | — | 3442 | 0 | 3 | 456 | 3901 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1095 s
- Repeat lane (DEC-283): Repeat cost: weights from run 49710447244 (2026-12-16), docs/tracking/branches/cursor/stage3-a1/lane-weights.json at evidence 750abbebf (run 49710447244; 0 of 48 files unread); mean 2.8 s a repeated test, 94.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 6 on both projects; 34 tests selected, 34 repeated; budget 1025 s at 2.8 s a test; directly changed: 0 of 0 repeated; importers of a changed helper: 4 of 4; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 1 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 9, email 10, webkit 13, 1 12, 2 12, 3 9, 4 14, 5 9, 6 9, 7 9, 8 9, 9 9, 10 9, 11 8, 12 12, 13 12, 14 9, 15 7, 16 9, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 148 files, weights from run 49710447244 (2026-12-16), docs/tracking/branches/cursor/stage3-a1/lane-weights.json at evidence 750abbebf (run 49710447244; 0 of 48 files unread); mean 1024 s, largest 1025 s (+0 %); alone: none; unweighed (median 40 s): none; repeat budget 1025 s; planned/test seconds: 1 1025/606, 2 1024/562, 3 1025/532, 4 1024/661, 5 1024/494, 6 1025/477, 7 1023/493, 8 1025/502, 9 1025/491, 10 1025/535, 11 1024/510, 12 1024/644, 13 1024/745, 14 1024/535, 15 1023/552, 16 1024/533
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 49779839986-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 49779839986-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 49779839986-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 49779839986-local-1
  - 2: [e2e:teardown] deleted 9 user(s) owned by process 49779839986-local-2
  - 3: [e2e:teardown] deleted 23 user(s) owned by process 49779839986-local-3
  - 4: [e2e:teardown] deleted 31 user(s) owned by process 49779839986-local-4
  - 5: [e2e:teardown] deleted 5 user(s) owned by process 49779839986-local-5
  - 6: [e2e:teardown] deleted 71 user(s) owned by process 49779839986-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 49779839986-local-7
  - 8: [e2e:teardown] deleted 23 user(s) owned by process 49779839986-local-8
  - 9: [e2e:teardown] deleted 35 user(s) owned by process 49779839986-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 49779839986-local-10
  - 11: [e2e:teardown] deleted 51 user(s) owned by process 49779839986-local-11
  - 12: [e2e:teardown] deleted 49 user(s) owned by process 49779839986-local-12
  - 13: [e2e:teardown] deleted 7 user(s) owned by process 49779839986-local-13
  - 14: [e2e:teardown] deleted 17 user(s) owned by process 49779839986-local-14
  - 15: [e2e:teardown] deleted 15 user(s) owned by process 49779839986-local-15
  - 16: [e2e:teardown] deleted 25 user(s) owned by process 49779839986-local-16
  - repeat: [e2e:teardown] deleted 14 user(s) owned by process 49779839986-local-repeat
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

## Lane 13
- settings.spec.ts / ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 / mobile-360 — Test timeout of 90000ms exceeded.

## Lane 14
- admin-translations-data.spec.ts / U4b translations console / TR-34 the Data roster names each row's identity and changes nothing else / desktop-1280 — Error: expect(received).toEqual(expected) // deep equality

## Lane 15
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
