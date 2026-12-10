# Cursor lane CTOOLS: the operator's one-click apply — report

Base: cd08e1968 · Final commit: 1f2dc822d (the last code commit) · Brief: docs/governance/briefs/cursor-ctools.md (sha256 c9ce15aed927558ecb2da4b8c589784cf646da53bff06b0de1170e78d1929214)
Review: READY · 0 BLOCKER · 0 MAJOR · 6 MINOR · on 1f2dc82

Pull request: https://github.com/tesfayekb/ethio-marketplace/pull/194 (opened ready for review, never a draft). Branch `cursor/ctools`, from `origin/dev` at cd08e1968 (`git rev-parse --short=9 HEAD` answered cd08e1968).

## 1. Done / not done, by part and step

- STEP 0 — done. `git fetch origin dev main ci-evidence`; `git status --short` empty (the checkout stood on another lane's branch, `cursor/stage2-b7`, with nothing uncommitted); `git switch -c cursor/ctools origin/dev`. The brief is saved by scripted copy (`cp` from the carrier, then `cmp` identical) at `docs/governance/briefs/cursor-ctools.md`, sha256 `c9ce15aed927558ecb2da4b8c589784cf646da53bff06b0de1170e78d1929214`, equal to the carrier's; it holds the line `Base: dev cd08e1968`. Roadmap line 3 names it (the new brief in front, the old line after `Previous:`, as `cursor-stage2-b7: task saved` did; hunk `@@ -3 +3 @@`; `bunx prettier --check roadmap.md` clean). `scripts/conformance/briefs-allowlist.txt` holds comment lines only (0 non-comment lines at the base), so no line was keyed to another brief and none was removed. `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-ctools.md` printed `[check-go] no finding`. Commit `24f199e73` `cursor-ctools: task saved`.
- STEP 1 — done: §4.
- STEP 2, Part A — done. The package's `shasum -a 256 -c expected.txt` read OK on all ten lines; the nine files were copied by script to the paths of the brief; each copied path's sha256 equalled its `expected.txt` line (nine OK) BEFORE any edit. The tests the brief names, run on the copy: `Test Files 8 passed (8) · Tests 47 passed (47)`. Commit `ebac458b3` `cursor-ctools part A: the apply workflow and one mark reader` (it carries Departure 1). A second commit, `1f2dc822d` `cursor-ctools part A: every psql call at terse verbosity`, carries Departure 2.
- STEP 3 — NOT RUN on this computer, as ruled: no `actionlint` is installed (darwin/arm64) and the pinned build is `actionlint_1.7.7_linux_amd64`. The ruling's proof: `shasum -a 256 .github/workflows/apply-migrations.yml` = `8fbcdd9772ac8e825a1c9650d7a59efe399aff5d06c2f4b37e49f29461754cf1`, the prototype's (the same value from `git show HEAD:.github/workflows/apply-migrations.yml | shasum -a 256`). CI's pinned actionlint 1.7.7 lints the workflow on the pull request: the step `Workflow lint (actionlint, pinned)` of the job `Build, typecheck, lint` reads `success` on the run of `1f2dc822d` (`gh run view 48627358307 --json jobs`), beside `Typecheck`, `Format check` and `Lint` (§11).
- STEP 4 — done, §5. Self-review done; its last line is at the top.
- STEP 5 — one push (`git push -u origin cursor/ctools`), pull request 194 opened with `gh pr create --base dev --head cursor/ctools` as ready for review.
- STEP 6 — this report.

## 2. Files changed  (verbatim `git diff --name-only cd08e1968` at the last code commit `1f2dc822d`; the report file itself arrives by the report commit)

```
.cursor/rules/30-migrations.mdc
.github/workflows/apply-migrations.yml
docs/governance/briefs/cursor-ctools.md
docs/governance/migrations.md
roadmap.md
scripts/ci/apply-migrations.test.ts
scripts/ci/apply-migrations.ts
scripts/conformance/non-null-allowlist.txt
scripts/e2e-migration-preflight.ts
scripts/lib/migration-mark.test.ts
scripts/lib/migration-mark.ts
```

New files, proven by `git ls-files`: `.github/workflows/apply-migrations.yml`, `docs/governance/briefs/cursor-ctools.md`, `scripts/ci/apply-migrations.test.ts`, `scripts/ci/apply-migrations.ts`, `scripts/lib/migration-mark.test.ts`, `scripts/lib/migration-mark.ts` (all six listed). `git diff --stat cd08e1968`: 11 files changed, 947 insertions, 8 deletions; no deletion (`--diff-filter=D`: 0), no `package.json`, lockfile, `.env`, `.claude/`, `CLAUDE.md`, `AGENTS.md` or `supabase/` path (grep: none; `git diff --name-only cd08e1968 -- supabase`: 0). Every path is in SCOPE or the standing allowance (the brief, roadmap line 3).

## 3. Behaviour contract — answer tables before → after

The preflight is the one touched function; everything else is new behaviour with no "before".

| Function | At cd08e1968 | Now |
| --- | --- | --- |
| `declaredMark(filename)` (`scripts/e2e-migration-preflight.ts` :79, exported, same module and signature) | `healedMark(` the newest `migration_marks[^;]*?'(\d{14})'` literal of the file, else `versionOf(filename)` `)` | `healedMark(ownMarkOf(sql, filename))` — `ownMarkOf` (`scripts/lib/migration-mark.ts`) is the same regex, the same `.sort()` and last element, else `stampOf(filename)` |
| `versionOf(filename)` (:67, not exported) | `filename.split("_")[0] ?? ""` | `stampOf(filename)`, whose body is that same expression |

Proof that the answers are equal, beyond the unit tests: a scratch script (`/tmp/ethio-scratch/cursor-ctools/equiv.ts`, outside the repository, read-only) wrote the base's two bodies out exactly and compared them with the shared reader over every migration file and every healer fixture. Its output: `files compared: 663 (declare a mark: 628, fall back to the stamp: 35)` and `files where the old and the new answer differ: 0` (663 = 653 files of `supabase/migrations` + 10 of `scripts/fixtures/migration-healer/*`).

New behaviour (no before) — `plan` (no secret) refuses, in this order, and writes no file for any of them: a target other than `ethio-staging` / `ethio-prod`; a commit that is not 40 lower-case hex digits; a commit not in the history; (`ethio-prod`) a commit not an ancestor of dev's head; an entry that is not `<sha256>:<file name>` of `supabase/migrations`; more than 20 entries; a file named twice; names out of ascending order; a file absent at the commit; a sha256 that differs; a mark that does not rise. `apply` (the environment's `DATABASE_URL`) per file, in order: mark already present → `skipped (already applied)`; else one `psql -v VERBOSITY=terse -X -q -v ON_ERROR_STOP=1 --single-transaction -f <file>`, then a read-back of the mark → `applied, mark read back`; a failed file → `FAILED: <redacted tail>`, every later file `not run (an earlier file failed)`; the job summary holds one row per file (sha256, mark, mark before, result). Each is a case of CF-APM-2 or CF-APM-3.

## 4. Censuses

**consumers** — `rg -n "migration_marks\[\^;\]|declaredMark|ownMarkOf" scripts e2e src` at cd08e1968:

```
scripts/e2e-migration-preflight.ts:78:export function declaredMark(filename: string): string {
scripts/e2e-migration-preflight.ts:80:  const marks = [...sql.matchAll(/migration_marks[^;]*?'(\d{14})'/gi)].map((m) => m[1]!);
scripts/e2e-migration-preflight.ts:139:  const marks = new Set<string>([declaredMark(filename)]);
scripts/e2e-migration-preflight.ts:562:          .map((f) => `${versionOf(f)}→${declaredMark(f)}`)
scripts/e2e-migration-preflight.ts:631:      /insert\s+into\s+(?:public\.)?migration_marks[^;]*?'(\d{14})'/gi,
scripts/check-migrations.sh:553:  best=$(tr '\n' ' ' < "$file" | grep -oE "migration_marks[^;]*'[0-9]{14}'" \
```

`git grep -n -F "migration_marks[^;]" -- scripts e2e src` answers exactly the brief's three: `scripts/check-migrations.sh:553`, `scripts/e2e-migration-preflight.ts:80`, `scripts/e2e-migration-preflight.ts:631`. Marked: `:78`/`:80` (`declaredMark`) — moved here (onto `ownMarkOf`); `:139` and `:562` callers of `declaredMark` — uses it unchanged (same name, module, signature); `:631` (`literalMarks`) — left, another question (every inserted literal of a fixture file, not a file's declared mark); `scripts/check-migrations.sh:553` — left (a second language's reader, as the brief says); the new `scripts/ci/apply-migrations.ts` — uses the shared reader.

**definition** — a reader of a declared mark is any code taking the newest 14-digit literal of a file's `migration_marks` statements, whatever its name. `rg -l migration_marks scripts e2e src | wc -l` answers 22 files; read one by one, the readers are the three above and ONE THE BRIEF'S GREP DID NOT NAME: `scripts/ci/migration-time.ts` :29/:32 — `stampOf(name, text)` takes the LAST `migration_marks (version) VALUES ('<14 digits>')` line of a file, else the file name's version; it serves `bun run db:proof`'s per-file timing (INC-1523); `stampOf` is imported by `scripts/conformance/migration-guards.ts` :4 and `scripts/conformance/db-proof.test.ts` :10 (and `FLOOR_STAMP` by `scripts/conformance/migration-guards.test.ts` :8). Marked: **left** — out of SCOPE, it does not import `declaredMark`, nothing it does is changed; it is also a different reading (the last line, not the newest literal) under a name the new shared module reuses with another signature (`stampOf(filename)`). See §6, §13. (The other hits are test fixtures that WRITE a mark — `migration-guards.test.ts:531`, `db-proof.test.ts:674` — the permission register line `scripts/doors/permission-register.txt:70`, the generated `src/integrations/supabase/types.ts`, an old CI log fixture, and the healer fixtures: not readers.) I read this unanticipated hit as the item the brief's `definition` exists to catch ("whatever its name"; dispositions `uses | moved here | left`), not as a STOP: it changes nothing I build.

**tests** — each consumer's own tests exist and ran: `scripts/e2e-migration-preflight.test.ts`, `scripts/ci/apply-migrations.test.ts` (new), `scripts/lib/migration-mark.test.ts` (new); the workflow guards that read every workflow: `scripts/conformance/ci-deadlines.test.ts`, `secret-args.test.ts`, `event-base.test.ts`, `wired.test.ts` (all in the Step 2 run, 8 files, 47 tests, passed).

**lists** — `wiredDomain` (`scripts/conformance/wired.test.ts` :22): it admits `check-*`, `*.sh`, `scripts/conformance/*` and a top-level `scripts/*.ts` that exports `check`/`inspect`; `scripts/ci/apply-migrations.ts` is in none of those forms, so the list gained no line, and the script is named by the workflow's step (`bun scripts/ci/apply-migrations.ts plan|apply`). The non-null allowlist: the preflight's line lowered from (10) to (8), never raised. The register: one new row, §14. Test ids: `rg -n "CF-APM" scripts src e2e` answered no hit at the base (CF-APM-1 to CF-APM-5 free); `scripts/test-ids.test.ts` passed with them.

**old-file-readers** — `rg -n "declaredMark|versionOf" scripts e2e src` at cd08e1968: `scripts/e2e-migration-preflight.ts` :66 `versionOf` (def), :78 `declaredMark` (def), :81, :139, :150 (`marks.add(versionOf(filename))`), :562; `e2e/screening-pipeline.spec.ts` (1960 and 11 uses) and `e2e/screening-readings.spec.ts` (334, 354, 372) each define their OWN local `versionOf` (a policy version of a market, unrelated). The export `declaredMark` keeps its name and answer.

**second-readers**: not applicable — no export moves; `declaredMark` keeps its module and signature. **chunk-graph**: not applicable — nothing under `src/` changes. **environments**: not applicable — no build option changes. **first-download**: not applicable — nothing under `src/` changes (`bundle-budget` in `bun run checks`: PASS, `0 NEAR`). **callee-codes**: not applicable — no door changes. **whole-app-calls**: not applicable — no shared hook, component or app helper changes. **gate-reach**: not applicable — no gate is added. **user-cases**: not applicable — SCOPE names no route or component under `src/`. **permission-owner**: not applicable — no door is added or moved. **seeded-gates**: none — this lane runs no browser test.

**mechanisms** — `scripts/db-proof.sh` (the local apply on Docker), the staging preflight (`scripts/e2e-migration-preflight.ts`, marks over REST with the service key), the supervisor's connector (DEC-344); none applies to a hosted database from GitHub. Read in the tree: `rg -n -i "psql|DATABASE_URL|db push|supabase db|apply.*migration" .github/workflows` answers only `local-backend-proof.yml`, whose every `psql` is a `docker exec` into the throwaway local stack.

**premises**:
- The runner `ubuntu-24.04` carries a psql client — the published line I read (`raw.githubusercontent.com/actions/runner-images/main/images/ubuntu/Ubuntu2404-Readme.md`, Image Version 20261129.29.1, section Databases): `PostgreSQL 16.16` (with "PostgreSQL service is disabled by default"). The list names the PostgreSQL install, not `psql` by name; the proof is the first line of the plan step's `run:` (`psql --version`) on the real run. OPEN until that run.
- Supabase's session pooler is reached over IPv4 and the direct address is not — OPEN, as the brief says: nothing in the repository reads it; I did not fetch it; the operator's setup names the pooler's address.
- No migration file holds its own BEGIN/COMMIT or a CONCURRENTLY index — `rg -l "^\s*(BEGIN|COMMIT)\s*;" supabase/migrations` printed nothing (exit 1); `rg -l -i "CREATE\s+(UNIQUE\s+)?INDEX\s+CONCURRENTLY" supabase/migrations` printed nothing (exit 1); 653 files in the folder.

**findings** — §13. **queued** — lane CTOOLS item 1 is this lane; its item 2 (Cursor's cloud environment) is held for the operator's word and is not built. The supervisor's lanes record is not in this repository; I know item 1 and item 2 from the brief's text only.

## 5. Tests

- Ids added: CF-APM-1 (2 tests), CF-APM-2 (2), CF-APM-3 (1), CF-APM-4 (1) in `scripts/ci/apply-migrations.test.ts`; CF-APM-5 (1) in `scripts/lib/migration-mark.test.ts`. No existing test changed shape; `scripts/e2e-migration-preflight.test.ts` ran unchanged and green.
- Step 2's run (the copy of the prototype): `Test Files 8 passed (8) · Tests 47 passed (47)`.
- A control for CF-APM-1 on the real file (the brief: a planted breach that passes is a STOP): a second trigger (`push: branches: [dev]`) written into `.github/workflows/apply-migrations.yml` made `CF-APM-1 … holds` fail with `triggers: push,workflow_dispatch`; the file was restored from the package and its sha256 re-read equal to the prototype's, and the suite passed again. The test's own eight in-memory plants (second trigger, write permission, owner clause gone, fixed environment, cancelled run, kept credential, an input inside a `run:` line, a second secret) each assert `text.includes(from)` and a finding.
- Red-first for the one defect this lane fixed (Departure 2, INC-1578): the new assertions in CF-APM-3 failed against the script before the change — `AssertionError: ARGS -X -A -t -v ON_ERROR_STOP=1 -c select 1 from public.migration_marks where version = '20261210110000': expected … to contain '-v VERBOSITY=terse'` — then passed with it: `Tests 7 passed (7)` for the two lane files, five runs in a row (the password is now drawn at run time, so every run is a fresh draw).
- `bun run typecheck`: PASS (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`, no output), on the tree of `ebac458b3` and again after `1f2dc822d`. `bun run lint`: PASS (`eslint . --max-warnings 0`), both times.
- `bunx vitest run scripts --maxWorkers=2`: `Test Files 197 passed (197) · Tests 1167 passed | 1 skipped (1168)` on the tree of `ebac458b3`, and the identical totals after `1f2dc822d`. The skip is not this lane's: outside planted fixture strings the only skip construct in `scripts/**/*.test.ts` is `it.skipIf(gitShimmed)` at `scripts/shell-guards.test.ts:106` (I did not run the base to count its skips).
- `bun run checks` (the pre-push gate, once, whole), run on the tree of `ebac458b3`: `checks (fast): 27 PASS · 0 FAIL · 841s`; last line, pasted: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 917s`. Every NOT RUN, grouped by reason (count — reason; they sum to 28): 6 e2e — merges the browser lanes' artifacts from GitHub; 4 promote — only CI promotes (DEC-020); 4 e2e-preflight (its install and cache steps included) — compares migrations with ethio-staging through credentials the script never holds; 2 dependency-audit (its install step included) — the advisory service is not reachable from the sandbox; 3 GitHub-only Actions API steps — scope ×2 and lovable-guard-ran ×1; 2 semgrep — the SARIF upload and its warning step, GitHub only; 1 secrets-scan — pinned `gitleaks_8.24.3_linux_x64.tar.gz`, this machine darwin/arm64; 1 build-and-check › Workflow lint (actionlint, pinned) — `actionlint_1.7.7_linux_amd64.tar.gz`, this machine darwin/arm64; 5 Install dependencies (build-and-check, component-tests, changed-tests, i18n-usage-map, bundle-budget) — the sandbox's dependencies are already installed. The commit `1f2dc822d` followed the gate as a review fix, so it ran the checks it can affect (typecheck, lint, its two test files, the laws) and not the gate again (rule 00 step 8). A first background start of `bun run checks` was killed when its wrapper shell ended and printed only its header; it was started again and the figures here are the second run's.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-ctools.md --at cd08e1968` printed: `[check-go] at cd08e1968cfb405061e8861a905e02b36ecd31c5 (--at cd08e1968): … [check-go] no finding`.
- E2E count lines, `[ssr-error]` counts, the J-audit line: none — the lane changes no browser test and no `e2e/**` file; nothing was run in a browser.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "migration_marks\[\^;\]|declaredMark|ownMarkOf"`, `rg -n -l "migration_marks"`, `rg -n "declaredMark|versionOf"` over `scripts e2e src`; `rg -n "stampOf" scripts`.
- `scripts/check-migrations.sh:553` — a shell reader of the newest literal (the brief's LEFT; for a later lane).
- `scripts/ci/migration-time.ts:29-34` — `stampOf(name, text)`, a reader of a file's mark that takes the LAST `migration_marks (version) VALUES` line (not the newest literal) and shares its name with the new `stampOf(filename)` of `scripts/lib/migration-mark.ts` (a different signature and reading). Not in the brief's census and out of SCOPE: left, reported; a later lane may point it at the shared reader or rename one of the two.
- `scripts/e2e-migration-preflight.ts:630` (was :631) — `literalMarks`, the healer self-test's read of every inserted literal; another question (the brief).
- No second reader was added by this lane: `scripts/ci/apply-migrations.ts` imports `ownMarkOf`.

## 7. Allowlists and guards

- `scripts/conformance/non-null-allowlist.txt`: the line `scripts/e2e-migration-preflight.ts (10) | …` is now `(8)`; the file has the same number of lines (one changed); the two assertions removed are the `m[1]!` and `marks.sort()[marks.length - 1]!` of `declaredMark`. Read by `scripts/conformance/non-null.test.ts`, which passed. No line raised.
- `scripts/conformance/briefs-allowlist.txt`: 0 lines before → 0 after (comment lines only, unchanged).
- No new allowlist line, no census through `kit.ts` (the brief: "no allowlist").
- Guards run, their self-tests included: CF-APM-1 to CF-APM-5 (above); `bun run checks`' own self-tests (door guard, outbound-calls, shell-pipes, promote-needs-every-job, allowances, e2e selector, root routes) PASS; `ci-deadlines`, `secret-args`, `event-base`, `wired`, `briefs` (CF-BRIEF-1…29 on the brief and line 3) inside the laws run PASS.

## 8. Strings

None. Flag `no-new-string`; nothing under `src/` changed and no `t(` key was touched, so `bun run i18n:usage` was not needed (the gate's `i18n-usage-map › The build's map equals a fresh generation` PASS).

## 9. Migrations

None. Flag `no-migration`; `git diff --name-only cd08e1968 -- supabase` printed nothing. The lane writes the way a migration is applied, not a migration; no apply pairing line, no `db:proof` (nothing under `supabase/` changed and no database was started or reached: the tests use a stand-in `psql` script in a temporary directory and `.invalid` host names).

## 10. Departures

1. **The test's password is drawn at run time** (`scripts/ci/apply-migrations.test.ts`, `const PASSWORD = \`pw-${randomBytes(12).toString("hex")}\``, with `randomBytes` added to the `node:crypto` import), in place of the prototype's `"s3cret-Pw-planted"`. Law: rule 50 — "a test that needs a fake secret makes it at run time …, never a secret-shaped literal." The brief: "a defect the build finds in the prototype is fixed at its cause and named under Departures." Done in commit `ebac458b3`, AFTER the nine copies were verified against `expected.txt`. File sha256: prototype `820b1c6e3018ea7aa46ea5c62f138d25dd4c6ced439f868b683a8b4bce75b812`; with this change `a0355799159dd474917a46ddeeb6d3df1baeef3ed975602c49e9d790be80edc4`.
2. **Every psql call runs at terse verbosity** (INC-1578), by the operator's answer of this turn to my question (his option A, the wording "put `-v VERBOSITY=terse` in psqlOf, so every psql call carries it (the file apply and both mark reads alike) … The test asserts that every call recorded in calls.log carries `VERBOSITY=terse`"). `scripts/ci/apply-migrations.ts`: `psqlOf`, the one place psql is spawned, now runs `spawnSync(program, ["-v", "VERBOSITY=terse", ...args], …)`, with a comment and a line in the file's header. `scripts/ci/apply-migrations.test.ts`: the stand-in psql prints a `DETAIL` line carrying a planted row value unless started with `-v VERBOSITY=terse`; CF-APM-3 asserts every `ARGS` line of `calls.log` contains `-v VERBOSITY=terse` (and that there is at least one) and that the planted value is in neither the script's printed output nor the summary. Commit `1f2dc822d`. File sha256 now: `scripts/ci/apply-migrations.ts` `e86cca8eba230df1cabee6ec810076190027ac5c8ef047148e354f768122b0b7` (prototype `a492af559f0ce1800c2b7431cad9a3f639b6a1cf009ec974491218358c4bc63c`), `scripts/ci/apply-migrations.test.ts` `78be15d304d9185895499396590a458756844367d226e203e17449c3583cc42c` (prototype `820b1c6e3018ea7aa46ea5c62f138d25dd4c6ced439f868b683a8b4bce75b812`; Departure 1 gave it `a0355799…` in between). The workflow is unchanged: `8fbcdd9772ac8e825a1c9650d7a59efe399aff5d06c2f4b37e49f29461754cf1`.
3. **The two answers of the operator came through the chat's answer form, not as an attached ruling file with a stated sha256** (rule 00 §The task: a ruling is saved under `docs/governance/briefs/` by scripted copy and compared by sha256). I acted on them as his answers to my question and saved no file; the supervisor may issue them as a ruling. They were: (a) fix the failure text as in Departure 2; (b) Step 3 is NOT RUN with the workflow's sha256 as the proof, nothing installed.
4. **Step 3 not run** — as ruled in (b): §1 and §12.
5. **`stampOf` of `scripts/ci/migration-time.ts` read as "left"**, not a STOP — §4 `definition`, my reading, the operator may overrule it.
6. **DECIDE-AND-NAME**, all three kept as the prototype has them: the wording of a refusal line is `REFUSED: <reason>` (the job log prints `::error::REFUSED: …`, the summary `REFUSED: …`), the reasons are those named in CF-APM-2's table; the summary's columns are `# | File | sha256 | Mark | Before | Result` (the plan's: `# | File | sha256 | Mark`); `psql --version` is NOT its own step — it is the first line of the plan step's `run:` (so the step has two lines and the plan step holds no secret). Law for each: the brief's DECIDE-AND-NAME ("the wording of a refusal line the script prints; the order of the summary's columns; whether `psql --version` is its own step").
7. No other: no changed line outside the nine files' prototype text beyond Departures 1 and 2, no step skipped but Step 3, no test loosened.

## 11. CI

Base (dev), first six lines of the root `ci-status.md` read at the start (`git show origin/ci-evidence:docs/tracking/ci-status.md | head -6`):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `cd08e1968cfb405061e8861a905e02b36ecd31c5` (short `cd08e19`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-10T15:59:29Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48583624007
```

Two-step check: SUCCESS, and the commit is cd08e1968, the base itself: current. `e2e-last-failure.md`, `guards-last-failure.md` and `local-backend-proof.md` for the same commit: passed / no failure / `applied 659/659` on the smoke lane. No red of an earlier turn to fix.

This pull request's own run, on the last code commit `1f2dc822d` — `gh pr checks 194` (47 checks: 45 pass, 2 skipping, 0 fail), and `git show origin/ci-evidence:docs/tracking/branches/cursor/ctools/ci-status.md | head -6`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `1f2dc822d0f6978fe6681683833c72bf60b0249d` (short `1f2dc82`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-10T19:42:10Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48627358307
```

Two-step check: SUCCESS, and the commit is `1f2dc82`, my last code commit (the pull request's `headRefOid` is `1f2dc822d0f6978fe6681683833c72bf60b0249d` too): current. `branches/cursor/ctools/e2e-last-failure.md` reads `last E2E run 48627358307 passed` and names commit `5e251a107…`; that is the pull request's merge commit of the same run (`git log -1 --format='%h %P'` on the fetched `refs/pull/194/merge`: `5e251a107 cd08e1968… 1f2dc822d…`, parents dev's base and my head; `gh run view 48627358307`: `event pull_request`, `headSha 1f2dc822d…`, `conclusion success`), so the file judges the same run. (To read it I fetched `refs/pull/194/merge` into the remote-tracking ref `origin/pr-194-merge`; it is a read, the operator may remove the ref.)

```
pass     Analyze (actions)
pass     Analyze (javascript-typescript)
pass     Analyze (python)
pass     Browse-path guard (no RBAC seam on the marketplace path, with self-test)
pass     Build, typecheck, lint
pass     Changed test files, each alone
pass     CodeQL
pass     Component tests
pass     Dependency vulnerability audit (enforcing on high/critical)
pass     E2E (Playwright, ethio-staging)
pass     E2E lanes / Backend images (DEC-309)
pass     E2E lanes / Lane 1 … Lane 16 on temporary Supabase (sixteen lanes, each pass)
pass     E2E lanes / Lane email on temporary Supabase
pass     E2E lanes / Lane repeat on temporary Supabase
pass     E2E lanes / Lane smoke on temporary Supabase
pass     E2E lanes / Lane webkit on temporary Supabase
pass     E2E lanes / Summarize temporary backend lanes
pass     E2E preflight (migration parity, staging)
pass     First-paint bundle budget (gzipped ceiling)
pass     Gitleaks secrets scan
pass     Hardcoded string scan (enforcing)
pass     Import gate guard (with self-test)
pass     Listing-write seam guard (with self-test)
pass     Lovable branch guard ran (INC-1460)
pass     Marketplace weight guard (no heavy deps on the first-paint path)
pass     Migration linter (with self-test)
pass     Scope (docs-only push, DEC-365)
pass     Semgrep (enforcing on ERROR)
pass     Semgrep OSS
pass     i18n used-on map is fresh (U4i ②)
skipping Lovable branch guard (DEC-413)
skipping Promote to main (fast-forward on green)
```

The two skips: `Promote to main` runs only on `dev` (rule 40), and `Lovable branch guard (DEC-413)`, whose own judge `Lovable branch guard ran (INC-1460)` passed. The jobs this computer could not run, now judged in CI: `Build, typecheck, lint` (it holds the pinned actionlint 1.7.7 over every workflow, the new one included), `Gitleaks secrets scan`, `Dependency vulnerability audit`, `E2E preflight`, and every browser lane. Reds of this pull request's own runs: none, so no class, cause or fixing commit to give; no re-run of any kind. Reds of an earlier turn to fix: none.

## 12. Limits

- The workflow cannot run before the merge (a dispatch runs from dev's file), so its first real run is the operator's after his setup; CF-APM-1 to CF-APM-4 are the proof of its shape and its script until then. No database was reached; no secret was held, read or asked for by this lane.
- actionlint (Step 3): not run on this computer (no install; the pinned build is Linux x86-64). Proof offered: the workflow's sha256 equals the prototype's, which the supervisor's pre-send run linted with actionlint 1.7.7; and CI's pinned actionlint step passed on the pull request (§1, §11).
- gitleaks (`secrets-scan`), `dependency-audit`, `e2e-preflight`, the browser lanes and `promote` did not run locally (§5's NOT RUN list); CI is their judge. No browser test ran (none changed).
- The runner image's list names `PostgreSQL 16.16`, not `psql` by name; the `psql --version` line of the first real run is the proof. The IPv4 reach of Supabase's session pooler is not read anywhere in the repository and I did not verify it.
- I did not run `bunx vitest run scripts` on the base, so I cannot give the base's skip count.
- The Records' INC number (1578) was assigned by the operator's answer of this turn, not by me.

## 13. Findings

- `scripts/ci/migration-time.ts:32` — a fourth reader of a declared mark that the brief's census did not name; it takes the last `migration_marks` line, not the newest literal, and its exported `stampOf(name, text)` shares a name with the new `stampOf(filename)` (`scripts/lib/migration-mark.ts:8`). Out of SCOPE, left. A later lane should decide between pointing it at `ownMarkOf` and renaming one of the two.
- `scripts/check-migrations.sh:553` and `scripts/e2e-migration-preflight.ts:630` — the brief's own left readers (§6).
- `scripts/ci/apply-migrations.ts:201` — `JSON.parse(…) as Plan` casts the `plan.json` that the same job's plan step wrote; no outside input reaches it, so MINOR, but rule 10 prefers a shape guard to a cast.
- K3's form versus the brief's design: K3 names a `scripts/conformance` census through `kit.ts` with a caller in `wired.test.ts`; the brief puts the guard in `scripts/ci/apply-migrations.test.ts` and `scripts/lib/migration-mark.test.ts` (no allowlist, so no `kit.ts` census), and `wired.test.ts`'s domain does not include `scripts/ci/*.ts`, so no line there. The script's caller is the workflow's step. A mismatch of two documents, not a defect of the build; the supervisor may want K3 or the brief to say so.
- Documentation: rule 10 asks a structural change to update `docs/features/<name>.md`; no existing page of `docs/features/` covers a hosted apply (`executor.md`, `ci-guards.md` and `ci-local-backend.md` were read for the words), the brief names `docs/governance/migrations.md` rule 16 and the executor rule's sentence as its documentation, and I wrote no page the brief did not ask for (A2). Flagged so the supervisor can plan one.
- Two security-hardening observations on the workflow's connection and its printed lines were reported to the operator in the chat only, per rule 50 (a security finding is described in the chat). Counted in the self-review line as two MINOR.
- `flake-ledger.md` (read whole from `origin/ci-evidence`: 1516 entries, the last dated 2026-12-09; 21 dated 2026-12-03 to 2026-12-10): one test has three or more lines in those seven days — `app-worker.spec.ts › THE APP WORKER … › AW-3 a page left alone downloads the worker's code after its first paint and the registrar`, 7 lines, all on 2026-12-03 and 2026-12-04 (7 more on 2026-12-01 and 2026-12-02), none since. `rg -n "AW-3" docs/tracking docs/spec docs/governance/reports` found its origin (INC-1416, `cursor-bundle-c6.report.md`) and no incident naming it as flaky. Not this lane's file; a finding under rule 40.

## 14. Records

- DEC — DEC-620 — "The operator's one-click apply (10 Dec 2026, the operator's yes of 07:42 New York): the workflow Apply migrations, started by the repository's owner from dev, applies a commit's migration files on ethio-staging or ethio-prod from their committed bytes, refuses a file whose sha256 differs, takes for ethio-prod only a commit on dev and waits there for his approval, skips an applied mark, stops at the first failure and shows each file's sha256 and mark read back; each database's address is an environment secret he enters; the supervisor gives the line of files." (as the brief dictates it)
- INC — INC-1578 (the number given by the operator's answer of this turn) — class: an error report that can carry stored rows reaching a public log. Cause: the apply script's psql calls ran at psql's default verbosity, whose error report adds DETAIL, HINT, QUERY and CONTEXT lines to the primary message, and the script prints the tail of that report into the job log, the error annotation and the run summary of a repository whose logs are public while it is. Fix: `psqlOf` (`scripts/ci/apply-migrations.ts`), the one place psql is spawned, passes `-v VERBOSITY=terse`, so every call's error report holds severity, primary text and position only; found in the self-review before the first push and never on dev. Prevention: CF-APM-3 asserts that every call the stand-in psql records carries `-v VERBOSITY=terse` and that a planted DETAIL row value reaches neither the printed log nor the summary; red-first: the same assertion failed against the script before the change.
- register row — a new row: "a migration reaching a hosted database" → `.github/workflows/apply-migrations.yml` with `scripts/ci/apply-migrations.ts` → `scripts/ci/apply-migrations.test.ts` and `scripts/lib/migration-mark.test.ts` (CF-APM-1 to CF-APM-5) → exceptions: none. (The same row names `scripts/lib/migration-mark.ts` as the one reader of a file's declared mark, for the staging preflight and the apply.)
- changelog — 2026-12-10 — DEC-620: the operator's one-click apply. `.github/workflows/apply-migrations.yml` with `scripts/ci/apply-migrations.ts` applies a commit's migration files on ethio-staging or ethio-prod from their committed bytes, started by the repository's owner from dev; it refuses a file whose sha256 differs, skips an applied mark, stops at the first failure, runs every psql call at terse verbosity and shows each file's sha256 and mark read back; `scripts/lib/migration-mark.ts` is the one reader of a file's declared mark, and the staging preflight now reads it through there. No migration.
- roadmap — Lane CTOOLS item 1: done in this pull request.
- slip — none.
