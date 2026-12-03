# Local backend proof (non-gating)

- Commit: `305f50abbedc44fc8bb49826ca46e87b7f1afe75`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47009892199

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 532 | 79 | applied 589/589 | 41 | 0 | 0 | 17 | 58 |
| email | 228 | 88 | applied 589/589 | 6 | 0 | 0 | 0 | 6 |
| webkit | 840 | 70 | applied 589/589 | 90 | 0 | 0 | 24 | 114 |
| 1 | 651 | 66 | applied 589/589 | 245 | 0 | 0 | 69 | 314 |
| 2 | 741 | 74 | applied 589/589 | 187 | 0 | 0 | 7 | 194 |
| 3 | 644 | 59 | applied 589/589 | 104 | 0 | 0 | 60 | 164 |
| 4 | 658 | 70 | applied 589/589 | 122 | 0 | 0 | 10 | 132 |
| 5 | 750 | 88 | applied 589/589 | 122 | 0 | 0 | 24 | 146 |
| 6 | 697 | 70 | applied 589/589 | 188 | 0 | 0 | 46 | 234 |
| 7 | 642 | 59 | applied 589/589 | 213 | 0 | 0 | 3 | 216 |
| 8 | 628 | 57 | applied 589/589 | 123 | 0 | 0 | 7 | 130 |
| 9 | 701 | 70 | applied 589/589 | 184 | 0 | 1 | 10 | 195 |
| 10 | 839 | 87 | applied 589/589 | 186 | 0 | 0 | 8 | 194 |
| 11 | 619 | 69 | applied 589/589 | 182 | 0 | 0 | 34 | 216 |
| 12 | 931 | 85 | applied 589/589 | 152 | 0 | 1 | 65 | 218 |
| 13 | 692 | 74 | applied 589/589 | 180 | 0 | 0 | 4 | 184 |
| 14 | 575 | 57 | applied 589/589 | 139 | 0 | 0 | 5 | 144 |
| 15 | 748 | 78 | applied 589/589 | 183 | 0 | 0 | 5 | 188 |
| 16 | 659 | 69 | applied 589/589 | 131 | 0 | 0 | 25 | 156 |
| repeat | 942 | 69 | applied 589/589 | 120 | 0 | 0 | 0 | 120 |
| TOTAL | — | — | — | 2898 | 0 | 2 | 423 | 3323 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 942 s
- Repeat lane (DEC-283): Repeat cost: weights from run 46836596989 (2026-12-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 7fd3a1bae (run 46836596989; 0 of 22 files unread); mean 13.3 s a repeated test, 265.6 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 0 test-project measures at the weights' median 3.0 s; Repeat: each 3 on both projects; 20 tests selected, 20 repeated; budget 902 s at 13.3 s a test; directly changed: 1 of 1 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 3 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 10, email 12, webkit 8, 1 7, 2 9, 3 6, 4 8, 5 12, 6 7, 7 6, 8 6, 9 7, 10 12, 11 7, 12 11, 13 9, 14 6, 15 10, 16 7, repeat 7
- Lane plan (DEC-375 b): 16 lanes over 134 files, weights from run 46836596989 (2026-12-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 7fd3a1bae (run 46836596989; 0 of 22 files unread); mean 900 s, largest 902 s (+0 %); alone: none; unweighed (median 48 s): none; repeat budget 902 s; planned/test seconds: 1 900/487, 2 900/546, 3 901/486, 4 900/477, 5 900/541, 6 901/509, 7 901/466, 8 900/477, 9 900/499, 10 901/635, 11 902/431, 12 901/725, 13 900/481, 14 900/422, 15 900/545, 16 901/471
- Teardown:
  - smoke: [e2e:teardown] deleted 2 user(s) owned by process 47009892199-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47009892199-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47009892199-local-webkit
  - 1: [e2e:teardown] deleted 3 user(s) owned by process 47009892199-local-1
  - 2: [e2e:teardown] deleted 7 user(s) owned by process 47009892199-local-2
  - 3: [e2e:teardown] deleted 3 user(s) owned by process 47009892199-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 47009892199-local-4
  - 5: [e2e:teardown] deleted 13 user(s) owned by process 47009892199-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 47009892199-local-6
  - 7: [e2e:teardown] deleted 3 user(s) owned by process 47009892199-local-7
  - 8: [e2e:teardown] deleted 5 user(s) owned by process 47009892199-local-8
  - 9: [e2e:teardown] deleted 15 user(s) owned by process 47009892199-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 47009892199-local-10
  - 11: [e2e:teardown] deleted 5 user(s) owned by process 47009892199-local-11
  - 12: [e2e:teardown] deleted 25 user(s) owned by process 47009892199-local-12
  - 13: [e2e:teardown] deleted 47 user(s) owned by process 47009892199-local-13
  - 14: [e2e:teardown] deleted 23 user(s) owned by process 47009892199-local-14
  - 15: [e2e:teardown] deleted 3 user(s) owned by process 47009892199-local-15
  - 16: [e2e:teardown] deleted 21 user(s) owned by process 47009892199-local-16
  - repeat: [e2e:teardown] deleted 2 user(s) owned by process 47009892199-local-repeat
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

## Lane 9
- failure-crawl-member-account.spec.ts / FAILURE CRAWL — the member's account pages (DEC-459 c) / FCR-35 /legal/accept as member: loads clean and says every failed read / mobile-360 — Error: /legal/accept api /api/media/photo-links (network): the read failed and the screen said nothing (no failure notice)

## Lane 12
- app-worker.spec.ts / THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416) / AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build / mobile-360 — Error: the worker is registered before the page is read again

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
