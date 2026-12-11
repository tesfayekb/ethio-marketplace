MIGRATION — cursor-stage2-b8 part C and part D: five migration files, written, proven on the local stack, not applied anywhere

DONE: parts C (the database half: tables, enqueue, doors, job) and D (the rules version's standing proof; the appeal row's title), steps 0, 1, 2 and 3
LEFT: parts A and B (the job core, `errorName`) and the app half of part C (the run, the task, the lists) — all in the app patch; steps 4, 5, 6 and 7 (types patch, `git apply` of the app patch, tests by id, `bun run checks`, self-review, `gh pr ready` and the one push, CI, the report with §14 Records)
CI: Commit f3f134e4395e74148efc41a5e2a5c6f974af5711 (short f3f134e) · Conclusion SUCCESS · Completed 2026-12-11T00:17:31Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48678505017 · Lanes skipped (the code tree was proven by run 48673642938, cursor/capmtls) · this branch has not run yet (no push before this stop)
FILES:
docs/governance/briefs/cursor-stage2-b8-design.md
docs/governance/briefs/cursor-stage2-b8.md
roadmap.md
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/doors/permission-register.txt
supabase/migrations/20261211062100_3a2658a0-a9d7-4d79-8aca-b63efdafd33d.sql
supabase/migrations/20261211062200_37d58506-1f99-4a32-af0e-3c63890918f1.sql
supabase/migrations/20261211062300_957a0885-665f-436c-a581-23def0215d4e.sql
supabase/migrations/20261211062400_feab926b-535e-4bdb-b838-25a9cc7cc7e9.sql
supabase/migrations/20261211062500_87b8552d-3414-4b00-b107-7f40fe0c5b33.sql
docs/governance/reports/cursor-stage2-b8.stop-1.md

Base: dev f3f134e43 (origin/dev is still f3f134e43; nothing moved). Brief saved by scripted copy; its sha256 and the design's were compared with the stated values before anything else. Branch cursor/stage2-b8, draft pull request.

## The marks and the clock

The marks are chosen at the commit (rule 30): the five commits landed at 07:01 UTC, so the hour rounded up is 08:00 and the marks are 09:00, 09:01, 09:02, 09:03, 09:04 of 2026-12-11 (20261211090000 … 20261211090400), each above the ledger's newest (20261210100400) and each file's own stamp (the stamps run 062100 … 062500, ascending, above 20261210064900). While the files were still uncommitted I had written them with 08:00-series marks (planned before the clock was known) and re-stamped them to the 09:00 series before the first commit; no committed mark was changed.

## The files (each: name, sha256, mark, what it creates or redeclares, what its proof proves, the pairing line)

1. `20261211062100_3a2658a0-a9d7-4d79-8aca-b63efdafd33d.sql` — sha256 23969e3852deaa691f25d85a0ab310b1e4326eda9e2f382fb2d25ea6c0d0e370 — mark 20261211090000
   - Creates: the feature `ad_translation` in `ai_features` (the check redeclared with twelve features; seed row character / 20 microdollars / 200 cents / no month budget / switched OFF, off_reason staff); `listing_translations.sources jsonb NOT NULL DEFAULT '{}'` (object only); the table `ad_translation_jobs` (closed: REVOKE ALL from PUBLIC, anon, authenticated; ALL to service_role; row security on; four deny policies; the queue index on (state, run_after); the language index; the `updated_at` trigger); `ad_translation_source(uuid)` (md5 dba1f96bf69cb04fa9c6c222c4dd5049) and `ad_translation_fingerprint(uuid)` (md5 0c9a4c8f7ebc48e26eebd25a541dd43f), both STABLE SECURITY DEFINER, search_path public, service role only.
   - Pre-checks: the previous mark (20261210100400), the objects absent, the feature check read BY WHAT IT DOES (eleven features taken, ad_translation refused, in a rolled-back sub-block; PRF-5 forbids a pg_get_*def LIKE), `screening_policy_version`'s live md5 2e0b957fd550d627473717dc03748532.
   - Proof: privileges, policies, columns, key, index, trigger, function flags and md5s; the check takes all twelve and refuses an unknown one; the queue's defaults and the statements the table refuses (23514, 23505, 23503, each by the table's own rule, every state name taken), the cascades from the ad and from the language; `sources` object-only; the source holds title, description and the typed answers without a preset and no other key, the fingerprint is the sha256 of the source, moved by words and not by price, number, preset answer or orphan key, and moved back by putting a word back; PART D's standing proof of the rules version, on scratch markets (no real market's row is read as a premise or touched): markets with no rows of their own answer one version; different word lists with the same policies answer different versions; a retired word leaves the version; a new policy row, a changed `refuses` and a changed `allows` each move it and putting them back restores it; a policy row made inactive leaves it; one market's policy row moves no other market's version. INC-1573: the proof passes; I found no defect in `screening_policy_version`.
   - `apply 3a2658a0 → expect mark 20261211090000`
2. `20261211062200_37d58506-1f99-4a32-af0e-3c63890918f1.sql` — sha256 7292ce3e5bc8a5bda04375385d836738a4449ad34737c03601208a733e25fb82 — mark 20261211090100
   - Redeclares WHOLE `admin_screening_exceptions(text, integer, integer)`: live md5 ea0b377778da43675d6462d9dcd3b855 (pre-check) to new md5 237eb7bd18ee46256dcfdaaed30369ae (pinned twice); the post-check reverts the two named changes (one-line literals joined by `chr(10)`) and gets the old md5 back; grants as live.
   - Change: the appeal row gains `'title', l.title`. CENSUS CORRECTION to the design: the appeal branch had NO join to listings (the design said the row already joins its ad); the file adds `LEFT JOIN public.listings l ON l.id = a.listing_id`, so an appeal that names no ad still answers its row, with a null title.
   - Proof: a scratch staff member scoped to a scratch market (verified factor, aal2 session and totp claim as the door's step-up reads them; `screening:view`), one held and one appealed scratch ad; the held row's keys are exactly `codes, country, held_at, listing_id, severe, title`; the appeal row's keys are exactly `appeal_id, asked_at, codes, country, level, listing_id, sentence, title`, each with its value; the refusals (`badValue:kind`, `badValue:limit`, `badValue:offset`) and a caller with no right (`permissionDenied`) still answer.
   - `apply 37d58506 → expect mark 20261211090100`
3. `20261211062300_957a0885-665f-436c-a581-23def0215d4e.sql` — sha256 2d08ebb958431f514c98eee1f13bf477a8d2b5ffd4853d5bcc703d80b4f55d1b — mark 20261211090200
   - Creates: `ad_translation_language(uuid)` (md5 597b5e2f1fa8add18173bec9e723f4d1; STABLE, service role only); `ad_translation_enqueue(uuid)` → integer (md5 1b02fcf9ab2d7207ad133d5f8456e255; VOLATILE, service role only); `ad_translation_listing_entry()` (md5 462f04a40cc17721ca1a19e20e2e090f; nobody's to call) and the trigger `ad_translation_entry` (AFTER UPDATE OF status ON listings FOR EACH ROW WHEN new in (active, reduced) and old not in them).
   - Proof: privileges, flags, md5s; the trigger's shape (AFTER, row, update only, the status column alone, with its WHEN); an ad moved into active gets one queued job for each scratch language that is public with approval, less the language of the newest verdict that named one (an older verdict's language and a newer verdict with none change nothing), none for a language without approval or one not public; an ad with no verdict gets a job for every approved public language; a draft and a move into review make none; a move between the live states and a restated status touch nothing; a second entry resets the job in place; an ad inserted live has none; the enqueue answers the rows it wrote and a gone ad writes none; the approval of every scratch language is as it was.
   - `apply 957a0885 → expect mark 20261211090200`
4. `20261211062400_feab926b-535e-4bdb-b838-25a9cc7cc7e9.sql` — sha256 51e5a2d969eb7d92ecb1a1bcd97bc15616f6c4b3052b155e25333ee5fecbb7d2 — mark 20261211090300
   - Creates: `ad_translation_claim(integer)` (md5 5b34bcbc1ff42c74f499434c329ef604) and `ad_translation_record(uuid, uuid, text, text, text, text, jsonb, jsonb, text, jsonb)` (md5 29dce9766a6808740bbbad2ac4b4e04b); both VOLATILE SECURITY DEFINER, search_path public, REVOKE from PUBLIC, anon, authenticated and GRANT to service_role; the door shell (`door_refuse`, the handler answers through `door_refused`); no manifest line (service role only, as `screening_claim`).
   - Lock order (DEC-566): the ad's row, then the job's row; the claim takes each `FOR UPDATE SKIP LOCKED`; the record locks the ad (`FOR UPDATE`) then the job.
   - Proof: privileges, flags, md5s, browser roles read neither table; `badValue:limit` (0, 21, none, -1); the claim's answer key by key (`claim, fingerprint, job, kit, listing, previous, source_language, target, texts`, the kit's six keys, the texts' three), each value; the job claimed with a token and a lease of five minutes; a second claim inside the lease answers `[]`; a lease that is over gives the job under a new token and the old holder is refused `staleJob`; the kit's terms are `[]` for an ad with no named language and the language's own for an ad written in the base language; the record's refusals — `staleJob` (job gone, wrong token, lease over), `badValue:outcome` (two), `badValue:failure` (two), `badValue:codes` (three), `badValue:texts` (eight kinds) — each leaving the job as it was and writing nothing; `translated` writes the row (fingerprint, the three texts, sources, `checked`) and closes the job `done`, and the same job cannot be recorded twice; a record after the title changed refuses `stale`, closes the job `stale` and writes nothing; `same` deletes the row and closes the job `same`; three failed tries: queued again after two and then four minutes with the failure and the codes kept, then closed `failed`; the claim closes `done` a job whose translation stands, `stale` a job whose ad left the live states, `stale` a job whose language lost its approval; a record for an ad that left the live states refuses `stale` and closes the job.
   - `apply feab926b → expect mark 20261211090300`
5. `20261211062500_87b8552d-3414-4b00-b107-7f40fe0c5b33.sql` — sha256 16df311f2cd7ef8462516cf412e684d019da1f0e5f1ba86fbbcfd4a249f646ef — mark 20261211090400
   - Creates: `scheduled_jobs ('ad-translation-run', 'route', NULL, 60)` and the cron line `SELECT public.job_call('ad-translation-run')` at `*/1 * * * *` (the form of `20261210064900_d1dd1537-….sql`).
   - Proof: the registry row and the cron line agree, scheduled once, and the live rows and lines of `screening-run` and `screening-test-run` are as they were.
   - `apply 87b8552d → expect mark 20261211090400`

## The lists the guards demanded (all mechanical, each in the commit that causes it)

- `scripts/doors/permission-register.txt`: `ad_translation_jobs | none | the ad translation worker's queue` (CF-REGISTER-1 and DOORS-4; part C file 1).
- `scripts/conformance/refusal-classes.txt`: `stale | a rule between the values the caller sent, …: the caller changes them` (CFRR-10; file 4).
- `scripts/conformance/scheduled-jobs.test.ts`: CF-JOBS-1's registry list gains `"ad-translation-run"` and the comment reads "fourteen jobs … five are route jobs" (file 5). THIS HUNK IS ALSO IN THE APP PATCH. The file now equals the patch's result (sha256 877880c1915b383782a061f4f0aeb3ca5b22af6ebd0ba582d838c0ec2f3cb6ba), so step 4 must apply the patch with `git apply --exclude=scripts/conformance/scheduled-jobs.test.ts` (it is the only file of the patch this stop touched; checked against the patch's `diff --git` list).
- Not edited, because no guard demands it: `e2e/screening-pipeline.spec.ts` NEW_TABLES (the b7 tables are not in it either), `e2e/helpers/pool-reset-map.ts` (no user column), the generated door lists (the exceptions door's codes and signature are unchanged).

## Corrections to the design, and what I added (the supervisor rules on each)

1. Part D: the appeal branch had no join to listings (above).
2. `ad_translation_record`'s `badValue:texts` ("a translated outcome lacks a non-empty title or description"): taken as a title always, and a description when the ad has one. An ad with an empty description is translated to an empty description by the worker (`p_description` is `""`), so a rule of "both non-empty" would refuse it forever and the job would be claimed again and again. The branch is NOT proven by the proof (no scratch ad with an empty description was made); the logic is `coalesce(btrim(ad.description), '') <> '' AND (p_description IS NULL OR btrim(p_description) = '')`.
3. Added refusal `badValue:codes` (codes that are not an array of at most twenty strings) and the texts' shape (every value of `p_answers` and `p_sources` a string): `last_codes` is a stored column and the table's own check would otherwise answer a raw 23514.
4. Added the function `ad_translation_language(uuid)` (K1: the enqueue and the claim both read "the language the newest verdict that named one gave the ad"; one read, not two copies). The design's function list does not name it; its register row is for the records turn.
5. The claim scans the first 200 due jobs at most (a bound on one call's work; the design says "until p_limit are claimed").
6. The `stale` closing in the record door: the refusal rolls the body back (the door shell), so the handler closes the job after it (the ad's row first, then the job's) — the refusal's code stays a `door_refuse('stale')` literal for the census (CFRR-10), the closing is the one write that stays.
7. FINDING (not fixed; the design counts a try only at `failed`): the claim does not count a try, so a job whose worker always dies before it records is claimed again at each lease end without limit. A takeover of an expired claim could count one try; this is for the supervisor.

## K2 — siblings and censuses

- `scripts/conformance/migration-guards.ts` `LOCK_ORDER` (MGR-17/22–24) names listings, screening_appeals and screening_jobs only; `ad_translation_jobs` is not in it, so the doors' lock order (the ad, then the job) is held by hand and by the proof's reading, not by the guard. Outside scope.
- A premise the census could not check: the design's premise about the production count of live ads (rule 50: never connect to production). The tables are new; nothing in the five files reads or writes a production row (the proofs use scratch rows under a sentinel rollback; file 4 parks the table's other jobs inside its own rolled-back block).
- `attributes.attr_key` is NOT NULL UNIQUE (the design's premise holds); `listings.deleted_at` exists; `screening_verdicts.language` is nullable with `^[a-z]{2,8}$`.
- Concurrency (`SKIP LOCKED`) is not exercised by a one-session proof; the doors lock as written above.

## Guards and proofs

- pre-stop scan: 7 of 7, 3a2658a0 37d58506 957a0885 feab926b 87b8552d
- `bash scripts/check-migrations.sh`: exit 0 — "Born-closed guard OK (floor 20261007143529).", "Definer guard OK.", "Self-marking guard OK (floor 20260817054246).", "Public-surface guard OK (floor 20261003215043).", "Real-row proof guard OK (floor 20261007000000).", "Spanning-literal guard OK (floor 20261109000000).", "Raw-md5 guard OK (floor 20261205090000).", "Random-text guard OK (floor 20261115000000).", "Migration guard OK."
- `bun run db:proof` (two passes, on the final tree, before the commits): `db:proof PASS — applied 664/664, acceptance check OK (146 write doors), CLI 2.120.0, cold, 95 s` and `db:proof PASS (production-shaped) — applied 664/664, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (146 write doors), CLI 2.120.0, cold, 99 s`
- `bunx vitest run scripts --maxWorkers=2`: Test Files 197 passed (197) · Tests 1170 passed, 1 skipped (1171); `bun run typecheck` and `bun run lint` green on the same tree.
- Not run at this stop (steps 4–7 of the next chat): `bun run checks`, the browser tests, the self-review. The intermediate commits were not each run through the laws; only the final tree was (each commit carries the list line its own file causes).
- Expected on the pull request: the preflight job reports "STAGING BEHIND" until ethio-staging holds the marks 20261211090000 … 20261211090400.

## Scratch

A scratch directory outside the repository, `/tmp/ethio-scratch/cursor-stage2-b8/` (md5 helper scripts and the logs of the runs above), is the operator's to remove.
