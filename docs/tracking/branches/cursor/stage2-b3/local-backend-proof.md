# Local backend proof (non-gating)

- Commit: `721efeecc08d64477f848ee53cc250c15daf0021`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47873320786

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 640 | 91 | applied 633/633 | 49 | 0 | 0 | 17 | 66 |
| email | 372 | 72 | applied 633/633 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1100 | 94 | applied 633/633 | 90 | 0 | 0 | 24 | 114 |
| 1 | 786 | 76 | applied 633/633 | 248 | 0 | 0 | 84 | 332 |
| 2 | 803 | 78 | applied 633/633 | 125 | 0 | 0 | 27 | 152 |
| 3 | 789 | 81 | applied 633/633 | 112 | 0 | 0 | 36 | 148 |
| 4 | 732 | 73 | applied 633/633 | 129 | 0 | 0 | 5 | 134 |
| 5 | 705 | 73 | applied 633/633 | 148 | 0 | 0 | 1 | 149 |
| 6 | 689 | 73 | applied 633/633 | 187 | 0 | 0 | 57 | 244 |
| 7 | 736 | 95 | applied 633/633 | 146 | 0 | 0 | 0 | 146 |
| 8 | 618 | 73 | applied 633/633 | 139 | 0 | 0 | 9 | 148 |
| 9 | 731 | 77 | applied 633/633 | 162 | 0 | 0 | 22 | 184 |
| 10 | 793 | 80 | applied 633/633 | 268 | 0 | 0 | 8 | 276 |
| 11 | 670 | 64 | applied 633/633 | 175 | 0 | 0 | 61 | 236 |
| 12 | 789 | 74 | applied 633/633 | 190 | 0 | 0 | 2 | 192 |
| 13 | 669 | 75 | applied 633/633 | 184 | 0 | 0 | 4 | 188 |
| 14 | 717 | 73 | applied 633/633 | 173 | 0 | 0 | 61 | 234 |
| 15 | 750 | 75 | applied 633/633 | 229 | 4 | 0 | 7 | 240 |
| 16 | 667 | 62 | applied 633/633 | 136 | 0 | 0 | 4 | 140 |
| repeat | 1133 | 81 | applied 633/633 | 224 | 8 | 0 | 0 | 232 |
| TOTAL | — | — | — | 3120 | 12 | 0 | 429 | 3561 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1133 s
- Repeat lane (DEC-283): Repeat cost: weights from run 47756664449 (2026-12-07), docs/tracking/branches/lovable/next/lane-weights.json at evidence b802208a8 (run 47756664449; 0 of 28 files unread); mean 6.2 s a repeated test, 358.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 14 test-project measures at the weights' median 3.3 s (e2e/screening-readings.spec.ts); Repeat: each 2 on both projects; 58 tests selected, 58 repeated; budget 957 s at 6.2 s a test; directly changed: 4 of 4 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 3 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 12, email 8, webkit 13, 1 9, 2 10, 3 10, 4 8, 5 8, 6 8, 7 13, 8 8, 9 10, 10 10, 11 7, 12 8, 13 9, 14 8, 15 9, 16 7, repeat 10
- Lane plan (DEC-375 b): 16 lanes over 138 files, weights from run 47756664449 (2026-12-07), docs/tracking/branches/lovable/next/lane-weights.json at evidence b802208a8 (run 47756664449; 0 of 28 files unread); mean 955 s, largest 957 s (+0 %); alone: none; unweighed (median 41 s): screening-readings.spec.ts; repeat budget 957 s; planned/test seconds: 1 954/583, 2 957/587, 3 953/580, 4 954/517, 5 955/508, 6 955/507, 7 955/512, 8 955/444, 9 954/529, 10 953/540, 11 957/500, 12 955/479, 13 953/477, 14 955/493, 15 957/562, 16 957/491
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47873320786-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47873320786-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47873320786-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 47873320786-local-1
  - 2: [e2e:teardown] deleted 63 user(s) owned by process 47873320786-local-2
  - 3: [e2e:teardown] deleted 11 user(s) owned by process 47873320786-local-3
  - 4: [e2e:teardown] deleted 11 user(s) owned by process 47873320786-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 47873320786-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 47873320786-local-6
  - 7: [e2e:teardown] deleted 31 user(s) owned by process 47873320786-local-7
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 47873320786-local-8
  - 9: [e2e:teardown] deleted 7 user(s) owned by process 47873320786-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 47873320786-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 47873320786-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 47873320786-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47873320786-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 47873320786-local-14
  - 15: [e2e:teardown] deleted 49 user(s) owned by process 47873320786-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 47873320786-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 47873320786-local-repeat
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
RLS on 107 of 107 public tables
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

## Lane 15
- Step failure:
Step smoke: outcome failure
  
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named / mobile-360 — Error: expect(received).toBe(expected) // Object.is equality
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job / mobile-360 — Error: SST-5: the start claimed the ad's job
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named / desktop-1280 — Error: expect(received).toBe(expected) // Object.is equality
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job / desktop-1280 — Error: SST-5: the start claimed the ad's job

## Lane repeat
- Step failure:
Step smoke: outcome failure
  repeat-cap: failed
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named / mobile-360 — Error: expect(received).toBe(expected) // Object.is equality
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job / mobile-360 — Error: SST-5: the start claimed the ad's job
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named / mobile-360 — Error: expect(received).toBe(expected) // Object.is equality
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job / mobile-360 — Error: SST-5: the start claimed the ad's job
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named / desktop-1280 — Error: expect(received).toBe(expected) // Object.is equality
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job / desktop-1280 — Error: SST-5: the start claimed the ad's job
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named / desktop-1280 — Error: expect(received).toBe(expected) // Object.is equality
- screening-judge.spec.ts / SCREENING JUDGE — the worker on the real doors (stage 2, pull request B) / SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job / desktop-1280 — Error: SST-5: the start claimed the ad's job

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
