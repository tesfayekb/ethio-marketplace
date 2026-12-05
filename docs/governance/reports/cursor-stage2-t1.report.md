# CURSOR STAGE 2, PULL REQUEST T, PART 1 — three laws of the screening doors made the database's own (INC-1483, INC-1484, INC-1485) — report

Base: 4c1f91454 · Final commit: d21712001 · Brief: docs/governance/briefs/cursor-stage2-t1.md (sha256 d5c37c74b715543666846ecf940045d8b55c421f2aa0871c1aad59cec137e2aa)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on d217120

## 1. Done / not done, by part and step

- STEP 0 done (`4ef32ee24`, the task saved; check-go at it: `[check-go] no finding`). STEPs 1 to 3 done (census, two migrations `9137a7edb`, the migration stop `5b0eab7f1`). The supervisor applied both files on ethio-staging and read them back (marks `20261205060000`, `20261205060100`); the answer was `continue`.
- Part A (INC-1483) done: `transition_listing_core` and `admin_review_listing` redeclared whole (file 1). Part B (INC-1484) done: `screening_posting_gate` (file 2). Part C (INC-1485) done: `admin_seal_screening_dial` and the trigger function `screening_dials_limits` (file 2); manifest line 130 gains `switchByItsDoors` (`63587c7d2`).
- Part D (INC-1465, INC-1466) done: the two comments (`8f3cd5987`).
- STEP 4 done: manifest line `63587c7d2`; SCD-15 `de7963840`, `d21712001`; Part D `8f3cd5987`; the feature document `e4c821297`; the generated door codes `b9829d25a` (a departure, §10).
- STEP 5 done (§5). STEP 6: one push of `cursor/stage2-t` at `d21712001`; the pull request stays a draft. STEP 7: this report.

## 2. Files changed

`git diff --name-only 4c1f91454`:

```
.github/workflows/ci.yml
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-t1.md
docs/governance/reports/cursor-stage2-t1.stop-1.md
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/ci/check-lovable-guard-ran.test.ts
scripts/doors/manifest.txt
src/lib/door-codes.generated.ts
supabase/migrations/20261205050000_0bcd5b11-3fe5-4724-8ba6-320874ee455c.sql
supabase/migrations/20261205050100_85a3a054-20fc-44de-bab1-c543b8fc1fa2.sql
```

New files (`git ls-files` proof): the brief, the stop report, the two migrations, and this report. `roadmap.md` changed on line 3 only. `src/lib/door-codes.generated.ts` is outside the brief's file list; see §10.

## 3. Behaviour contract — answer tables before → after

| Function / door | Case | Base | Now |
| --- | --- | --- | --- |
| `transition_listing_core` | held ad with the severe mark, to `active`, `reduced`, `rejected`, by a caller with `listings:review` alone | moved | `illegalTransition` `held-<to>` |
| same | held ad with the severe mark, by a decider; held ad without the mark, by a reviewer | moved | moved (control, unchanged) |
| same | rejected ad with an open appeal to `active`, by a reviewer alone | moved, the appeal closed | `illegalTransition` `rejected-active` |
| same | the same overturn by a decider or the service role | moved | moved (unchanged) |
| same | service role out of a held ad | `personOnly` | `personOnly` (unchanged) |
| `admin_review_listing` | rejected ad, any target; held ad with the mark, any target | the state law's answer for the move | `illegalTransition` `<from>-<to>` before the state law, nothing written |
| same | held ad without the mark; an ad in `screening` | moved | moved (unchanged) |
| `screening_posting_gate` | seller's ad held with the mark, switch on | `postingHeld` | `postingHeld` |
| same | seller's ad held by hand (no mark) | `postingHeld` | no refusal |
| `admin_seal_screening_dial` | a switch row | `alreadySealed` | `switchByItsDoors` (after `unknownDial`, before `alreadySealed`) |
| `screening_dials_limits` (trigger) | an unsealed switch row; a site switch row not 0 | written | `switchIsSealed`; `siteSwitchStaysOff` (raw, no door meets them) |

Everything else is the base's. The census that proves no caller meets the changes unexpectedly is the stop report's STEP 1.

## 4. Censuses

The census of STEP 1 is in `docs/governance/reports/cursor-stage2-t1.stop-1.md` (every item answered by its key word, file:line). After the stop: `rg "INC-1483|INC-1484|INC-1485|INC-1465|INC-1466|stage2-t1" docs/governance/briefs docs/governance/reports docs/features roadmap.md` now hits `roadmap.md` (line 3), the brief, the stop report, this report and `docs/features/screening-pipeline.md` (INC-1483 by number only); each item is built here.

## 5. Tests

- `bun run typecheck`: green (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`). `bun run lint`: green (`eslint . --max-warnings 0`).
- `bunx vitest run scripts --maxWorkers=2`: `Test Files 186 passed (186) · Tests 1095 passed | 1 skipped (1096)` on the tree after `b9829d25a`. Before `b9829d25a` one test failed, `DW-1` (the generated door codes against the manifest), which that commit fixed; see §10.
- `bun run checks`, fast line: `checks (fast): 27 PASS · 0 FAIL · 719s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gat…`. Last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 796s`. It ran on `b9829d25a`; the one commit after it changes only a count read in `e2e/screening-pipeline.spec.ts`, and its own typecheck, lint, test-ids law and browser id were run (below). NOT RUN, with their reasons from the output: `scope` (Decide, Index) and `lovable-guard-ran` (Judge) need the Actions API; `build-and-check` (actionlint) and `secrets-scan` (gitleaks) are pinned linux/x64 binaries and this machine is darwin/arm64; the `Install dependencies` steps of `build-and-check`, `component-tests`, `changed-tests`, `i18n-usage-map`, `dependency-audit`, `e2e-preflight` (dependencies already installed, a package change is its own turn); `dependency-audit` (Audit: the advisory service is not reachable); `e2e-preflight` (migration parity: needs staging credentials the script never holds); the `e2e` merge steps (GitHub artifacts); the two semgrep SARIF steps (GitHub only). `bundle-budget`: PASS, `0 NEAR`.
- Browser run by id (`bun run e2e:local -- e2e/screening-pipeline.spec.ts e2e/admin-screening.spec.ts --grep "SCD-15|SCD-6 |SCD-8 |SCD-10 |SC-4 |SC-16 "`, ethio-staging with both migrations applied, `mobile-360` and `desktop-1280`, 0 retries): `12 passed (2.4m)`. SCD-15 alone after the last edit: `2 passed (44.6s)`.
- SCD-15 (new), id: "SCD-15 a reviewer who is not a decider cannot overturn a refusal or decide a severe hold, a hold placed by hand stops no posting, and a switch is not sealed by the dials' holder; each refusal writes nothing". It drives, through the app's connection on a scratch market, seven refusals by a scratch staffer holding `listings:review` alone, each with its exact answer: the refused ad with its open appeal to `active`, `rejected` and `held` (`illegalTransition:rejected-<to>`), and the worker's marked hold to `active`, `rejected` and `held` through the reviewer's door and to `reduced` through the state law's own door (`illegalTransition:held-<to>`) and reads each answer's exact detail; after each, the ad's status, mark and `updated_at`, the appeal, the verdicts count, the audit rows and the state revisions are read back equal, and the dial count moved by exactly one (the door's refusal metering). It then holds a third seller's ad by hand and shows that the seller's `publish_listing` is not refused `postingHeld` while the marked hold's seller still is (nothing written), releases the hand-hold as a control, and shows that a holder of `screening:dials` meets `switchByItsDoors` at both dial doors with the market's dial rows and the audit rows unchanged and two refusals metered. `inOneWindow(3600, 90000, "SCD-15")` keeps the counted calls in one clock hour.
- Red-first: the migration proofs (b) and (c) of both files were run against the base bodies (stop report, RED-FIRST). SCD-15 itself could not be shown red: ethio-staging already holds the new bodies and I may not apply anything to it. Its failing-then-passing run is the first run on the new migrations (it failed once at my own wrong assumption that a hand-hold's `screening` column is `{}`; it is null, fixed in `de7963840`).
- `scripts/test-ids.test.ts`: `Tests 8 passed (8)`. No `test.only`, no `.first()`, no `waitForTimeout`.
- J-audit line: no J-audit script exists in the tree that I could find (`rg -i "j-audit|jaudit"` finds only rule 60). By hand against J1–J9: the scratch rows are made and removed by the harness helpers the spec already uses; no real row; no raised dial; one clock-hour window by `inOneWindow`.
- `[ssr-error]` count: not read for these API-level tests; CI's lanes carry it.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg "async function (dialCount|metered)" e2e`, `rg "from\\(\"rate_limits\"\\)" e2e`, `rg "illegalTransition" e2e scripts`, `rg "switchByItsDoors" src scripts e2e`.

- `e2e/screening-pipeline.spec.ts` (SCD-15's local `metered`) reads a person's `rate_limits` count as `e2e/door-refusals.spec.ts:86` (`dialCount`) does. The two are not in one helper; moving `dialCount` to `e2e/helpers/` is outside this brief's scope, so it is raised here, not done.
- `door_context` lets the service role through the reviewer's door; see §13.

## 7. Allowlists and guards

None changed. Guards that judged this change: `scripts/doors/check-doors.ts` (the manifest line), `door-words.test.ts` DW-1 (the regenerated types), `refusal-readers.test.ts`, `wired.test.ts`, the migration guards through `check-migrations.sh` (all OK, stop report), `db:proof` acceptance check.

## 8. Strings

None (FLAG `no-new-string`; no `src/i18n` file changed). `switchByItsDoors` already had its word through the dial door's family.

## 9. Migrations

- `supabase/migrations/20261205050000_0bcd5b11-3fe5-4724-8ba6-320874ee455c.sql`, sha256 `9b6ff67bf7541a648cd0b79a0f26e45b432d9d0c6009b48ae6ffcbdc87c12bb5`, mark `20261205060000`, `apply 0bcd5b11 → expect mark 20261205060000`.
- `supabase/migrations/20261205050100_85a3a054-20fc-44de-bab1-c543b8fc1fa2.sql`, sha256 `fd522a605e08c36f4e56ea44f0b4cfe3cf00f7dee22aec40e93f675773d967d4`, mark `20261205060100`, `apply 85a3a054 → expect mark 20261205060100`.
- Both are unchanged since `9137a7edb` (`git diff --stat 9137a7edb..HEAD -- supabase` is empty), so `db:proof`'s last line from the stop is the final tree's: `db:proof PASS (production-shaped) — applied 608/608, the turn's 2 file(s) applied after the reference rows were planted, acceptance check OK (134 write doors), CLI 2.120.0, cold, 60 s`. I did not run `db:proof` again in this phase.

## 10. Departures

- `src/lib/door-codes.generated.ts` (one line: `| "switchByItsDoors"` in the seal door's codes) is outside the brief's file list. The brief's line "the generated client types do not change" is about the platform's types; this file is generated from the manifest by `bun scripts/doors/door-types.ts`, and `DW-1` failed without it. It is the "mechanical edit a standing conformance guard demands" of SCOPE's last sentence; byte for byte the generator's output (commit `b9829d25a`).
- The manifest line is in STEP 4's own commit, as the brief and the supervisor's answer say; the draft pull request showed the one expected red (`check-doors`) until it.
- Decide-and-name: SCD-15's helpers are `traceOf` (the ad, its appeals, verdicts, audit and revision counts) and `metered` (the person's `rate_limits` count); the comment of Part D reads as the brief's COVERED HERE says; the feature document's section "Three laws of the doors" names INC-1483 by number only and says what the code now does.
- Rulings of the turn: `continue` (steps 4 to 7 as the brief says; keep the manifest line in STEP 4; no types patch; the two premises and four findings recorded).

## 11. CI

Base CI: run 47469218412 on `4c1f91454`, conclusion SUCCESS (stop report). CI of this pull request on the last code commit `d21712001`: run 47485281491 (CI), conclusion success; every job that ran is green (build/typecheck/lint, component tests, changed test files each alone, laws, migration linter, door and seam guards, i18n map, string scan, weight guard, gitleaks, semgrep, dependency audit, e2e preflight with its migration parity against staging, CodeQL ×3). The browser lanes (`E2E lanes`), the first-paint bundle budget, the Lovable branch guard and the promote job were skipped: `bun scripts/ci/docs-only.ts` answered `DEC-365 lanes: skipped: draft pull request` (the Scope job's log). The pull request stays a draft as the brief orders, so the browser lanes and the bundle ceiling are proven here only by my local runs (§5: the twelve browser results; `bundle-budget` in `bun run checks`), not by CI; they run when the supervisor or the operator marks it ready. Its earlier run on `5b0eab7f1` (the migration stop) failed on the one red the stop report predicted (`check-doors`, manifest line 130), fixed by `63587c7d2`; no re-run was made. No earlier turn's red stood at the base.

## 12. Limits

- SCD-15 was not shown red (§5). The migration proofs were, on `db:proof`.
- No Playwright run of `e2e/admin-screening.spec.ts` beyond SC-4 and SC-16; no spec ran whole.
- `db:proof` not repeated after the stop (the migrations are byte-equal).
- `bun run checks` NOT RUNs as named in §5. `[ssr-error]` counts not read.
- I cannot read ethio-prod; the staging read-back is the supervisor's.

## 13. Findings

- `door_context` passes the service role through, so `admin_review_listing` now answers a service-role call on a rejected or marked-held ad with `illegalTransition` where the state law alone gave `personOnly` (held) or allowed the overturn (rejected). No application caller does this (stop report). Raised, not fixed.
- Files near 49 KB and 34 KB against rule 30's 25 KB split: the brief orders two files, each redeclares whole bodies (stop report).
- Review MINORs: (1) SCD-15's `metered` duplicates `dialCount` (§6); (2) the migrations' size (above). Self-review also found and fixed in `d21712001`: two `?? 0` defaults in the spec's helpers, which could have hidden an absent count; an absent count now throws.
- The INC ledger says "next free INC-1465"; the brief's numbers are the supervisor's.

## 14. Records

DEC — none.
INC — INC-1483 FIXED (by number only until it is live on ethio-prod). INC-1484 FIXED (the posting hold reads the mark). INC-1485 FIXED (the seal door's answer; the table's law in place of the seed rule). INC-1465 FIXED and INC-1466's comment DONE.
INC — the reviewer's door and the service role: `door_context` passes the service role through `admin_review_listing`, whose new refusals now answer it too; no caller does this today; to be decided whether the door should refuse the service role altogether.
register row — the state machine's row gains "who decides" for the two moves (a severe hold and an overturn with an open appeal: a decider; the overturn also the service role).
register row — the screening pipeline's row, the posting hold's line: the hold reads the hold's own mark (`screening->>'severe'`).
register row — the emergency stop and the market's switch, the row's guard cell: the seal door answers `switchByItsDoors` for a switch row, and `screening_dials_limits` refuses an unsealed switch row (`switchIsSealed`) and a site switch row not 0 (`siteSwitchStaysOff`).
changelog — Stage 2, three laws of the screening doors — who decides a severe hold and an overturn is the state law's own; the posting hold reads the hold's mark; a switch row is its own doors' alone.
roadmap — none dictated.
slip — none.
