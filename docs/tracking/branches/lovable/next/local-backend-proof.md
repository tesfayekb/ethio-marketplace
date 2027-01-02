# Local backend proof (non-gating)

- Commit: `c735abbaf001dfb4469624f1568b4d040a990fb2`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53246140881

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 585 | 113 | applied 838/838 | 67 | 0 | 0 | 21 | 88 |
| email | 207 | 87 | applied 838/838 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1083 | 114 | applied 838/838 | 92 | 0 | 0 | 24 | 116 |
| 1 | 919 | 105 | applied 838/838 | 186 | 0 | 0 | 17 | 203 |
| 2 | 904 | 91 | applied 838/838 | 327 | 0 | 0 | 93 | 420 |
| 3 | 947 | 104 | applied 838/838 | 145 | 0 | 0 | 9 | 154 |
| 4 | 912 | 85 | applied 838/838 | 131 | 0 | 1 | 30 | 162 |
| 5 | 756 | 104 | applied 838/838 | 139 | 0 | 0 | 3 | 142 |
| 6 | 780 | 106 | applied 838/838 | 238 | 0 | 0 | 64 | 302 |
| 7 | 1073 | 140 | applied 838/838 | 248 | 0 | 0 | 30 | 278 |
| 8 | 805 | 109 | applied 838/838 | 232 | 0 | 0 | 20 | 252 |
| 9 | 1018 | 144 | applied 838/838 | 182 | 0 | 0 | 22 | 204 |
| 10 | 741 | 103 | applied 838/838 | 217 | 0 | 0 | 45 | 262 |
| 11 | 871 | 105 | applied 838/838 | 164 | 0 | 0 | 30 | 194 |
| 12 | 1016 | 144 | applied 838/838 | 187 | 0 | 0 | 1 | 188 |
| 13 | 1028 | 139 | applied 838/838 | 176 | 0 | 0 | 6 | 182 |
| 14 | 1082 | 140 | applied 838/838 | 235 | 0 | 1 | 6 | 242 |
| 15 | 935 | 109 | applied 838/838 | 228 | 0 | 0 | 10 | 238 |
| 16 | 739 | 83 | applied 838/838 | 263 | 0 | 0 | 47 | 310 |
| repeat | not run | not run | not confirmed; backend skipped | 0 | 0 | 0 | 0 | 0 |
| TOTAL | — | — | — | 3463 | 0 | 2 | 478 | 3943 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: webkit 1083 s
- Repeat lane (DEC-283): Repeat: nothing to repeat
- Database session samples during each start (INC-944): smoke 16, email 12, webkit 17, 1 15, 2 12, 3 15, 4 11, 5 15, 6 15, 7 22, 8 16, 9 23, 10 14, 11 15, 12 23, 13 22, 14 22, 15 16, 16 11, repeat not run
- Lane plan (DEC-375 b): 16 lanes over 173 files, weights from run 53239179225 (2027-01-02), docs/tracking/branches/lovable/next/lane-weights.json at evidence 53408bc8e (run 53239179225; 0 of 83 files unread); mean 1163 s, largest 1165 s (+0 %); alone: none; unweighed (median 35 s): none; repeat budget 1165 s; planned/test seconds: 1 1165/717, 2 1163/695, 3 1163/724, 4 1164/712, 5 1165/543, 6 1162/564, 7 1163/806, 8 1162/599, 9 1162/751, 10 1162/538, 11 1164/646, 12 1164/739, 13 1165/760, 14 1162/804, 15 1163/705, 16 1164/555
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 53246140881-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 53246140881-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 53246140881-local-webkit
  - 1: [e2e:teardown] deleted 17 user(s) owned by process 53246140881-local-1
  - 2: [e2e:teardown] deleted 99 user(s) owned by process 53246140881-local-2
  - 3: [e2e:teardown] deleted 53 user(s) owned by process 53246140881-local-3
  - 4: [e2e:teardown] deleted 81 user(s) owned by process 53246140881-local-4
  - 5: [e2e:teardown] deleted 51 user(s) owned by process 53246140881-local-5
  - 6: [e2e:teardown] deleted 29 user(s) owned by process 53246140881-local-6
  - 7: [e2e:teardown] deleted 69 user(s) owned by process 53246140881-local-7
  - 8: [e2e:teardown] deleted 23 user(s) owned by process 53246140881-local-8
  - 9: [e2e:teardown] deleted 17 user(s) owned by process 53246140881-local-9
  - 10: [e2e:teardown] deleted 7 user(s) owned by process 53246140881-local-10
  - 11: [e2e:teardown] deleted 13 user(s) owned by process 53246140881-local-11
  - 12: [e2e:teardown] deleted 51 user(s) owned by process 53246140881-local-12
  - 13: [e2e:teardown] deleted 27 user(s) owned by process 53246140881-local-13
  - 14: [e2e:teardown] deleted 105 user(s) owned by process 53246140881-local-14
  - 15: [e2e:teardown] deleted 45 user(s) owned by process 53246140881-local-15
  - 16: [e2e:teardown] deleted 85 user(s) owned by process 53246140881-local-16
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
RLS on 202 of 202 public tables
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
- admin-guides.spec.ts / Admin › the Guide on every block (P-1c, D313) / AG-1 every admin section draws, part 2 of 7: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not / mobile-360 — Error: [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Lane 14
- admin-translations-data.spec.ts / U4b translations console / TR-34 the Data roster names each row's identity and changes nothing else / desktop-1280 — Error: expect(received).toEqual(expected) // deep equality

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
