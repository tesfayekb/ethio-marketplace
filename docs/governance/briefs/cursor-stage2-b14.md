Stage 2, Cursor's task b14: INC-1599 (the deadlock in CI's browser lanes) fixed at its lock order, and Cursor's rules turn (INC-1509, INC-1512's rule sentence, INC-1513, INC-1533). Stage 2's last Cursor task. One task by DEC-628 (C). Base: dev 557e97099

Stem: `cursor-stage2-b14` (brief `docs/governance/briefs/cursor-stage2-b14.md` (new); report `docs/governance/reports/cursor-stage2-b14.report.md` (new)). Tier A (a migration that changes the order in which SQL writers lock an ad's rows; the executor's own rules and hook). FLAGS: no-package-change, no-agents-change, no-new-string. ONE MIGRATION STOP (card A5). ONE CHAT for the whole task (DEC-628 E).

**MODEL — Claude Opus 5.5, in a NEW Cursor chat (the SQL design is left to your census, DEC-492).**

DESIGN: each item's design is its recorded Fix and Prevention, written here. Approved by the operator's words of 13 Dec 02:33 New York ("Yes" to INC-1599, "we should complete that this turn").

THE ORDER (DEC-602: a problem found inside Stage 2 is fixed inside it): after b13 (#212, merged 6ec53e024) and LB (#211, merged 557e97099), on a NEW branch `cursor/stage2-b14` from dev and a NEW pull request. The e-mail sender (b11) is not Stage 2's: it waits for the messaging and notifications stage's full spec (the operator's "email later", 13 Dec 02:56 New York). INC-1459 (the wrangler pin raise) is not this task's: the parity smoke passed on the nightlies of 11 and 12 Dec, and its raise is a package turn of its own (G42).

THE SYSTEM (G0) — INC-1599: one lock order for an ad and its child rows
CONCERN: every SQL writer that changes an ad and any of its child rows takes them in one order, so two transactions that meet on one ad never wait on each other in a circle.
MECHANISM: THE LOCK ORDER, `LOCK_ORDER` at `scripts/conformance/migration-guards.ts:290` (listings, screening_appeals, screening_jobs; INC-1480, DEC-566, INC-1521), judged by `lockOrderOffenders` at `scripts/conformance/migration-guards.ts:314`. `git grep -n -i "lock order" 557e97099 -- scripts/conformance` answers three lines: `scripts/conformance/migration-guards.ts:286`, `scripts/conformance/migration-guards.ts:530`, `scripts/conformance/migration-reader.ts:719`. The guard passes on dev, so the deadlock is a pair it does not see: a table outside the order, a DELETE (it counts `FOR UPDATE` and `UPDATE` only), a cascade, or a foreign key's own lock on the parent row.
CONSUMERS: every SQL function that writes `listings` or a table that references it, and every trigger on them, by the census of STEP 1 (the LOCK CENSUS below is the supervisor's first reading, not the truth).
COVERED HERE: the pair the census names, fixed at the shared core each writer calls; the order and its judge widened to the rows that pair takes, so the guard fails on today's base before the fix (red first). LEFT: none, or each named with its reason under Departures.
CONFORMANCE GUARD: `lockOrderOffenders`, widened in `scripts/conformance/migration-guards.ts` with its tests in `scripts/conformance/migration-guards.test.ts`, proven on a planted writer of the deadlocking shape; no new census beside it.
EXCEPTIONS: a writer that waits on nothing (`SKIP LOCKED`, `NOWAIT`) is not an offender, as today.
FIVE LENSES — security: none touched (no grant, no door answer changes) · performance: one extra row lock where a writer did not hold the ad, taken once per call · failure modes: a deadlock today fails a request with a raw error; one order removes it · consistency: one order for every writer · future growth: Stage 3's message and notice writers meet the same judge.
FORWARD-SCAN: Stage 3's messaging writes child rows of an ad; the judge covers them. REGISTER: the lock order's row gains the tables and statements this task adds.

THE SYSTEM (G0) — the rules turn: a sentence in the rules gets its check
CONCERN: a step of Cursor's own gate that only a sentence enforces is checked by its hook or its rule's named command.
MECHANISM: the rules `.cursor/rules/20-tests.mdc`, `.cursor/rules/30-migrations.mdc`, `.cursor/rules/60-report.mdc` and `.cursor/rules/80-review.mdc`, and the push judge `.cursor/hooks/judge-git.ts`.
CONSUMERS: rule 20 (tests), rule 30 (migrations, its pre-stop scan), rule 60 (the report), and the push judge.
COVERED HERE: INC-1509, INC-1512's rule sentence, INC-1513, INC-1533 (THE ITEMS 2 to 5). LEFT: none.
CONFORMANCE GUARD: `scripts/conformance/env-print-hook.test.ts` (the test that already judges `git-push` answers; or a new file beside it, DECIDE-AND-NAME) for INC-1513, proven on a planted push; for INC-1512, the census `CF-BRANCH-1` and `CF-BRANCH-2` already landed in b12.
EXCEPTIONS: none.
FIVE LENSES — security: the push judge refuses more, never less · performance: none · failure modes: a push refused by the hook names the missing self-review line · consistency: every report's values pasted from their command · future growth: none.
FORWARD-SCAN: none. REGISTER: the push judge's row gains "a push needs the report's self-review of the tree".

THE ITEMS
1. INC-1599 — dev's own run 49081256027 on the Base ended failure on it alone: three gating failures, PR-25 (Lane 6) and LG-16 (Lane 10 and the repeat lane), each `destroyListingsOf` reading "deadlock detected" (`e2e/helpers/posting.ts:318`), plus the staging verdict job that gathers the lanes; OFF-1, PR-23 and PR-44 passed on retry. Every one of these reds is this item's, and none is expected after it. CI's browser lanes hit "deadlock detected" while a test deletes its seller's ads or a staff move changes an ad, since b12's lane seed opened `screening_first`, `screening_second` and `ad_translation` on every temporary backend (run 49072130290: PR-23's `expect(activated.error` at `e2e/posting-routes.spec.ts:1105` read "deadlock detected"; MLA-15 retried on the same; LG-16 failed on run 49068714967 in `destroyListingsOf`, `e2e/helpers/posting.ts:316`). Cause: HYPOTHESIS until your census reads both writers' lock order — a run holds a child row of an ad before it takes the ad's row (`screening_record` locks its job row and then moves the ad through `screening_route_core`), while the delete and the staff move (`reviewMove`, `e2e/helpers/screening-moves.ts:64`) take the ad's row first and then its children. Fix: one order, the ad's row first, at the shared core each writer calls, as ONE migration file. Prevention: `lockOrderOffenders` widened to the pair, shown red on the base before the fix. If your census finds no writer taking rows in the opposite order, STOP and report it with the census; never a retry, a wait or a catch in a test.
2. INC-1509 — rule 60 (`.cursor/rules/60-report.mdc`) gains: every hash, mark and argument list in a report is pasted from the output of the command that made it, never typed.
3. INC-1512's rule sentence — rule 20 (`.cursor/rules/20-tests.mdc`) gains: a test whose assertion follows a data-dependent branch records the branch as an annotation (the census CF-BRANCH-1 and CF-BRANCH-2 already enforce it; the rule names them).
4. INC-1513 — `.cursor/hooks/judge-git.ts` refuses a `git push` unless the task's report (`docs/governance/reports/<stem>.report.md` or the newest `<stem>.stop-N.md`) names a self-review of the tree being pushed by its tree id (`git rev-parse HEAD^{tree}`); its tests beside the hook prove a refused push (no line, or another tree's id) and an allowed one; rule 80 names the line's form. A migration stop's push names its stop report's self-review line the same way.
5. INC-1533 — rule 30's pre-stop scan (`.cursor/rules/30-migrations.mdc`, the scan's result line at :104) gains an eighth point: it runs every conformance test that reads `supabase/migrations` (`rg -l "supabase/migrations" scripts/conformance --glob "*.test.ts"`), and the result line becomes `pre-stop scan: 8 of 8, <file fragments>`; every reader of "7 of 7" (by `rg -F "7 of 7"` across `scripts/`, `docs/governance/go-template.md` and `.cursor/`) moves in the same commit.

LOCK CENSUS: (the supervisor's first reading at d41a2f008, by `rg -n -e 'FOR UPDATE' -e 'UPDATE public.listings' -e 'DELETE FROM public.listings' supabase/migrations` read per function by script, callees not followed; yours follows them, and `lockOrderOffenders` follows calls and the ad's triggers): every function that writes an ad and its child rows takes the ad's row first, except `move_listing_photo`, `register_listing_photo` and `set_cover_photo` (a photo row, then the ad); `screening_record` locks its `screening_jobs` row (`FOR UPDATE`) and then calls `screening_route_core`, which moves the ad; `screening_claim` locks `screening_jobs` rows and no ad; `ad_translation_claim` takes the ad (SKIP LOCKED) and then its job; `ad_translation_record` writes its job and translation rows; `notify_emit` writes `notices` and `notice_outbox`.

CALLERS: `destroyListingsOf` (`e2e/helpers/posting.ts:316`) and `reviewMove` (`e2e/helpers/screening-moves.ts:64`) are read only; neither helper changes, and no spec changes.

WRITERS: `listings` — `scripts/feed-bench.ts`: the bench writes ads in bulk on its own backend while no screening or translation run is open; the lock order this task sets puts no rule on that write.

GUARDS (listings): `scripts/admin-tables.test.ts`, `scripts/conformance/briefs.test.ts`, `scripts/conformance/e2e-codes.test.ts`, `scripts/conformance/listing-designation.test.ts`, `scripts/conformance/listing-designation.ts`, `scripts/conformance/listing-seed.test.ts`, `scripts/conformance/migration-guards.test.ts`, `scripts/conformance/migration-guards.ts`, `scripts/conformance/migration-reader.ts`, `scripts/conformance/pause-switches.ts`, `scripts/conformance/perm-vocabulary.test.ts`, `scripts/conformance/press.test.ts`, `scripts/conformance/screening-worker.test.ts`, `scripts/doors/check-doors.test.ts`, `scripts/doors/permission-register.test.ts` name the table; a fix that changes the order in which a writer takes the ad's row changes no column, door, permission or seed, and STEP 4's gate runs every one of them.

GUARDS (screening_jobs): `scripts/conformance/migration-guards.ts` and `scripts/conformance/migration-guards.test.ts` judge every migration that writes it; STEP 4's gate runs both.

GUARDS (notices): `scripts/conformance/notice-events.ts` and `scripts/conformance/e2e-helpers.test.ts` name it; a fix that changes a writer of it runs both.

GUARDS (notice_outbox): `scripts/conformance/notice-events.ts`, as above.

GUARDS: `lockOrderOffenders` (`scripts/conformance/migration-guards.ts`) and its tests judge the fix; the migration linter (`scripts/check-migrations.sh`) judges the file.

GATE REACH: PR-23, MLA-15, LG-16 and LG-21 assert outcomes no switch gates; the deadlock they meet is opened by the lane seed, which opens `screening_first`, `screening_second` and `ad_translation` on a temporary backend alone (on ethio-staging they are off), so the local stack with the seed applied and CI's lanes are the proof.

SEEDED GATES: the lane seed's three switches, unchanged; this task reads them and changes no dial or switch.

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/stage2-b14 origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-stage2-b14.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-stage2-b14.md (Stage 2 b14: INC-1599's lock order; Cursor's rules turn). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: every SQL function and trigger that writes `listings` or a table that references it, from the newest body of each in `supabase/migrations`, each with the rows it locks in order, callees followed; the two statements that deadlock, by name; the readers of "7 of 7", by `rg`, the commands and their hits pasted.
- definition: an ad's child row is a row of any table with a foreign key to `listings`, and of any table keyed by one of those.
- tests: every test that asserts a lock, a deadlock or the scan's "7 of 7" line, each named with what it reads after this task.
- lists: `LOCK_ORDER` and `LOCK_TABLE` (MGR-22 holds the two equal), each cited with the test that reads it; the push judge's tests in `scripts/conformance/env-print-hook.test.ts`.
- old-file-readers: not applicable — no file moves.
- second-readers: not applicable — no export moves between modules.
- chunk-graph: not applicable — no file under `src/` changes.
- environments: no new secret and no new setting.
- mechanisms: `LOCK_ORDER` and `lockOrderOffenders`; the shared screening core (`screening_route_core`), the translation claim, the photo writers, the push judge, rules 20, 30 and 60.
- first-download: not applicable — no file under `src/` changes.
- premises: (1) a writer takes a child row before the ad's row, OPEN: your census answers it; (2) the deadlock reproduces on your local stack with the lane seed applied, OPEN: PR-23 run there before the fix, its output kept.
- callee-codes: every refusal `screening_route_core` and the photo writers can answer, unchanged by a change of lock order, and what each caller does with each.
- whole-app-calls: not applicable — no route or screen changes.
- findings: anything major outside the task, file and line.
- gate-reach: as GATE REACH above.
- seeded-gates: as SEEDED GATES above.
- user-cases: not applicable — nothing a person sees changes.
- permission-owner: not applicable — no new door and no new permission.
- queued: b12's report (INC-1512's rule sentence and INC-1533, "not built, the next Cursor rules turn owns them"); b13's report §13; INC-1509 and INC-1513's recorded Fix and Prevention in `docs/tracking/incidental-findings.md`.

STEP 2 — item 1 as ONE migration file with its proofs on scratch rows (rule 30, the pre-stop scan); then STOP with `bun run db:proof --fresh` PASS and the pairing line "apply <fragment> → expect mark <value>". The supervisor applies it on ethio-staging by the connector when it holds no DROP (DEC-628 B), reads it back and sends "continue".

STEP 3 — after "continue": the widened `lockOrderOffenders` with its planted writer, shown red on the base; items 2 to 5, each in its own commit, with the mechanical lists each change demands in the same commit.

STEP 4 — the browser runs, both projects, retries 0, each file run whole and alone against your local stack with the lane seed applied, its output kept: `e2e/posting-routes.spec.ts`, `e2e/my-listings-ad.spec.ts`, `e2e/legal-certify.spec.ts`. Then `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b14.md --at 557e97099` (its output pasted); the self-review (rule 80; the self-review line names the tree id the new hook reads); mark the pull request ready (`gh pr ready <n>`) FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`.

OWED RUN: `e2e/posting-routes.spec.ts` (PR-23), `e2e/my-listings-ad.spec.ts` (MLA-15), `e2e/legal-certify.spec.ts` (LG-16, LG-21), each whole; on CI, every lane. This task changes no helper under `e2e/helpers/`.

STEP 5 — the report while CI runs: rule 60's headings; §14 Records word for word; the operator's steps: the production apply of the one migration file after the merge.

DECIDE-AND-NAME: the shared core the order is set in; how `LOCK_ORDER` and its judge widen; the new tests' ids (free, grep-checked); the hook's line form; the order of the commits; a list a census demands that this brief did not name (in scope, named under Departures, G60); the commit titles.

RECORDS: the register rows of the two THE SYSTEM headers (the lock order's row amended); the changelog line "Stage 2 b14: one lock order for an ad's rows (INC-1599); Cursor's rules turn (INC-1509, INC-1512, INC-1513, INC-1533)"; the roadmap text "Stage 2, b14 (the lock order and the rules turn): done; Stage 2's Cursor work is complete; the e-mail sender moves to the messaging and notifications stage" and the line "Cursor's next rules turn: INC-1509, INC-1513, INC-1533" ticked; INC-1599, INC-1509, INC-1513 and INC-1533's later word "FIXED in cursor-stage2-b14" with its commit; INC-1512's later word "its rule sentence landed in cursor-stage2-b14" with its commit.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this task changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: CI's lanes are the proof that the deadlock is gone; one green run does not prove a flaky class absent, so the report names the runs read.

CHECKED (cursor, base 557e97099): `bun scripts/brief/check-go.ts` on this file at 557e97099; gate/task-lists.py; the cited lines read at 557e97099 (the claim's `FOR UPDATE SKIP LOCKED` at `supabase/migrations/20261211133200_a2aba49f-a2b0-4beb-bf23-83c0bf9ee52e.sql:86`, `destroyListingsOf` at `e2e/helpers/posting.ts:316`, `reviewMove` at `e2e/helpers/screening-moves.ts:64`, the scan's result line at `.cursor/rules/30-migrations.mdc:104`, the push judge in `.cursor/hooks/judge-git.ts`); CI runs 49072130290, 49069632102 and 49068714967 read job by job; the nightlies 48827465685 and 48998578882 (the parity smoke passed on both). Not run: a prototype of the design, by DEC-628 A and D (the design is the executor's from the recorded Fix; CI judges the pull request).
