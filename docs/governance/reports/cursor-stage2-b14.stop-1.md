MIGRATION — cursor-stage2-b14 part 1: the ad's row first in three doors (INC-1599)
DONE: step 0 (the lane); step 1 (the census: its answers are in sections 2 to 4 below, the per-function lock lists of every writer are kept whole in scratch, section 7); step 2 (item 1 as ONE migration file with proofs on scratch rows; `bun run db:proof --fresh` PASS in both passes, the production-shaped one included)
LEFT: step 3 (the widened `lockOrderOffenders` with its planted writer shown red on the base, then items 2 to 5, each its own commit); step 4 (the browser runs, the gate, the self-review, `gh pr ready`, one push, CI); step 5 (the report). A question that blocks part of step 4 is in section 6.
CI: no run exists for this branch yet. The base's, read just now (`git fetch origin ci-evidence dev`; `origin/dev` is still the Base commit), first six lines of the root ci-status.md:
```
# CI Status (auto-generated — do not edit by hand)

- Commit: `557e970995a14b82bf7f116594e0e7bd0817e76f` (short `557e970`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-13T07:41:07Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49081256027
```
FILES (`git diff --name-only 557e97099 HEAD`, then this report):
```
docs/governance/briefs/cursor-stage2-b14.md
roadmap.md
supabase/migrations/20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql
docs/governance/reports/cursor-stage2-b14.stop-1.md
```

The base's red is this task's item 1 alone (the brief names PR-25, LG-16 and the staging verdict job on run 49081256027; I read that run's failed log, kept in scratch).

## 1. The file (one file, the whole of item 1)

Objects redeclared whole from their last declarations (live md5 checked before; the new body with the added lines taken out is checked to be the old body after):
- `public.screening_record(uuid,text,text,jsonb,uuid)` (last declared in 20261210064600_e23516a3…:398): reads its job's ad without a lock, takes the ad's row `FOR NO KEY UPDATE`, then locks the job as before.
- `public.move_listing_photo(uuid,uuid,integer)` (20261115203300_8ab7c960…:39) and `public.set_cover_photo(uuid,uuid)` (same file :133): the owner takes the ad's row `FOR NO KEY UPDATE` right after the owner check and before any photo is written.
No column, answer, refusal code, grant, flag, dial or door manifest line changes; each REVOKE/GRANT is restated as it was.

Proofs (one `DO $proof$`, scratch rows, a sentinel rollback, then a leak check): (a) each function's flags, search path and grants, and its body's md5; (b) the live order: the ad's lock stands before the job's lock, and before the first write of a photo; (c) the record door on scratch rows: a wrong token and an unknown job answer `staleJob` and leave the job and its verdicts as they were, the right token records its pass; (d) the photo doors on scratch rows: another seller's ad, an ad no row holds and another ad's photo are refused with the status `door_refusal_status` gives, leaving every photo and cover as it was; the owner's move and cover choice answer and reorder as before.
The order between TWO sessions cannot be shown by a `DO` block (one session); that proof is the widened judge (step 3, after "continue") and CI's lanes.

Values below are the output of the command named before each:

`ls supabase/migrations | rg 894a597d`
```
20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql
```
`sha256sum` of the file:
```
50e2b96a91221df55ec08e4da5fa4002d15ecd5c401506db3dbe45e0b652e274  supabase/migrations/20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql
```
the declared mark, `rg -o "VALUES \(.[0-9]{14}.\)"` over the file; the size, `wc -c`; the commit time, `TZ=UTC git log -1 --date=format-local:... HEAD`:
```
VALUES ('20261213100000')
34948
commit ba1304be4 at 2026-12-13 08:39 UTC
```
the ledger's three newest marks over the tree (`rg -o` over every `migration_marks` insert, sorted, `tail -3`): the file's own is the last, the one before is the previous mark its pre-check names:
```
20261212030400
20261212220000
20261213100000
```
the old and the new md5 of the three bodies, as the generator printed them (its output, `old md5s` and `new md5s`, in the order screening_record, move_listing_photo, set_cover_photo):
```
old md5s: 3ec6f828c083c246312cc9eddd3a7cb8 c002a8db3f0f2d7385becaf3b01e7e8b 1935398e6d36b878da0a9d4cceafdb90
new md5s: ac92758a4858855486de882abe6740e1 e7707aeb9344d05b7c2645ef0fcb7a8a af71dee6674f5e75aec3fed3c53e2ad3
```
the guard lines, `bash scripts/check-migrations.sh` (exit 0) over this tree, the lines that name a guard OK:
```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
Random-text guard OK (floor 20261115000000).
Migration guard OK.
```
the proof, `bun run db:proof --fresh` on this tree, the two verdict lines (the first pass, then the production-shaped pass that applies this turn's file after the reference rows are planted):
```
db:proof PASS — applied 674/674, acceptance check OK (147 write doors), CLI 2.120.0, cold, 97 s
db:proof PASS (production-shaped) — applied 674/674, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (147 write doors), CLI 2.120.0, cold, 98 s
```
the pre-stop scan (the seven points, read against this file; each point passed: the order of statements and the keys and types by the proof running clean on the local stack, one random draw, no real row as an expectation, the md5 pre-check and previous mark, the carrier law by the linter's spanning-literal guard):
```
pre-stop scan: 7 of 7, 894a597d
```
the apply pairing line:
```
apply 894a597d → expect mark 20261213100000
```

## 2. The cause (premise 1: CONFIRMED by the census; one correction to the brief's mechanism)

Writers that take a row of an ad's child table before the ad's own row, from each function's newest body, callees followed (the three the file changes):
- `screening_record` (20261210064600_e23516a3…:398): `SELECT … FROM screening_jobs … FOR UPDATE` (:425), then its verdict INSERT, whose `listing_id` foreign key takes a key-share lock on the ad's row. Correction to the brief: the body does not "move the ad through `screening_route_core`"; `screening_route_core` only decides and writes nothing. The ad's row is reached by the verdict's foreign key.
- `move_listing_photo` (20261115203300_8ab7c960…:65, then :82) and `set_cover_photo` (same file :151, then :159): `UPDATE listing_photos`, then `UPDATE listings`.

The opposite order, which closes each circle: the delete of an ad (`destroyListingsOf`, `e2e/helpers/posting.ts:316`, deletes the seller's ads; the delete locks the ad and its cascade then reaches the ad's jobs, verdicts and photos) and the staff move (`admin_review_listing`, called by `reviewMove`, `e2e/helpers/screening-moves.ts:64`: the ad's row first, then `transition_listing_core` → `screening_person_verdict` locks the job). Every other writer in the census takes the ad first, or waits on nothing (`screening_claim` and `ad_translation_claim` take their rows NOWAIT / SKIP LOCKED).
Why only on a temporary backend: the lane seed opens `screening_first`, `screening_second` and `ad_translation` there, so the publish route's background run (claim, record, apply) is in flight while a test deletes its ads or a staff move runs; on ethio-staging those three are off.

The fix: one order, the ad first. Each of the three takes the ad's row `FOR NO KEY UPDATE` before it touches a child row. NO KEY UPDATE keeps out every other writer and a delete of the ad, and lets through the key-share a photo's, a verdict's or a view's INSERT takes, so the lock adds no wait for a writer that already followed the order. A caller who does not own the ad takes nothing (the owner check stands first).

## 3. STEP 1, the census answers (by key word)

- consumers: every SQL function and trigger that writes `listings` or a child table, from its newest body, rows in lock order, callees followed: `/tmp/ethio-scratch/cursor-stage2-b14/census-all.txt` (625 lines, by the read-only `census.ts` beside it, over the repository's own reader). The ones that matter:
  - CHILD FIRST (now fixed): `screening_record` (job FOR UPDATE, then the verdict INSERT, whose foreign key takes the ad); `move_listing_photo`, `set_cover_photo` (photos, then the ad).
  - AD FIRST: `register_listing_photo` (KEY SHARE on the ad, then its rows, then UPDATE the ad), `remove_listing_photo` (the ad, then photos), `submit_listing`, `set_listing_level`, `admin_edit_listing(_core)`, `admin_move_listing(_core)`, `admin_review_listing`, `admin_decide_appeal`, `admin_decide_exception` (the ad FOR UPDATE, then the job through `transition_listing_core` → `screening_person_verdict`), `screening_apply` (ad, appeals, job), `ad_translation_record` (ad, then job).
  - WAITS ON NOTHING: `screening_claim` (job, ad, appeal, all NOWAIT), `ad_translation_claim` (ad SKIP LOCKED, then job).
  - CORES called only after their callers hold the ad: `transition_listing_core`, `screening_person_verdict`, `screening_enqueue`, `screening_appeal_close_core`.
  - The two statements that deadlock, by name: `screening_record`'s `SELECT … FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE` against the delete's `DELETE FROM public.listings` (`destroyListingsOf`), and `screening_record`'s verdict INSERT against `admin_review_listing`'s `FOR UPDATE` of the ad, each holding what the other next asks for; and the photo doors' `UPDATE public.listings` against the same delete's cascade to the photo rows.
- definition: an ad's child table is any table with a foreign key to `listings`, and any table keyed by one of those; derived by the scratch judge from the migrations (CREATE TABLE and ALTER TABLE … REFERENCES, DROP TABLE), 20 tables on this tree: ad_translation_jobs, contact_reveals, feed_index, feed_reindex_queue, listing_certifications, listing_counters, listing_locations, listing_photo_changes, listing_photo_reviews, listing_photo_warnings, listing_photos, listing_reports, listing_revisions, listing_translations, saved_listings, screening_appeals, screening_jobs, screening_readings, screening_verdicts, seller_notices.
- tests: the tests that assert a lock order are `scripts/conformance/migration-guards.test.ts` MGR-17 (:208; its real-tree assertion :225), MGR-22 (:237, holds `LOCK_TABLE` equal to `LOCK_ORDER`), MGR-23 (:269), MGR-24 (:291). After this task they read the same judge with the child tables passed; their planted inputs and results do not change. The browser tests that meet the deadlock without asserting it are PR-23, PR-25, MLA-15, LG-16, LG-21. No test asserts the scan's "7 of 7" line (the command and its hits are below).
- lists: `LOCK_ORDER` (`scripts/conformance/migration-guards.ts:290`) and `LOCK_TABLE` (:293), held equal by MGR-22; the push judge's tests are in `scripts/conformance/env-print-hook.test.ts` (read in step 3).
- readers of "7 of 7": the commands and their hits are pasted at the end of this section (scratch `census-readers.txt`, the output of the commands it names): rule 30's line :104 is the one reader; the other hit is another count (section 5).
- old-file-readers, second-readers, chunk-graph, first-download, whole-app-calls, user-cases, permission-owner: not applicable, for the brief's own reasons (no file moves, no export moves, nothing under `src/` changes, no route or screen, nothing a person sees, no new door or permission).
- environments: no new secret and no new setting. mechanisms: `LOCK_ORDER` and `lockOrderOffenders`; `screening_route_core` (a decision, no write; unchanged); `ad_translation_claim` (unchanged); the photo doors (changed); the push judge and rules 20, 30, 60 (step 3).
- premises: (1) a writer takes a child row before the ad's row: CONFIRMED (section 2). (2) the deadlock reproduces on my local stack with the lane seed applied: NOT RUN, an environment limit, section 6.
- callee-codes: no refusal changes. `screening_record` answers `badShape` (before any lock, as before), `staleJob` and `badValue`, each through `door_refused('screening_record')`; its caller `src/server/jobs/screening-run.ts:41` (`admin.rpc`) leaves the job `unavailable` on a refusal (its own header, :26), unchanged. The photo doors answer `notYourListing`, `photoGone`, `badValue` (`src/lib/door-codes.generated.ts:760`, :821) after `door_context`'s own; the caller `src/routes/api/listings/photos.$id.ts:131-142` passes the door's answer through (`doorCall … { raw: true }`) and the posting step reads the refusal text (`src/features/posting/refusal-text.ts:271-273`). Each refusal's check stands before the new lock, so a refused call writes nothing and answers as before; a refused call on an existing job takes the ad's row for the length of the call, as the verdict path does.
- findings: section 5. gate-reach, seeded-gates: as the brief states them; the migration reads and changes no switch or dial.
- queued: INC-1512's rule sentence, INC-1533 (b12's report) and INC-1509, INC-1513 (the recorded Fix and Prevention) are items 2 to 5, step 3.
```
$ rg -F "7 of 7" scripts docs/governance/go-template.md .cursor
.cursor/rules/30-migrations.mdc:104:  The scan's result is one line in the stop report: `pre-stop scan: 7 of 7, <file fragments>`.
scripts/deny-tests/phase1-identity.md:221:Result: 7 of 7 deny-proofs PASS.

$ rg -n -F "of 7" scripts docs/governance/go-template.md .cursor (other forms)
scripts/conformance/door-permissions.test.ts:235:        ).toMatch(/0 comparisons and 0 hook calls \(0\), under its floor of 70/);
scripts/e2e-failure-report.ts:3321:      // of 720 s at 4.7 s a test), the second repeating none.
scripts/conformance/repeat-lane.test.ts:377:    // The count's bounds (C4) as the plan now computes them: a budget of 720 s and every test costing
scripts/conformance/repeat-lane.test.ts:479:      /^- Repeat: each 2 on both projects; 62 tests selected, 19 repeated; budget 841 s at 18\.6 s a test; directly changed: 1 of 1 repeated; importers of a

$ rg -l "supabase/migrations" scripts/conformance --glob "*.test.ts"
scripts/conformance/import-doors.test.ts
scripts/conformance/pause-switches.test.ts
scripts/conformance/provider-errors.test.ts
scripts/conformance/perm-vocabulary.test.ts
scripts/conformance/notice-events.test.ts
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-proof-keys.test.ts
scripts/conformance/migration-reader.test.ts
scripts/conformance/db-proof.test.ts
scripts/conformance/lanes.test.ts
scripts/conformance/lane-seed.test.ts
scripts/conformance/briefs.test.ts
scripts/conformance/wired.test.ts
```

## 4. The prevention's prototype, on the base and on this tree (scratch only; the repository's judge changes after "continue")

The widened judge exists so far as a read-only scratch prototype (`judge-proto2.ts`, to be ported into `migration-guards.ts` and `migration-reader.ts` in step 3). It keeps `LOCK_ORDER`'s rule as it is and adds one: a function that holds a lock or a write on a child row of an ad (the derived tables of section 3) and then waits on an ad it does not yet hold is an offender. Run over the base's migrations (`git archive 557e97099 supabase/migrations`) it is red on exactly the three writers; run over this tree (the new file included) it is silent:

`MIG_DIR=<the base's archive> bun judge-proto2.ts` (the offenders: function, child → ad, file):
```
set_cover_photo  listing_photos -> listings  20261115203300_8ab7c960-9744-4017-a6e9-208155eccc58.sql
move_listing_photo  listing_photos -> listings  20261115203300_8ab7c960-9744-4017-a6e9-208155eccc58.sql
screening_record  screening_jobs -> listings  20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql
```

`bun judge-proto2.ts` on this tree (the offenders; none printed means none found):
```
(no offender line above: none found; the derived child tables are the 20 of section 3)
```

## 5. Findings beyond the three functions (K2: named, not touched; for section 13 of the report)

- `feed_reindex_sweep` (supabase/migrations/20261009052418_8f39bc0a-40c5-4c4a-b699-d99a4c333a3c.sql:423-446, which runs every minute through cron): takes a batch of queue rows `FOR UPDATE SKIP LOCKED` (:439-442), then `feed_index_refresh` takes each ad `FOR UPDATE` (:43-47): queue rows first, then the ad. Every writer I read that queues an ad does it as `INSERT … ON CONFLICT (listing_id) DO NOTHING` (e.g. 20261121145000_656c7e66-210f-412a-98fd-655df4c9e9fd.sql:43, :76, :124), which does not wait on a row that is only locked, so I found no completed cycle; the order is still the reverse of the ad's. Not changed; the prototype judge does not flag it (a `SKIP LOCKED` lock waits on nothing, as MGR-23 already rules; it still holds the row).
- The judge follows calls and the AFTER UPDATE triggers of `listings`; it does not follow a trigger on a child table (a child-table trigger that locked the ad would escape it). I found none in the census; the judge's limit is stated in its comment after "continue".
- The order of two ads against each other is not judged: a set-based `DELETE FROM listings WHERE seller_id = …` or `UPDATE listings … WHERE category_id IN (…)` locks its ads in scan order. No census writer takes two ads one by one in a loop, but two overlapping set-based writers are not ordered by this fix.
- The brief's description of `screening_record` ("moves the ad through `screening_route_core`") is not the body's behaviour (section 2): the ad's row is reached by the verdict INSERT's foreign key. The fix is the same.
- Rule 30 and the supervisor's own texts: `docs/governance/claude-supervisor-instructions-v1.17.md:3` and `:220` (and the same lines of v1.18, v1.19) and `docs/governance/instructions-amendments.md:543`, `:557`, `:569`, `:584` speak of the pre-stop scan as "of seven points" / "five-point"; they sit outside the paths the brief's `rg` names (`scripts/`, `go-template.md`, `.cursor/`) and are the supervisor's records, so I leave them (item 5 moves only rule 30's line and what the brief's command finds). `scripts/deny-tests/phase1-identity.md:221` ("7 of 7 deny-proofs PASS") is another count, not a reader.

## 6. Limits and the questions this stop needs answered

Limits (stated before anything else changes, rule 00 A3):
- Premise (2) and STEP 4's browser runs on "your local stack with the lane seed applied". `bun run e2e:local` reaches ethio-staging with the three `E2E_SUPABASE_*` values (set here; their contents not read). The lane seed's three switches are off there (the brief's GATE REACH), so the deadlock cannot occur on that target; and the only other stack on this computer is `bun run db:proof`'s, whose keys the rule 50 forbids me to read, so I cannot point the browser tests at it; the harness's `E2E_LOCAL_BACKEND=1` mode (a temporary backend whose authority is made for the run, as CI builds it) needs that stack's own keys. I therefore cannot run PR-23 against the base on a seeded local stack ("before the fix, its output kept"), nor the three spec files on one after it. I will not reach for another way (rule 50: a refusal is final).
- CI's lanes are the proof that the deadlock is gone; one green run does not prove a flaky class absent. The runs I have read: 49081256027 (the base's: the three gating failures and the staging verdict job; its failed log is in scratch) and, through the brief, 49072130290, 49069632102 and 49068714967 (not read by me). After the push the report will name every run read.
- The `DO` block proves the objects, the bodies, the order inside each body and the doors' behaviour on scratch rows; it cannot hold two sessions, so the order between two sessions is proved by the widened judge (step 3) and CI.
- The preflight job will report "STAGING BEHIND" for this file on the pull request until ethio-staging holds its mark: expected.

Questions:
1. STEP 4's local browser runs and premise (2): may I (a) run the three spec files against ethio-staging with `bun run e2e:local` (retries 0, both projects, each whole and alone; they should pass there, since the switches are off, so they would prove only that nothing else changed), and name premise (2) NOT RUN with this limit in the report, with CI's lanes as the proof; or (b) do you want another way? My default after "continue" is (a).
2. The file's size (the `wc -c` line in section 1) is above rule 30's "about 25 KB or more is split by concern". It is one concern (the lock order) in one file as the brief says ("ONE migration file"); a split by function would leave a window in which two of the three doors follow the order and one does not. I keep one file unless you rule otherwise.
3. The tree id the new hook reads (item 4): a report that names the self-review of the tree being pushed cannot name the tree that contains itself. I will have the hook read the line against the tree of the last commit that is not a report commit, and require the commits after it to touch only `docs/governance/reports/**`; this stop's line below follows the same rule (it names the tree of the commit just before the report's). Say if the hook should read another rule.

## 7. Scratch (the operator's to remove; my tool refuses `rm`): `ls /tmp/ethio-scratch/cursor-stage2-b14`

```
art
base-tree
census-all.txt
census-readers.txt
census.ts
check-migrations-2.out
check-migrations.out
child-first.ts
db-proof-1.out
db-proof-2.out
dump-fn.ts
extract.ts
gen-migration.ts
gen-state.txt
guard-run.ts
judge-base.out
judge-proto.ts
judge-proto2.ts
judge-proto2.ts.bak
report
run-49081256027-failed.log
triggers.ts
```

## 8. The self-review of this stop's diff (rule 80, read over `git diff 557e97099..HEAD`: the brief, line 3 of the roadmap and the one migration)

1. SCOPE: three files changed and all are in the standing allowance or the brief's item 1: the saved brief, line 3 of `roadmap.md`, the one migration; this report is the fourth. None outside; the brief names no other file for item 1 (the judge, the rules and the hook change after "continue").
2. BEHAVIOUR CONTRACT: `screening_record`, `move_listing_photo`, `set_cover_photo` differ from the base by the added lock lines and a comment block, nothing else: the `$post$` check proves it (the new body with those lines removed has the old body's md5). No status, word, body key, signature, grant or refusal changes; order of side effects: the ad's row is taken before the job's or the photos' rows; every refusal is still raised before a write.
3. BANNED PATTERNS: none; the grep over the diff for `??`, `WHEN OTHERS`, `TO anon`, `TO PUBLIC`, `CREATE TABLE`, `CREATE FUNCTION`, `DROP`, `DELETE FROM`, `ALTER TABLE` in added migration lines answered nothing; the six added REVOKE/GRANT lines restate the base's (`FROM PUBLIC, anon, authenticated` to `service_role` for the record door; `FROM PUBLIC, anon` to `authenticated, service_role` for the two photo doors); no real row in the proof (scratch country XZ, currency XTS, `e2e-mig-s2b14-` keys, scratch users).
4. ONE MECHANISM PER CONCERN: the lock order's mechanism is `LOCK_ORDER` and its judge (the register names it); this file follows it and adds no second version; the proof uses `door_refusal_status` for the status instead of typing it. Siblings that bypass the order: section 5 (K2).
5. TESTS: the proofs refuse by `RAISE EXCEPTION`, each refused call is followed by a snapshot comparison (the refused side effect did not happen); no test is added at this stop. The judge's red-first test is step 3. Gap: the two-session order (section 1) — MAJOR below.
6. MIGRATIONS: no new object, so born-closed does not apply; whole redeclaration from the last declaration with the live md5 pre-check and a post-check; the closers last, the declared mark above the ledger's newest (the pre-check names the previous mark: the ledger's newest, by `rg` over the `migration_marks` inserts) and chosen at the commit's hour (the commit-time line in section 1: next hour, plus one hour); proofs on scratch rows; no table, so no pool-reset-map line; `profiles(user_id)` and `home_country_code` not involved.
7. DOCS AND RECORDS: no feature doc line yet (`docs/features/screening-pipeline.md`, `docs/features/posting.md` name these functions): to be written with step 3's change so the doc says the order once — MINOR; the records go in the final report's section 14, none touched here.
8. SECURITY: no secret, no key; the change is a lock order, and nothing in the diff, the message or this report words an exploit; no input or provider text reaches a client.

Findings: 0 BLOCKER; 1 MAJOR: the order between two sessions has no test in the file (a `DO` block holds one session); it rests on the widened judge and CI (step 3). 2 MINOR: the file is above rule 30's 25 KB (one concern, the brief's ONE file; question 2); the feature doc line (item 7).

The last line of the review, from `git log -1 --format=%h --abbrev=7 HEAD` (the commit I read: the migration's), and the tree it names from `git rev-parse HEAD^{tree}` (the report's commit follows and changes records only, question 3):

tree reviewed: 05cd4da1ec6918f19cf0f45debabbe5d8e6b2adb
Review: READY · 0 BLOCKER · 1 MAJOR · 2 MINOR · on ba1304b
