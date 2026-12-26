# Local backend proof (non-gating)

- Commit: `7d876250d86231c741d93c20734d7bd467c2da83`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51904091976

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 562 | 96 | applied 756/756 | 67 | 0 | 0 | 21 | 88 |
| email | 251 | 102 | applied 756/756 | 6 | 0 | 0 | 0 | 6 |
| webkit | 825 | 87 | applied 756/756 | 90 | 0 | 0 | 24 | 114 |
| 1 | 841 | 88 | applied 756/756 | 318 | 0 | 0 | 70 | 388 |
| 2 | 868 | 114 | applied 756/756 | 127 | 0 | 0 | 33 | 160 |
| 3 | 781 | 74 | applied 756/756 | 134 | 0 | 0 | 56 | 190 |
| 4 | 755 | 85 | applied 756/756 | 152 | 0 | 0 | 14 | 166 |
| 5 | 824 | 116 | applied 756/756 | 203 | 0 | 0 | 9 | 212 |
| 6 | 645 | 68 | applied 756/756 | 187 | 0 | 0 | 63 | 250 |
| 7 | 731 | 88 | applied 756/756 | 234 | 0 | 0 | 8 | 242 |
| 8 | 876 | 95 | applied 756/756 | 111 | 0 | 0 | 25 | 136 |
| 9 | 675 | 88 | applied 756/756 | 166 | 0 | 0 | 84 | 250 |
| 10 | 991 | 111 | applied 756/756 | 226 | 0 | 0 | 16 | 242 |
| 11 | 837 | 105 | applied 756/756 | 189 | 0 | 0 | 4 | 193 |
| 12 | 803 | 90 | applied 756/756 | 258 | 0 | 0 | 6 | 264 |
| 13 | 868 | 93 | applied 756/756 | 281 | 0 | 0 | 7 | 288 |
| 14 | 973 | 110 | applied 756/756 | 186 | 0 | 0 | 20 | 206 |
| 15 | 765 | 71 | applied 756/756 | 214 | 0 | 0 | 2 | 216 |
| 16 | 714 | 78 | applied 756/756 | 142 | 0 | 0 | 6 | 148 |
| repeat | 1447 | 89 | applied 756/756 | 213 | 0 | 0 | 39 | 252 |
| TOTAL | — | — | — | 3504 | 0 | 0 | 507 | 4011 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1447 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51895780186 (2026-12-26), docs/tracking/branches/lovable/next/lane-weights.json at evidence 0d54e49fc (run 51895780186; 0 of 65 files unread); mean 3.6 s a repeated test, 76.0 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 22 test-project measures at the weights' median 2.9 s (e2e/exchange-rates.spec.ts, e2e/find-bar.spec.ts); Repeat: each 6 on both projects; 21 tests selected, 21 repeated; budget 1132 s at 3.6 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass; Not repeated (time cap): exchange-rates.spec.ts / EXCHANGE RATES / APW-1 an ad priced in another currency offers its price in the viewing market's: a press reads the rates, says it is busy and draws the amount with the rates' day; a second press takes it away; rates older than their limit draw none and say so; an ad in the market's own currency has no such button uf:S2.33 uf:S2.34 uf:S2.36 / desktop-1280; Not repeated (time cap): exchange-rates.spec.ts / EXCHANGE RATES / APW-2 when the rates cannot be read the line says so, and Retry draws the amount uf:S2.35 / desktop-1280; Not repeated (time cap): exchange-rates.spec.ts / EXCHANGE RATES / FXB-1 a rate is set by hand: a value the door would refuse is refused in the dialog, a good one is written after the second sign-in, once, with its note and its audit row; Cancel keeps it, Remove takes it away; a rate another person has already removed is refused in its own words and the dialog stays; the Guide names both uf:A25.17 uf:A25.18 uf:A25.19 uf:A25.21 / desktop-1280; Not repeated (time cap): exchange-rates.spec.ts / EXCHANGE RATES / FXB-2 a reviewer's calls of the three doors are refused; staff who may only look see the table with no verb and are refused both writes; a failed read is the section's own, the page's other sections stand, and Retry reads uf:A25.15 uf:A25.20 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-1 a plain list draws its two buttons and asks for nothing of a find; the first press of Filters reads the filters and opens the panel; Show writes the filter, counts it on the button and says how many ads match; an unknown category has no bar uf:S1.23 uf:S1.27 uf:S1.39 uf:S1.40 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-2 with a place chosen the panel's first row keeps the list to it; the chip that says so comes first and is counted; each chip's remove and Clear all write the address, and the order and the place stay uf:S1.25 uf:S1.35 uf:S1.41 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-3 filters that match nothing say so with no invitation; Fewer filters takes the last one out, Clear all takes them all, and Change area leads to the place picker uf:S1.28 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-4 a filtered list whose read fails, and one refused for too many requests, each offer Clear filters, which brings the plain list; a failed read of the filters says so, the bar still works, and Retry fills the panel uf:S1.29 uf:S1.30 uf:S1.33 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-5 a filter in a link that no longer reads is taken out of the address once and said; a reload, and Back from an ad, bring the find back; an ad the find leaves out is never drawn uf:S1.26 uf:S1.37 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-6 a category with no filter of its own offers the price and With photos only; a count with no number leaves the button's plain words and Show still works uf:S1.36 uf:S1.38 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-7 the area line names the place under a find and stands on no plain list, touched or not; at 360 px the panel shows every row's name whole uf:S1.34 uf:S1.42 / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SDN-1 a draft, a removed and a screening ad are found by none of their words and are in no count / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SDN-2 past the address's searchAddress limit a search answers 429 rateLimited with no card / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SDN-3 an empty text, one of 81 characters, a bad cursor and a bad size are each refused by name / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-1 an ad is found by a word of its title the moment it is posted, and by its new word alone once it is edited / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-2 an Amharic word finds an ad titled in it however its letters are typed, in the singular, and in Latin letters / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-3 a misspelling answers the ad and says what it used / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-4 a matching Premium ad leads a newer Regular one; Newest puts the newer first; the pages meet with no repeat / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-5 a filter narrows the results, and the count answers the same words and filter / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-6 with a word nothing holds the other words answer and say so; with none at all the page is empty / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRH-1 a text written as a query, a statement or a pattern is read as plain words: no answer but an empty page, and a ninth word is not asked / desktop-1280
- Database session samples during each start (INC-944): smoke 13, email 15, webkit 11, 1 11, 2 17, 3 9, 4 11, 5 17, 6 8, 7 11, 8 13, 9 11, 10 16, 11 15, 12 12, 13 13, 14 16, 15 9, 16 10, repeat 11
- Lane plan (DEC-375 b): 16 lanes over 164 files, weights from run 51895780186 (2026-12-26), docs/tracking/branches/lovable/next/lane-weights.json at evidence 0d54e49fc (run 51895780186; 0 of 65 files unread); mean 1131 s, largest 1132 s (+0 %); alone: none; unweighed (median 34 s): exchange-rates.spec.ts, find-bar.spec.ts; repeat budget 1132 s; planned/test seconds: 1 1131/662, 2 1130/633, 3 1131/604, 4 1131/574, 5 1130/597, 6 1130/477, 7 1131/527, 8 1130/647, 9 1132/482, 10 1130/762, 11 1130/615, 12 1130/598, 13 1132/652, 14 1130/745, 15 1130/587, 16 1130/527
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51904091976-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51904091976-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51904091976-local-webkit
  - 1: [e2e:teardown] deleted 47 user(s) owned by process 51904091976-local-1
  - 2: [e2e:teardown] deleted 23 user(s) owned by process 51904091976-local-2
  - 3: [e2e:teardown] deleted 77 user(s) owned by process 51904091976-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 51904091976-local-4
  - 5: [e2e:teardown] deleted 125 user(s) owned by process 51904091976-local-5
  - 6: [e2e:teardown] deleted 29 user(s) owned by process 51904091976-local-6
  - 7: [e2e:teardown] deleted 7 user(s) owned by process 51904091976-local-7
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 51904091976-local-8
  - 9: [e2e:teardown] deleted 3 user(s) owned by process 51904091976-local-9
  - 10: [e2e:teardown] deleted 41 user(s) owned by process 51904091976-local-10
  - 11: [e2e:teardown] deleted 61 user(s) owned by process 51904091976-local-11
  - 12: [e2e:teardown] deleted 107 user(s) owned by process 51904091976-local-12
  - 13: [e2e:teardown] deleted 11 user(s) owned by process 51904091976-local-13
  - 14: [e2e:teardown] deleted 33 user(s) owned by process 51904091976-local-14
  - 15: [e2e:teardown] deleted 45 user(s) owned by process 51904091976-local-15
  - 16: [e2e:teardown] deleted 29 user(s) owned by process 51904091976-local-16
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
RLS on 177 of 177 public tables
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
- Outside test — Timed out waiting 1252s for the test suite to run
- Outside test — Timed out waiting 1252s for the teardown for test suite to run

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
