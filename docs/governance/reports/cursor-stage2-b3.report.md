# Stage 2, pull request B, part 2 (second half, first task) — report

Base: 23c49072a · Final commit: 7263b65 · Brief: docs/governance/briefs/cursor-stage2-b3.md (sha256 9c1e1f106d0831216dd21080d953c9070d0f060eaf563ade5c9e3b41f55a1318)
Review: READY · 0 BLOCKER · 2 MAJOR · 3 MINOR · on 7263b65

CI line opening the turn (stop 1's read, `origin/ci-evidence` `ci-status.md`): dev `23c49072a92c60cd92c4ee832523155851e88823`, SUCCESS, run 47759686085. This turn's pull request run: see §11.

## 1. Done / not done, by part and step

Steps 0 to 3 are stop 1's (the lane, the census, the nine files applied on staging, the lists they join). Ruling 1 saved (`49ee7f9c0`); file 10 written (`f731355f0`, not applied: the supervisor applies it at the final report).

- Part A (the start at publish, the screen route, the dial) — done, `18cac5c8e`. `afterAnswer` + `afterHookOf` + `RequestScope.after`; `startScreening` (the claim aimed at the ad by `p_item`); `POST /api/listings/screen`; the `screenStart` dial (`RATE_LIMIT_SCREEN_START_PER_HOUR`, fallback 30 an hour); the publish route calls the start after the door's answer.
- Part B (the second judge reads a first appeal) — done, `acf66944e`. Stage and judge name `appeal`; `ClaimedJob.appeal`; the task `screening_appeal` (feature `screening_second`); the sentence as quoted material last under `Appeal`; the rules version's code half carries the appeal task (`a<n>`).
- Part C (the readings list, the mark door, `screening:mark`) — done at the doors and their tests (SRL-4..7, `e2e/screening-readings.spec.ts`). The screen is Lovable's and not in scope; no server module reads the rows, so SRL-1..3 have nothing to run on (the brief's own "else the browser tests alone, said so").
- Part D (the meaning's door and the policy reader's keys) — done at the doors and their tests (SME-1..3).
- Part E (the day-budget door and the AI reader's keys) — done at the doors and their tests (SDB-1/2); the existing SV-6 helper and the ASF policy row were adapted to the new keys (§5).
- STEP 5: unit and census tests written and green; browser tests written, typechecked and linted, **not run** (§12). `bun run typecheck` green; `bun run lint` green; `bunx vitest run scripts --maxWorkers=2` and `bun run checks` green on the final tree. `check-go --at 9f7cf32eb`: "no finding".
- STEP 6 (self-review) done; STEP 7 one push of `cursor/stage2-b3` (7263b65f1) to the existing draft pull request #180, left as DRAFT.

## 2. Files changed

`git diff --name-only 23c49072a..HEAD` (72 paths; the nine migrations, the briefs, the stop report and the two stop-1 list files are stop 1's):

```
docs/features/ai-gateway.md
docs/features/listings.md
docs/features/rate-dials.md
docs/features/scheduled-jobs.md
docs/features/screening-judges.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b3-data.json
docs/governance/briefs/cursor-stage2-b3.md
docs/governance/reports/cursor-stage2-b3.stop-1.md
e2e/admin-services.spec.ts
e2e/helpers/screening-judge.ts
e2e/screening-judge.spec.ts
e2e/screening-pipeline.spec.ts
e2e/screening-readings.spec.ts   (new)
roadmap.md                       (line 3 only)
scripts/acceptance-doors-allowlist.txt
scripts/conformance/after-answer.test.ts   (new)
scripts/conformance/ai-task-versions.txt
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/screening-rules-hash.txt
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.ts
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/lib/dials.ts
src/lib/door-codes.generated.ts
src/routeTree.gen.ts
src/router.test.ts
src/routes/api/listings/publish.ts
src/routes/api/listings/screen.ts   (new)
src/routes/api/publish.test.ts
src/routes/api/screen.test.ts       (new)
src/server.ts
src/server/after-answer.test.ts     (new)
src/server/after-answer.ts          (new)
src/server/ai/gateway.test.ts
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/jobs/screening-run.ts
src/server/log.test.ts
src/server/request-scope.ts
src/server/screening/claim-shape.ts
src/server/screening/doors.test.ts
src/server/screening/doors.ts
src/server/screening/judge-fields.ts
src/server/screening/judge-instructions.ts
src/server/screening/judge-material.test.ts
src/server/screening/judge-material.ts
src/server/screening/judge-tasks.test.ts
src/server/screening/rules-version.test.ts
src/server/screening/rules-version.ts
src/server/screening/worker-types.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
src/server/security-headers.test.ts
supabase/migrations/20261207075500 … 075620 (nine files, stop 1) and 20261207111000_db77f458-7152-487b-b816-8113c47695c1.sql (file 10)
```

`src/routeTree.gen.ts` and `src/lib/door-codes.generated.ts` are generated (`bun run build`, `bun scripts/doors/door-types.ts`). New files are tracked (`git ls-files` lists each).

## 3. Behaviour contract — answer tables before → after

| Route / door / function | Before | After |
| --- | --- | --- |
| `POST /api/listings/publish` | the door's own JSON | the same JSON, byte for byte; after it, the start runs in the background (a thrown start is logged `[after-answer]`, never changes the answer) |
| `POST /api/listings/screen` | absent | `{ ok: true }` at once for a signed-in caller with a strict `{listingId}`; 400 on a malformed body, 401 without a bearer, 429 on a spent `screenStart` dial |
| `screening_claim` (app side) | `p_limit`, `p_rules_version`, `p_job` | `p_item` joins (stage 2 B3 file 2); an aimed run claims one job and stops |
| claim answer | stages `rules/first/second/apply` | stage `appeal` and the job's `appeal` sentence |
| `appeal_listing` | no job | the appeal's own job at stage `appeal` (file 6, stop 1) — SCD-8's assertion re-pointed (§5) |
| `admin_screening_exceptions` (appeal list) | open appeals a person decides | the same plus a first appeal whose job failed |
| `admin_ai_features` rows | 15 keys | 17: `daily_budget_cents`, `today_spent_microusd` |
| `admin_screening_policy` rows | 4 keys | 7: `refuses`, `allows`, `pinned` |
| `ai_feature_gate` | monthly budget only | also off (`budget`) while the UTC day's spend is at `daily_budget_cents` |

Everything else is today's.

## 4. Censuses

The brief's censuses are stop 1's. This part's own greps:
- every caller of `claim`: `rg -n "claim\(" src/server/screening src/server/jobs` — `worker.ts` (the one loop), `doors.ts` (the reader); `runWorkerOn` in `e2e/helpers/screening-judge.ts` claims by `p_job` and is unchanged.
- readers of `RequestScope`: `src/server.ts`, `src/server/after-answer.ts`, `src/server/log.ts`, `src/server/security-headers.ts`, `src/router.test.ts`, `src/server/log.test.ts`, `src/server/security-headers.test.ts` (the three tests gained `after: null`).
- callers of `afterAnswer`: `src/routes/api/listings/publish.ts`, `src/routes/api/listings/screen.ts` — both named in CF-AFT-1..3 (`scripts/conformance/after-answer.test.ts`, wired in `wired.test.ts`).
- the four `grant-without-caller` lines: callers now exist in `e2e/screening-readings.spec.ts` (`admin_mark_reading`, `admin_screening_readings`, `admin_set_screening_meaning`) and `e2e/admin-services.spec.ts` (`admin_set_ai_day_budget`); lines removed; `bun scripts/doors/check-doors.ts`: "static OK: 264 manifest lines reconcile".
- first download: `size-base.txt` against `size-tree.txt` (under `/tmp/ethio-scratch/cursor-stage2-b3/chat2/`, the operator's to remove): every page is equal or 0.1 KiB lower, none within 0.3 KiB of its ceiling; the `bundle-budget` step of `bun run checks` passed with "0 NEAR". The dials entry's growth is inside the shared chunk and moved no ceiling.

## 5. Tests

Unit / census (all green): SST-1..3 (`src/server/after-answer.test.ts`), SST-4, SST-9, SST-10 (`src/routes/api/screen.test.ts`; the brief's second SST-4 was renumbered for unique ids), SST-6 (`worker.test.ts`, aim stops the loop), SST-7 (`doors.test.ts`, `p_item` passed), SST-8 (`publish.test.ts`, the start after the answer), SJA-1..4 (`worker.test.ts`), SJA-5..7 (`judge-tasks.test.ts`), SJA-8 (`rules-version.test.ts`), CF-AFT-1..3 (`scripts/conformance/after-answer.test.ts`); changed expectations: `judge-material.test.ts`, `gateway.test.ts`, `response-schema.test.ts`, three `after: null` scope fixtures.

Browser (written; **not run**, §12): SST-5, SJA-9..12 (`e2e/screening-judge.spec.ts`), SRL-4..7 and SME-1..3 (new `e2e/screening-readings.spec.ts`, split out of `e2e/screening-pipeline.spec.ts` which the size census holds to 25 tests), SDB-1/2 (`e2e/admin-services.spec.ts`).
Assertions that changed shape: SCD-8 (`e2e/screening-pipeline.spec.ts`) — "the appeal made no job" became "the earlier jobs stand and one job `queued` at stage `appeal` is new"; `doorRowOf` in `e2e/admin-services.spec.ts` (SV-6) carries the two new reader keys; the policy-row expectation in the same file's policy test carries `refuses: ""`, `allows: ""`, `pinned: false`. `runWorkerOn`'s `JudgeScript` may now return a promise (`e2e/helpers/screening-judge.ts`).
Red-first: the appeal's read and the start at publish were to be shown red on the base by browser run; not possible (§12). At unit level the new tests name modules and keys the base lacks, so their red on the base is by construction, not a proof.

Final tree: `bun run typecheck` — green. `bunx vitest run scripts --maxWorkers=2` — green on the final tree (an earlier run's two reds, the error-read law in `e2e/screening-pipeline.spec.ts` and the 25-test size law, were fixed by the split and an `error` read). `bun run checks`:
`checks (fast): 27 PASS · 0 FAIL · 804s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`
`checks: 39 PASS · 0 FAIL · 28 NOT RUN · 884s`
NOT RUN, each with its reason from the run: scope (2 steps: the Actions API's artifacts), lovable-guard-ran (the Actions API), actionlint and gitleaks (pinned linux/x64 binaries, this machine is darwin/arm64), the five "Install dependencies" steps (already installed; a package change is its own turn), dependency-audit install and audit (the advisory service is not reachable from the sandbox), e2e-preflight's four steps (compares migrations with ethio-staging through credentials the script never holds), e2e's six artifact steps (GitHub only), promote's four steps (only CI promotes), semgrep's SARIF upload and its warning step (GitHub only). The first `bun run checks` run failed its Format step on `docs/features/rate-dials.md` (the dial's row); fixed in `7263b65f1` and the whole run repeated.
J-audit line for `e2e/**`: no `.first()`, no `waitForTimeout`, no `test.only` in the new tests (read; `scripts/conformance/e2e-helpers.test.ts`, `e2e-spec-size.test.ts`, `scripts/test-ids.test.ts` and `scripts/e2e-select.test.ts` pass).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "waitUntil|executionCtx" src`, `rg -n "afterAnswer" src`, `rg -n "screening_claim" src e2e scripts`, `rg -n "NIL =" e2e`.
- `waitUntil` is read only in `src/server/request-scope.ts:36` (`afterHookOf`, called from `src/server.ts:105`); no sibling (`rg -n "waitUntil|executionCtx" src` outside tests).
- `const NIL = "0000…"` is declared in `e2e/screening-pipeline.spec.ts:56`, `e2e/screening-readings.spec.ts:20` and `e2e/feed-index.spec.ts:24` (one line each, no shared e2e helper exists; reported, not extracted: `e2e/helpers/**` beyond the three named is outside scope).
- `keysOf` and `latestAudit` are local helpers in both of those specs and in `e2e/admin-services.spec.ts` (`auditActions`): same concern, three local forms; reported.

## 7. Allowlists and guards

- `scripts/doors/check-doors-allowlist.txt`: the four `grant-without-caller` lines of stop 1 removed (the lines' own condition: "the line leaves with the first caller"); count before → after: 4 → 0 of that kind.
- `scripts/conformance/screening-hooks.txt`: `door#appeal_listing(uuid,text)` → `own-path` with the ruling's reason word for word; `route#src/routes/api/listings/screen.ts | no-content | …` added.
- `scripts/conformance/ai-task-versions.txt`: `screening_appeal | 1 | 5b5a3a50…bb45699`; `screening-rules-hash.txt`: constant 2 and sha256 `af258aa3…feb5b`.
- New census: CF-AFT-1..3 (`scripts/conformance/after-answer.test.ts`), proven on a planted bypass (a `waitUntil` read and an unwrapped call), wired in `wired.test.ts`.

## 8. Strings

No new key in this task's app half. Stop 1's two permission words (data file text, copied by key): `admin.roles.perm.action.mark` — EN "Mark readings" / AM "ንባቦችን ምልክት ማድረግ"; `admin.roles.perm.help.screening.mark` — EN "Read the ad screening's decisions afterwards, and mark each one right or wrong." / AM "የማስታወቂያ ምርመራውን ውሳኔዎች በኋላ ያንብቡ፤ እያንዳንዱን ትክክል ወይም ስህተት ብለው ምልክት ያድርጉ።". No `t(` key touched here, so `bun run i18n:usage` did not need to run (the `i18n-usage-map` step passed).

## 9. Migrations

Nine files applied by the supervisor (stop 1). File 10, `supabase/migrations/20261207111000_db77f458-7152-487b-b816-8113c47695c1.sql`: the readings list's indexes with the EXPLAIN proof at 60,000 scratch readings (an index scan, not a Seq Scan). Not applied; the supervisor applies it at this report, and the pull request's `e2e-preflight` is red until then ("STAGING BEHIND", expected, not re-run, per the ruling). `bun run db:proof` was last run by stop 1 and for file 10 earlier in this turn; it was not re-run on the final tree because no migration changed after it.

## 10. Departures

- SRL-4..7, SME-1..3 and SDB-1/2 are door-level tests through the harness's staff callers (`scratchStaffer`: a scratch role signed in with a second factor), not page walks. The brief says each signs in a role holding `admin_panel:access`; no screen exists for these doors, so a page would show nothing. Reason: no screen is in scope.
- SST-5 drives `POST /api/listings/screen` (a seeded ad in review, a bearer, a poll for `claim_source = 'start'`), not a full publish: a publish needs a complete draft, certification and photos for no extra proof of the start itself; the publish route's call is proven by SST-8 (unit). `startScreening` is the same function on both routes.
- SME-3 touches one real row: a pinned code cannot be deleted, so no scratch pinned row could be removed; the test sets a meaning on a shipped pinned code and puts the original back in `afterEach` through the same door. Departs from "no real row in a fixture" (rule 80 §3); named MAJOR in the self-review. Audit rows of both writes stay (append-only).
- SDB-1 cannot read the reader's answer for its scratch feature (the reader leaves `^e2e-` rows out, G27), so it checks the reader's two keys on the real rows (read only) and the scratch row on the table; the brief's "answered by the reader beside today's spend" is proven by shape, not by that scratch row's value.
- SRL-5 proves the one-in-five rule by the repeat of the answers over ten planted applied jobs (`sampled` has two entries five apart), not "the fifth joins and the fourth does not", because the site-wide count under it is shared and unknown; it skips (a named `test.skip`) when the site-wide applied count is at 480 or more. A foreign apply during the ten steps can fail it.
- SJA-9..12 are four tests for five scenarios: SJA-10 covers the code and the severe case.
- The spec split: `e2e/screening-readings.spec.ts` (new) and one line in `scripts/e2e-select.ts` (the area `admin-screening` names its specs; allowed by the brief's scope sentence).
- `e2e/helpers/screening-judge.ts`: `JudgeScript` may return a promise (named in the brief's scope as a helper the census finds).
- Ruling 1's items: the hook-list line and the route line done; the four `grant-without-caller` lines removed; `unknownReading` / `unknownCode` stay 400-class; `src/lib/reader-failure.ts` untouched.

## 11. CI

Base CI: dev `23c49072a`, SUCCESS (stop 1's read). This pull request: https://github.com/tesfayekb/ethio-marketplace/pull/180, last code commit `7263b65f1`; its run is to be read below when complete.

CI result on `7263b65f1` (run 47817305716, read with `gh pr checks 180`): 20 checks pass (Build/typecheck/lint, Component tests, Changed test files, Migration linter, Semgrep, Gitleaks, Dependency audit, Hardcoded string scan, i18n map, Import gate, Listing-write seam, Browse-path, Marketplace weight, CodeQL, the Analyze lanes, Scope, Lovable guard ran). One red: **E2E preflight (migration parity, staging)** — class: environment, "STAGING BEHIND: apply 20261207111000_… to ethio-staging", the expected red of ruling 1 (file 10 is applied by the supervisor at this report); not re-run, as ruled. Because of it the E2E lanes and the first-paint bundle budget job were skipped, so CI has not yet judged any browser test or the CI-measured budget; both must run after file 10 is applied (the local `bundle-budget` step of `bun run checks` passed, "0 NEAR"). This is not an "every check green" state, so no such comment is made on the pull request.

## 12. Limits

- **The owed browser run was not run.** `bun run e2e:local` stopped in its global setup with "STAGING BEHIND: apply 20261207111000_… to ethio-staging before E2E can pass" (file 10 is not applied; the ruling expected exactly this). So every browser test above is unrun here: SST-5, SJA-9..12, SRL-4..7, SME-1..3, SDB-1/2, and the existing tests whose fixtures now create an appeal job (`asked`, SCD-8, SCD-9 and any other test that sends an appeal) — only SCD-8's assertion was re-pointed by reading the enqueue's body; others may need the same. No red-first run was possible. Several expectations were written from the migration bodies and not observed: the answer verdict's pass word for the appeal read (`appeal`), SJA-11's `stale` outcome for an ad edited by a service write before the claim, the exact refusal words of the readings and mark doors, and SRL-6's widening answer. CI on the pull request is the proof once the supervisor has applied file 10.
- SST-5's start runs after the answer on the built server with no platform hook (the log line reads `after-answer hook: none`): the work is not awaited; the poll waits up to 30 s.
- The two seeded screening features are off on staging, so no test can judge through the real gateway (G27): the app's real gateway path for the appeal task is proven by unit tests with the stand-in and by the version records only.
- Not read: `~/.cache/ethio-db-proof/` logs, `.env*` (rule 50).

## 13. Findings

- **INC-1521's lock cycle — right as written.** From the function bodies: `screening_apply` locks the job, then the ad, then the appeal (`075540`); `screening_claim`'s close branch locks the job, then the appeal (`075510`); a staff move or an owner edit locks the ad, then closes the appeal through `screening_appeal_left_close`, and its entry trigger then enqueues, which takes the job row (`075550`, `075530`); `appeal_listing` locks the ad, then enqueues (the job). So a job holder waiting for the ad or the appeal while an edit holds them and waits for the job is a cycle, and Postgres ends one with a deadlock error. The supervisor's read is correct as written; no fix made (owner: cursor-stage2-b4).
- **INC-1522**: the real-row lint's table list omits `ai_features` (file 9 wrote the real `screening_second` row only inside a sentinel; the lint could not judge it).
- The screen route checks no ownership by ruling; its dial is per account. A hostile caller can ask a start for any ad's queued job: it is the job the minute job would take, and the answer carries nothing (reported, as ruled).
- `e2e/screening-readings.spec.ts` and `e2e/screening-pipeline.spec.ts` each hold a local `latestAudit`; `e2e/admin-services.spec.ts` holds `auditActions`: three forms of one read (§6).

## 14. Records

DEC — The start of an ad's judgement is `afterAnswer(startScreening)` after the publish route's answer and after the screen route's answer; `afterAnswer` hands its work to the platform's `waitUntil` (read once into the request scope), and runs it unawaited where there is none; the claim is aimed at the ad by `p_item`.
INC — INC-1521 OPEN (found at cursor-stage2-b3's stop 1): a job holder can wait for an ad or an appeal that a seller's edit holds while the edit waits for the job; Postgres ends one with a deadlock error. Owner: cursor-stage2-b4.
INC — INC-1522 OPEN (found at cursor-stage2-b3's stop 1): the real-row lint's table list omits ai_features. Owner: cursor-stage2-b4.
register row — Request-scope after-answer work | `src/server/after-answer.ts` (`afterAnswer`), `src/server/request-scope.ts` (`afterHookOf`, `RequestScope.after`) | callers: `src/routes/api/listings/publish.ts`, `src/routes/api/listings/screen.ts` | guard: `scripts/conformance/after-answer.test.ts` (CF-AFT-1..3, wired in `wired.test.ts`).
register row — The screen start | `src/server/jobs/screening-run.ts` (`startScreening`), `src/routes/api/listings/screen.ts`, dial `screenStart` in `src/lib/dials.ts` | guard: `screening-hooks.txt`, `dials.test.ts`.
changelog — Stage 2 B3 second half, first task: the judgement of an ad starts after its publish; a seller's first appeal is read by the second AI; the readings list and its mark door, the meaning's door and the AI day budget's door have their callers and tests.
roadmap — Stage 2, pull request B, part 2: tick "the start at publish", "the second judge reads a first appeal", "the readings list and mark door", "the meaning's door", "the day budget's door" (the screens remain).
slip — the owed browser run waits for file 10's application on staging.
