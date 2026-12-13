# Stage 2, Cursor's task b14: INC-1599 fixed at its lock order, and Cursor's rules turn — report

Base: 557e970995a14b82bf7f116594e0e7bd0817e76f · Final commit: 6deaa4c · Brief: docs/governance/briefs/cursor-stage2-b14.md (sha256 e41005c15d61c747da6353061b102a98f8bd1067e854d3307f48c0886f5327f5)
Review: READY · 0 BLOCKER · 2 MAJOR · 3 MINOR · on 6deaa4c · tree 091fe6b0c4120747d558f9fab580dafba65aa32f

Every hash, mark, tree id and argument list below was written into this file by a script that ran the command that makes it or read the saved output of the command that made it (`/tmp/ethio-scratch/cursor-stage2-b14/assemble-report.ts`, scratch; it calls `git`, `sha256sum`, `wc`, `rg` and reads the output files named in the text); the prose and the findings' counts are mine. The pull request is #214; the supervisor's ruling 1 is `docs/governance/briefs/cursor-stage2-b14-ruling-1.md` (sha256 f942be91060a2721a846ec03931a29166e245decc2a01eccf06149483036e4bf, the value the operator confirmed against the supervisor's).

CI at the start (rule 00 step 1, rule 40): see section 11 for the first six lines of the root `ci-status.md` and the base's own run.

## 1. Done / not done, by part and step

Commits on the branch, `git log --format='%h %s' 557e97099..HEAD` (the report's own commit follows these):

```
6deaa4c3b cursor-stage2-b14 item 4: the scratch lanes are removed by the file's hook
a40feb644 cursor-stage2-b14 item 4: a push needs the report's self-review of its tree
f8d7337ef cursor-stage2-b14 item 5: rule 30's pre-stop scan has an eighth point
63e5f5f08 cursor-stage2-b14 item 3: rule 20, a test records the branch it follows
bc7cf2f46 cursor-stage2-b14 item 2: rule 60, a report's hashes are pasted
76ad37244 cursor-stage2-b14 part B: the lock order's child half in the judge
990a2c21f cursor-stage2-b14: ruling 1 saved
743d86de7 cursor-stage2-b14: migration stop 1 report
ba1304be4 cursor-stage2-b14 part 1: the ad's row first in three doors
f7935d942 cursor-stage2-b14: task saved
```

- STEP 0 (the lane: branch `cursor/stage2-b14` from `origin/dev` at the Base, the brief saved, line 3 of `roadmap.md` naming it): done.
- STEP 1 (the census): done at the migration stop; its answers by key word are in `docs/governance/reports/cursor-stage2-b14.stop-1.md` sections 2 to 5 (committed in `743d86de7`), with the post-"continue" greps in section 4 below.
- STEP 2 (item 1, ONE migration file with its proofs on scratch rows, then the stop): done (`ba1304be4`); the supervisor applied it on ethio-staging and read it back (ruling 1: "APPLIED"), and sent "continue" with ruling 1 (`990a2c21f`).
- STEP 3 (the widened judge shown red on the base, items 2 to 5, each in its own commit): done. The judge `76ad37244`; item 2 `bc7cf2f46`; item 3 `63e5f5f08`; item 5 `f8d7337ef`; item 4 `a40feb644` and its test-file cleanup `6deaa4c3b` (the first `bun run checks` run had two PPF-1 FAILs, both in this one test file; fixed at the root, section 11 and 5).
- STEP 4: the three browser runs, typecheck, lint, `bunx vitest run scripts`, `bun run checks` (second whole run, 0 FAIL), `bun scripts/brief/check-go.ts`, `bun run db:proof --fresh`, the self-review: done. Premise (2) (the deadlock reproduced on a local seeded stack, PR-23 run there before the fix) is NOT RUN, with the reason in section 12 (ruling 1 answer 1). `gh pr ready 214` was run first, then the ONE push (the hook let it through on the review line of this tree); CI's result is in section 11.
- STEP 5: this report. Section 14 holds every record, word for word.
- Item 1 (INC-1599): the migration (`screening_record`, `move_listing_photo`, `set_cover_photo` take the ad's row `FOR NO KEY UPDATE` before any child row) and the widened judge (`lockOrderOffenders` with the ad's child tables). Item 2 (INC-1509): rule 60's bullet. Item 3 (INC-1512's rule sentence): rule 20's bullet. Item 4 (INC-1513): the push judge. Item 5 (INC-1533): rule 30's eighth point and every reader of "7 of 7".

## 2. Files changed

`git diff --name-only 557e97099` (before this report's own commit; this file `docs/governance/reports/cursor-stage2-b14.report.md` is added by it):

```
.cursor/hooks/answer.ts
.cursor/hooks/hook-types.ts
.cursor/hooks/judge-git.ts
.cursor/hooks/judge.ts
.cursor/hooks/refuse-env-print.ts
.cursor/rules/20-tests.mdc
.cursor/rules/30-migrations.mdc
.cursor/rules/60-report.mdc
.cursor/rules/80-review.mdc
docs/features/ci-guards.md
docs/features/e2e-harness.md
docs/features/executor.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b14-ruling-1.md
docs/governance/briefs/cursor-stage2-b14.md
docs/governance/reports/cursor-stage2-b14.stop-1.md
roadmap.md
scripts/conformance/e2e-branches.test.ts
scripts/conformance/env-print-hook.test.ts
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/migration-reader.ts
scripts/conformance/wired.test.ts
supabase/migrations/20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql
```

New files, `git diff --name-status --diff-filter=A 557e97099`, and `git ls-files` over each (the second block is its output, so the files exist in the index):

```
A	docs/governance/briefs/cursor-stage2-b14-ruling-1.md
A	docs/governance/briefs/cursor-stage2-b14.md
A	docs/governance/reports/cursor-stage2-b14.stop-1.md
A	supabase/migrations/20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql
```

```
docs/governance/briefs/cursor-stage2-b14-ruling-1.md
docs/governance/briefs/cursor-stage2-b14.md
docs/governance/reports/cursor-stage2-b14.stop-1.md
supabase/migrations/20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql
```

Scope: the migration, the judge (`scripts/conformance/migration-guards.ts`, `migration-reader.ts`, `migration-guards.test.ts`, `wired.test.ts`) and the four rules are the brief's. Outside the brief's named paths and the standing allowance, each a Departure (section 10): `.cursor/hooks/answer.ts`, `hook-types.ts`, `judge.ts`, `refuse-env-print.ts` (the push judge's new refusal needs its type, its fixed text, its review argument and the entry's reader), `scripts/conformance/e2e-branches.test.ts` (a header comment) and `docs/features/e2e-harness.md` (two statements the rule 20 sentence made stale). `docs/features/**`, the briefs, the report folder and line 3 of `roadmap.md` are the standing allowance.

## 3. Behaviour contract (answer tables, before → after)

**The three doors** (the migration): signatures, grants, flags, answers, refusal codes and bodies are those at the Base except the added lines; the `$post$` check of the migration's proof compared each new body, the added lines taken out, with the old body's md5.

| Door | Before | After |
| --- | --- | --- |
| `screening_record(uuid,text,text,jsonb,uuid)` | reads its job; locks the job row `FOR UPDATE`; inserts verdict rows (the foreign key takes a key share on the ad); answers `badShape`, `staleJob`, `badValue` | reads the job's ad without a lock, locks the ad `FOR NO KEY UPDATE`, then locks the job as before; same answers, same order of refusals (each refusal still raised before any write) |
| `move_listing_photo(uuid,uuid,integer)` | owner check; photo rows updated; ad row updated (`notYourListing`, `photoGone`, `badValue`) | owner check; ad row locked `FOR NO KEY UPDATE`; then as before; same answers |
| `set_cover_photo(uuid,uuid)` | as the row above | as the row above |

No column, grant, flag, dial, door-manifest line or type changes; no `src/` file changes (no types patch, the ruling's own words).

**The judge** (`lockOrderOffenders`): signature `(last, triggers = new Map())` → `(last, triggers = new Map(), children = new Map())`; with `children` left empty the first half judges as before. Its first half now also reads `FOR NO KEY UPDATE` as a lock of a table of the order (it read `FOR UPDATE` and `UPDATE` only); the tree has none that the wider reading names (MGR-17's real-tree assertion, section 5). New: a function that holds a row of one of an ad's child tables and then waits on its ad's row is an offender, judged for roots only. Its answer on the Base's migrations: 3 offenders (below); on this tree: 0.

**The push judge** (`judgeCommand(command, turn, review)`): a `git push` of the lane's own `cursor/…` branch, unforced, was allowed; it is now allowed only when the report at HEAD holds the line of rule 80 whose tree id is the tree of the last commit that changes more than `docs/governance/reports/**`; else the verdict is `{ refused: true, rule: "push-unreviewed" }` with a fixed message that repeats nothing of the command. Every other push form keeps its `git-push` refusal; no other command is asked the question.

**The rules**: rule 60 gains a bullet; rule 20 gains a bullet; rule 30's scan gains point 8 and its result line reads `8 of 8`; rule 80's last line gains ` · tree <id>` with the command that pastes it.

## 4. Censuses

STEP 1's answers by key word (consumers, definition, tests, lists, mechanisms, premises, callee-codes, findings, queued, the "not applicable" items with their reasons) are in `docs/governance/reports/cursor-stage2-b14.stop-1.md` sections 2, 3 and 5. After "continue", these were run again on the final tree; each command's output follows.

The ad's child tables and the writers the widened judge names, by the repository's own judge over the Base's migrations and over this tree (`scratch judge-real.ts`, which calls `adChildTablesOf`, `lastDeclarationsOf`, `listingUpdateTriggersOf` and `lockOrderOffenders`):

```
MIG_DIR=<the Base's supabase/migrations, scratch base-tree> bun judge-real.ts
children (20): ad_translation_jobs:direct, contact_reveals:direct, feed_index:direct, feed_reindex_queue:direct, listing_certifications:direct, listing_counters:direct, listing_locations:direct, listing_photo_changes:direct, listing_photo_reviews:direct, listing_photo_warnings:keyed, listing_photos:direct, listing_reports:direct, listing_revisions:direct, listing_translations:direct, saved_listings:direct, screening_appeals:direct, screening_jobs:direct, screening_readings:keyed, screening_verdicts:direct, seller_notices:direct
offenders with the children: 3; the order alone: 0
set_cover_photo  listing_photos -> listings  20261115203300_8ab7c960-9744-4017-a6e9-208155eccc58.sql
move_listing_photo  listing_photos -> listings  20261115203300_8ab7c960-9744-4017-a6e9-208155eccc58.sql
screening_record  screening_jobs -> listings  20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql
```

```
bun judge-real.ts (this tree)
children (20): ad_translation_jobs:direct, contact_reveals:direct, feed_index:direct, feed_reindex_queue:direct, listing_certifications:direct, listing_counters:direct, listing_locations:direct, listing_photo_changes:direct, listing_photo_reviews:direct, listing_photo_warnings:keyed, listing_photos:direct, listing_reports:direct, listing_revisions:direct, listing_translations:direct, saved_listings:direct, screening_appeals:direct, screening_jobs:direct, screening_readings:keyed, screening_verdicts:direct, seller_notices:direct
offenders with the children: 0; the order alone: 0
```

The readers of "7 of 7" and "8 of 8" after item 5: `rg -F "7 of 7" scripts docs/governance/go-template.md .cursor` and the same for "8 of 8":

```
scripts/deny-tests/phase1-identity.md:Result: 7 of 7 deny-proofs PASS.
```

```
.cursor/rules/30-migrations.mdc:  The scan's result is one line in the stop report: `pre-stop scan: 8 of 8, <file fragments>`.
```

(The one hit for "7 of 7" is another count, "7 of 7 deny-proofs PASS"; rule 30's line is the one reader and moved.)

The new tests' ids are free: `rg -l "MGR-(29|30|31)" e2e src scripts` and `rg -l "CF-ENVHOOK-1[0-2]" e2e src scripts`:

```
scripts/conformance/migration-guards.test.ts
scripts/conformance/wired.test.ts
scripts/conformance/env-print-hook.test.ts
scripts/conformance/wired.test.ts
```

Lists a new name must join: the new refusal name `push-unreviewed` is a member of `RefusalRule` (`.cursor/hooks/hook-types.ts`), answered in `.cursor/hooks/answer.ts`, and judged in `scripts/conformance/env-print-hook.test.ts` (CF-ENVHOOK-10, -11, -12); `rg -n "git-push" . --glob '!docs/governance/reports/**'` found no other list of the rule names beyond the test file's own matrix and CF-ENVHOOK-10's lines (the remaining hits are prose in `docs/`). The new function `adChildTablesOf` has its caller named in `wired.test.ts` (section 7). `rg -n "Object.keys\(.*\)\.sort\(\)|toStrictEqual" scripts/conformance/env-print-hook.test.ts` (an exact-list assertion over the hook's answer keys): none found.

## 5. Tests

Added: **MGR-29** (the widened judge on planted writers: the child-first shapes red; the ad-first, `SKIP LOCKED` / `NOWAIT`, `KEY SHARE`, keyed-INSERT, comment, no-children, called-core and trigger-function shapes green), **MGR-30** (`adChildTablesOf`: direct, keyed, ALTER TABLE, DROP TABLE, comment, proof, other schema, the ad itself; the real tree's 20 tables), **MGR-31** (`lockOrderLine`'s wording and `newRuleLines` with a table file in the tree, the floor respected), all in `scripts/conformance/migration-guards.test.ts`; **CF-ENVHOOK-10** (the refused / allowed matrix of a push over a scratch repository), **CF-ENVHOOK-11** (the report is the lane's own: stems, newest stop, branch, no repository, re-land), **CF-ENVHOOK-12** (the refusal's text and rule 80's text), in `scripts/conformance/env-print-hook.test.ts`. The caller lines are in `scripts/conformance/wired.test.ts`.

Changed (the shape of each assertion): **MGR-17**'s real-tree assertion now passes the tree's child tables as well (it fails on the Base's migrations, below); **CF-ENVHOOK-5b** (at the Base: a push to dev exits 2 with a deny that repeats nothing, the lane's own push exits 0) now runs the lane's own push through the script on stdin against a scratch lane: exit 2 while the report has no line of its tree, exit 0 once it does (its title gained the clause); `runHook` takes a working directory. Nothing is loosened: no timeout, no retry, no skipped test.

Red first:
- The judge on the Base (a scratch copy of the tree with the Base's `supabase/migrations`, `scratch red-run/`): MGR-17's real-tree assertion fails with the three offenders (output `scratch red-on-base.out`, last lines):

```
+     "fn": "set_cover_photo",
+     "pair": "listing_photos -> listings",
+     "fn": "move_listing_photo",
+     "pair": "listing_photos -> listings",
+     "fn": "screening_record",
+     "pair": "screening_jobs -> listings",
 ❯ scripts/conformance/migration-guards.test.ts:238:7
 Test Files  1 failed (1)
      Tests  1 failed | 22 passed (23)
```

- The push judge: two mutants of `judgePush`'s last line, each run against the three new/changed tests: the review never asked (`red-1`) and the review never satisfied (`red-2`); each fails CF-ENVHOOK-10, -11 and -5b (the first read "expected { refused: false } to deeply equal { refused: true … }", the second the reverse):

```
hook-red-1.out:
     × CF-ENVHOOK-10 a push of the lane's own branch is refused unless the report at HEAD names, in rule 80's form, the tree of the last commit that changes more than reports: no report, ano
     × CF-ENVHOOK-11 the report is the lane's own: the report of the branch's stem or the newest stop report counts, another lane's report, an older stop, a branch that is no cursor/ branch 
     × CF-ENVHOOK-5b the script on stdin: a push to dev exits 2 with a deny that repeats nothing, the lane's own push exits 2 with no self-review of its tree in the report and exits 0 once t
AssertionError: expected { refused: false } to deeply equal { refused: true, …(1) }
AssertionError: expected { refused: false } to deeply equal { refused: true, …(1) }
AssertionError: expected +0 to be 2 // Object.is equality
      Tests  3 failed | 10 passed (13)
hook-red-2.out:
     × CF-ENVHOOK-10 a push of the lane's own branch is refused unless the report at HEAD names, in rule 80's form, the tree of the last commit that changes more than reports: no report, ano
     × CF-ENVHOOK-11 the report is the lane's own: the report of the branch's stem or the newest stop report counts, another lane's report, an older stop, a branch that is no cursor/ branch 
     × CF-ENVHOOK-5b the script on stdin: a push to dev exits 2 with a deny that repeats nothing, the lane's own push exits 2 with no self-review of its tree in the report and exits 0 once t
AssertionError: expected { refused: true, …(1) } to deeply equal { refused: false }
AssertionError: expected { refused: true, …(1) } to deeply equal { refused: false }
AssertionError: expected 2 to be +0 // Object.is equality
      Tests  3 failed | 10 passed (13)
```

Totals on the final tree:

```
bun run typecheck (output file typecheck.out, exit 0 as printed by the run):
$ tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json
bun run lint (output file lint.out, exit 0 as printed by the run):
$ eslint . --max-warnings 0
bunx vitest run scripts --maxWorkers=2:
 Test Files  202 passed (202)
      Tests  1209 passed | 1 skipped (1210)
checks (fast): 27 PASS · 0 FAIL · 886s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 39 PASS · 0 FAIL · 28 NOT RUN · 970s
```

NOT RUN in `bun run checks`, each with its reason as the script printed it (28 lines, grouped here by reason by `awk` over its output):

```
2 × scope: looks the commit's code tree up in the Actions API's artifacts and uploads its index (DEC-375 a), which exist only in a GitHub run; CF-DOCS-1…10 are its local proof
1 × lovable-guard-ran: reads the Lovable branch guard's run of the pull request from the Actions API, which exists only in a GitHub run; CF-GUARDRAN-1… are its local proof
1 × build-and-check: pinned binary linux/x64 (actionlint_1.7.7_linux_amd64.tar.gz); this machine darwin/arm64
5 × build-and-check, component-tests, changed-tests, i18n-usage-map, bundle-budget: the sandbox's dependencies are already installed; a package change is its own turn
1 × secrets-scan: pinned binary linux/x64 (gitleaks_8.24.3_linux_x64.tar.gz); this machine darwin/arm64
2 × dependency-audit: the advisory service it asks is not reachable from the sandbox; CI's verdict is the judge
4 × e2e-preflight: compares migrations with ethio-staging through the staging credentials, which the script never holds
6 × e2e: merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers
4 × promote: pushes main with the promote token; only CI promotes (DEC-020)
1 × semgrep: GitHub's code-scanning upload, only GitHub can receive it
1 × semgrep: answers the GitHub-only upload above
```

The first whole `bun run checks` (before commit `6deaa4c3b`) ended (its last line, from `checks.out`): `checks: 34 PASS · 2 FAIL · 31 NOT RUN · 964s`; both FAILs were `scripts/conformance/planted-proofs.test.ts` PPF-1 reading the scratch-lane helper in `env-print-hook.test.ts` as an unremoved planted file; fixed at the root (the lanes are removed in an `afterEach` of the file; the `try / finally` wrappers went), and the checks were run again whole: the lines above.

Browser runs (STEP 4, ruling 1 answer 1): against ethio-staging through the command `bun run e2e:local -- "e2e/$spec.spec.ts" --project=mobile-360 --project=desktop-1280 --retries=0` (for each of the three spec files), each file whole and alone (`scratch e2e-runs.sh`; the three outputs and the progress file are kept). The lane seed's three switches are off there, so these runs prove that nothing else the three specs cover changed; they do not exercise the deadlock:

```
bun run e2e:local -- "e2e/$spec.spec.ts" --project=mobile-360 --project=desktop-1280 --retries=0
e2e/posting-routes.spec.ts:
  80 passed (4.2m)
e2e/my-listings-ad.spec.ts:
  38 passed (3.9m)
e2e/legal-certify.spec.ts:
  1 skipped
  49 passed (4.2m)

(progress file)
START posting-routes 09:24:10
END posting-routes exit 0 09:28:27
START my-listings-ad 09:28:27
END my-listings-ad exit 0 09:32:29
START legal-certify 09:32:29
END legal-certify exit 0 09:36:47
ALL DONE
```

`[ssr-error]` lines in the three outputs: `rg -c -F '[ssr-error]'` printed nothing for each file (none found). The one skipped test is LGC-4 on `mobile-360`, which the spec skips on its own (`legal-certify.spec.ts:679`). The J-audit line: `git diff --name-only 557e97099 -- e2e` prints nothing (no file under `e2e/` changed), so it does not apply.

`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b14.md --at 557e97099` (as the brief's STEP 4 gives it; its output, as printed):

```
[check-go] at 557e970995a14b82bf7f116594e0e7bd0817e76f (--at 557e97099): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-bw76Y0; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

## 6. K2 — siblings that bypass the mechanism

Greps run: the widened judge over the Base's migrations and this tree (section 4); `rg -n "FOR UPDATE|UPDATE public.listings|DELETE FROM public.listings" supabase/migrations` read per function from each function's newest body by the census scripts (`scratch census-all.txt`, 625 lines); `rg -F "7 of 7"` (section 4).

- `feed_reindex_sweep` (`supabase/migrations/20261009052418_8f39bc0a-40c5-4c4a-b699-d99a4c333a3c.sql:423-446`): the queue rows `FOR UPDATE SKIP LOCKED`, then `feed_index_refresh` takes each ad `FOR UPDATE` (`:43-47`). The widened judge does not name it (a `SKIP LOCKED` lock waits on nothing), so no allowlist line was needed. INC-1602 by ruling 1 answer 5; left, with its reason.
- The judge's own limits, stated in its comment (`scripts/conformance/migration-guards.ts:362`) and in `docs/features/screening-pipeline.md`: a trigger on a child table is not followed (an ad's AFTER UPDATE triggers are); two ads against each other are not ordered (a set-based `DELETE FROM listings WHERE seller_id = …` or `UPDATE listings … WHERE …` locks its ads in scan order); a function another function calls, or one a schedule runs, is judged as the SQL reaches it; a foreign key dropped by an ALTER TABLE leaves its table a child (the reader over-counts, never under-counts).
- The rule 30 / supervisor texts that count the scan in sevens: `docs/governance/claude-supervisor-instructions-v1.17.md:3` and `:220` (and the same lines of v1.18, v1.19) and `docs/governance/instructions-amendments.md:543`, `:557`, `:569`, `:584` — the supervisor's records, outside the paths the brief's `rg` names; left.

## 7. Allowlists and guards

- Allowlists: none changed. `git diff --name-only 557e97099 -- 'scripts/conformance/*allowlist*' scripts/doors docs/tracking` prints nothing (counts before → after: unchanged). The widened judge names no function on this tree, so no `lock-order` allowlist line exists (ruling 1 answer 5's "only if the judge names it").
- Guards: the widened `lockOrderOffenders` (a planted-writer self-test: MGR-29, red on the three planted shapes and on the Base's real migrations; green on this tree); the push judge (CF-ENVHOOK-10, -11, -12 over planted scratch repositories, and the two mutants); `PPF-1` (planted-proofs) judged the new scratch directories and now passes.
- Wiring (`scripts/conformance/wired.test.ts`): `migration-guards.ts` contains `adChildTablesOf(whole)` (the caller of the new reader); `refuse-env-print.ts` contains `judgeCommand(command, readPackageTurn(), readPushReview())` and the test file carries `CF-ENVHOOK-12`.

## 8. Strings

None: the brief's flag is `no-new-string`; `git diff --name-only 557e97099 -- src` prints nothing, so no key moved and `bun run i18n:usage` has no new map to commit (the `i18n-usage-map` job of `bun run checks` passed).

## 9. Migrations

```
supabase/migrations/20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql
50e2b96a91221df55ec08e4da5fa4002d15ecd5c401506db3dbe45e0b652e274  supabase/migrations/20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql
34948 supabase/migrations/20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql
the declared mark: 20261213100000
```

`bun run db:proof --fresh` on this final tree (the command as its output file's start records it), its LAST line (the second, production-shaped pass; the log under `~/.cache/ethio-db-proof/` was not opened):

```
db:proof PASS (production-shaped) — applied 674/674, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (147 write doors), CLI 2.120.0, cold, 97 s
```

The apply pairing line (the same as the stop's; the supervisor applied the file on ethio-staging whole and read it back, ruling 1 "APPLIED"):

```
apply 894a597d → expect mark 20261213100000
```

The file's size is above rule 30's 25 KB; the supervisor ruled to keep it as one file (ruling 1 answer 2).

## 10. Departures

1. **`screening_record` and the brief's mechanism** (ruling 1 answer 4, which says to name it here): the brief says `screening_record` "moves the ad through `screening_route_core`". It does not: `screening_route_core` only decides and writes nothing. `screening_record` reaches the ad's row through the verdict INSERT's foreign key, which takes a key share on it. The fix is the same: the ad's row first.
2. **No shared core**: the brief's DECIDE-AND-NAME offered "the shared core the order is set in"; the census found no single core all three writers call (the record door and the two photo doors share none), so each of the three redeclared functions takes the ad's row itself, in one migration file (ruling 1 answer 2).
3. **Premise (2) not run**, and STEP 4's browser runs against ethio-staging instead of a local seeded stack (ruling 1 answer 1); section 12.
4. **Files outside the brief's named paths**: `.cursor/hooks/answer.ts`, `hook-types.ts`, `judge.ts`, `refuse-env-print.ts` (item 4 needs the new rule name, its fixed message, the review argument and the entry's reader, "a list a census demands that this brief did not name", DECIDE-AND-NAME); `scripts/conformance/e2e-branches.test.ts` (its header said the rule sentence was the rules turn's to add) and `docs/features/e2e-harness.md:858` (the same statement); `docs/features/executor.md` and `docs/features/ci-guards.md` (the standing allowance).
5. **The first half of the judge widened**: `FOR NO KEY UPDATE` of a table of the order is now a lock the order reads (it read `FOR UPDATE` and `UPDATE`); `FOR SHARE` and `FOR KEY SHARE` of one hold the ad for the second half only. The tree's own migrations stay clean under it (section 4).
6. **A test changed in shape**: CF-ENVHOOK-5b (section 5). `judgeCommand`'s third parameter defaults to a review that always stands, so every other test family of the hook keeps its meaning; only the entry and the tests of the push pass a real one.
7. **The report is committed before the push** (see section 13, finding 3): the hook reads the line from a committed report, so the report's header and this line are written and committed alone before the single push, and the CI section is completed after CI as rule 00 step 10 says. The task's own text says the same ("the self-review line names the tree id the new hook reads").
8. **origin/dev moved during the task**: section 13, finding 6; I did not merge or rebase.
9. **Rulings in the turn**: ruling 1 (the staging apply and "continue"; answers 1 to 7), all followed as written.

## 11. CI

The first six lines of the root `ci-status.md` today (dev's newest completed run, `git show origin/ci-evidence:docs/tracking/ci-status.md | head -6` after `git fetch origin ci-evidence`), and the commit it names against the commit I am judging (the two-step read: the conclusion, then the commit):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `35b99753ccb29970a9f9b3d1af287ea133e2590a` (short `35b9975`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-13T09:31:28Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49091323495
```

The Base's own run, found in `ci-evidence`'s history (the first six lines of the root `ci-status.md` at the time it named the Base; its failed log was read by me, kept in scratch):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `557e970995a14b82bf7f116594e0e7bd0817e76f` (short `557e970`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-13T07:41:07Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49081256027
```

That run's red is INC-1599, this task's item 1 (the three gating failures and the staging verdict job). Dev's newest run (above) completed on a later commit, with the conclusion it shows; one green run does not prove a flaky class absent (section 12).

This pull request's branch before the push, `git show origin/ci-evidence:docs/tracking/branches/cursor/stage2-b14/ci-status.md | head -6` (the run of the stop commit on the draft pull request: lanes skipped, as drafts skip them):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `743d86de723577e8f64ef0d91a13bdd03a8a9247` (short `743d86d`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-13T08:56:22Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49088756261
- Lanes: skipped: draft pull request

```

The red of the earlier turns I fixed first: none named at the start apart from item 1 itself. This pull request's run on the pushed head `c86337a4b` (the report-only commit over the last code commit `6deaa4c`; the tree is the same), `git show origin/ci-evidence:docs/tracking/branches/cursor/stage2-b14/ci-status.md | head -7`, the conclusion first and the commit second (the commit equals the head I pushed):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `c86337a4b1a6c09c988cda468f415b28d17dd312` (short `c86337a`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-13T10:40:45Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49097880004
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-58c019bdd3bb… (0 read)
```

`git show origin/ci-evidence:docs/tracking/branches/cursor/stage2-b14/e2e-last-failure.md | head -6`:

```
# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49097880004 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49097880004
- Commit: `e749c24659a2d2e2b742feef54bbede8f519724b`
```

`gh pr checks 214` (once, after the watch ended; output file `pr-checks-final.out`): 45 pass, 0 fail, 0 pending, 2 skipping (Lovable branch guard (DEC-413); Promote to main (fast-forward on green); rule 40: promote runs only on dev). Reds on this pull request's runs: none; nothing was re-run. The ledger line this run wrote (the run's id, in `flake-ledger.md`; a pass on retry is never my proof):

```
- 2026-12-13 · `desktop-1280` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself · source `shard 3` · run https://github.com/tesfayekb/ethio-marketplace/actions/runs/49097880004 · commit `e749c24659a2d2e2b742feef54bbede8
```

PR-23, PR-25, MLA-15, LG-16 and LG-21 have no line from this run: each passed on its first attempt in its lane. `e2e-last-failure.md` names a different commit than `ci-status.md` (see the two blocks); I did not investigate the difference, and it reads "last E2E run … passed". Reds of my own local runs: the first `bun run checks` (two PPF-1 FAILs, class (e), mine; fixed in `6deaa4c3b`).

## 12. Limits

- **Premise (2), the local seeded stack, NOT RUN.** `bun run e2e:local` reaches ethio-staging with the three `E2E_SUPABASE_*` names (set here; their values were never printed or read). The lane seed's three switches are off there, so the deadlock cannot occur on that target, and the only other stack on this computer is `bun run db:proof`'s, whose keys rule 50 forbids me to read; I did not look for another way. PR-23 was therefore not run before the fix with its output kept. CI's lanes, which carry the lane seed, are the proof that the deadlock is gone; one green run does not prove a flaky class absent.
- The three owed spec files were run against ethio-staging after the fix (section 5); they prove nothing about the deadlock itself.
- **Logs read and not read.** Read: the Base's run's failed log (section 11); `ci-evidence`'s root and branch `ci-status.md`, `e2e-last-failure.md`, `guards-last-failure.md`, `local-backend-proof.md`, `flake-ledger.md` (copies in scratch). Not read by me: the three runs the brief cites for the deadlock's earlier appearances; `bun run db:proof`'s own logs under `~/.cache/ethio-db-proof/` (rule 50). The run of this pull request on the pushed head: its `ci-status.md`, `e2e-last-failure.md`, `gh pr checks 214` and its ledger line (section 11); its job logs were not opened (nothing failed).
- The order between two sessions has no unit test: a `DO` block holds one session. It rests on the widened judge (text) and CI's lanes (MAJOR, section 13).
- The push judge proves that a line of the right form and tree is written in the report, not that a review happened: it is a gate on the step, not a witness of its content. It reads HEAD's branch and tree, not the ref the command names (a lane pushes only its own branch).
- The judge's own limits (section 6).
- NOT RUN in `bun run checks`: 28, each named with its reason in section 5.

## 13. Findings

1. **INC-1602, `feed_reindex_sweep`** (`supabase/migrations/20261009052418_8f39bc0a-40c5-4c4a-b699-d99a4c333a3c.sql:423-446`, then `:43-47`): the queue rows are locked before the ad; no cycle found. By ruling 1 answer 5 it is not this task's: it joins the before-launch list (card A6). Its text is in section 14.
2. **The judge's limits** (section 6): two ads against each other are not ordered; a trigger on a child table is not followed. Two overlapping set-based writers (a `DELETE FROM listings WHERE seller_id = …` against another) are not ordered by this fix or its judge. MAJOR if one ever pairs; none found in the census.
3. **Rule 00's step order against the push judge** (`.cursor/rules/00-protocol.mdc:129-140`): step 8 runs the self-review before the push, step 9 pushes, step 10 writes the report "while CI runs". The hook now refuses the push unless a committed report holds the review's line. So the report's header (and a line) must be written and committed alone before the push; rule 00 and its stop-report template (`§Stopping before the end`) do not say it, and rule 80 (`.cursor/rules/80-review.mdc:63`) and rule 30 now do. Rule 00 is outside my scope (A1, rule 50): raised for the supervisor.
4. **The push judge reads HEAD's lane, not the pushed ref** (`.cursor/hooks/judge-git.ts`, `readPushReview`): a command naming another `cursor/…` ref while another lane's branch is checked out is judged by HEAD's report. Rule 00 permits one branch per lane; raised.
5. **Flake ledger** (`git show origin/ci-evidence:docs/tracking/flake-ledger.md`, read whole; counts from the 2026-12-07 to 2026-12-13 lines): PR-23 has 4 lines and OFF-1 has 3, both three or more in seven days, with no flake incident for either (INC-511 is another PR-23 defect, dated 2026-10-09; OFF-1's "INC-1286" is its feature's id). PR-44, LG-16 and MLA-15 have 2 each, LG-21 has 1. This pull request's own run (section 11) added one more OFF-1 line (desktop-1280, a pass on retry), so OFF-1 now has 4 in seven days. By rule 40 the first two are a finding; I did not classify their causes.
6. **origin/dev moved during the task** (rule 00 §Git: finish, push, say so): `git rev-parse origin/dev` and `git diff --name-only 557e97099 origin/dev`:

```
35b99753ccb29970a9f9b3d1af287ea133e2590a
e2e/admin-services.spec.ts
scripts/conformance/ai-features-shipped-off.test.ts
scripts/conformance/ai-features-shipped-off.ts
scripts/conformance/e2e-helpers.test.ts
scripts/conformance/notice-events-allowlist.txt
scripts/conformance/notice-events.test.ts
src/features/notices/notice-words.census.test.ts
src/features/notices/notice-words.test.ts
src/features/notices/notice-words.ts
src/lib/notice-events.ts
```

None of those files is in my diff. Two of them, `scripts/conformance/notice-events.test.ts` and `scripts/conformance/e2e-helpers.test.ts`, are guards the brief names ("a fix that changes a writer of it runs both"); I ran them on my tree, at the Base's version, not dev's new one; the supervisor rules (the merge, or a re-land).
7. **The supervisor's texts that speak of the scan in sevens** (section 6): not moved.
8. **The scratch-lane helper of item 4 was read by PPF-1 as unremoved planted files**: the touched file's own tests do not include the planted-proofs census, so only the laws step of `bun run checks` caught it (section 5). Fixed at its root; a test file that writes files is run together with `scripts/conformance/planted-proofs.test.ts`.

The self-review (rule 80), over `git diff 557e97099..6deaa4c`, by heading: 1 SCOPE — Departure 4, nothing else outside the brief or the standing allowance (section 2). 2 BEHAVIOUR CONTRACT — section 3: the three doors differ by the added lock lines only; the judge's first half widened (Departure 5); the push judge refuses one more case, the brief's change. 3 BANNED PATTERNS — none: a grep of the added lines of `*.ts` for `any`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, a non-null `!`, `?? 'ET'`, `.only(`, `waitForTimeout` and `catch` printed nothing. 4 ONE MECHANISM — the judge and the push judge were extended by a parameter and a rule name, no second copy; siblings in section 6; the new reader has its caller named in `wired.test.ts`. 5 TESTS — section 5; MAJOR 1: the order between two sessions has no unit test. 6 MIGRATIONS — reviewed whole at the stop; MINOR 3: the file is above 25 KB (ruling 1 answer 2). 7 DOCS AND RECORDS — `docs/features/screening-pipeline.md`, `executor.md`, `ci-guards.md`, `e2e-harness.md` updated; the records are in section 14; no allowlist line; no deletion. 8 SECURITY — nothing here words an exploit; the push judge reads a committed report as data through one strict regex and runs `git` without a shell. Findings: 2 MAJOR (the two-session order has no test; premise (2) not run, so only CI's lanes prove the deadlock's end), 3 MINOR (Departures 4 and 5; the file's size).

## 14. Records

DEC — none this turn.

INC — INC-1599: the INC's later word: FIXED in cursor-stage2-b14 (commits `ba1304be4` and `76ad37244`). INC-1509: FIXED in cursor-stage2-b14 (commit `bc7cf2f46`). INC-1513: FIXED in cursor-stage2-b14 (commits `a40feb644`, `6deaa4c3b`). INC-1533: FIXED in cursor-stage2-b14 (commit `f8d7337ef`). INC-1512: its rule sentence landed in cursor-stage2-b14 (commit `63e5f5f08`).

INC — INC-1602, text word for word from ruling 1, item 5: "Your finding on `feed_reindex_sweep` is INC-1602 (the queue rows before the ad, no cycle found because every queue writer uses `ON CONFLICT DO NOTHING`). It is not this task's: it joins the before-launch list (card A6). If the widened `lockOrderOffenders` names it, it takes one allowlist line in the judge's own allowlist form, reason "INC-1602: queue rows locked SKIP LOCKED before the ad; every queue writer inserts ON CONFLICT DO NOTHING, so no cycle", until INC-1602." (The widened judge does not name it; no allowlist line was written. Location: `supabase/migrations/20261009052418_8f39bc0a-40c5-4c4a-b699-d99a4c333a3c.sql:423-446`, then `feed_index_refresh` `:43-47`.)

register row — THE LOCK ORDER (amended): `LOCK_ORDER` (`scripts/conformance/migration-guards.ts`: listings, screening_appeals, screening_jobs, held equal to `LOCK_TABLE` by MGR-22) and its judge `lockOrderOffenders`; now also the second half of the order: whoever writes a row of one of an ad's child tables (any table with a foreign key to `listings` and any table keyed by one of those, derived by `adChildTablesOf` in `scripts/conformance/migration-reader.ts`: 20 on the tree) takes the ad's row first (`FOR NO KEY UPDATE`), the ad's row counting for an `UPDATE`, a `DELETE`, a `FOR UPDATE` / `FOR SHARE` / `FOR KEY SHARE`, or an INSERT into a direct child (its foreign key's key share); judged for roots (a function no other function calls and no trigger function). Tests MGR-17, MGR-22 to MGR-24, MGR-29 to MGR-31; its caller named in `wired.test.ts`. Limits: a trigger on a child table is not followed; two ads against each other are not ordered; a function another function calls or a schedule runs is judged as the SQL reaches it; a foreign key dropped by an ALTER TABLE leaves its table a child.

register row — THE PUSH JUDGE (amended): `.cursor/hooks/judge-git.ts` — a push of the lane's own `cursor/…` branch, unforced, passes only when the task's report (`<stem>.report.md`, or the newest `<stem>.stop-<n>.md`) at HEAD holds a line `Review: READY · <n> BLOCKER · <n> MAJOR · <n> MINOR · on <sha> · tree <id>` whose `<id>` is the tree of the last commit that changes more than `docs/governance/reports/**` (a push needs the report's self-review of the tree); else the rule `push-unreviewed`. Tests CF-ENVHOOK-10, -11, -12 beside the hook's own; rule 80 names the line's form.

changelog — Stage 2 b14: one lock order for an ad's rows (INC-1599); Cursor's rules turn (INC-1509, INC-1512, INC-1513, INC-1533)

roadmap — Stage 2, b14 (the lock order and the rules turn): done; Stage 2's Cursor work is complete; the e-mail sender moves to the messaging and notifications stage

roadmap — the line "Cursor's next rules turn: INC-1509, INC-1513, INC-1533" ticked

slip — none.

The operator's step: after the merge, the production apply of the one migration file, `apply 894a597d → expect mark 20261213100000`.
