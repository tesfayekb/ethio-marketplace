# Local backend proof (non-gating)

- Commit: `42fa03d2770e2f5c3480912bb7b7180780224774`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51937728840

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 678 | 116 | applied 756/756 | 67 | 0 | 0 | 21 | 88 |
| email | 223 | 89 | applied 756/756 | 6 | 0 | 0 | 0 | 6 |
| webkit | 1029 | 103 | applied 756/756 | 90 | 0 | 0 | 24 | 114 |
| 1 | 863 | 113 | applied 756/756 | 127 | 0 | 0 | 22 | 149 |
| 2 | 740 | 68 | applied 756/756 | 284 | 0 | 0 | 72 | 356 |
| 3 | 829 | 98 | applied 756/756 | 115 | 0 | 0 | 25 | 140 |
| 4 | 769 | 88 | applied 756/756 | 116 | 0 | 0 | 24 | 140 |
| 5 | 770 | 87 | applied 756/756 | 190 | 0 | 0 | 0 | 190 |
| 6 | 716 | 88 | applied 756/756 | 178 | 0 | 0 | 8 | 186 |
| 7 | 714 | 69 | applied 756/756 | 155 | 0 | 0 | 43 | 198 |
| 8 | 871 | 88 | applied 756/756 | 226 | 0 | 0 | 2 | 228 |
| 9 | 979 | 114 | applied 756/756 | 193 | 0 | 0 | 21 | 214 |
| 10 | 837 | 94 | applied 756/756 | 179 | 0 | 0 | 77 | 256 |
| 11 | 931 | 105 | applied 756/756 | 210 | 0 | 0 | 2 | 212 |
| 12 | 787 | 93 | applied 756/756 | 155 | 0 | 0 | 29 | 184 |
| 13 | 911 | 104 | applied 756/756 | 244 | 0 | 0 | 14 | 258 |
| 14 | 839 | 104 | applied 756/756 | 228 | 0 | 0 | 12 | 240 |
| 15 | 940 | 97 | applied 756/756 | 233 | 0 | 0 | 11 | 244 |
| 16 | 792 | 103 | applied 756/756 | 295 | 0 | 0 | 61 | 356 |
| repeat | 1453 | 91 | applied 756/756 | 211 | 0 | 0 | 41 | 252 |
| TOTAL | — | — | — | 3502 | 0 | 0 | 509 | 4011 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1453 s
- Repeat lane (DEC-283): Repeat cost: weights from run 51911554799 (2026-12-26), docs/tracking/branches/lovable/next/lane-weights.json at evidence 1383a77da (run 51911554799; 0 of 66 files unread); mean 3.6 s a repeated test, 75.8 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 22 test-project measures at the weights' median 2.9 s (e2e/exchange-rates.spec.ts, e2e/find-bar.spec.ts); Repeat: each 6 on both projects; 21 tests selected, 21 repeated; budget 1101 s at 3.6 s a test; directly changed: 3 of 3 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 0 of the repeated tests, @global-state, each 6 on mobile-360 and desktop-1280 at one worker after the parallel pass; Not repeated (time cap): exchange-rates.spec.ts / EXCHANGE RATES / APW-1 an ad priced in another currency offers its price in the viewing market's: a press reads the rates, says it is busy and draws the amount with the rates' day; a second press takes it away; rates older than their limit draw none and say so; an ad in the market's own currency has no such button uf:S2.33 uf:S2.34 uf:S2.36 / desktop-1280; Not repeated (time cap): exchange-rates.spec.ts / EXCHANGE RATES / APW-2 when the rates cannot be read the line says so, and Retry draws the amount uf:S2.35 / desktop-1280; Not repeated (time cap): exchange-rates.spec.ts / EXCHANGE RATES / FXB-1 a rate is set by hand: a value the door would refuse is refused in the dialog, a good one is written after the second sign-in, once, with its note and its audit row; Cancel keeps it, Remove takes it away; a rate another person has already removed is refused in its own words and the dialog stays; the Guide names both uf:A25.17 uf:A25.18 uf:A25.19 uf:A25.21 / desktop-1280; Not repeated (time cap): exchange-rates.spec.ts / EXCHANGE RATES / FXB-2 a reviewer's calls of the three doors are refused; staff who may only look see the table with no verb and are refused both writes; a failed read is the section's own, the page's other sections stand, and Retry reads uf:A25.15 uf:A25.20 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-1 a plain list draws its two buttons and asks for nothing of a find; the first press of Filters reads the filters and opens the panel; Show writes the filter, counts it on the button and says how many ads match; an unknown category has no bar uf:S1.23 uf:S1.27 uf:S1.39 uf:S1.40 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-2 with a place chosen the panel's first row keeps the list to it; the chip that says so comes first and is counted; each chip's remove and Clear all write the address, and the order and the place stay uf:S1.25 uf:S1.35 uf:S1.41 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-3 filters that match nothing say so with no invitation; Fewer filters takes the last one out, Clear all takes them all, and Change area leads to the place picker uf:S1.28 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-4 a filtered list whose read fails, and one refused for too many requests, each offer Clear filters, which brings the plain list; a failed read of the filters says so, the bar still works, and Retry fills the panel uf:S1.29 uf:S1.30 uf:S1.33 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-5 a filter in a link that no longer reads is taken out of the address once and said; a reload, and Back from an ad, bring the find back; an ad the find leaves out is never drawn uf:S1.26 uf:S1.37 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-6 a category with no filter of its own offers the price and With photos only; a count with no number leaves the button's plain words and Show still works uf:S1.36 uf:S1.38 / desktop-1280; Not repeated (time cap): find-bar.spec.ts / FIND BAR / FNB-7 the area line names the place under a find and stands on no plain list, touched or not; at 360 px the panel shows every row's name whole uf:S1.34 uf:S1.42 / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SDN-1 a draft, a removed and a screening ad are found by none of their words and are in no count / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SDN-2 past the address's searchAddress limit a search answers 429 rateLimited with no card / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SDN-3 an empty text, one of 81 characters, a bad cursor and a bad size are each refused by name / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-1 an ad is found by a word of its title the moment it is posted, and by its new word alone once it is edited / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-2 an Amharic word finds an ad titled in it however its letters are typed, in the singular, and in Latin letters / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-3 a misspelling answers the ad and says what it used / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-4 a matching Premium ad leads a newer Regular one; Newest puts the newer first; the pages meet with no repeat / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-5 a filter narrows the results, and the count answers the same words and filter / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRCH-6 with a word nothing holds the other words answer and say so; with none at all the page is empty / desktop-1280; Not repeated (time cap): search.spec.ts / SEARCH ROUTE / SRH-1 a text written as a query, a statement or a pattern is read as plain words: no answer but an empty page, and a ninth word is not asked / desktop-1280
- Database session samples during each start (INC-944): smoke 17, email 12, webkit 15, 1 16, 2 8, 3 13, 4 12, 5 12, 6 11, 7 8, 8 12, 9 17, 10 13, 11 15, 12 13, 13 15, 14 15, 15 13, 16 14, repeat 12
- Lane plan (DEC-375 b): 16 lanes over 164 files, weights from run 51911554799 (2026-12-26), docs/tracking/branches/lovable/next/lane-weights.json at evidence 1383a77da (run 51911554799; 0 of 66 files unread); mean 1100 s, largest 1101 s (+0 %); alone: none; unweighed (median 33 s): exchange-rates.spec.ts, find-bar.spec.ts; repeat budget 1101 s; planned/test seconds: 1 1101/631, 2 1101/577, 3 1098/588, 4 1099/568, 5 1101/579, 6 1100/526, 7 1099/549, 8 1099/641, 9 1099/743, 10 1100/627, 11 1100/696, 12 1098/579, 13 1100/683, 14 1099/605, 15 1100/714, 16 1100/581
- Teardown:
  - smoke: [e2e:teardown] deleted 8 user(s) owned by process 51937728840-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 51937728840-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 51937728840-local-webkit
  - 1: [e2e:teardown] deleted 75 user(s) owned by process 51937728840-local-1
  - 2: [e2e:teardown] deleted 13 user(s) owned by process 51937728840-local-2
  - 3: [e2e:teardown] deleted 7 user(s) owned by process 51937728840-local-3
  - 4: [e2e:teardown] deleted 3 user(s) owned by process 51937728840-local-4
  - 5: [e2e:teardown] deleted 85 user(s) owned by process 51937728840-local-5
  - 6: [e2e:teardown] deleted 9 user(s) owned by process 51937728840-local-6
  - 7: [e2e:teardown] deleted 35 user(s) owned by process 51937728840-local-7
  - 8: [e2e:teardown] deleted 27 user(s) owned by process 51937728840-local-8
  - 9: [e2e:teardown] deleted 29 user(s) owned by process 51937728840-local-9
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 51937728840-local-10
  - 11: [e2e:teardown] deleted 69 user(s) owned by process 51937728840-local-11
  - 12: [e2e:teardown] deleted 9 user(s) owned by process 51937728840-local-12
  - 13: [e2e:teardown] deleted 65 user(s) owned by process 51937728840-local-13
  - 14: [e2e:teardown] deleted 145 user(s) owned by process 51937728840-local-14
  - 15: [e2e:teardown] deleted 45 user(s) owned by process 51937728840-local-15
  - 16: [e2e:teardown] deleted 47 user(s) owned by process 51937728840-local-16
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
- Outside test — Timed out waiting 1221s for the test suite to run
- Outside test — Timed out waiting 1221s for the teardown for test suite to run

DEC-211, DEC-218, DEC-232: every gating browser test runs here — twenty lanes (eighteen, the WebKit lane of DEC-371 and the repeat lane of DEC-283), the email lane included; two consecutive full dev runs judge each change.
