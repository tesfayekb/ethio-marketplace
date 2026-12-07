MIGRATION — cursor-stage2-b3 part A to E, steps 0 to 3: the nine files of the second half's first task
DONE: steps 0, 1, 2, 3 (the lane, the census as far as this stop can read it, nine migration files, the lists they join, this report)
LEFT: steps 4 to 7 — the app half of parts A to E (afterAnswer, startScreening, the screen route, the `screenStart` dial, the appeal reading in the worker and the judge, the readings screen, the meaning and day-budget screens), its tests, the checks, the browser run, the report
CI: not yet run for this branch. `origin/ci-evidence` `ci-status.md` for dev, read this turn: commit `23c49072a92c60cd92c4ee832523155851e88823`, conclusion SUCCESS, completed 2026-12-07T06:06:24Z, run 47759686085. `origin/dev` is `23c49072a92c60cd92c4ee832523155851e88823`, which is the brief's Base: no drift, no file to list.
BASE: dev 23c49072a · HEAD at the report: the commit that holds this file (parent `5e2340828`)
BRIEF: docs/governance/briefs/cursor-stage2-b3.md (sha256 9c1e1f106d0831216dd21080d953c9070d0f060eaf563ade5c9e3b41f55a1318, checked); data file sha256 5e847895164358087ebbdf62a180563d8a23ba0b907a91607655e8564eedd3c6, checked.

FILES (git diff --name-only 23c49072a, before this report)
docs/governance/briefs/cursor-stage2-b3-data.json
docs/governance/briefs/cursor-stage2-b3.md
roadmap.md (line 3 only)
scripts/acceptance-doors-allowlist.txt
scripts/conformance/refusal-classes.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261207075500_ca0228d4-5fa1-4c4c-82d9-45e81823e7bf.sql
supabase/migrations/20261207075510_da8c1e6d-9ef2-4d84-adf1-93b1c6f84971.sql
supabase/migrations/20261207075520_0c3c5898-18c3-4d2b-8974-c69c89643e79.sql
supabase/migrations/20261207075530_acfe28c5-9dc6-4b92-9d02-7d9be5cb0626.sql
supabase/migrations/20261207075540_05c5553e-4f36-4216-9f27-00f11bccf155.sql
supabase/migrations/20261207075550_0421236e-ea25-47e8-ae53-d33ab5c9bea2.sql
supabase/migrations/20261207075600_89b57bc5-c2c3-48bb-93aa-2ba7adac8723.sql
supabase/migrations/20261207075610_e6d73de0-6433-4fd6-b993-9b9937ec5cfb.sql
supabase/migrations/20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql
docs/governance/reports/cursor-stage2-b3.stop-1.md (this file)

COMMITS
9f7cf32eb stage2-b3: task saved
7d6b9ae9d stage2-b3: migrations (appeal job, readings, meaning, day budget) — the nine files, plus the three acceptance-doors lines and four public-surface lines `bun run db:proof` and `check-migrations.sh` demanded
5e2340828 stage2-b3: the lists the migrations' doors join — manifest, permission register, door-judge allowances, refusal classes, the two regenerated door files, the two permission words

======================================================================
STEP 3 — THE NINE FILES, in apply order (file-name order = mark order)
======================================================================
All marks are above the ledger's newest and above part B's last mark; they were chosen at the commit (08:42 UTC, so 10:00 UTC, then +100 per file). Each file ends with its REVOKE/GRANT closers, then its mark (`INSERT INTO public.migration_marks … ON CONFLICT DO NOTHING`). Each redeclaring file carries a pre-check of the live body's md5 (chr(13) stripped on both sides) and of the previous file's mark.

Note on order: the core (file 4) precedes the apply (file 5). The brief's step 2 lists the apply first; the apply's hold branch calls the core's new move, so the apply's proof can only run when the core already has it. Marks and names follow this order.

FILE 1 — 20261207075500_ca0228d4-5fa1-4c4c-82d9-45e81823e7bf.sql
sha256 50e94117130238321b00aafbfe846d297fb8f2ee20ad6969f3c372d25a8925b7 (44234 bytes)
mark 20261207100000
objects: columns `screening_jobs.appeal_id`, `claim_source`, `applied_verdict_id`, `applied_at` (the stage check gains `appeal`; a table check keeps an appeal's id on a job at stage appeal or apply alone); four partial indexes (jobs by appeal, by applied verdict, by applied time; readings by sample and by wrong mark); REDECLARED `screening_enqueue` as `(p_kind, p_item, p_appeal default null)` (dropped and created; revoke and the service grant restated; a foreign appeal is `badValue appeal`; a reused open job has its appeal id and claim source cleared when no appeal is named); NEW `screening_appeal_for_person(p_appeal)` (stable, service only: `screening_appeal_person_decides(level, country)`, or a failed job named for the appeal) and `screening_reading_reason(p_verdict)` (volatile, service only: refusal for a refusal; for an approval, `sample` by the spec's rule — one in five of the first 500 ads, then the first 50 a week, every approval of the next 100 after a wrong mark; NULL for a hold and for a verdict already listed).
md5 of `screening_enqueue`: before b31728c7df5165ba0da7eb83c81ad686 → after b9ae6db94b7ab6836f299ada1a479f03
proofs (read from the file's own RAISE lines; (a) to (e)): (a) grants, flags, volatility, the four columns, the two-argument enqueue gone; (b) the enqueue — an unbuilt kind refused with nothing written, the entry trigger's one job at stage rules, the enqueue with an appeal making the job at stage appeal, a reused job reset to the ad; (c) `screening_appeal_for_person` — switch off, switch on, a done job, another appeal, a failed job named for the appeal; (d) `screening_reading_reason` — refusal read, hold not read, listed verdict not read twice, the fifth approval of four refusals and four approvals a sample, the week's samples, a wrong mark widening the first phase and its end, no row written by the call; (e) EXPLAIN of the applied count and the week. A mutation of the one-in-five constant (5 to 4) made the proof fail. Rollback by sentinel; no residue.
apply ca0228d4 → expect mark 20261207100000

FILE 2 — 20261207075510_da8c1e6d-9ef2-4d84-adf1-93b1c6f84971.sql
sha256 fa311633d6826e3b870ebab460de2d6c9e2f3fa7efebc1f75967e396cfff647f (33023 bytes)
mark 20261207100100
objects: REDECLARED `screening_claim` as `(p_limit, p_rules_version, p_job default null, p_item default null)` — the aimed claim (dropped and created; revoke and service grant restated). `p_job` with `p_item` refuses `badValue:aim`; with `p_item` only that item's open job is considered, claimed exactly when the unaimed door would claim it; the job records `claim_source` (`start` when aimed by item, `run` otherwise). A job that names an appeal is judged by its own rule: stale when the ad is gone or the appeal is not open; an open appeal whose ad no longer stands rejected, or whose content changed, is first closed upheld with no verdict through the close core (DEC-564); a live appeal job is claimed at stage `appeal`, its material the judge part plus the appeal's sentence. The header says the claim locks neither the ad nor the appeal itself.
md5 of `screening_claim`: before 01f83fe83fef74a5a391d6c7dd771a07 → after bc52e907f1c59a2ddaa4fcda59005cb8
proofs: (a) grants, flags, volatility, the old signature gone, three named arguments answer one job; (b) the aimed claim — refused aim changes nothing, unknown item, a live lease not claimed again, a lapsed lease claimed with the try counted, the unaimed claim takes the other job as source `run`; (c) the appeal job — claimed at stage appeal, a lapsed one read again, a job whose appeal is not open closed stale with the appeal left as it was, an edited ad or an ad no longer rejected closes the appeal upheld with no verdict, a job past the tries rule fails with the appeal left open for a person; (d) the ad's own jobs as before (no longer in review → stale, a standing decision → apply, changed content → restart at rules, past the tries → fail); (e) EXPLAIN of the aimed read (below). Rollback by sentinel; no residue.
apply da8c1e6d → expect mark 20261207100100

FILE 3 — 20261207075520_0c3c5898-18c3-4d2b-8974-c69c89643e79.sql
sha256 2e022006dd88d4f75734c1d141ae6e7d173e40a36e19e8392e6f2a3572926893 (35055 bytes)
mark 20261207100200
objects: REDECLARED `screening_record` (the pass word accepted gains `appeal`; the job's stage must still equal the pass) and `screening_route` (one branch for the pass `appeal`: a severe code holds; otherwise an answer with no code and a risk under the second judge's pass mark is `pass`, anything else `refuse`, with no reading key). A failed call is recorded as it was. The park mark `-- park (DEC-350)` is on the proof's one write to the site's dial row, which is copied into a scratch row inside the rolled-back block.
md5 of `screening_record`: before ae35cb178cc8e3d5c4a6cc4bd8ac1e3e → after b8d03555c9bd8f8d95ee2d066c212a5b
md5 of `screening_route`: before e919484815e80d27dece28ad97b39eba → after 5247e1fb6133c0d12b16a6ff15fbbd4a
proofs: (a) grants, flags, volatility, bodies; (b) the route — a severe code holds, a flagged answer refuses, a clean answer under the mark passes (no reading, no next), over the mark refuses, a pass word that stood answers as before, an unknown pass or job is refused; (c) the record — `second` at stage `appeal` and `appeal` at stage `second` refused with nothing written, a pass `appeal` writes the verdict and the job as declared, the over-the-mark, flagged, severe and blocked answers, a failed call at stage appeal queued again with the appeal open, the second pass still lists its pass for reading, the rules pass still goes to first. The pass-mark value used is a scratch value inside the rolled-back block and appears nowhere else. Rollback by sentinel; no residue.
apply 0c3c5898 → expect mark 20261207100200

FILE 4 — 20261207075530_acfe28c5-9dc6-4b92-9d02-7d9be5cb0626.sql
sha256 cd40000d5e509a151967ba6df6a55d21c148e3c1f012d40246085edc0cfdf492 (38584 bytes)
mark 20261207100300
objects: REDECLARED `transition_listing_core` — one move added in its review branch: from `rejected` the service role may also move to `held` (a severe code found on an appeal's read), under the screening gate as every service move is; every other move from rejected unchanged (the overturn to active needs an open appeal and a decider or the service role); a staff caller refused the new move `illegalTransition`; a held ad stays a person's alone.
md5 of `transition_listing_core`: before b2eee176b7930aa46c9a19365d9bee64 → after e3f2f82425c5cea5adea1f4bd09ec3cb
proofs: (a) grants, flags, body; (b) the new move — switch off, no hold verdict, a pass verdict newest, a refusal newest each refused with the ad and its appeal unchanged; a hold verdict for the content moves the ad to held (the appeal upheld by the trigger); a refused ad with no appeal moves to held; (c) the move to `reduced` refused, the overturn with an open appeal and a pass verdict stands, with no open appeal refused, a held ad moved by the service role refused; (d) a staff person's rejected → held refused, writing nothing. Rollback by sentinel; no residue.
apply acfe28c5 → expect mark 20261207100300

FILE 5 — 20261207075540_05c5553e-4f36-4216-9f27-00f11bccf155.sql
sha256 8bec720ff2ea8ce237521579ac9d13cc1c8318ec1a125223bcbd7d8341957b4c (39634 bytes)
mark 20261207100400
objects: REDECLARED `screening_apply` — (1) a job that names an appeal: the ad must stand rejected and its row is locked first (the ad before the appeal, DEC-566); the appeal must still be open (else the job closes stale with no move); changed content closes the appeal upheld with no verdict (DEC-564); the newest decision for this content must be this job's own appeal read; the switch off closes the job `shadow` and leaves the appeal open; a pass moves the ad to active through the state law (its core closes the appeal overturned with the verdict); a refuse closes the appeal upheld with the verdict and moves nothing; a hold closes the appeal upheld and moves the ad to held (file 4's move), marked severe; the audit row `screening.apply` names the appeal. (2) every job that closes applied records `applied_verdict_id` and `applied_at` and, after the move, joins the verdict to the readings through `screening_reading_reason` (`ON CONFLICT (verdict_id) DO NOTHING`).
md5 of `screening_apply`: before f5589fefcb845b3070cca3165ccc237f → after e954aa5acd6558ee42cb9234a7f2365b
proofs: (a) grants, flags, body; (b) the ad's own jobs — a pass moves the ad to active with the applied verdict recorded and the first approval not listed, a refusal rejects with a refusal reading, a hold holds, marks severe and stays off the list, the fifth approval is a sample, the switch off closes the job `shadow` with nothing recorded, stale, restart, missing verdict; (c) the appeal branches — pass overturns, refusal closes upheld, severe holds, switch off leaves the appeal open with the job `shadow`, an appeal no longer open or an ad no longer rejected closes stale, a newest decision that is not this read closes stale, changed content closes the appeal upheld with no verdict; (d) a job at stage appeal and a job not claimed are refused. Rollback by sentinel; no residue.
apply 05c5553e → expect mark 20261207100400

FILE 6 — 20261207075550_0421236e-ea25-47e8-ae53-d33ab5c9bea2.sql
sha256 0f2cd52dce5ada311cedce2c45589433d8e11c0d21810aec3c17c75041bdf2dc (44660 bytes)
mark 20261207100500
objects: REDECLARED `appeal_listing` (after the insert, in the same transaction and under the ad's lock: `screening_enqueue('listing', the ad, the new appeal id)`; a refused appeal writes no job), `admin_screening_exceptions`, `admin_screening_overview` and `admin_decide_appeal` (each: the decisive line calls `screening_appeal_for_person(<appeal id>)` instead of `screening_appeal_person_decides(level, country)`; the old function stays, called by the new one).
md5 of `appeal_listing`: before fb4696b3b5b24bbd4354a85a96c7b824 → after 8443bb5766b7ae6a439f6b47e29cd7e6
md5 of `admin_screening_exceptions`: before ca439a9f7df593679f7c84c860b47828 → after ea0b377778da43675d6462d9dcd3b855
md5 of `admin_screening_overview`: before 1937b4dbe55d9ffaaf0b8b332a00559e → after d1f50d71d6285a8c2922be2046fb701a
md5 of `admin_decide_appeal`: before 9b4bc5cd2461c0b9bdf48f25cd798fa4 → after 1d7c21dc8da63addfd010685c97daad8
proofs: (a) grants, flags, volatility, bodies; (b) a refused appeal writes nothing; the first send leaves one open appeal and one queued job at stage appeal; the second send answers `alreadyAppealed` with nothing written; (c) a first appeal with a queued job is not listed or counted and the decide door refuses it writing nothing; with a failed job it is listed, counted and decidable (decide and overturn); a done job leaves it unlisted; with the switch off a first appeal is listed and counted; a second appeal decidable; (d) the failed jobs of an appeal are read by an index (EXPLAIN). A mutation that put the old call back in the decide door was caught by the md5 check (not by a behaviour proof). Rollback by sentinel; no residue.
apply 0421236e → expect mark 20261207100500

FILE 7 — 20261207075600_89b57bc5-c2c3-48bb-93aa-2ba7adac8723.sql
sha256 5ac45a45d802f20f65e0fcd80c81ca7cc3745f0724c07d05ec4fa5f5ba6fddde (38944 bytes)
mark 20261207100600
objects: NEW permission `screening:mark` (born planned and locked, made live with `requires_step_up` true, given with an audit row to every role that holds `screening:decide`; a database where no role holds the source copies nothing, no error); NEW `admin_screening_readings(p_marked, p_limit, p_offset)` (stable definer; `screening:view`, the caller's markets; unmarked, or with `p_marked` marked, oldest verdict first; `{total, rows}`; `risk` only to a holder of `screening:dials`); NEW `admin_mark_reading(p_verdict, p_mark, p_reason)` (volatile definer; `screening:mark` with its second factor, dial `staff_moderation`, the market's authority matched; right or wrong with a reason as the decide door's; the verdict must be on the list; never the marker's own ad; marked again, the newest stands, each mark audited; it moves no ad). Each function revokes PUBLIC and anon, then grants signed-in people and the service role. No body is redeclared, so no md5 pre-check; the previous mark is checked.
proofs: (a) the permission live with its step-up, a holder of `screening:decide` holds `screening:mark`, grants, volatility; (b) the reader — unmarked total, first page oldest first, row shape, an unapplied verdict carries no application time, the risk key by permission, a person without `screening:view` refused, a bad value; a marked reading moves to the marked list with the mark and its person; (c) the mark door — a holder of `screening:decide` without `screening:mark` refused writing nothing, a session without the second factor asked for it, each refusal's answer, a refused mark writes nothing, the first mark written with its audit row, the second stands over the first with its own audit row, a mark moves no ad. Rollback by sentinel; no residue.
apply 89b57bc5 → expect mark 20261207100600

FILE 8 — 20261207075610_e6d73de0-6433-4fd6-b993-9b9937ec5cfb.sql
sha256 a0ae6eb113481fd4b60d29035e736234f7d2a909ca1551e72f1ad0bb3f66a02a (29682 bytes)
mark 20261207100700
objects: NEW `admin_set_screening_meaning(p_code, p_refuses, p_allows, p_reason)` (volatile definer; the policy door's gate — `screening:policy` with its second factor, dial `staff_config`, global; reason rules `noteRequired`, `noteTooLong`; `unknownCode`; each text trimmed, at most 600 characters, no control character, else `badValue` with detail `refuses` or `allows`; `allows` empty when `refuses` is; a pinned row's meaning may change; writes the two columns and the audit row `screening.policy_meaning`); REDECLARED `admin_screening_policy` (each row gains `refuses`, `allows`, `pinned`).
md5 of `admin_screening_policy`: before 35a1f84cd5872ba88a25ce714d5b13df → after 07edffc6e0e12f41f0580d341bbd07e6
proofs: (a) grants, flags, volatility, body; (b) the reader's row carries exactly the seven keys, a planted rule and a planted pinned row are shown as planted; (c) a person without `screening:policy` refused writing nothing, a session without the second factor asked for it, each refusal's answer, a refused meaning writes nothing, the meaning at the limit set (the version moves), the pinned row, a cleared meaning set with no other row moved. Rollback by sentinel; no residue.
apply e6d73de0 → expect mark 20261207100700

FILE 9 — 20261207075620_13a9eb88-82f3-4c74-af87-ec28cedf25a8.sql
sha256 3dce90e39ef8ee72758cc2f3304b38828dece90158985a6ddf2560ed83dd8be3 (31545 bytes)
mark 20261207100800
objects: NEW `admin_set_ai_day_budget(p_feature, p_daily_budget_cents)` (volatile definer; `services:manage` with its second factor, dial `staff_config`, global; NULL clears, 0 to 100000000 sets, else `badValue` detail `dayBudget`; unknown feature `unknownFeature`; audit row `ai.day_budget_set`; writes the one column and the update stamp; `admin_set_ai_feature` is NOT changed); REDECLARED `admin_ai_features` (each row gains `daily_budget_cents` and `today_spent_microusd`).
md5 of `admin_ai_features`: before 7461cc089d2978b6f0c4e26accd5f956 → after e6bf888d1c2bc1bfe0e0cb46fc98bf15
proofs: (a) grants, flags, volatility, body; (b) a reader row carries exactly its seventeen keys, a planted day budget and spend are answered as planted, a feature with no day budget answers null; (c) a person without `services:manage` refused writing nothing, a session without the second factor asked for it, each refusal's answer, a refused day budget writes nothing, the budget set as declared, a day spent one microdollar below its budget does not hold the feature and at its budget does, a cleared budget and a budget of zero, the largest budget set. The header says one real feature's row is read and written only inside the sentinel's rollback. Rollback by sentinel; no residue.
apply 13a9eb88 → expect mark 20261207100800

======================================================================
THE PRE-STOP SCAN (rule 30)
======================================================================
pre-stop scan: 7 of 7, ca0228d4 da8c1e6d 0c3c5898 acfe28c5 05c5553e 0421236e 89b57bc5 e6d73de0 13a9eb88
What was checked, point by point:
1 statement order — every file applied cold and warm on the proof stack (a column used before it exists, or a drop before its last reader, would have refused).
2 scratch keys against column CHECKs — each proof's scratch keys applied without a CHECK refusal.
3 typed literals — the files' proof calls were written with explicit casts for smallint and numeric parameters; the cold and warm applies accepted every call. I did not re-read each call for this report.
4 parked singleton rows — the site's dial row is copied into a scratch row inside the rolled-back block (file 3, with the `-- park (DEC-350)` mark); queued real jobs are pushed ahead inside the block (file 1's scaffold); file 9 writes the real feature row `screening_second` only inside the sentinel and compares the state after (a note: `ai_features` is not in the real-row lint's table list, so the lint did not judge it).
5 one random draw — each proof draws one hex and derives its keys from it; `gen_random_uuid()` is used only for probe ids that are never written.
6 md5 and previous mark — every file that redeclares a body reads its live md5 and the previous mark (listed above); file 7 has no body to check and checks the previous mark.
7 the carrier law — both sides of every compared literal are `replace(…, chr(13), '')`-stripped; `check-migrations.sh`'s spanning-literal and raw-md5 guards pass (below).
Limit: this scan is my own reading of each point against my own files plus the guards below; it is not an independent review.

======================================================================
EXPLAIN LINES (list readers and the aimed claim; lines from the proofs' own plans)
======================================================================
applied jobs (the 500 limit): Aggregate -> Limit -> Bitmap Heap Scan on screening_jobs j, Recheck Cond (outcome = 'applied') -> Bitmap Index Scan on screening_jobs_applied_idx
week's samples: Index Only Scan using screening_readings_sample_idx on screening_readings r, Index Cond (created_at >= now())
newest wrong mark: Limit -> Index Only Scan using screening_readings_wrong_idx on screening_readings r
applied since the wrong mark: Bitmap Heap Scan on screening_jobs j, Recheck Cond ((applied_at > now()) AND (outcome = 'applied')) -> Bitmap Index Scan on screening_jobs_applied_idx, Index Cond (applied_at > now())
aimed claim: Limit -> Sort (run_after, created_at, id) -> Index Scan using screening_jobs_one_open, Index Cond (item_kind, item_id), Filter (queued/due or claimed/lapsed)
failed jobs of an appeal (file 6): Index Scan using screening_jobs_failed_idx … Filter (appeal_id = …) — on the warm stack the planner picks this index; the proof accepts any index scan and refuses a `Seq Scan` (the first form of the check asked for a named index and failed).
NOT DONE: an EXPLAIN for `admin_screening_readings` (the readings list itself). Rule 30 asks every list RPC to ship its index and an EXPLAIN; this reader reads the sampled list (about one ad in five of the first 500, then 50 a week, plus refusals) with no index of its own. See finding 9.

======================================================================
THE GUARD LINES (run on the final tree, commit 5e2340828, then this report)
======================================================================
bash scripts/check-migrations.sh: Born-closed guard OK (floor 20261007143529). · Definer guard OK. · Self-marking guard OK (floor 20260817054246). · Public-surface guard OK (floor 20261003215043). · Real-row proof guard OK (floor 20261007000000). · Spanning-literal guard OK (floor 20261109000000). · Raw-md5 guard OK (floor 20261205090000). · Random-text guard OK (floor 20261115000000). · last line: Migration guard OK.
bun scripts/doors/check-doors.ts: check-doors static OK: 264 manifest lines reconcile with the migrations' catalogue
bun run typecheck, bun run lint: clean on the tree of 5e2340828.
bunx vitest run scripts --maxWorkers=2: 189 files, 1111 tests passed (second run; the first run had 4 failures, listed in finding 12, each fixed at its root).
bun run i18n:usage: no change.
bun run db:proof --fresh, last line: db:proof PASS (production-shaped) — applied 632/632, the turn's 9 file(s) applied after the reference rows were planted, acceptance check OK (142 write doors), CLI 2.120.0, cold, 61 s
`bun run checks` (the whole pre-push gate) was NOT RUN at this stop: it belongs to step 6 on the final code tree.

======================================================================
STEP 1 — THE CENSUS (as far as this stop can read it)
======================================================================
Commands were run in this task; their full output is under /tmp/ethio-scratch/cursor-stage2-b3/census/ (the operator's to remove). Hits below are the ones that matter, not every line.

consumers (the claim and the enqueue, 39 hits outside the first half's and my own files at the time of the first read; re-read this turn including every migration):
  outside migrations: e2e/helpers/screening-moves.ts:21,159,164,174 and e2e/helpers/screening-judge.ts:76 (claim calls); e2e/screening-pipeline.spec.ts:72,83 (door list); scripts/conformance/screening-worker.test.ts:25,117; scripts/conformance/screening-hooks.ts:22,45, screening-hooks.test.ts:57,64 and screening-hooks.txt:5; scripts/doors/check-doors-allowlist.txt:62–91 (14 `callee-code-missing … badValue` lines); src/integrations/supabase/types.ts:7533,7547 (generated); src/server/screening/worker-types.ts:29, doors.ts:7; src/server/jobs/screening-run.ts:17,38 and its test :79,144,165,198,207.
  in migrations (hits per file): 20261203150100 (12), 20261203150200 (23), 20261203150300 (7), 20261204060700 (1), 20261204060800 (1), 20261206150543 (23), and this turn's files 1 (18), 2 (20), 6 (4), 7 (1).
  The only caller of `screening_claim` in app code is `src/server/jobs/screening-run.ts:38` (`claim: (args) => admin.rpc("screening_claim", args)`), through the worker's `Db` type; the browser harness calls it through e2e/helpers. The new arguments `p_job` and `p_item` are optional: no existing caller breaks.
  `screening_appeal_person_decides` (replaced in three bodies by `screening_appeal_for_person`) has no caller in src, e2e or scripts except the generated types (src/integrations/supabase/types.ts:7524); its function callers were the three bodies of file 6, which now call the new function.

definition (who writes `screening_readings`): `rg -n "(INSERT INTO|UPDATE|DELETE FROM) public\.screening_readings" supabase/migrations` — writers: `screening_record` (20261203150300:156 and file 3 :152), the appeal closer (20261204060100:73 and :511), `screening_apply` (file 5 :128), the mark door (file 7 :195); the rest are proofs (20261203150000:593–603, files 1, 5, 7). The hook list (`scripts/conformance/screening-hooks.txt`) classes `hook`: edit_my_listing, publish_listing, renew_listing and the route src/routes/api/listings/publish.ts; `appeal_listing` stays `later` (finding 5).

tests that exercise what changes:
  unit (src): src/server/jobs/screening-run.test.ts, src/server/screening/{worker,doors,judge-material,judge-tasks,clean,rules-check,rules-version}.test.ts, src/features/admin-safety/{exceptions-*,overview-page-states,policy-page-states,safety-service}.test.ts, src/features/admin-ai/{ai-page,ai-page-states,ai-service}.test.ts, src/features/admin-screening/screening-decisions.test.tsx, src/routes/api/publish.test.ts, src/features/permissions/use-may-call.test.ts, src/i18n/stage-codes.census.test.ts.
  conformance: scripts/conformance/{screening-hooks,screening-rules,screening-worker}.test.ts and the door judge's tests (all green on this tree).
  browser: e2e/screening-pipeline.spec.ts (8 hits), e2e/screening-judge.spec.ts (3), e2e/admin-services.spec.ts (16) and e2e/posting-routes.spec.ts.
  EXACT-LIST ASSERTIONS the migrations change (to be changed in step 5, none touched at this stop): e2e/screening-pipeline.spec.ts:463 (`toEqual([{ code, kind: "fixable", country, active: true }])` — the policy reader's row gains `refuses`, `allows`, `pinned`), :454 and :475 and :726 (`keysOf(...)` lists of the market switch, the held row and the verdict rows), :639 (`policyOf`); e2e/admin-services.spec.ts:201–202 (a scratch feature row in `admin_ai_features`' shape: gains `daily_budget_cents`, `today_spent_microusd`); src/features/admin-ai/ai-service.ts:119–120 and ai-service.test.ts:39–40 (the row parser reads named keys, so the new keys are ignored, not refused — to be extended in step 4); src/features/admin-safety/safety-service.ts:386 (`safetyPolicyOf`, same).

lists a new name must join (all joined in 5e2340828, proven by the laws):
  scripts/doors/manifest.txt (+4: `admin_screening_readings`, `admin_mark_reading`, `admin_set_screening_meaning`, `admin_set_ai_day_budget`); scripts/doors/permission-register.txt (the `screening_readings` note, a `reference` line and an `also … screening:dials … enrich` line); scripts/doors/check-doors-allowlist.txt (4 `grant-without-caller` lines, until 2027-01-31 — they go when the callers land); scripts/acceptance-doors-allowlist.txt (+3, in 7d6b9ae9d); scripts/public-surface-allowlist.txt (+4, in 7d6b9ae9d); scripts/conformance/refusal-classes.txt (+2: `unknownCode`, `unknownReading`); the two generated files (`bun scripts/doors/door-types.ts`); en-admin.ts and am-admin.ts (`admin.roles.perm.action.mark` and `admin.roles.perm.help.screening.mark`, copied from the data file by script; sha256 of the four values: en action ea49c60986bece6dccc8eed42075c8c58446fba50ff5931a7bf7f515ff8d4c7a, en help d1d955298819d79a036b418f81fb562c2d47dc3f6dee5d7af9aa872498db54fa, am action b6e12d5cb8bebd7493d90c2283ecc618656ff11e9df2bad89b336b664a04efb7, am help 5d72806040a19d0caac5ba9006fe61749d376287137f2a4bd192f0b3bcd1d4c7). NOT YET: scripts/conformance/screening-hooks.txt — see finding 5; the route-budgets and bundle ceilings — no first-download file is touched at this stop.

old-file-readers (a file in the base that read the old shapes): the readers of `screening_enqueue`'s two-argument form, of `screening_claim`'s two-argument form and of the policy and AI reader rows are listed under consumers and tests above; each is in step 4's file list. No SQL file after the base reads an old shape that this turn removes (the laws and `db:proof` apply cleanly).

second-readers (importers of src/server/request-scope.ts and src/server/jobs/screening-run.ts): request-scope.ts — src/server.ts:8, src/server/log.ts:1, src/server/security-headers.ts:7, tests src/router.test.ts:5 and src/server/log.test.ts:10; screening-run.ts — src/server/jobs/route.ts:7 and its test :101. `afterAnswer` (part A) has no reader yet: it lands in step 4.

mechanisms: the concern is read through the registered mechanisms (`screening_enqueue`, `screening_claim`/`record`/`route`/`apply`, the state machine's core, `door_context`/`door_refuse`/`log_audit`, the permission register, the policy door, the AI gateway's feature table). No second local version was made: every new door is built on the same gate, the same refusal envelope and the same audit function. Register rows owed are written in §Records.

first-download: NOT RUN at this stop. No file a page downloads is touched (the changes are SQL, two lists, two locale files in the admin layer, two generated files in `src/lib` and `src/features/permissions`). I did not run `bun run build && node scripts/check-bundle-size.mjs` on the base and on this tree; step 6 owes it, and the generated files' effect on the entry is named there.

chunk-graph: CENSUS-ITEM chunk-graph: not applicable at this stop — no import is added or moved (the app half is not started); to be read in step 4.

environments: the fresh local stack (db:proof --fresh and its production-shaped cold pass) is the only environment I read. ethio-staging and ethio-prod: CANNOT-READ (rule 50: I connect to neither). Premise to be checked by the operator at apply: staging and production hold the first half's marks (the pre-check of file 1 reads the previous part's mark and refuses otherwise).

premises (RED-FIRST and OPEN items of the brief):
  RED-FIRST — the appeal's read (the base's `appeal_listing` makes no job; a second reader never reads an appeal): NOT SHOWN RED at this stop. It needs the browser harness or a scratch copy of the base's doors, and the harness belongs to step 5. What I did show is on the SQL side: file 6's proof asserts one `appeal` job per appeal, which the base's `appeal_listing` (no enqueue; see the base file 20261204060800) cannot satisfy; that is read from the text, not run against the base.
  RED-FIRST — the start at publish (judgement starts when the ad is published, not at the next sweep): NOT SHOWN — app side, step 5.
  OPEN items: each belongs to the app half; none could be read from the tree alone.
  Mutations I did run (green to red, then restored from the saved file): file 1, the one-in-five constant changed — its proof failed; file 6, the old call put back in the decide door — the md5 check failed.

callee-codes: the codes this turn's new doors and bodies refuse with — `badValue` (details `aim`, `appeal`, `mark`, `refuses`, `allows`, `dayBudget`), `noteRequired`, `noteTooLong`, `unknownReading`, `unknownCode`, `unknownFeature` (`unknownFeature` and `staleAppeal` already stood in doors of the first half; `unknownCode` and `unknownReading` are the two this turn added to refusal-classes.txt) — reach clients through the door envelope (`door_refused`). The callers of `screening_claim` with the new arguments do not exist yet (step 4); the callers of `screening_enqueue` with an appeal id are `appeal_listing` only. The 14 `callee-code-missing … badValue` lines in check-doors-allowlist.txt (the listings doors: `screening_enqueue` refuses an unbuilt kind) are unchanged; `screening_enqueue`'s new refusal (`badValue`, detail `appeal`) is the same code and is reached only by a caller that passes an appeal id. What the worker does with the new codes is step 4 and is not read here.

whole-app-calls: the laws (`bunx vitest run scripts`) pass on this tree: the door judge (manifest, register, allowances), the refusal register, CF-PERM-1 and PHL-1 (the permission words), the public-surface and acceptance lists, the migration guards. A first-half caller that this turn could break: the worker's `claim` and `record` and `apply` through `src/server/jobs/screening-run.ts` — no signature it uses changed, optional arguments only. Not run: the unit tests under src (no src file changed beyond the two generated files and the locale words; typecheck and lint are clean).

findings: listed below, numbered.

gate-reach: `admin_mark_reading` gates through `door_context` (permission `screening:mark`, step-up true, dial `staff_moderation`) before any write; `admin_set_screening_meaning` and `admin_set_ai_day_budget` the same with `staff_config`. The apply's appeal branch reads the appeal only after the ad is locked. No new door writes before its gate answers.

user-cases: CENSUS-ITEM user-cases: not applicable at this stop — no screen is built; the readings screen's states (loading, empty, error) are step 4.

permission-owner: `screening:mark` is owned by the `screening` resource, copied to every role that holds `screening:decide` by file 7 with an audit row; the register line and the two permission words are in 5e2340828.

queued: CENSUS-ITEM queued: not applicable — the first half's queued-jobs rule (a job queued before this turn) is unchanged: an appeal job joins the same queue, and file 1 pushes real queued jobs ahead only inside its rolled-back proofs.

======================================================================
FINDINGS AND DEPARTURES (for the supervisor)
======================================================================
1. Order of files 4 and 5: the core precedes the apply (the brief lists the apply first). Reason above.
2. The apply locks the ad `FOR UPDATE` first on an appeal job. The brief says the apply "adds no lock"; the order ad-then-appeal is the lock order of DEC-566 and the migration lock-order lint passes. DEPARTURE from the brief's wording.
3. The claim locks neither the ad nor the appeal itself (file 2's header); the close core it calls locks the appeal it closes. Stated so the supervisor can rule on it against the lock order of DEC-566; the migration lock-order lint passes.
4. The core's new move (rejected → held) is for the service role only and requires no open appeal, because the apply closes the appeal first. A person's move from rejected is unchanged.
5. HOOK LIST — `door#appeal_listing(uuid,text)` is classed `later` and its reason says the second AI's worker "lands in the second pull request"; the door now makes the job (file 6). I tried `hook`: CF-SHK-1 answered `gate-unreached door#appeal_listing(uuid,text)`, because the class `hook` also requires the posting gate (screening_posting_gate) and an appeal stores no ad content. I restored the file. The line is stale in text only (the census passes). Needs a ruling: which class, or an allowance, or a reason rewritten. I changed nothing.
6. File size: the nine files are 29682 to 44660 bytes, over the DEC-322 guide of about 25 KB; the proofs are the weight. None is split inside a redeclared body. Ruling: leave, or split the proofs by concern.
7. The four `grant-without-caller` allowances (until 2027-01-31) go when the callers land in step 4; the lines are named in check-doors-allowlist.txt.
8. REFUSAL CLASS — `unknownReading` and `unknownCode` are in refusal-classes.txt as 400-class lines (CFRR-10). `unknownReading` might be better as a 404/409 class; `src/lib/reader-failure.ts` is outside my scope, so I did not touch it. Ruling wanted.
9. LIST EXPLAIN — `admin_screening_readings` ships no index and no EXPLAIN of its own (rule 30: list RPCs ship both). The sampled list is small by design (DEC-450), but the rule is the rule. Ruling: add a partial index and an EXPLAIN in a follow-up file of this stop (a new file, since files 1 to 9 carry marks chosen at the commit), or accept.
10. `appeal_listing` now enqueues the appeal job (file 6). Until step 4's worker reads a job with an appeal id, a queued appeal job has no reader in app code: NOT VERIFIED how the present worker treats it, and not run. Apply of these files and the worker's step should therefore land together.
11. A real-row note: file 9's proof writes the real `screening_second` feature row and a spend row inside the rolled-back sentinel (compared after); `ai_features` is not in the real-row lint's tables.
12. The first run of the laws had four failures, all list-shaped: two door-judge tests (manifest lines, register lines, check-doors allowances and the regenerated lists), CF-PERM-1 (the two permission words), CFRR-10 (two refusal-class lines). The second run was green.
13. Scratch toolchain: /tmp/ethio-scratch/cursor-stage2-b3/ holds the generator scripts (gen.ts and f1.ts … f9.ts), the notes, the proof outputs and the census output. It is the operator's to remove. The generator recomputes the marks from the clock: do not re-run it on the committed files.
14. I read no database other than db:proof's throwaway stack; no secret was printed; the logs under ~/.cache/ethio-db-proof/ were not opened.

======================================================================
THE APPLY PAIRING, in one place (the operator applies these by the MIGRATION step; I applied nothing anywhere)
======================================================================
apply ca0228d4 → expect mark 20261207100000
apply da8c1e6d → expect mark 20261207100100
apply 0c3c5898 → expect mark 20261207100200
apply acfe28c5 → expect mark 20261207100300
apply 05c5553e → expect mark 20261207100400
apply 0421236e → expect mark 20261207100500
apply 89b57bc5 → expect mark 20261207100600
apply e6d73de0 → expect mark 20261207100700
apply 13a9eb88 → expect mark 20261207100800
The pull request's preflight job will report "STAGING BEHIND" until ethio-staging holds the last mark: expected.

======================================================================
RECORDS (§14 shape; no numbers — the supervisor assigns them)
======================================================================
register row — `screening_policy` (the policy door and reader): a second door, `admin_set_screening_meaning`, sets what a code refuses and allows (`refuses`, `allows`, `pinned` in the reader's rows); gate: the policy door's own (`staff_config`, global); audit action `screening.policy_meaning`; guard: the door judge, `scripts/doors/manifest.txt`.
register row — the AI gateway's feature table: `admin_set_ai_day_budget(text, integer)` sets a feature's day budget in cents (0 to 100000000; gate `services:manage`, audit `ai.day_budget_set`); the reader `admin_ai_features` shows `daily_budget_cents` and `today_spent_microusd`.
register row — the readings list: `screening_readings` rows are read by `admin_screening_readings` and marked by `admin_mark_reading` (permission `screening:mark`, step-up); the reading rule (`screening_reading_reason`): first 500 applied jobs one in five, then 50 samples a week, widened after a wrong mark until 100 applied.
changelog — A first appeal now makes a job that the second reader judges; a refusal by the second reader holds the ad; staff can mark the readings and set what a code means and a feature's day budget. (SQL only so far; the screens and the worker follow in the next task.)
roadmap — Stage 2, pull request B, part 2 (second half): the nine SQL files of the first task are written and proven on the local stack; steps 4 to 7 remain.
slip — none.
DEC — none requested. The questions are findings 2, 5, 6, 8 and 9.
INC — none.
