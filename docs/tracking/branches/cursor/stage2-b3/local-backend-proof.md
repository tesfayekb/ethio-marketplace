# Local backend proof (non-gating)

- Commit: `b083ad362faa6d200bf6a13a5ccf2833bf34d141`
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47846343647

| Lane | Job seconds | Start seconds | Migrations | Passed | Failed | Flaky | Skipped | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke | 551 | 74 | applied 633/633 | 49 | 0 | 0 | 17 | 66 |
| email | 218 | 78 | applied 633/633 | 6 | 0 | 0 | 0 | 6 |
| webkit | 890 | 71 | applied 633/633 | 90 | 0 | 0 | 24 | 114 |
| 1 | 689 | 72 | applied 633/633 | 248 | 0 | 0 | 84 | 332 |
| 2 | 748 | 74 | applied 633/633 | 125 | 0 | 0 | 27 | 152 |
| 3 | 683 | 71 | applied 633/633 | 112 | 0 | 0 | 36 | 148 |
| 4 | 827 | 94 | applied 633/633 | 129 | 0 | 0 | 5 | 134 |
| 5 | 697 | 74 | applied 633/633 | 147 | 0 | 1 | 1 | 149 |
| 6 | 684 | 72 | applied 633/633 | 187 | 0 | 0 | 57 | 244 |
| 7 | 616 | 75 | applied 633/633 | 146 | 0 | 0 | 0 | 146 |
| 8 | 632 | 71 | applied 633/633 | 139 | 0 | 0 | 9 | 148 |
| 9 | not run | 74 | not confirmed; backend failure | 0 | 0 | 0 | 0 | 0 |
| 10 | 785 | 85 | applied 633/633 | 268 | 0 | 0 | 8 | 276 |
| 11 | 664 | 73 | applied 633/633 | 175 | 0 | 0 | 61 | 236 |
| 12 | 678 | 63 | applied 633/633 | 190 | 0 | 0 | 2 | 192 |
| 13 | 643 | 75 | applied 633/633 | 184 | 0 | 0 | 4 | 188 |
| 14 | 708 | 74 | applied 633/633 | 173 | 0 | 0 | 61 | 234 |
| 15 | 880 | 84 | applied 633/633 | 229 | 4 | 0 | 7 | 240 |
| 16 | 660 | 73 | applied 633/633 | 136 | 0 | 0 | 4 | 140 |
| repeat | 1071 | 74 | applied 633/633 | 224 | 8 | 0 | 0 | 232 |
| TOTAL | — | — | — | 2957 | 12 | 1 | 407 | 3377 |
- Full evidence: docs/tracking/local-backend-last-failure.md (CI's failure reporter over the twenty lanes)

- Slowest lane: repeat 1071 s
- Repeat lane (DEC-283): Repeat cost: weights from run 47756664449 (2026-12-07), docs/tracking/branches/lovable/next/lane-weights.json at evidence a5ad1e2ea (run 47756664449; 0 of 28 files unread); mean 6.2 s a repeated test, 358.2 s a repetition at one worker; WebKit tests costed by their file's mobile-360 measure; 14 test-project measures at the weights' median 3.3 s (e2e/screening-readings.spec.ts); Repeat: each 2 on both projects; 58 tests selected, 58 repeated; budget 957 s at 6.2 s a test; directly changed: 4 of 4 repeated; importers of a changed helper: 0 of 0; Repeat in WebKit (DEC-371): 0 of the repeated tests, on webkit-1280 and webkit-390; Repeat serially (DEC-415): 3 of the repeated tests, @global-state, each 2 on mobile-360 and desktop-1280 at one worker after the parallel pass
- Database session samples during each start (INC-944): smoke 8, email 10, webkit 8, 1 8, 2 9, 3 8, 4 13, 5 9, 6 8, 7 8, 8 8, 9 8, 10 11, 11 9, 12 7, 13 8, 14 9, 15 11, 16 8, repeat 9
- Lane plan (DEC-375 b): 16 lanes over 138 files, weights from run 47756664449 (2026-12-07), docs/tracking/branches/lovable/next/lane-weights.json at evidence a5ad1e2ea (run 47756664449; 0 of 28 files unread); mean 955 s, largest 957 s (+0 %); alone: none; unweighed (median 41 s): screening-readings.spec.ts; repeat budget 957 s; planned/test seconds: 1 954/521, 2 957/564, 3 953/504, 4 954/603, 5 955/503, 6 955/500, 7 955/446, 8 955/433, 9 ?/not run, 10 953/565, 11 957/492, 12 955/508, 13 953/444, 14 955/496, 15 957/666, 16 957/493
- Teardown:
  - smoke: [e2e:teardown] deleted 6 user(s) owned by process 47846343647-localproof
  - email: [e2e:teardown] deleted 3 user(s) owned by process 47846343647-local-email
  - webkit: [e2e:teardown] deleted 4 user(s) owned by process 47846343647-local-webkit
  - 1: [e2e:teardown] deleted 5 user(s) owned by process 47846343647-local-1
  - 2: [e2e:teardown] deleted 63 user(s) owned by process 47846343647-local-2
  - 3: [e2e:teardown] deleted 11 user(s) owned by process 47846343647-local-3
  - 4: [e2e:teardown] deleted 11 user(s) owned by process 47846343647-local-4
  - 5: [e2e:teardown] deleted 7 user(s) owned by process 47846343647-local-5
  - 6: [e2e:teardown] deleted 5 user(s) owned by process 47846343647-local-6
  - 7: [e2e:teardown] deleted 31 user(s) owned by process 47846343647-local-7
  - 8: [e2e:teardown] deleted 25 user(s) owned by process 47846343647-local-8
  - 9: not found
  - 10: [e2e:teardown] deleted 3 user(s) owned by process 47846343647-local-10
  - 11: [e2e:teardown] deleted 3 user(s) owned by process 47846343647-local-11
  - 12: [e2e:teardown] deleted 23 user(s) owned by process 47846343647-local-12
  - 13: [e2e:teardown] deleted 3 user(s) owned by process 47846343647-local-13
  - 14: [e2e:teardown] deleted 7 user(s) owned by process 47846343647-local-14
  - 15: [e2e:teardown] deleted 49 user(s) owned by process 47846343647-local-15
  - 16: [e2e:teardown] deleted 15 user(s) owned by process 47846343647-local-16
  - repeat: [e2e:teardown] deleted 10 user(s) owned by process 47846343647-local-repeat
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

## Lane 5
- admin-translations-data.spec.ts / U4b translations console / TR-34 the Data roster names each row's identity and changes nothing else / desktop-1280 — Error: expect(received).toBe(expected) // Object.is equality

## Lane 9
- Step failure:
start failed in 20261207111000_db77f458-7152-487b-b816-8113c47695c1 stmt 3; cron jobs: 0 (scheduler present); appliers: 1; autovacuum: 0; other sessions: 0
Step backend: outcome failure
  ::add-mask::[masked]
  ::add-mask::[masked]
- No JSON results; smoke skipped

## Lane 9
## Migration/start failure
Last migration line: Applying migration 20261207111000_db77f458-7152-487b-b816-8113c47695c1.sql...
Cause:
```text
ERROR: cursor-stage2-b3 file 10 proof (c): the marked list (markets NULL::character(2)[]) does not read its index: Result  (cost=198.58..198.59 rows=1 width=16) |   CTE hits |     ->  Nested Loop  (cost=0.56..197.82 rows=10 width=24) |           ->  Nested Loop  (cost=0.28..196.98 rows=10 width=40) |                 ->  Seq Scan on screening_readings r  (cost=0.00..118.00 rows=10 width=16) |                       Filter: (mark IS NOT NULL) |                 ->  Index Scan using screening_verdicts_pkey on screening_verdicts v  (cost=0.28..7.90 rows=1 width=40) |                       Index Cond: (id = r.verdict_id) |           ->  Memoize  (cost=0.28..0.33 rows=1 width=16) |                 Cache Key: v.listing_id |                 Cache Mode: logical |                 ->  Index Only Scan using listings_pkey on listings l  (cost=0.27..0.32 rows=1 width=16) |                       Index Cond: (id = v.listing_id) |   InitPlan 2 |     ->  Aggregate  (cost=0.23..0.24 rows=1 width=8) |           ->  CTE Scan on hits  (cost=0.00..0.20 rows=10 width=0) |   InitPlan 3 |     ->  Aggregate  (cost=0.52..0.53 rows=1 width=8) |           ->  Limit  (cost=0.37..0.39 rows=10 width=24) |                 ->  Sort  (cost=0.37..0.39 rows=10 width=24) |                       Sort Key: h.created_at, h.verdict_id |                       ->  CTE Scan on hits h  (cost=0.00..0.20 rows=10 width=24) |  (SQLSTATE P0001)
```
Server record (DEC-340, stream):
```text
172.18.0.1 2026-12-07 14:52:17.597 UTC [275] postgres@postgres ERROR:  cursor-stage2-b3 file 10 proof (c): the marked list (markets NULL::character(2)[]) does not read its index: Result  (cost=198.58..198.59 rows=1 width=16) |   CTE hits |     ->  Nested Loop  (cost=0.56..197.82 rows=10 width=24) |           ->  Nested Loop  (cost=0.28..196.98 rows=10 width=40) |                 ->  Seq Scan on screening_readings r  (cost=0.00..118.00 rows=10 width=16) |                       Filter: (mark IS NOT NULL) |                 ->  Index Scan using screening_verdicts_pkey on screening_verdicts v  (cost=0.28..7.90 rows=1 width=40) |                       Index Cond: (id = r.verdict_id) |           ->  Memoize  (cost=0.28..0.33 rows=1 width=16) |                 Cache Key: v.listing_id |                 Cache Mode: logical |                 ->  Index Only Scan using listings_pkey on listings l  (cost=0.27..0.32 rows=1 width=16) |                       Index Cond: (id = v.listing_id) |   InitPlan 2 |     ->  Aggregate  (cost=0.23..0.24 rows=1 width=8) |           ->  CTE Scan on hits  (cost=0.00..0.20 rows=10 width=0) |   InitPlan 3 |     ->  Aggregate  (cost=0.52..0.53 rows=1 width=8) |           ->  Limit  (cost=0.37..0.39 rows=10 width=24) |                 ->  Sort  (cost=0.37..0.39 rows=10 width=24) |                       Sort Key: h.created_at, h.verdict_id |                       ->  CTE Scan on hits h  (cost=0.00..0.20 rows=10 width=24) | 
172.18.0.1 2026-12-07 14:52:17.597 UTC [275] postgres@postgres CONTEXT:  PL/pgSQL function inline_code_block line 118 at RAISE
172.18.0.1 2026-12-07 14:52:17.597 UTC [275] postgres@postgres STATEMENT:  -- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
(144 statement lines dropped)
```
Statement:
```text
At statement: 3
-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
--   (a) the two indexes exist, are partial, and hold the verdict id.
--   (b) with the backlog the minority of the table (ten unmarked of four thousand), the reader's hit query for p_marked false, with the
--       caller's markets null and a list, reads screening_readings_unmarked_idx and holds no Seq Scan on screening_readings.
--   (c) with the marked ones the minority (ten marked of four thousand), the same for p_marked true and screening_readings_marked_idx.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
(125 lines omitted)
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b310-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller OR email LIKE 'e2e-mig-s2b310-%')
     OR EXISTS (SELECT 1 FROM public.screening_verdicts WHERE model LIKE 'e2e-mig-s2b310-%')
     OR EXISTS (SELECT 1 FROM public.listings WHERE id = v_ad)
     OR to_regprocedure('pg_temp.b310_plan(boolean,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 10 proof: the rollback left a scratch row';
  END IF;
END
$proof$
```
Last 20 lines:
```text
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b310-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller OR email LIKE 'e2e-mig-s2b310-%')
     OR EXISTS (SELECT 1 FROM public.screening_verdicts WHERE model LIKE 'e2e-mig-s2b310-%')
     OR EXISTS (SELECT 1 FROM public.listings WHERE id = v_ad)
     OR to_regprocedure('pg_temp.b310_plan(boolean,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 10 proof: the rollback left a scratch row';
  END IF;
END
$proof$
Try rerunning the command with --debug to troubleshoot the error.
Database sessions at the last sample (INC-944; time | pid | application | backend | state | wait | query):
14:52:14 | 275 | @effect/sql-pg | client backend | active | : | -- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback) --
14:52:14 | 209 | pg_cron scheduler | pg_cron launcher |  | Extension:Extension | 
14:52:14 | 210 |  | logical replication launcher |  | Activity:LogicalLauncherMain | 
14:52:14 | 203 |  | checkpointer |  | Activity:CheckpointerMain | 
14:52:14 | 204 |  | background writer |  | Activity:BgwriterMain | 
14:52:14 | 206 |  | walwriter |  | Activity:WalWriterMain | 
start failed in 20261207111000_db77f458-7152-487b-b816-8113c47695c1 stmt 3; cron jobs: 0 (scheduler present); appliers: 1; autovacuum: 0; other sessions: 0
```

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
