# Local backend proof (non-gating)

- Commit: `b7e89847e68c8d477983441d6495149432e2c42f`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53108261466

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 636 | 108 | applied 832/832 | 67 | 0 | 0 | 21 | 88 |
| email | 219 | 103 | applied 832/832 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1114 | 110 | applied 832/832 | 92 | 0 | 0 | 24 | 116 |
| 1 | 874 | 109 | applied 832/832 | 139 | 0 | 0 | 69 | 208 |
| 2 | 852 | 105 | applied 832/832 | 186 | 0 | 0 | 68 | 254 |
| 3 | 945 | 135 | applied 832/832 | 112 | 0 | 0 | 41 | 153 |
| 4 | 1000 | 124 | applied 832/832 | 270 | 0 | 0 | 88 | 358 |
| 5 | 797 | 90 | applied 832/832 | 166 | 0 | 0 | 2 | 168 |
| 6 | 987 | 136 | applied 832/832 | 225 | 0 | 1 | 10 | 236 |
| 7 | 936 | 124 | applied 832/832 | 222 | 0 | 0 | 12 | 234 |
| 8 | 1194 | 128 | applied 832/832 | 267 | 0 | 0 | 1 | 268 |
| 9 | 853 | 119 | applied 832/832 | 240 | 0 | 1 | 3 | 244 |
| 10 | 868 | 117 | applied 832/832 | 180 | 0 | 0 | 24 | 204 |
| 11 | 912 | 122 | applied 832/832 | 154 | 0 | 0 | 18 | 172 |
| 12 | 814 | 105 | applied 832/832 | 241 | 0 | 0 | 5 | 246 |
| 13 | 1035 | 145 | applied 832/832 | 196 | 0 | 0 | 0 | 196 |
| 14 | 1046 | 147 | applied 832/832 | 253 | 0 | 0 | 23 | 276 |
| 15 | 1001 | 134 | applied 832/832 | 175 | 0 | 0 | 65 | 240 |
| 16 | 805 | 83 | applied 832/832 | 266 | 0 | 0 | 4 | 270 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3457 | 0 | 2 | 478 | 3937 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: 8 1194 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 16, email 14, webkit 16, 1 16, 2 14, 3 21, 4 19, 5 12, 6 21, 7 19, 8 20, 9 18, 10 18, 11 18, 12 15, 13 22, 14 23, 15 21, 16 11, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53088814521 (2027-01-01), docs/tracking/branches/cursor/stage3-sec1/lane-weights.json at evidence c3863e918 (run 53088814521; 0 of 81 files unread); mean 1241 s, largest 1242 s (+0 %); alone: none; unweighed (median 42 s): none; repeat budget 1242 s; planned/test seconds: 1 1242/650, 2 1241/637, 3 1242/677, 4 1242/749, 5 1241/604, 6 1242/730, 7 1241/691, 8 1241/765, 9 1241/614, 10 1242/628, 11 1241/666, 12 1242/593, 13 1242/747, 14 1242/780, 15 1241/747, 16 1242/621
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53108261466-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53108261466-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53108261466-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 53108261466-local-1
  - 2: [e2e:teardown] deleted 87 user(s) owned by process 53108261466-local-2
  - 3: [e2e:teardown] deleted 11 user(s) owned by process 53108261466-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 53108261466-local-4
  - 5: [e2e:teardown] deleted 51 user(s) owned by process 53108261466-local-5
  - 6: [e2e:teardown] deleted 19 user(s) owned by process 53108261466-local-6
  - 7: [e2e:teardown] deleted 19 user(s) owned by process 53108261466-local-7
  - 8: [e2e:teardown] deleted 137 user(s) owned by process 53108261466-local-8
  - 9: [e2e:teardown] deleted 35 user(s) owned by process 53108261466-local-9
  - 10: [e2e:teardown] deleted 15 user(s) owned by process 53108261466-local-10
  - 11: [e2e:teardown] deleted 87 user(s) owned by process 53108261466-local-11
  - 12: [e2e:teardown] deleted 45 user(s) owned by process 53108261466-local-12
  - 13: [e2e:teardown] deleted 49 user(s) owned by process 53108261466-local-13
  - 14: [e2e:teardown] deleted 87 user(s) owned by process 53108261466-local-14
  - 15: [e2e:teardown] deleted 71 user(s) owned by process 53108261466-local-15
  - 16: [e2e:teardown] deleted 35 user(s) owned by process 53108261466-local-16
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
RLS on 201 of 201 public tables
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

## Lane 6
- offline.spec.ts / OFFLINE — a waiting read says so (INC-1286) / OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself / desktop-1280 — Error: expect(locator).toHaveCount(expected) failed

## Lane 9
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 2 of 7: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / desktop-1280 — Error: [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
