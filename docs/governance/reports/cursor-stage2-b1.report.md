# Stage 2, pull request B, part 1: the shared screening fixtures, the parity smoke's server log in its failure file, and the accessibility section's gating and allowed counts apart — report

Base: a87391cd2 · Final commit: 402f37fbc · Brief: docs/governance/briefs/cursor-stage2-b1.md (sha256 c12f6694b22e8250d93984f46a72cf42da5757af27ce0f43cebd4b6392fab78c, proved against `expected.txt` before it was saved by `cp`; the saved file's `shasum -a 256` is the same value)
Review: READY · 0 BLOCKER · 1 MAJOR · 3 MINOR · on 402f37f

The self-review's findings (rule 80, read over `git diff a87391cd2..402f37fbc`): SCOPE none (§2); BEHAVIOUR CONTRACT none beyond §3; BANNED PATTERNS none (no `any`, `!`, `as unknown as`, sentinel default, secret, loosened assertion, raised timeout; the same `rg` over the diff's added lines for `\bany\b`, `as unknown as`, `ts-ignore`, `ts-expect-error`, a `!` after an identifier and `?? "ET"` found one line, the word "any" in a comment (`screening-paths.ts:206`); the country literal `"ET"` that the spec's `seedAd` and `withPlace` carry moved with them, as `freshSeller` (`screening-paths.ts:49`) and `leaseSeller` (`posting.ts:105`) already carry it in the helpers); ONE MECHANISM — the fixtures use `seedListingRow`, `pipelineMove`, `homeIn`, `reapRoles`, `doorAnswer`, the spec's siblings are §6; TESTS — MAJOR 1: the OPEN premise (wrangler's log level and names) is unanswered and PEV-1 to PEV-3 stand on planted logs (§10 item 2, §12); MINOR 1: `e2e/helpers/screening-paths.ts` is 372 lines (§10 item 4); MINOR 2: A11V's two loads are a typed copy of the captured FCR-11 rules, not a scripted copy with a sha256 (rule 20; two rule names and counts per width); MINOR 3: the first Part A commit was red on CFL-1 until `402f37fbc` (§10 item 1); MIGRATIONS none; DOCS AND RECORDS — the feature doc is a Lovable file, its paragraph is in §14; SECURITY none (§13 item 7).

Pull request: https://github.com/tesfayekb/ethio-marketplace/pull/176 (a DRAFT, as ordered; later parts come on `cursor/stage2-b`).

## 1. Done / not done, by part and step

| Step | Result |
| --- | --- |
| STEP 0 | Done. `git fetch origin`; `git switch -c cursor/stage2-b origin/dev`; `git status --short` empty; `git rev-parse --short=9 HEAD` answered `a87391cd2`. Brief saved by `cp` (sha256 above). Roadmap line 3 written as ordered (`bunx prettier --check roadmap.md` clean). `scripts/conformance/briefs-allowlist.txt` holds comment lines only, so no line keyed to another brief existed to remove (it is unchanged). `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b1.md --root .` answered `[check-go] no finding`. Commit `4b379273e` `stage2-b1: task saved`. |
| STEP 1 | Done: §4. |
| STEP 2, Part A | Done (`26efedb7f`, then `402f37fbc`, §10 item 1): `ScreeningReap` and `reapScreening`, `withPlace`, `scratchSeller`, `scratchFreshSeller`, `seedAd`, `heldAd`, `refusedAd`, `asked` in `e2e/helpers/screening-paths.ts`. No spec changed. |
| STEP 3, Part B | Done (`8e983afb9`): `scripts/ci/parity-evidence.mjs`, `.d.mts`, `.test.ts` (PEV-1 to PEV-4), the workflow step. **Not done: the OPEN premise** (the pinned wrangler's log file level and names): §10 item 2, §12. |
| STEP 4, Part C | Done (`a44c4ac7d`, one commit for the judge, the crawl, the reporter and A11V-1 to A11V-4). |
| STEP 5 | `bun run typecheck` green; `bun run lint` green; `bunx vitest run scripts --maxWorkers=2` (§5); `bun run checks` 0 FAIL (§5); the owed browser runs (§5); `check-go --at 4b379273eec3d64c23eeb5155bd563834370d8e9` answered `[check-go] no finding`; the self-review (the Review line above). |
| STEP 6 | One push of `cursor/stage2-b`; draft pull request #176 into `dev`, title `Stage 2, pull request B`, body naming this part. Not merged. |
| STEP 7 | This report. |

## 2. Files changed

`git diff --name-only a87391cd2` on the last code commit `402f37fbc`:

```text
.github/workflows/nightly-e2e.yml
docs/governance/briefs/cursor-stage2-b1.md
e2e/helpers/failure-crawl-judge.ts
e2e/helpers/failure-crawl.ts
e2e/helpers/screening-paths.ts
roadmap.md
scripts/ci/parity-evidence.d.mts
scripts/ci/parity-evidence.mjs
scripts/ci/parity-evidence.test.ts
scripts/e2e-failure-report.test.ts
scripts/e2e-failure-report.ts
```

The report file itself (`docs/governance/reports/cursor-stage2-b1.report.md`) is the one more path, in the report commit. New files (`git ls-files` proof): `docs/governance/briefs/cursor-stage2-b1.md`, `scripts/ci/parity-evidence.d.mts`, `scripts/ci/parity-evidence.mjs`, `scripts/ci/parity-evidence.test.ts` are tracked at `402f37fbc`. Every path is in the brief's SCOPE or the standing allowance. Named by SCOPE and not changed: `scripts/conformance/briefs-allowlist.txt` (§1 STEP 0). Read only, unchanged: `e2e/screening-pipeline.spec.ts`, `e2e/admin-services.spec.ts`, `scripts/conformance/e2e-helpers.test.ts`, `src/test/failure-crawl.test.ts`, `docs/features/**`. No path under `.claude/`, `CLAUDE.md` or `supabase/migrations/`.

## 3. Behaviour contract — answer tables before → after

**The CI report's accessibility section (`a11ySection`)**, one `[a11y]` line `FCR-11 mobile serious=2 critical=0` with the crawl's verdict `gating=definition-list×1 allowed=color-contrast×2`:

| | Base (a87391cd2) | Now |
| --- | --- | --- |
| Heading | `## Accessibility (DEC-084, gating)` | `## Accessibility (DEC-084)` |
| Counts | `N page×project check(s): serious=S critical=C — <every check joined with " · ">` (every count under "gating", allowed or not) | `Gating — fails the run: <n> violation(s) on <m> page check(s)` then one `- <page> <where>: <rule>×<n>, …` line per page check with a gating violation; `Allowed by an allowance line: <n> violation(s) on <m> page check(s)` then one line per page check; `Clean page checks: <k> of <t>` |
| A page check with no verdict line (the smoke's) | counted under the one count | `- <page> <where>: serious=<s> critical=<c> (no verdict line: gating whole)` under "Gating" |
| The coverage line, the zero or gap words, the elements (INC-1467) | as printed | as printed (A11N-2, A11N-3 unchanged and green) |

**The crawl's judge**: `judgeA11y`'s answers are unchanged (FCJ-13 to FCJ-15 green, unedited); it now takes its gating rules from `splitA11y`, the same split the new verdict line is made from. The crawl prints one more console line per audited width (`[a11y-verdict] <name> <where> gating=… allowed=…`); nothing else about a crawl changes.

**The parity job's failure step**: the smoke log's part of `parity-evidence/parity-failure.md` is the inline step's own text (`- Error lines in the smoke log: N (the first 60 follow)`, a blank line, the first sixty lines indented four spaces, each cut at 300 characters, colour codes removed; or the same "No smoke log" sentence). Two differences: (a) after it, a blank line and the wrangler part (each file named, its error lines, its last forty lines) or `- No wrangler log: …`; (b) with zero error lines the base wrote one empty indented line (`printf '%s\n' "" | sed 's/^/    /'`), the script writes none. The step's `if: failure()`, its place before the upload of `parity-failure.md`, and the status job's read of that file are unchanged.

**The screening helpers**: new exports only; no existing export of `e2e/helpers/screening-paths.ts` changed, and `e2e/screening-pipeline.spec.ts` is unchanged (its own copies still stand).

## 4. Censuses

Commands are the brief's. `rg` is ripgrep; hits are at `a87391cd2` unless marked "now".

- **consumers, Part A.** `rg -n -e "\b(seedAd|withPlace|heldAd|refusedAd|asked)\(" e2e/screening-pipeline.spec.ts`: `scratchSeller` :116 (calls `withPlace`), `scratchFreshSeller` :121, `withPlace` :124 (defined), `seedAd` :136 (defined) and called at :278, :310, :328–:330, :354, :373, :505, :589, :759, :850, :992, :1066, :1072, :1084, :1128, :1181, :1197, :1202, :1206, :1426–:1428, :1514, :1562, :1820–:1822; `heldAd` :954 (defined), called :990, :991, :1079, :1187, :1425, :1757; `refusedAd` :962 (defined), called :1091, :1169, :1222, :1246, :1257, :1305, :1660, :1742; `asked` :1303 (defined), called :1335, :1378. `rg -n -e "pipelineMove\(" -e "plantUpheldAnswer\(" -e "appeal_to_person" e2e`: the spec (:312, :333, :335, :355, :507, :591, :761, :896, :957, :969, :1074, :1260, :1261, :1312–:1326), `e2e/admin-screening.spec.ts:910` (SC-19: `pipelineMove(ad.id, "pass")` — a live ad's move, not a held or refused ad), and the helpers (`screening-moves.ts:192`, `screening-paths.ts` `plantUpheldAnswer`). No other spec makes a held ad, a refused ad or an appeal for a person.
- **consumers, Part B.** `rg -n "parity-failure|\.wrangler/logs|parity-evidence" .github scripts e2e docs`, now: `.github/workflows/nightly-e2e.yml` :351 (comment), :357 (the step), :366 (the upload's path), :388 (the artifact step's directory), :494 and :495 (the status job's read); no reader in `scripts/` (before the new files) or `e2e/`; `docs/governance/briefs/cursor-stage2-a1-ruling-1.md:61, :72` (the ruling that added the artifact step).
- **consumers, Part C.** `rg -n "a11ySection|grepA11y|grepA11yNodes|judgeA11y|allowedA11y|auditPage" scripts src e2e .github docs` (generated and record files aside): `a11ySection` — the reporter's two calls (`scripts/e2e-failure-report.ts` :1859, :2033 at the base; :1931, :2105 now), `scripts/e2e-failure-report.test.ts` (A11N-3 and A11V-1 to A11V-4), **`src/test/a11y.test.ts:77, :89`** (A11N-2, not in the brief's list: reads the elements section and `not.toContain("Elements of the findings")`, both kept — green); `grepA11y` — three callers (:2999, :3318, :3488 at the base; :3071, :3400, :3571 now), FCJ-18 (`src/test/failure-crawl.test.ts:383`); `grepA11yNodes` — `e2e-failure-report.ts` :3489 at the base, A11N-2, A11N-3; `judgeA11y` and `allowedA11y` — `e2e/helpers/failure-crawl.ts` :390 at the base, `src/test/failure-crawl.test.ts` (FCJ-13 to FCJ-17); `auditPage` — `e2e/helpers/failure-crawl.ts` :286, `e2e/a11y.spec.ts:30`. The section's heading text: `rg -n -F "DEC-084, gating" scripts src e2e .github docs` — `scripts/e2e-failure-report.ts` (self-check, changed), `e2e/a11y.spec.ts:36` (the smoke's `test.describe` title, a different thing, unchanged), `docs/governance/**` records (frozen text), and now `scripts/e2e-failure-report.test.ts:346` (A11V-1's `not.toContain`). The generated copies under `docs/tracking/` on dev read "non-gating" and are frozen old text.
- **definition.** The fixtures by what they make: a scratch seller with a name, its own category branch and place (`scratchSeller`, `scratchFreshSeller`, `withPlace`); a scratch ad in a status, homed in ET or a market (`seedAd`, `homeIn`); an ad the worker held (`heldAd`); an ad it refused (`refusedAd`); a refused ad's appeal for a person (`asked`). Specs making one their own way: only `e2e/screening-pipeline.spec.ts` (above). `rg -n "seedListingRow" e2e` shows the other specs' own scratch ads are other concerns (live, draft, expired ads), made through the one seeder.
- **tests.** The screening specs (the owed run, §5); `scripts/ci/start-failure-excerpt.test.ts` (SXC-4's `inlineFailureCuts` over `.github/workflows`: green with the inline step gone); `scripts/conformance/wired.test.ts` (green; see premises); A11N-2, A11N-3; FCJ-1 to FCJ-18 (`src/test/failure-crawl.test.ts`, green, unedited); the reporter's self-check (`SELF_TEST=1 bun scripts/e2e-failure-report.ts`: `Self-test OK`).
- **lists.** CF-HELPERS-1's `COPIED_NAMES` (`scripts/conformance/e2e-helpers.test.ts:92`): none of the new names is in it and none of its names is defined in the new code; the three names join it in Lovable's lane LS2B (§14). `scripts/e2e-select.ts`: group `admin-screening` (:135 to :146) lists `e2e/screening-pipeline.spec.ts`, and `e2e/helpers/**` falls to the selector's helper rule (`scripts/e2e-select.test.ts` green); group `failure-crawl` (:256 to :263) selects `e2e/failure-crawl-*.spec.ts`. The wiring census (`wiredDomain`, `scripts/conformance/wired.test.ts:22`) takes `.mjs` files only named `check-*`; `scripts/ci/parity-evidence.mjs` is not in its domain (premises below). No exact-list assertion over the reporter's sections exists (`rg -n "## Accessibility" scripts src` finds only the heading itself, the self-check and A11V-1).
- **old-file-readers.** The old inline shell was read by no guard by its text: SXC-4 reads workflows for `tail -n` cuts of a failure log, which the old step did not carry (it used `head -n 60`), and reads green now. The heading: above.
- **second-readers.** `rg -n "vi\.mock|import\(" -g '*.ts' -g '*.tsx' e2e scripts src | rg -e screening-paths -e e2e-failure-report -e failure-crawl-judge`: no line (none found).
- **mechanisms.** Read before building: `fail` (`screening-paths.ts:62`, `screening-moves.ts:44`), `reapRoles` and `PipelineMarket.remove` (`screening-moves.ts`), `scratchStaffer`'s `roles` array, `destroyListingsOf`, `destroyLocation`, `destroyCategoryBranch`; `scripts/ci/step-failures.mjs` and `start-failure-excerpt.mjs` (plain Node, a `.d.mts` beside, tests by `vitest`); the judge's `allowedA11y` map and `judgeA11y`.
- **whole-app-calls.** The crawl's console lines: every crawl spec now prints one `[a11y-verdict]` line per audited width (two per page; 18 lines for the 9 tests of `e2e/failure-crawl-admin-system.spec.ts`, each beside its own `[a11y]` line). No census reads the crawl's console lines except the reporter (`grepA11y`, which reads `[a11y] … serious=… critical=…` and so never reads a verdict line — FCJ-18 green); `scripts/conformance/failure-crawl.ts` reads the allowlist and the pages, not the log. Not affected.
- **premises.** SOURCE `screening-pipeline.spec.ts` :954–:974 and :1303–:1333: confirmed at those lines; the door refusals `asked` asserts stay in the spec's text and are not in the helper (the helper's doors must answer yes). SOURCE the artifact step at the base: confirmed, `path: /home/runner/.config/.wrangler/logs/` (now `nightly-e2e.yml:388`); runs 47153767874, 47377579761 and 47542868764 are the brief's, not re-read here (no log was read in this turn; §12). **OPEN — not answered**: the pinned wrangler is `bunx wrangler@4.125.0` (`package.json:16`) and is not in `node_modules` (`ls node_modules/wrangler`: no such directory; `find node_modules -maxdepth 4 -name wrangler`: none; nothing in `~/.bun/install/cache`), so its log-file module cannot be read here; fetching the package is a download rule 50 never lets this lane run by hand. `WRANGLER_LOG` is therefore NOT set in the step (§10 item 2). SOURCE `e2e-failure-report.ts` :997–:1031: confirmed (one sum under one heading, every check on one line). SOURCE the heading :1010: confirmed. RED-FIRST A11V-1: §5. SOURCE the inline step: confirmed; PEV-2 is the positive control. **Premise found wrong in a small way**: the brief's guard line says CF-WIRED-1 finds the script's caller in the workflow; `wiredDomain` takes `.mjs` only when named `check-*`, so `parity-evidence.mjs` (like `step-failures.mjs`) is outside its domain; the wiring proof is PEV-4 (the workflow's step runs it, on the glob of the directory the artifact step keeps, and the next step uploads its output). It changes no part.
- **findings.** §13.
- **queued.** `rg -n -i -e "stage2-b" -e "pull request B" -e "heldAd" -e "INC-1459" -e "INC-1464" docs/governance/briefs docs/governance/reports roadmap.md` (brief and its own roadmap line aside): INC-1459 (`cursor-stage2-a1-ruling-1.md:60`; `cursor-stage2-a1.report.md:216`) — built here (the evidence half; the cause LEFT, as the brief says); INC-1464 (the supervisor's record, `docs/tracking/incidental-findings.md:9123`) — built here (fixed); `cursor-stage2-t1.stop-1.md:70` (gate-reach of `heldAd`) — a census of T1, nothing queued; `cursor-stage2-t1.md:33`, `t2.md:34`, `t3.md:50`, `a4-ruling-1.md:19` (pull request B's worker, judge and claim index) — left to later parts of B; `roadmap.md:47` (Records turn R20) — not B's.
- **CENSUS-ITEM chunk-graph, environments, first-download, callee-codes, gate-reach, user-cases, permission-owner:** not applicable — the brief's own reasons (no file under `src/`, no build option, no door or gate, nothing a person sees). Confirmed: `git diff --name-only a87391cd2` lists no path under `src/`, `supabase/` or `vite.config.ts`; `bundle-budget` in `bun run checks`: `0 NEAR`.

## 5. Tests

**Ids added** (free at `a87391cd2`: `rg -n "PEV-|A11V-"` found no line; `scripts/test-ids.test.ts` green in the laws run):
- `scripts/ci/parity-evidence.test.ts`: PEV-1 "the smoke's error lines and each wrangler log's error lines and last lines are quoted"; PEV-2 "no wrangler log, and no smoke log, are each said in words"; PEV-3 "colour codes go, a line is cut and a long log keeps only its last lines"; PEV-4 "the parity job's failure step runs this script on wrangler's log files, not an inline cut" — titles are the brief's, word for word.
- `scripts/e2e-failure-report.test.ts`: A11V-1 to A11V-4, titles the brief's.
- Changed: the reporter's self-check (`scripts/e2e-failure-report.ts`, run by `SELF_TEST=1 bun scripts/e2e-failure-report.ts`) — its heading line and its counts line read the new form ("a11y counts read" became "a11y counts read, gating and allowed apart": `Gating — fails the run: 1 violation(s) on 1 page check(s)`, the wizard-1 line, `Allowed by an allowance line: 0 violation(s) on 0 page check(s)`, `Clean page checks: 9 of 10`, over the same real captured log). No other test changed shape.

**Inputs.** The screening, crawl and judge inputs of A11V are the captured FCR-11 loads (`src/test/failure-crawl.test.ts:262`, captured 2 Dec 2026), copied by hand as two loads of three rules (a typed copy, not by script: two rule names and node counts per width). The inputs of PEV-1 to PEV-3 are PLANTED, not captured: no parity failure has been kept yet, so no real wrangler log exists; the test says so in its header. The first real log is read the first night the job fails.

**Red-first.**
- PEV-4 against the base's workflow (`git show a87391cd2:.github/workflows/nightly-e2e.yml` written over the file, the test run, my version put back from `/tmp/ethio-scratch/cursor-stage2-b1/`): `× PEV-4 …` — `AssertionError: expected '|' to be 'node scripts/ci/parity-evidence.mjs cf-smoke.log …'`; `Tests 1 failed | 3 passed (4)` (PEV-1 to PEV-3 pass against the base's workflow because they test the script, which the base does not have; PEV-2 is the positive control: the same script with both logs present says neither "No smoke log" nor "No wrangler log"). Then green on the tree: `Tests 4 passed (4)`.
- A11V-1 against the base's reporter (`git show a87391cd2:scripts/e2e-failure-report.ts` over the file, the test run, mine put back): `× A11V-1 …` — `AssertionError: expected '## Accessibility (DEC-084, gating)\n\n…' to contain '## Accessibility (DEC-084)\n'`, and the base's text carries the allowed violation under the gating heading: `3 page×project check(s): serious=4 critical=0 — FCR-11 mobile serious=2 critical=0 · FCR-11 desktop serious=2 critical=0 · FCR-8 mobile serious=0 critical=0`. Green on the tree. (`git diff --stat -- scripts/e2e-failure-report.ts` after the put-back: 97 insertions, 12 deletions — my version.)

**Unit runs.**
- `bunx vitest run scripts/ci`: `Test Files 22 passed (22)`, `Tests 171 passed | 1 skipped (172)` (before one lint-only edit to the script; PEV-1 to PEV-4 rerun after it: `Tests 4 passed (4)`).
- `bunx vitest run scripts/e2e-failure-report.test.ts src/test/failure-crawl.test.ts src/test/a11y.test.ts`: `Test Files 3 passed (3)`, `Tests 36 passed (36)`.
- `bunx vitest run scripts --maxWorkers=2`, first run on `a44c4ac7d`: `Test Files 1 failed | 186 passed (187)`, `Tests 1 failed | 1104 passed | 1 skipped (1106)` — the one failure was CFL-1 (`scripts/conformance/listing-levels.test.ts`): `e2e/helpers/screening-paths.ts:294 tier — names a level by a literal tier word` (§10 item 1), fixed in `402f37fbc`; `listing-levels` and `listing-seed` tests then `Tests 7 passed (7)`, and the laws ran again whole inside `bun run checks` (`laws-first › scripts/ tests first`: PASS, 177 s).
- `bun run typecheck`: green on the final tree (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`, no output). `bun run lint`: green (`eslint . --max-warnings 0`).
- `bun run checks` (on `402f37fbc`; log under `/tmp/ethio-scratch/cursor-stage2-b1/checks.log`), its fast line:
  `checks (fast): 27 PASS · 0 FAIL · 721s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`
  its last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 799s`.
  NOT RUN, each with its reason from the log: `scope › Decide whether the lanes run` and `scope › Index the code tree the lanes prove` (the Actions API's artifacts, GitHub only); `lovable-guard-ran › Judge the guard's run` (the Actions API); `build-and-check › Workflow lint (actionlint, pinned)` and `secrets-scan › Secrets scan (gitleaks, pinned)` (pinned linux/x64 binaries, this machine is darwin/arm64); `Install dependencies` in `build-and-check`, `component-tests`, `changed-tests`, `i18n-usage-map`, `bundle-budget`, `e2e-preflight` and `dependency-audit` (already installed; a package change is its own turn; the advisory service is not reachable for the audit); `dependency-audit › Audit`; `e2e-preflight › Cache bun install`, `Bun cache hit?`, `Migration parity preflight (staging)` (staging credentials the script never holds); `e2e › Download shard results`, `Download job log tails`, `Download error contexts`, `Verify the downloaded artifacts belong to this attempt`, `Publish merged E2E report`, `Verdict` (GitHub artifacts); `promote › Promote token present`, `Configure the actions bot`, `Fast-forward guard`, `Promote dev to main` (only CI promotes); `semgrep › Upload SARIF` and `Warn: the SARIF upload failed` (GitHub only). The two that bear on this change are named in §12.
- `SELF_TEST=1 bun scripts/e2e-failure-report.ts`: `Self-test OK: …` (once printed).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b1.md --at 4b379273eec3d64c23eeb5155bd563834370d8e9`: `[check-go] no finding`.

**The owed browser runs** (this session's shell, `bun run e2e:local`; the three `E2E_SUPABASE_*` names are set — tested by name only; Chromium present; the target is ethio-staging; logs under `/tmp/ethio-scratch/cursor-stage2-b1/`). Both projects, `retries: 0`:

1. The crawl, whole: `bun run e2e:local -- e2e/failure-crawl-admin-system.spec.ts` → `9 skipped`, `9 passed (7.3m)` (the crawl runs in `mobile-360`; `desktop-1280` skips it by design), `[ssr-error]` lines in the log: 0. Its verdict lines, pasted from the log (18 lines, one per audited width of each of 9 pages, each beside its `[a11y]` line, all with an empty gating side and an empty allowed side — these pages have no violation):
   ```text
   [a11y-verdict] FCR-77 desktop gating=none allowed=none
   [a11y-verdict] FCR-77 mobile gating=none allowed=none
   [a11y-verdict] FCR-78 desktop gating=none allowed=none
   [a11y-verdict] FCR-78 mobile gating=none allowed=none
   [a11y-verdict] FCR-79 desktop gating=none allowed=none
   [a11y-verdict] FCR-79 mobile gating=none allowed=none
   [a11y-verdict] FCR-80 desktop gating=none allowed=none
   [a11y-verdict] FCR-80 mobile gating=none allowed=none
   [a11y-verdict] FCR-81 desktop gating=none allowed=none
   [a11y-verdict] FCR-81 mobile gating=none allowed=none
   [a11y-verdict] FCR-83 desktop gating=none allowed=none
   [a11y-verdict] FCR-83 mobile gating=none allowed=none
   [a11y-verdict] FCR-84 desktop gating=none allowed=none
   [a11y-verdict] FCR-84 mobile gating=none allowed=none
   [a11y-verdict] FCR-85 desktop gating=none allowed=none
   [a11y-verdict] FCR-85 mobile gating=none allowed=none
   [a11y-verdict] FCR-86 desktop gating=none allowed=none
   [a11y-verdict] FCR-86 mobile gating=none allowed=none
   ```
   Fed to the tree's reporter by a scratch script (`/tmp/ethio-scratch/cursor-stage2-b1/read-crawl.ts`: `grepA11y` and `grepA11yVerdicts` over that log into `a11ySection`): `Gating — fails the run: 0 violation(s) on 0 page check(s)`, `Allowed by an allowance line: 0 violation(s) on 0 page check(s)`, `Clean page checks: 18 of 18`. A non-empty side is proven only by A11V-4 on the captured FCR-11 loads (§12).
2. The screening spec's tests that make a fixture: `bun run e2e:local -- e2e/screening-pipeline.spec.ts --grep "SCD-(6|7|8|9|10|14|15) "` (these are the ids whose bodies call `heldAd`, `refusedAd` or `asked`, found by `awk` over the spec: SCD-6, SCD-7, SCD-8, SCD-9, SCD-10, SCD-14, SCD-15; SCD-6 is the brief's named one). Result: `12 passed (2.6m)`, **`2 failed`: SCD-7 in `mobile-360` and in `desktop-1280`** — `[e2e:moves] screening_claim failed: answered {…"job":"8050d5fc-…"…} … for job da22fa2e-…` and the mirror in the other project (`for job 8050d5fc-…`, answered `da22fa2e-…`): each project's test claimed the OTHER project's job, because the two projects ran the same test in step and `pipelineMove` (`e2e/helpers/screening-moves.ts:164`, `claimOne`; `jobFirst` :134) makes its job "first in line" by `run_after` and then claims one job, whichever is first, from a queue both tests share. The stack names the spec's own `refusedAd` (:969) and `screening-moves.ts`, neither changed by this part and neither importing the changed code at that point; by the brief's tolerance it is named here with its run and CI judges. The same test alone, one project at a time (`--grep "SCD-7 " --project=mobile-360`, then `--project=desktop-1280`): `1 passed (24.3s)` and `1 passed (23.0s)`. `[ssr-error]` lines: 0 in all three logs. Not a retry of the failing pair; two different runs, both reported. The finding is §13 item 1.

   Count lines of run 2 by test: SCD-6 ✓✓, SCD-8 ✓✓, SCD-9 ✓✓, SCD-10 ✓✓, SCD-14 ✓✓, SCD-15 ✓✓ (mobile-360, desktop-1280); SCD-7 ✘✘ (lockstep), ✓✓ alone.

**J-audit** (the laws J1 to J9 read over the changed e2e files): J1 no scratch slug or key is made here that the existing helpers (`seedCategoryBranch`, `seedScratchChain`, `scratchCountryCode`, `plantPolicyCode`) do not make; J3 every fixture row goes into the caller's collector before the step that can fail, and `reapScreening` removes them in the spec's order (CF-E2E-FINALLY-1 green: no `finally`); J5 no locator; J7 no wait; J9 `scratchSeller` leases one pooled account, `scratchFreshSeller` none, as the spec's two. The new fixtures are not run by any test in this part (§12).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n -e "function (heldAd|refusedAd|asked|seedAd|withPlace|scratchSeller)" e2e`; `rg -n "screening_apply|screening_record|appeal_listing|appeal_to_person" e2e`; `rg -n "\[a11y" scripts src e2e .github`; `rg -n "wrangler" .github scripts e2e`.
- `e2e/screening-pipeline.spec.ts` :115–:168 (`scratchSeller`, `scratchFreshSeller`, `withPlace`, `seedAd`), :953–:974 (`heldAd`, `refusedAd`), :1303–:1333 (`asked`) and its own `regions`, `branches`, `roles`, `markets`, `sellers` and `afterEach` (:98–:112): the bypass, to be moved onto the helpers in Lovable's lane LS2B (not touched, as ordered); the three names join `COPIED_NAMES` (`scripts/conformance/e2e-helpers.test.ts:92`) there.
- `e2e/admin-screening.spec.ts` (`seedWaiting`, :895–:925): makes its own scratch ad in review and moves it with `pipelineMove(…, "pass")`; not a held or a refused ad; left.
- `e2e/house-style.spec.ts:26`: prints a private `[a11y] dev-style <mode> <project> <rules or "clean">` line; the reporter's `grepA11y` does not read it (no `serious=`), so it is in no count — INC-1463's own item, already recorded; left.
- `scripts/e2e-failure-report.ts`: the `nightly` jobs' other evidence paths keep their own steps (the brief's forward-scan); not touched.
- `.github/workflows/nightly-e2e.yml`: no other step cuts a failure log inline (`rg -n "head -n|tail -n|sed -n" .github/workflows/nightly-e2e.yml` was read; SXC-4 is green).

## 7. Allowlists and guards

No allowlist changed (counts before → after: none touched; `scripts/conformance/briefs-allowlist.txt` is comments only before and after). No new guard file. The guards that read this change, run: CF-E2E-FINALLY-1, CF-HELPERS-1, CF-SEED-1 (`listing-seed.test.ts`), CF-DOOR-1 (`door-answers.test.ts`), CFL-1 (`listing-levels.test.ts`; red on the first Part A commit, §10 item 1), CF-WIRED-1, CF-ADOPT-1 (`kit-adoption.test.ts`: the script walks no directory), TI-1 (`test-ids.test.ts`), SXC-4, the briefs laws (`briefs.test.ts`), all inside the laws run that `bun run checks` runs first. The brief's own guard for the scratch-removal census read the new code: `scripts/conformance/e2e-scratch-removal.test.ts` green.

## 8. Strings

None. The brief says `no-new-string`; `string-scan` and the hardcoded-strings guard are PASS in `bun run checks`; the only new words are in test and evidence text, never in a screen. The report's own words that the operator reads (the section's headings) are in §3.

## 9. Migrations

None. `git diff --name-only a87391cd2` lists no path under `supabase/migrations/`.

## 10. Departures

1. **The first Part A commit (`26efedb7f`) failed CFL-1** (`listing-levels.test.ts`: `e2e/helpers/screening-paths.ts:294 tier — names a level by a literal tier word`): the spec's `seedAd` writes `tier: "regular"` and moved whole into a helper, where the law applies (the spec file is not scanned, helper files are). I committed Part A after typecheck, lint and the scratch-removal and helper laws, and found it in the whole laws run; fixed in a NEW commit, `402f37fbc`, by dropping the literal: the one seeder (`seedListingRow`) gives a row with no tier the baseline level (`listing-seed.ts`, `text(row["tier"]) ?? baseline`), `regular` today (`supabase/migrations/20261104124957_71cb9d01-2d90-4d9a-8462-ba9de37f34ee.sql:78`). Law: CF-LEVEL-1 (K1: levels are rows). A commit was red on the way, contrary to rule 00 step 4; it is not pushed alone (the push is one, after the checks). No allowlist line was written instead.
2. **The OPEN premise is unanswered** (the brief's: "does the pinned wrangler write its debug lines to that file whatever its console level, and under which file names? Read it in `node_modules/wrangler`"). The pinned wrangler is not in `node_modules` and its package cannot be fetched by this lane (rule 50). The script takes the files by the shell's glob, so it does not depend on the names; it does depend on the file holding the server's error lines. Not guessed: `WRANGLER_LOG` is NOT set in the step (the brief names it only "if the file holds only what the terminal shows", which is unproven either way). The first night the parity smoke fails answers it: if the wrangler part reads "No wrangler log" or holds nothing, the next Cursor lane sets the level (DEC-557's own rule) or reads wrangler's module on a machine that can.
3. **DECIDE-AND-NAME**, each with its law: (a) the fixtures keep the spec's names (`heldAd`, `refusedAd`, `asked`, `seedAd`, `withPlace`, `scratchSeller`, `scratchFreshSeller`); all are EXPORTED, because ASF-8, ASF-9 and part C's tests need the seller and the ad in other statuses (K1: one way to make each). (b) The collector is `ScreeningReap { sellers, markets, roles, regions, branches }` with `screeningReap()` (empty) and `reapScreening()` (the spec's order: ads, markets with their switch, roles, places, category branches); every fixture puts what it makes in the collector before the step that can fail, and a seller or a market handed in by the caller is added once (`keep`). (c) `asked` takes `flagged` as required (a refusal with no code walks three passes, a path the spec never takes with an appeal), answers `{ me, ad, first, level2 }` (the brief names the ad and both appeals' ids; the seller's caller `me` is added because every test that calls `asked` keeps using it, SCD-9 `turned.me`), and each door it calls goes through `doorAnswer` (CF-DOOR-1), so a door's refusal throws naming the door; the sentence is the exported `APPEAL_SENTENCE` (`"e2e scratch sentence"`, the spec's). (d) `heldAd` and `refusedAd` throw `[e2e:paths] the hold|the refusal failed: not applied (…)` where the spec `expect`ed; the helper file does not import `expect`. (e) The script: error pattern for wrangler's lines `\[ERROR\]|\b(?:error|ERROR|[A-Za-z]+Error|Uncaught|Unhandled|fatal|FATAL|EADDRINUSE|ECONNREFUSED|ECONNRESET|ETIMEDOUT)\b|✘|\bfailed\b|\brefused\b|\bcrash(?:ed)?\b`, the first forty of a file's error lines and its last forty lines (the brief's forty), each cut at 300 characters; the smoke's cut is the inline step's (same pattern, same sixty, same 300). (f) The verdict line's empty side is `none`; the section's wording is in §3; the count's unit is "violation(s)" (one rule on one page check), "page check(s)" (one `[a11y]` line). (g) A verdict line whose rules do not add up to its page's own `[a11y]` counts is read as gating whole, the same as a malformed one (a defensive reading the brief's "never dropped" allows). (h) `A11yLoad` gains the optional `where`, `splitA11y` is file-private, `a11yVerdictLines` is exported beside `judgeA11y`, `grepA11yVerdicts` beside `grepA11y`.
4. **`e2e/helpers/screening-paths.ts` is 372 lines**, over rule 10's "split a file over ~300 lines": the brief orders the fixtures into this file and SCOPE names no other. A split (a `screening-fixtures.ts`) needs a clause of SCOPE: raised, not done (§13 item 3).
5. Part C is one commit, not several: the judge, the crawl, the reporter and A11V-1 to A11V-4 land together because the reporter's test imports the judge's function (a split would leave the first commit's test red or the second's code untested).
6. The user's own style rules (4-space indent, 80 columns, snake_case) conflict with the repository's (`.prettierrc`: 2 spaces, 100 columns; camelCase; `bunx prettier --check` and ESLint gate every file): the repository's governs, as the files already say.
7. The brief's line numbers differ from the base by a few lines in the workflow (the step reads :350 to :366 at the base, the brief says :352); no anchor was stale (`git diff --name-only <BASE>..<HEAD>` at the start of the turn was empty: `origin/dev` is `a87391cd2`).

STOPs and rulings in the turn: none.

## 11. CI

The base's CI (`git show origin/ci-evidence:docs/tracking/ci-status.md | head -8`, read at the start of the turn, after `git fetch origin`):

```text
# CI Status (auto-generated — do not edit by hand)

- Commit: `a87391cd2e6b3f40f9ad6bff40bf33810039d4f8` (short `a87391c`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-06T06:35:30Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47617690891
- Lanes: skipped — the code tree was proven by run 47612586364 (pull_request, cursor/stage2-t, head 2e6c9b8)
```

Step 2 of the two-step check: the reported commit equals `a87391cd2e6b3f40f9ad6bff40bf33810039d4f8`, the base. `e2e-last-failure.md` and `guards-last-failure.md` name the same commit (`last E2E run 47617690891 ran no lanes — the code tree was proven by run 47612586364`; no failure body). No red of an earlier turn to fix.

Read from `gh pr checks 176` after the run on the last code commit `402f37fbc7a56dc67b34f0e0619fc4e634ab9cb6` finished: 22 pass, 4 skipping, 0 fail, 0 pending. The ci-evidence branch's `docs/tracking/branches/cursor/stage2-b/ci-status.md` names that same commit, `Conclusion: SUCCESS`, completed 2026-12-06T09:45:07Z, run 47633875164, `Lanes: skipped: draft pull request`.

- Pass: Build, typecheck, lint; Component tests; Changed test files, each alone; Hardcoded string scan; Import gate guard; Listing-write seam guard; Migration linter; Browse-path guard; Marketplace weight guard; i18n used-on map; Dependency vulnerability audit; Gitleaks; Semgrep (both); CodeQL and its three Analyze jobs; E2E preflight; Scope; the Lovable branch guard ran; E2E (Playwright, ethio-staging) — pass.
- Skipping: E2E lanes, First-paint bundle budget, Promote to main, Lovable branch guard (DEC-413). The browser lanes are skipped because this pull request is a draft, as the task ordered; the lanes that judge the browser (the nightly workflow's change, the crawl's new `[a11y-verdict]` line in a real run) are therefore NOT proven by CI on this commit — see §12.

## 12. Limits

- **The OPEN premise** (wrangler's log file, §10 item 2): not read; `WRANGLER_LOG` not set; the first real parity failure is its proof. The wrangler lines of PEV-1 to PEV-3 are proven on PLANTED logs, as the brief's LIMITS says.
- **`actionlint` and `gitleaks` did not run locally** (pinned linux/x64 binaries; this machine is darwin/arm64): the changed workflow `.github/workflows/nightly-e2e.yml` (one `run:` line and a comment) has not been linted here; the `workflow lint` job of CI is its judge. PEV-4 reads the step's text. The brief's prototype passed `actionlint 1.7.7` on a one-line step of this form.
- **The new fixtures are not run by any test in this part** (the spec is Lovable's, LS2B): they are proven by the typecheck and the scratch-removal census (CF-E2E-FINALLY-1) only, as the brief's LIMITS says. `heldAd`, `refusedAd` and `asked` first run in Lovable's pull request.
- **The verdict lines** are proven in the browser on nine pages whose both sides are empty (`gating=none allowed=none`); a non-empty side of the line, and the section's two counts on real lines, are proven by A11V-1 to A11V-4 over the CAPTURED FCR-11 loads, not by a crawl of a page with a violation. The other eight crawl specs and `e2e/admin-services.spec.ts` (which imports `CRAWL_WIDTHS` from the crawl; with the nine crawl specs it makes the "10 specs import" of the brief's count, confirmed by `rg -l "failure-crawl-tests" e2e/*.spec.ts` and `rg -n "failure-crawl" e2e/admin-services.spec.ts:23`) run in CI when the pull request is marked ready.
- **A draft's CI run skips the browser lanes by `scope`** (`.github/workflows/ci.yml` :17): CI reads the browser tests when the pull request is marked ready.
- **SCD-7 failed in both projects in the one run that ran it in step** (§5 item 2); it passed one project at a time. CI's lanes run the whole file, where the two projects' copies do not start together.
- **No log of any nightly run was read in this turn** (the brief's run ids 47153767874, 47377579761 and 47542868764 are the brief's own reading, not mine).
- **Playwright's `e2e:local` ran from this session's shell** (rule 20 says a run that cannot start inside the Cursor sandbox is a Limit; these runs did start).
- NOT RUN in `bun run checks`: §5.

## 13. Findings

1. **`e2e/helpers/screening-moves.ts:134` (`jobFirst`) and :164 (`claimOne`): two `pipelineMove` calls running at the same time race.** Each sets its own job's `run_after` to the year 2000, then `screening_claim` with a limit of one takes whichever of the two is first; each then fails `claimOne`'s check against the id it set. Seen in this turn: SCD-7 in `mobile-360` and `desktop-1280` claimed each other's jobs (job ids in §5). Two projects (or two workers) running the same test, or two tests of one file using `pipelineMove`, are exposed; CI's lanes have not shown it (the spec's tests run in file order in each project's worker). Not fixed: `screening-moves.ts` is outside this part's SCOPE (a file no clause reaches: STOP-class by the brief's own words, but no part of this turn depends on it). To plan: make each move claim by its own job (a distinct `run_after` per move, or a per-move lease) in a lane that names the file.
2. **`scripts/conformance/wired.test.ts:22` (`wiredDomain`): a plain `.mjs` under `scripts/ci/` (`step-failures.mjs`, `start-failure-excerpt.mjs`, now `parity-evidence.mjs`) is outside the wiring census**, which takes `.mjs` only when named `check-*`. A caller for such a script is proven by its own test (PEV-4 here, SFE-1 for `step-failures.mjs`), not by CF-WIRED-1; the brief's guard line assumed otherwise. Raised, not changed.
3. **`e2e/helpers/screening-paths.ts` is now 372 lines** (rule 10: split over ~300). A split by concern (the seller and ad fixtures in their own file) needs SCOPE to name it; the new file would take the five fixtures and `ScreeningReap`.
4. **`e2e/house-style.spec.ts:26`** prints a private `[a11y] dev-style …` line the reporter does not read (INC-1463, already recorded).
5. **`docs/tracking/e2e-last-failure.md:111` and `docs/tracking/nightly-last-failure.md:70` on dev** carry the old heading text "(DEC-084, non-gating)": frozen copies; the live files are on `ci-evidence`.
6. **`src/test/a11y.test.ts:77, :89`** reads `a11ySection` (A11N-2) and was not in the brief's consumer list; read, kept green, listed in §4.
7. Security: none met. The new code reads the job's own logs on the runner, prints no secret that the smoke log does not already print, takes no input from the network, and writes only scratch rows of scratch markets through the harness's service role.

## 14. Records

DEC — none proposed by this lane.

INC — INC-1464 (the failure reporter's accessibility section counts the violations an allowance line excuses under a heading that says they fail the run, and joins every page and project in one line): FIXED by Stage 2, pull request B, part 1: the crawl prints one `[a11y-verdict]` line per audited width, the section counts "Gating — fails the run" and "Allowed by an allowance line" apart, one line per page check, and a page check with no verdict line (the smoke's) is gating whole (A11V-1 to A11V-4; A11V-1 shown red on the base).

INC — INC-1459 (the nightly's parity smoke fails and its cause is not read): PART — the parity failure file quotes wrangler's own log by one tested script, `scripts/ci/parity-evidence.mjs` (PEV-1 to PEV-4); the cause is read from the first failure the file carries and fixed in its own turn (a wrangler upgrade, if the cause asks for one, is a package turn of its own, G42). Open inside this part: whether the pinned wrangler (4.125.0) writes its debug lines to the log file whatever its console level; the first real failure answers it, and a file that holds nothing is a next-lane `WRANGLER_LOG` step.

INC — `e2e/helpers/screening-moves.ts:134` and :164: two `pipelineMove` calls running together claim each other's jobs (SCD-7 in both projects, one run, §13 item 1); to plan in a lane that names the file.

INC — `scripts/conformance/wired.test.ts:22`: a plain `.mjs` under `scripts/ci/` has no wiring census; its caller is proven by its own test (§13 item 2).

register row — "a screening fixture made one way" → `e2e/helpers/screening-paths.ts` (`ScreeningReap`, `reapScreening`, `withPlace`, `scratchSeller`, `scratchFreshSeller`, `seedAd`, `heldAd`, `refusedAd`, `asked`) → CF-HELPERS-1 (the three spec-local names join `COPIED_NAMES` in Lovable's lane LS2B) → exceptions: none.

register row — the nightly evidence: gains the parity file's server log (`scripts/ci/parity-evidence.mjs`, run by "Keep the parity failure's error lines" in `.github/workflows/nightly-e2e.yml`; PEV-1 to PEV-4; the guard against an inline cut is `inlineFailureCuts` in `scripts/ci/start-failure-excerpt.test.ts`).

register row — the accessibility audit (row 228): gains the verdict line `[a11y-verdict] <name> <where> gating=<rule>×<n>,… allowed=<rule>×<n>,…` (`a11yVerdictLines`, `e2e/helpers/failure-crawl-judge.ts`, printed by the crawl beside `judgeA11y`; read by `grepA11yVerdicts`, `scripts/e2e-failure-report.ts`; A11V-1 to A11V-4).

changelog — Stage 2, pull request B, part 1: the shared screening fixtures, the parity smoke's server log, the accessibility counts.

roadmap — none (line 3 names the brief in force, written in STEP 0; no other line is dictated).

slip — the Part A commit `26efedb7f` failed CFL-1 (`tier: "regular"` in a helper; the spec file is not scanned by that law, a helper is), found by the whole laws run after the commit and fixed in the next commit `402f37fbc` before the one push; the whole laws run belongs before the commit of a part that moves code from a spec into a helper.

docs/features/failure-crawl.md (a Lovable file, one paragraph, the text for its lane): "**The verdict line and the report's two counts (INC-1464).** After its verdict on a page's audits (`judgeA11y`), the crawl prints, for each audited width, one line `[a11y-verdict] <row id> <layout> gating=<rule>×<n>,… allowed=<rule>×<n>,…` (`none` for an empty side), made by `a11yVerdictLines` from the same loads and the same allowance map as the verdict, so a rule an allowance line names is on the `allowed` side and every other is on the `gating` side; an audit that threw prints none (the crawl's problem line names it). The CI report reads these beside the `[a11y]` lines (`grepA11yVerdicts`, `a11ySection`, `scripts/e2e-failure-report.ts`) and counts each apart: 'Gating — fails the run' with one line per page check that has a gating violation, 'Allowed by an allowance line' with one line per page check, and the clean page checks in one line; a page check with no verdict line, as the smoke's, is gating whole. A later `a11y` allowance line counts as allowed with no reporter change."
