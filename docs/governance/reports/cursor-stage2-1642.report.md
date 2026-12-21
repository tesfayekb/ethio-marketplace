# Stage 2, Cursor's task 1642: every refusal the browser tests make names its rule (INC-1642, its test half), the judges' instructions say a price is never by itself a reason (DEC-642, DEC-643), and SPT-4 keeps its window helper's wait (INC-1900) — report

Base: 5b734e704 · Final commit: fa5449001 (the code commit is adcc32bb4; fa5449001 is the feature doc) · Brief: docs/governance/briefs/cursor-stage2-1642.md (sha256 ff2cbc2a512871dbd6c4056df25622e3d3110bacf41bbaf95dbce4ec06ef9709)
Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on fa54490 · tree df441153172a5ffc50840149adcc5c4dc475e48e

CI line the report opens with (the last COMPLETED run of `dev` at the start of the turn, read from `ci-evidence`, two-step check done in §11): `f62e51cc2` — SUCCESS.

## 1. Done / not done, by part and step

STEP 0, the lane: done. `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/stage2-1642 origin/dev` (HEAD `f62e51cc2`, the merge of #237); the brief saved by scripted copy and its sha256 equal to `expected.txt`; roadmap line 3 written as the brief says (`bunx prettier --check roadmap.md` passes; the diff is line 3 only); commit `c6ee9a4bc` `cursor-stage2-1642: task saved`. The base had moved (§10, departure 1).

STEP 1, the census: done (§4).

STEP 2, items 1 to 3 in ONE commit `adcc32bb4`: done, by the supervisor's prototype applied with `git apply --3way` on `f62e51cc2`: every file "Applied patch … cleanly", no conflict.
- Item 1 (INC-1642, the test half): `plantPolicyCode` moved to `e2e/helpers/screening-moves.ts` with its market narrowed to `Pick<PipelineMarket, "code">`, re-exported by `e2e/helpers/screening-paths.ts`; `pipelineMove`'s refusal walk with no flagged codes names the ad's market's first active scratch `rule` code (planted when there is none, only in a scratch market, before the claim; an ad in a real market fails naming its market); SCP-4 and SCP-6 home their ad in a scratch market; SCP-4 asserts one code that starts `SCRATCH_PREFIXES.underscore`; `sptScript` takes the market's scratch `rule` code, SPT-1 and SPT-5 plant it.
- Item 2 (DEC-642, DEC-643): the data file saved (sha256 equal to `expected.txt`, §2); `judge-instructions.ts` is the data file's lists; `judge-tasks.test.ts` reads both data files, new `BRIEF_SHA` values, the two sentences and the price words held; the judges' versions 3 to 4 (`JUDGE_FIRST`, `JUDGE_SECOND`, the appeal), the five judge lines of `ai-task-versions.txt`; the message judges 1 to 2 with their two lines, MJT-1's version 2 and the doc comment's example. `rules-version.ts` is not edited: `codeRulesVersion()` reads the three tasks' stamps, so item 2(d)'s move to f4.s4.a4 follows from `tasks.ts`; on the final tree it answers `c7.f4.s4.a4.a76f89bb` (the last part is the models' digest of this computer's environment).
- Item 3 (INC-1900): SPT-4's `test.setTimeout(120_000)` and its comment now stand above the `inOneWindow` call (`e2e/screening-test-sets.spec.ts:257` and `:259`); the comment says the helper adds its wait to this budget; nothing else in the test changed; no limit raised.

One more commit, `fa5449001`: `docs/features/screening-judges.md` brought to the new facts (§10, departure 3).

STEP 3, the gate: done on the final code tree, `bun run checks`, the laws, typecheck, lint, `check-go`, the four specs each whole (§5). The self-review: done, its last line is in the header. The pull request and its push: see §11.

STEP 4, this report; the operator's step is in §12 (Publish after the merge).

Not done, as the brief says: the decision's database file (lane L1642, Lovable) and INC-1900's census CF-HELPERS-20 (lane L1642). That a refusal naming no rule is held for a person is that database file, not this task.

## 2. Files changed

`git diff --name-only origin/dev` (the lane's own files; `origin/dev` is `f62e51cc2`, the head the lane started from):

```
docs/features/screening-judges.md
docs/governance/briefs/cursor-stage2-1642-data.json
docs/governance/briefs/cursor-stage2-1642.md
e2e/helpers/screening-moves.ts
e2e/helpers/screening-paths.ts
e2e/screening-pipeline.spec.ts
e2e/screening-test-sets.spec.ts
roadmap.md
scripts/conformance/ai-task-versions.txt
src/server/ai/tasks.ts
src/server/screening/judge-instructions.ts
src/server/screening/judge-tasks.test.ts
src/server/screening/message-judge.test.ts
src/server/screening/message-judge.ts
```

Plus this report (`docs/governance/reports/cursor-stage2-1642.report.md`). New by `git ls-files`: the brief and the data file (both added by `git add`, listed above as new paths of the lane). `git diff --name-only 5b734e704` (the exact BASE form) lists 95 paths, because `dev` moved 55 commits since the base (#237, Stage 3 x1): `git diff --name-only 5b734e704..origin/dev` is 83 paths, the lane's list above is 14, and two paths are in both (`e2e/helpers/screening-moves.ts` and `roadmap.md`), so 83 + 14 − 2 = 95. The 81 paths of #237 that are not in the lane's list are #237's, not this lane's. Every path of the list above is in the brief's files or the standing allowance (`docs/governance/briefs/**`, line 3 of `roadmap.md`, `docs/features/**`), except as §10 names.

sha256 of the two saved files, pasted from `shasum -a 256`:
- `docs/governance/briefs/cursor-stage2-1642.md` ff2cbc2a512871dbd6c4056df25622e3d3110bacf41bbaf95dbce4ec06ef9709
- `docs/governance/briefs/cursor-stage2-1642-data.json` 19a89c64a4966167043909e4728f7369d4618a30e02ddcdcd8b4a22cfaa782c4

Both equal `expected.txt`; the patch's own is 98ef568185ccf1b6ed781481d07fd809620080e513df1426cd25664b793593ee (equal, checked before applying).

## 3. Behaviour contract — answer tables before → after

| Function | At the base (`f62e51cc2`) | After |
| --- | --- | --- |
| `pipelineMove(ad, "refuse")` with no flagged codes | claims the job, records `rules` `[]`, `first` `[]` at risk 1, `second` `[]` at risk 1, applies; any home market | reads the ad's home market and the market's first active scratch `rule` code BEFORE the claim (plants one when there is none, only in a scratch market); the `second` answer is that one code (box `title`, evidence `SCRATCH_PREFIXES.stem`) at risk 1; an ad homed in a real market fails the walk, naming the market |
| `pipelineMove` with flagged codes, `"hold"`, `"pass"` | unchanged | unchanged (the new read runs only for a refusal with no flagged codes) |
| `plantPolicyCode(market, kind, active, refuses)` | in `screening-paths.ts`, `market: PipelineMarket` | in `screening-moves.ts`, `market: Pick<PipelineMarket, "code">`; `screening-paths.ts` re-exports it, so every importer keeps its path |
| `sptScript(tag, severe)` | second answer `codes: []`, risk 0.9 | `sptScript(tag, severe, rule)`: second answer names `rule`, risk 0.9; the first pass is unchanged |
| the three instructions | the s2s lists | the 1642 lists: two sentences after the line that begins "An item that the Allowed part of a rule"; the second and appeal first lines lose "a price that does not fit the item" |
| task versions | `screening_first`, `_second`, `_appeal`, the two test twins: 3; the message judges: 1 | 4 for the five judge tasks; 2 for the two message judges |
| rules version, code half | `c7.f3.s3.a3.<digest>` | `c7.f4.s4.a4.<digest>` |
| SPT-4 | `inOneWindow` (which adds its wait to the budget), then a fixed `test.setTimeout(120_000)` | `test.setTimeout(120_000)` first, then `inOneWindow` |

Nothing else differs: the diff of `origin/dev..HEAD` was read whole (§4 "mechanisms"; the review). The decision itself (`screening_route_core`, `supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql:237`) is unchanged.

## 4. Censuses

All commands run on `f62e51cc2` with the brief saved, before the patch, unless a line says "final tree".

CENSUS-ITEM consumers. `rg -n -e 'pipelineMove\(' -e 'sptScript\(' -e 'cleanAnswer\(\{ risk' -e 'codes: \[\], risk' e2e` — 36 hits at `f62e51cc2` (counted with `git grep -n -F` at that commit). Marked:
- uses the walk (a refuse with no flagged codes), final-tree lines: `e2e/screening-pipeline.spec.ts:206` (SCP-4), `:235` (SCP-5), `:261` (SCP-6), `:660` (SCD-3), `:802` (SCD-4); `e2e/screening-judge.spec.ts:585` (SPM-1); `e2e/screening-photos.spec.ts:257` (SDP-11).
- uses the script: `e2e/screening-test-sets.spec.ts:180` (SPT-1) and `:703` (SPT-5), final tree.
- read and not changed, with why: every other `pipelineMove` hit is a `"hold"`, a `"pass"`, or a `"refuse"` that passes flagged codes (`e2e/screening-judge.spec.ts:62`, `e2e/screening-readings.spec.ts:102` and `:253`, `e2e/screening-pipeline.spec.ts` the call that passes `flagged`, `e2e/helpers/screening-paths.ts:339`); `e2e/helpers/screening-judge.ts:54` is `cleanAnswer`'s own body (a first-pass clean answer at risk 0.2); `e2e/screening-judge.spec.ts:117` (SJB-1) is a clean answer at risk 1 in a market whose switch is off and asserts no decision; `e2e/screening-judge.spec.ts:242` is risk 0.1; `e2e/helpers/messages-scene.ts:56` `msgClean` is a message judge at risk 0; `e2e/screening-photos.spec.ts:158` is a FIRST-pass answer at risk 1, which routes to the second judge and refuses nothing; `e2e/helpers/screening-moves.ts:303` and `:304` at the base are the walk's own two answers (changed).
- `refusedAd` callers: `rg -n "refusedAd\(" e2e` — every call passes flagged codes (`e2e/notifications-core.spec.ts:168,169,237`, `e2e/my-listings-screening.spec.ts:74,107,132,314`, `e2e/screening-pipeline.spec.ts` its callers with `flagged` or a `fixable` code).

INC-1900 growers' callers. `rg -n -e 'inOneWindow\(' -e 'withinPreviewBudget\(' -e 'afterTotpStep\(' e2e --glob '*.spec.ts'` — 32 hits in 21 spec files at `f62e51cc2` (`git grep -n` and `git grep -l` at that commit). Whether a fixed `test.setTimeout` follows the call in the same test: only SPT-4 (`e2e/screening-test-sets.spec.ts` at the base: `inOneWindow` at :252, `test.setTimeout` at :255). The others: the calls that read the budget only (`withinPreviewBudget`, `afterTotpStep`) or that a fixed limit precedes. I judged this by the brief's own definition and the supervisor's prototype census (lane L1642); I did not read every test body of the 20 other spec files line by line.

CENSUS-ITEM definition. A refusal from a second answer with no code, as `pipelineMove` and `sptScript` produced it: the second pass's answer `codes: []` at a risk at or above the mark, which `screening_route_core` refuses (`:237` to `:241`). Tests that assert such a refusal: SCP-4, SCP-5, SCP-6, SCD-3, SCD-4, SPM-1, SDP-11, SPT-1, SPT-5.

CENSUS-ITEM tests. Reads of a refusal the helpers make, after this task: SCP-4 (the three verdicts' passes `rules`, `first`, `second`; the last's decision `refuse`; now also its codes, exactly one, scratch); SCP-5, SCD-3, SCD-4, SPM-1, SDP-11 (the refusal `applied`, the ad `rejected`, nothing about codes); SCP-6 (the first verdict is final: update and delete refused); SPT-1 and SPT-5 (the run's counts, unchanged). Reads of the instructions and versions: SJT-1, SJA-5, SDA-3 and SJT-7 (`src/server/screening/judge-tasks.test.ts`), MJT-1 (`src/server/screening/message-judge.test.ts`), GWC-16 (`src/server/ai/gateway.census.test.ts`, cited only), `src/server/ai/response-schema.test.ts`, `src/server/screening/rules-version.test.ts` (its own mock stamps). Read and passing unchanged: `src/server/screening/worker.test.ts:880` and `src/server/jobs/screening-run.test.ts:407` hold a literal `model_version: "screening_message_first:1"` fixture string, not a read of the task's version.

CENSUS-ITEM lists. `rg -n -e 'screening-moves' -e 'screening-paths' -e 'plantPolicyCode' scripts`: no hit names `plantPolicyCode` or `screening-moves`; the 14 hits are all in `scripts/conformance/e2e-helpers-allowlist.txt` (lines 63, 64, 79, 84, 86, 88, 91, 92, 94, 96, 97, 113, 114, 115), each a spec that defines a name equal to one of `e2e/helpers/screening-paths.ts`'s exports (`scratchSeller`, `listingRow`, `asked`, `scratchMarket`, `heldAd`, `refusedAd`), read by `scripts/conformance/e2e-helpers.test.ts`. The moved export has no line there and gains none; the helper keeps `plantPolicyCode` as a re-export, and that census passes on the final tree (the laws: 208 files, 1254 passed, 1 skipped). `scripts/conformance/ai-task-versions.txt` is the one list that changes (GWC-16 reads it): seven lines.

CENSUS-ITEM old-file-readers. `rg -n "plantPolicyCode" e2e scripts` — importers: `e2e/messages-judge.spec.ts:22`, `e2e/screening-judge.spec.ts:14`, `e2e/messages-safety.spec.ts:25`, `e2e/screening-test-sets.spec.ts:8`, `e2e/admin-services.spec.ts:32`, `e2e/notifications-core.spec.ts:20`, `e2e/screening-photos.spec.ts:6`, `e2e/screening-readings.spec.ts:7`, `e2e/ad-translation-jobs.spec.ts:25`, `e2e/screening-pipeline.spec.ts:15`; each still imports it from `./helpers/screening-paths` by the re-export (typecheck passes; the four specs ran whole).

CENSUS-ITEM second-readers: not applicable — no product export changes. CENSUS-ITEM chunk-graph: not applicable — no file a page downloads changes (checked, not assumed: the new sentences are in no `dist/client` asset and are in `dist/server`; the only importers of `src/server/ai/tasks` outside `src/server/` are two `import type` lines, `src/routes/api/listings/assist.ts:17` and `src/routes/api/admin/categories/generate-image.ts:6`).

CENSUS-ITEM environments: no new secret and no new setting; the judges' models are unchanged. CENSUS-ITEM cell-meaning: not applicable. CENSUS-ITEM first-download: not applicable — no file under `src/` that a page downloads changes (the proof is in chunk-graph above); `bun run checks` printed one NOTE, in §12.

CENSUS-ITEM mechanisms: the two named in THE SYSTEM: `pipelineMove` (`e2e/helpers/screening-moves.ts:283` on the final tree; `plantPolicyCode` is at `:62` and the new `marketRuleOf` at `:82`) and `sptScript`; and the instructions generated from the data file under GWC-16; `inOneWindow` (`e2e/helpers/rate-window.ts:18`, read and not changed: it still grows the budget by `left + 5_000` at `:27`).

CENSUS-ITEM callee-codes. `screening_record` (`supabase/migrations/20261213082236_894a597d-f7f0-41e8-b98b-b4bffcb56097.sql:42`) reads the answer through `screening_answer_read` (`supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql`): a second-pass code that is an active `screening_policy` row with `country_code` null or the ad's market is accepted and recorded; a code that is not (unknown, inactive, another market's) answers `door_refuse('badValue', 'code')` and writes nothing. `screening_route_core` (`:237`) then routes a flagged second answer to `refuse`, a `severe` code to `hold`. The walk names only an active scratch `rule` code of the ad's own market, so it lands as a refusal that names its rule.

PREMISES.
- OPEN, INC-1642 RED-FIRST: shown. Against the base's two helpers (`git show origin/dev:e2e/helpers/screening-moves.ts` and `…/screening-paths.ts` written into the working tree, never committed) with the patched spec, SCP-4 failed in both projects at `e2e/screening-pipeline.spec.ts:219`: `Error: SCP-4: the refusal names one code`, `Expected length: 1`, `Received length: 0`, `Received array: []` (`2 failed`, log `/tmp/ethio-scratch/cursor-stage2-1642/redfirst-scp4-c.log`). Then both helpers were restored from the index (`git diff` empty) and SCP-4 passed in both projects (`2 passed (23.3s)`). A first attempt with only `screening-moves.ts` at the base stopped at load (`SyntaxError: The requested module './screening-moves' does not provide an export named 'plantPolicyCode'`, no test ran), which is why both helpers were put back to the base.
- SOURCE, the decision as it stands: `supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql:237` to `:241`: no code and a risk under the mark passes; anything else refuses. Unchanged.
- OPEN, whether any other browser test makes a refusal from a high risk with no rule beyond the consumers: none. `rg -n -e 'risk: *(0?\.[5-9][0-9]*|1(\.0+)?)\b' e2e` (every answer at risk 0.5 or more): `e2e/helpers/screening-judge.ts:64` is `flagAnswer` (carries a code); `e2e/screening-judge.spec.ts:117` is SJB-1 (shadow, no decision); `e2e/screening-photos.spec.ts:154` to `:189` carry codes or are first-pass answers; `e2e/helpers/screening-paths.ts:150` is `plantVerdict`, which INSERTS a verdict row by the service role and goes through no decision door (K2, §6). The two changed files and SCP-4/SPT-1/SPT-5 are the rest.
- OPEN, INC-1900 CONTROL: SPT-4, run whole inside the spec file, with its limit set first, passed in both projects (§5). No runtime red was asked.
- SOURCE, the instructions' lines: the 1642 data file's lists are what `judge-instructions.ts` holds; SJT-1 and SJA-5 prove each joined text equal to the file's lines and sha256 and equal to the s2s lists with the two sentences after the Allowed line and, for the second judge and the appeal, without the price words; they pass.

CENSUS-ITEM whole-app-calls: not applicable — no route or screen changes. CENSUS-ITEM user-cases and permission-owner: not applicable — no screen, door or permission changes.

CENSUS-ITEM findings: §13. CENSUS-ITEM gate-reach: SCP-4 (red then green), SPT-1, SPT-5, SPT-4, SJT-1, SJA-5, SDA-3, MJT-1, GWC-16 — all ran and pass (§5). CENSUS-ITEM seeded-gates: none, as the brief says.

CENSUS-ITEM queued: the decision's database file (lane L1642, Lovable) is not this task's. After the merge the operator Publishes; the rules version rises and every language's proof runs again by itself.

## 5. Tests

Ids changed (no id added, no id renamed; `scripts/test-ids.test.ts` passes in the laws): SCP-4 (scratch market, the added assertions), SCP-6 (scratch market), SPT-1 and SPT-5 (plant `rule`, `sptScript(tag, severe, rule)`), SPT-4 (the order of `test.setTimeout` and `inOneWindow`), SJT-1, SJA-5, SDA-3 (reads and versions), MJT-1 (version 2). Assertions that changed shape: SCP-4 gained two `expect`s on the last verdict's codes; SJT-1, SJA-5 and SDA-3 now read the new data file; their expected values moved with the brief's numbers (versions 4, 4, 4; the new sha256 values). No assertion was loosened and no timeout raised (SPT-4's `120_000` moved above its helper; SPT-1 and SPT-5 keep theirs).

Gate commands, on the final code tree:
- `bun run typecheck`: exit 0 (also in the gate, `build-and-check › Typecheck` PASS).
- `bun run lint` (`eslint . --max-warnings 0`): exit 0.
- `bunx vitest run src/server/screening/judge-tasks.test.ts src/server/screening/message-judge.test.ts src/server/ai/gateway.census.test.ts src/server/screening/rules-version.test.ts src/server/screening/worker.test.ts src/server/jobs/screening-run.test.ts src/server/ai/response-schema.test.ts`: `Test Files  7 passed (7)`, `Tests  90 passed (90)`.
- `bunx vitest run scripts --maxWorkers=2` (the laws), run twice (before the feature-doc commit and after it): both `Test Files  208 passed (208)`, `Tests  1254 passed | 1 skipped (1255)`.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-1642.md --at 5b734e704`: `[check-go] no finding`.
- `bun run checks`, fast line: `checks (fast): 27 PASS · 0 FAIL · 1106s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`; last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1197s`. NOT RUN, each with the reason the script printed: `scope` (2 steps: the Actions API's artifacts, only in a GitHub run), `lovable-guard-ran` (the Actions API), `build-and-check › Workflow lint` (pinned binary linux/x64; this machine darwin/arm64), `Install dependencies` of `build-and-check`, `component-tests`, `changed-tests`, `i18n-usage-map`, `dependency-audit`, `bundle-budget` (the sandbox's dependencies are already installed; a package change is its own turn), `secrets-scan` (gitleaks pinned linux/x64), `dependency-audit › Audit` (the advisory service is not reachable from the sandbox), `e2e-preflight` (4 steps: compares migrations with ethio-staging through credentials the script never holds), `e2e` (6 steps: merges the browser lanes' artifacts from GitHub), `promote` (4 steps: only CI promotes), `semgrep › Upload SARIF` and its warning step (GitHub's code-scanning upload). Semgrep scanned (counts only) and passed.
- `bun run test:unit` (the whole unit suite, run after the gate for a number of my own): `Test Files  1022 passed (1022)`, `Tests  7501 passed | 1 skipped (7502)`, `Errors  1 error`, exit 1. The error is an unhandled one from `src/features/posting/map/map-pin-dropper-offline.test.tsx`, a file this diff does not touch; named in §12 and §13. `bun run checks`' `component-tests` step, which ran the same tree, passed.

Browser runs, locally, from this computer's shell, against ethio-staging through `bun run e2e:local` (the three `E2E_SUPABASE_*` names were set, checked by name only; port 4173 free; Chromium cached), projects `mobile-360` and `desktop-1280`, 0 retries:
- red-first, SCP-4 with the base helpers: `2 failed` (above); green, SCP-4 with the final helpers: `2 passed (23.3s)`.
- `e2e/screening-pipeline.spec.ts`, whole and alone: `45 passed (8.3m)`, `1 skipped` (SCD-4 in `mobile-360`: the test is `@global-state`, one project by design; my diff adds no `skip`), exit 0, 0 `ssr-error` lines in the run's output. SCP-4, SCP-5, SCP-6, SCD-3 and SCD-4 pass in the projects that run them.
- `e2e/screening-test-sets.spec.ts`, whole and alone: `6 passed (1.5m)` (SPT-1, SPT-4 and SPT-5 in both projects), exit 0, 0 `ssr-error` lines.
- `e2e/screening-judge.spec.ts`, whole and alone: `20 passed`, `4 skipped (3.0m)`, exit 0, 0 `ssr-error` lines. The 4 skips are SJA-13 and SST-12 in both projects: each says "needs the lane seed (DEC-627): it runs on CI's temporary backends, never on ethio-staging"; the file is unchanged by this diff and has the same two `test.skip` lines as the base. SJB-1 and SPM-1 pass in both projects.
- `e2e/screening-photos.spec.ts`, whole and alone: `8 passed (1.2m)`, exit 0, 0 `ssr-error` lines. SDP-11 passes in both projects.
- The server's own log file was not opened separately; the `ssr-error` counts are of each run's output. The log files are under `/tmp/ethio-scratch/cursor-stage2-1642/` (named in §12).

J-audit (`e2e/**` changed): J1 every planted row is a scratch row (the market from `scratchMarket()`, the code starts `e2e_`); J3 SCP-4's and SCP-6's markets are pushed to the file's `markets`, which `reapScreening` removes in `afterEach` with the market's policy rows; J4 SCP-4 reads the verdict's codes from the database (`verdictsOf`); J5 no locator; J6 no global list; J7 no `waitForTimeout`; J2, J8, J9 not touched; no `.first()`, no `test.only`, no new `skip`.

What CI proves instead: every lane and the repeat lane run all the specs that import `e2e/helpers/screening-moves.ts` (directly or through another helper) and those that import `e2e/helpers/screening-paths.ts`, and the specs that import `e2e/helpers/rate-window.ts`; and SJA-13 and SST-12, which need the lane seed. The brief's COUNT commands give 19, 15 and 16 at its base (`git grep` at `5b734e704`: 19, 15, 16, equal to the brief); on the final tree they give 21, 17 and 16, because #237 added two importing specs, `e2e/messages-safety.spec.ts` and `e2e/messages-seller-tools.spec.ts` (`diff` of the two lists). I did not run those two specs locally; CI's lanes ran them (§11).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "plantPolicyCode" e2e scripts`; `rg -n "refusedAd\(" e2e`; `rg -n -e 'pipelineMove\(' -e 'sptScript\(' -e 'cleanAnswer\(\{ risk' -e 'codes: \[\], risk' e2e`; `rg -n -e 'risk: *(0?\.[5-9][0-9]*|1(\.0+)?)\b' e2e`; `rg -n "plantVerdict|plantRefusals" e2e`.
- `e2e/helpers/screening-paths.ts:134` `plantVerdict` and `:163` `plantRefusals` insert a `refuse` verdict row (risk 1, no codes) straight into `screening_verdicts` by the service role. Users (`rg -n -e 'plantVerdict' -e 'plantRefusals' e2e`): the helper's own `:168` and `:188`, `e2e/admin-services.spec.ts:1785`, `:1994`, `:2044`, `e2e/screening-readings.spec.ts:78` and `:174`, and `e2e/screening-pipeline.spec.ts` (`plantRefusals`). They make no refusal through a decision door, so the decision's coming change does not reach them (by my reading of `screening_record` and `screening_route_core`, the only callers of the route core I met); left (the brief's concern is the helpers' refusal walk).
- `e2e/screening-pipeline.spec.ts:868` defines a local `refusedAd` with `flagged = []` as its default, beside the shared `refusedAd` at `e2e/helpers/screening-paths.ts:314`: a second local version of one helper. Every caller passes flagged codes; left, named.
- `e2e/screening-photos.spec.ts:158` sends a first-pass answer at risk 1 with no code; it routes to the second judge and refuses nothing; read and not changed.
- `rg -n -i "price that does not fit" src e2e scripts` finds only `src/server/screening/judge-tasks.test.ts:38` (a comment), `:77` (`PRICE_WORDS`) and `:175`, `:323` (the two `not.toContain`): the old words stand in no instruction and no other file.

## 7. Allowlists and guards

No allowlist line added, removed or changed (`git diff origin/dev..HEAD --stat -- 'scripts/conformance/*allowlist*'` is empty). `scripts/conformance/ai-task-versions.txt` is a census record, not an allowlist: 7 lines changed (`screening_first`, `screening_second`, `screening_test_first`, `screening_test_second`, `screening_appeal` 3 to 4 with their new hashes; `screening_message_first`, `screening_message_second` 1 to 2), the file keeps its line count; GWC-16 passes on it. No guard added (the brief says none). Guard self-tests: the laws include each census's own planted proof and pass.

## 8. Strings

None. The brief carries `no-new-string`; no `t(` key was touched (`git diff origin/dev..HEAD` holds no `src/i18n` path and no `t(` call). `bun run i18n:usage` not needed; the gate's `i18n-usage-map` (build-equals-fresh) passed. The judges' instruction text is model input, not a screen string.

## 9. Migrations

None. No file under `supabase/migrations` is in the diff.

## 10. Departures

1. The base moved before the lane began. Rule 00 step 1: `git diff --name-only 5b734e704..origin/dev` lists 83 paths (55 commits, the merge of #237 `cursor/stage3-x1`). The ones the brief names: `e2e/helpers/screening-moves.ts` (this task changes it; the one the brief anticipates), `roadmap.md` (line 3, which the task rewrites on the line as `dev` has it), and, read and not changed by this task, `e2e/helpers/scratch-market-rows.ts` (the remover of a planted policy code's rows) and `e2e/helpers/screening-judge.ts` (`cleanAnswer`, `flagAnswer`). I read what #237 changed in each (`git diff 5b734e704..origin/dev -- <file>`): `scratch-market-rows.ts` gained the removal of a question's screening jobs and its policy-row removal is untouched; `screening-judge.ts` gave `flagAnswer` a defaulted `box` parameter and the message judges to its deps, so `sptScript`'s `flagAnswer(severe)` still fits; `screening-moves.ts` has one #237 hunk, in `jobFirst`, away from the lines this lane edits. Rule 00 says STOP when a changed file is named by the task. I went on because the brief names exactly this case: "dev may have moved since 5b734e704 (Stage 3's open lane `cursor/stage3-x1`, #237, changes `e2e/helpers/screening-moves.ts`, and the supervisor's trial merge applies this patch over that lane's tip with no conflict). A conflict is resolved keeping both sides' meaning and named under Departures." The tree of `origin/dev` (`f62e51cc2`) differs from that lane's tip (`a6cea4eee`) in two files only (`src/features/admin-notices/notice-control-page-states.test.tsx`, `src/features/admin-notices/role-query.census.test.ts`), none in this scope; the patch applied with no conflict. The brief's line numbers moved with #237 (`pipelineMove` is at `e2e/helpers/screening-moves.ts:283` on the final tree and was at `:228` on `f62e51cc2`; the brief says `:222` at its base).
2. Rule 00 step 7 says no spec file runs whole locally unless the turn wrote it new. The brief's STEP 3 and OWED RUN say each of the four specs runs whole; I ran them whole, as the brief says.
3. `docs/features/screening-judges.md` is edited (commit `fa5449001`), which the brief does not enumerate. Reason: it said the instructions come from the s2s data file, that "the three tasks stand at version 3", and that `plantPolicyCode` lives in `screening-paths.ts`; each was false after this change, and rule 10 asks a structural change to update its feature doc. It is in the standing allowance (`docs/features/**`). Facts only.
4. The code commit's subject (`adcc32bb4`, `cursor-stage2-1642: refusals name a rule, judges' price words, SPT-4 order`, 74 characters by `awk '{print length($0)}'`) is two over rule 00 step 4's 72. I tried `git commit --amend` before any push; the `beforeShellExecution` hook refused it ("an amended commit … never run"), and I did not look for another way. The subject stands as committed; the message body is accurate.
5. Brief STEP 3 says to open the pull request and mark it ready FIRST, then ONE push. A pull request needs its branch on the remote, so (rule 00 step 9) it is one push, then `gh pr create` (not a draft, so it is ready at once). The report's last commit is a second push, after CI (rule 00 step 10), before I say the task is done.
6. The brief contradicts itself on the operator's step: STEP 4 says "the operator's steps: none (no database file, no Publish)"; LIMITS and `queued` say "Publish after the merge". The instructions and versions are server code that only a Publish makes live, so §12 names Publish as the step; the supervisor rules which text stands.
7. I copied the data file into `docs/governance/briefs/` first (byte for byte, checksum checked), then moved that copy aside to `/tmp/ethio-scratch/cursor-stage2-1642/precopy-data.json` because the prototype creates the same path; the patch's copy is the committed one, checksum-equal.
8. The first backgrounded start of the red-first run printed only the build and ended with no test output and no exit status; I ran it again in the foreground. The brief's CONTROL for INC-1900 was run as part of the whole spec, not as its own command.

STOPs and rulings in the turn: none stopped the turn.

## 11. CI

The base's CI (`git show origin/ci-evidence:docs/tracking/ci-status.md | head -6`):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `f62e51cc29ad9686f9c6ae7afcb45d8e06cf1301` (short `f62e51c`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-20T21:20:39Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50679763386
```

Two-step check: (1) the conclusion is SUCCESS; (2) the reported commit `f62e51cc29ad9686f9c6ae7afcb45d8e06cf1301` equals `git rev-parse origin/dev` at orient, so the line is current, not stale. Its lanes were skipped (the code tree was proven by run 50672740112); `e2e-last-failure.md` and `guards-last-failure.md` name no failure. `local-backend-proof.md` is the old non-gating file for `8ede104b9` (read, not judged). No red of an earlier turn to fix.

This pull request's run, [#240](https://github.com/tesfayekb/ethio-marketplace/pull/240), on the pushed head `a11f1cb45ae94a2a13504a591cb85e2a10805d07` (the code is unchanged since `fa5449001`; the report commit rides on it; it was pushed once, so this is the run of the last code commit). `gh pr checks 240 --watch --interval 60` exited 0; the list afterwards, pasted (`gh pr checks 240`, name — state (duration)), 47 lines: 45 `pass`, 2 `skipping`:

```
Analyze (actions) — pass (44s)
Analyze (javascript-typescript) — pass (1m49s)
Analyze (python) — pass (56s)
Browse-path guard (no RBAC seam on the marketplace path, with self-test) — pass (10s)
Build, typecheck, lint — pass (2m23s)
Changed test files, each alone — pass (14s)
CodeQL — pass (1s)
Component tests — pass (11m34s)
Dependency vulnerability audit (enforcing on high/critical) — pass (9s)
E2E (Playwright, ethio-staging) — pass (30s)
E2E lanes / Backend images (DEC-309) — pass (18s)
E2E lanes / Lane 1 on temporary Supabase — pass (19m16s)
E2E lanes / Lane 10 on temporary Supabase — pass (14m16s)
E2E lanes / Lane 11 on temporary Supabase — pass (16m15s)
E2E lanes / Lane 12 on temporary Supabase — pass (13m50s)
E2E lanes / Lane 13 on temporary Supabase — pass (13m57s)
E2E lanes / Lane 14 on temporary Supabase — pass (15m7s)
E2E lanes / Lane 15 on temporary Supabase — pass (15m43s)
E2E lanes / Lane 16 on temporary Supabase — pass (15m16s)
E2E lanes / Lane 2 on temporary Supabase — pass (12m24s)
E2E lanes / Lane 3 on temporary Supabase — pass (13m54s)
E2E lanes / Lane 4 on temporary Supabase — pass (13m4s)
E2E lanes / Lane 5 on temporary Supabase — pass (13m14s)
E2E lanes / Lane 6 on temporary Supabase — pass (15m42s)
E2E lanes / Lane 7 on temporary Supabase — pass (13m11s)
E2E lanes / Lane 8 on temporary Supabase — pass (15m50s)
E2E lanes / Lane 9 on temporary Supabase — pass (14m43s)
E2E lanes / Lane email on temporary Supabase — pass (4m35s)
E2E lanes / Lane repeat on temporary Supabase — pass (21m6s)
E2E lanes / Lane smoke on temporary Supabase — pass (8m56s)
E2E lanes / Lane webkit on temporary Supabase — pass (16m34s)
E2E lanes / Summarize temporary backend lanes — pass (13s)
E2E preflight (migration parity, staging) — pass (16s)
First-paint bundle budget (gzipped ceiling) — pass (24s)
Gitleaks secrets scan — pass (12s)
Hardcoded string scan (enforcing) — pass (8s)
Import gate guard (with self-test) — pass (10s)
Listing-write seam guard (with self-test) — pass (8s)
Lovable branch guard (DEC-413) — skipping (0)
Lovable branch guard ran (INC-1460) — pass (8s)
Marketplace weight guard (no heavy deps on the first-paint path) — pass (6s)
Migration linter (with self-test) — pass (1m18s)
Promote to main (fast-forward on green) — skipping (0)
Scope (docs-only push, DEC-365) — pass (10s)
Semgrep (enforcing on ERROR) — pass (4m24s)
Semgrep OSS — pass (4s)
i18n used-on map is fresh (U4i ②) — pass (26s)
```

The two `skipping` are the Lovable branch guard (it judges Lovable's branch; `Lovable branch guard ran (INC-1460)` passes) and `Promote to main`, which runs only on `dev`. All sixteen numbered lanes, smoke, email, webkit and the repeat lane ran and passed, so the 21 specs on this tree that import the changed helpers (the brief's COUNT command), SJA-13 and SST-12 (the lane-seed tests) and the two specs I did not run locally, `e2e/messages-safety.spec.ts` and `e2e/messages-seller-tools.spec.ts`, were run by CI. `Component tests` (the whole unit suite) passed on this tree, without the unhandled error my local whole-suite run printed (§13, finding 1). The bundle budget job passed, so the `/admin/notices` NOTE did not become a failure. No red; no re-run.

`git show origin/ci-evidence:docs/tracking/branches/cursor/stage2-1642/ci-status.md | head -6`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `a11f1cb45ae94a2a13504a591cb85e2a10805d07` (short `a11f1cb`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-21T00:17:40Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50697458360
```

Two-step check: (1) the conclusion is SUCCESS; (2) the reported commit equals `git rev-parse HEAD` of the branch (`a11f1cb45ae94a2a13504a591cb85e2a10805d07`), so it is current. The next line of that file reads `Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c85b1fc4fa20… (0 read)`: the lanes were not skipped, they ran. That branch's `e2e-last-failure.md` reads `last E2E run 50697458360 passed` with `Commit: 2d32e544bf8ae2dbc7a8d0dae5dc7c154cf2c895`, a sha that is not on the branch: it is the pull request's test-merge commit (`git fetch origin refs/pull/240/merge` gives that sha; its parents are `f62e51cc2…` (dev) and `a11f1cb45…` (the head) and its tree `4acd13718ffbdddcfaef97dcc0ca86616de53bb6` equals the head's tree), so the browser lanes ran on exactly the tree this report's review line names, with dev as it was. `guards-last-failure.md` for the branch: `No failed build/guard jobs in this run.`

## 12. Limits

- The operator's step: Publish after the merge (no Sync keys: no new message key). The new rules version takes effect then; every language's proof runs again, and Ethiopia's four runs start by themselves. Until a language's proof passes, every ad of that language gets the second judge.
- That a refusal naming no rule is held for a person is the decision's database file, lane L1642 (Lovable); INC-1900's census CF-HELPERS-20 is lane L1642's. Neither is in this task.
- The message judges' new version stamps the messages judged after the Publish (`screening_message_first:2`); no database row reads it.
- No runtime red was made for INC-1900 (it needs a start in the last 150 s of a clock hour; the brief asks none). The census of the other 20 spec files' bodies for a fixed limit after a helper was not read line by line here (§4).
- A whole-suite `bun run test:unit` run ended `Errors  1 error`, exit 1, from `src/features/posting/map/map-pin-dropper-offline.test.tsx` (§13). I did not run it again to see it go away (a local failure is fixed at its cause or named, never retried); I did run that one file alone twice (`2 passed`, no error). `bun run checks`' `component-tests`, on the same tree, passed, and so did CI's `Component tests` job on this pull request (§11). Whether `dev` shows the same error I did not prove (no base build of the unit suite was made).
- `bun run checks` printed `NOTE   NEAR /admin/notices 318.6 / 319 KiB, grew +0.3 since 5b734e70` (DEC-296's near band; the job passes locally). This diff reaches no client asset (§4 chunk-graph), so the growth is in code that arrived on `dev` since the base; I did not build the base to compare, and CI's `bundle-budget` job judges.
- The browser runs went to ethio-staging from this computer's shell; CI's temporary backends ran the same specs and the lane-seed tests (SJA-13, SST-12), which I could not run, and passed (§11). The server's own log was not opened apart from each run's output.
- Scratch copies and logs this turn made are under `/tmp/ethio-scratch/cursor-stage2-1642/` (the red-first and green logs, the four whole-spec logs, `checks.log`, the two laws logs, `unit-all.log`, `rv.ts`, the pre-copied data file); they are the operator's to remove.

## 13. Findings

1. `src/features/posting/map/map-pin-dropper-offline.test.tsx`: in a whole-suite run an unhandled `TypeError: Failed to execute 'dispatchEvent' on 'EventTarget': parameter 1 is not of type 'Event'` is raised from `node_modules/@radix-ui/react-focus-scope/dist/index.mjs:92` (a timer that fires after the test's jsdom window is gone) and makes `bun run test:unit` exit 1 with every test green. The file passes alone, and CI's `Component tests` job passed on this tree; so it shows under the local whole-suite command's load. Not in this lane's scope and not on a path it changed; to be tracked as its own item (rule 10: no known-error debt).
2. `e2e/helpers/screening-paths.ts:134` and `:163` (`plantVerdict`, `plantRefusals`) and `e2e/screening-pipeline.spec.ts:868` (a second local `refusedAd`): §6. A plain duplicate and a fixture insert, not defects of this change.
3. A rule that misled me: rule 00 forbids `commit --amend` only after a push, but the hook refuses it before one too (departure 4), so a subject over 72 characters cannot be repaired once committed. Either the rule should say amend is never available, or the hook should allow it before a push.
4. The brief's STEP 3 "open the pull request … FIRST, then ONE push" cannot be done in that order (departure 5), and STEP 4's "no Publish" disagrees with LIMITS (departure 6).
5. `bun run checks` NOTE for `/admin/notices` (§12), a near-band page whose growth is not this diff's; the supervisor may want the base's line looked at.
6. Security: none found; the new sentences take nothing from the untrusted-text sentence (INC-1619), which stays word for word (SJT-1 holds each instruction's text to the data file's sha256).

## 14. Records

changelog — Stage 2 1642: every refusal the browser tests make names its rule (INC-1642, the test half); the judges' instructions say a price is never by itself a reason (DEC-642, DEC-643, DEC-646), the judges' task versions 3 to 4 and the message judges' 1 to 2; SPT-4 sets its time limit before its window helper (INC-1900)

INC — INC-1642's later word: PART: its test half in cursor-stage2-1642; the decision is lane L1642 (Lovable) — with the commit `adcc32bb4`

INC — INC-1900's later word: PART: SPT-4's order fixed in cursor-stage2-1642; its census CF-HELPERS-20 is lane L1642 (Lovable) — with the commit `adcc32bb4`

register row — none (the judges' instructions stand under the AI gateway's row; no new row)

roadmap — none dictated by the brief (line 3 only, written in the lane)

DEC — none

slip — none
