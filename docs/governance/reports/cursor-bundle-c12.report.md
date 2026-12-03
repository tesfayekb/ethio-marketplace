# CURSOR BUNDLE C12 — the page crawl judges every page it opens for accessibility with the one audit, and today's findings are named as allowance lines. — report

Base: a3eee6bcd · Final commit: afc23420e (code: 541baa98f; the last commit changes the allowlist only) · Brief: docs/governance/briefs/cursor-bundle-c12.md (sha256 a3a1d5e2abfcfc989108f3429c93fdc8a2d65adbfe888cd9e8f79e7d2b32c078)
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on 541baa9

## 1. Done / not done, by part and step

- Step 0 done: branch `cursor/bundle-c12` from `origin/dev` (= a3eee6bcd, the base); brief saved by scripted copy, sha256 equal to the carrier's; roadmap line 3 written; commit `cursor-bundle-c12: task saved` (c1c6a8725).
- Step 1 done: the census, section 4.
- Part A done: `e2e/helpers/a11y.ts` (new), `auditPage(page, name, where)`; `e2e/a11y.spec.ts` calls it, its two tests keep their names, assertions, annotation and printed lines.
- Part B done: `crawlOne` audits the settled page at the first and last of `CRAWL_WIDTHS` (360 and 1280), before any forced failure; `judgeA11y` names an unallowed violation (rule, node tally, width), an audit that threw, and an allowance line whose rule shows at neither width.
- Part C done: the `a11y` kind in the grammar, the allowlist's heading and the census; the planted proof (CFC-6); seven allowance lines for today's findings (commit afc23420e).
- Step 2 commit `312706872`; step 3 commit `b84b5d1ed`; two commits the brief did not list: `c63d5ef31` (the audit reads the settled page, section 10) and `541baa98f` (FCJ-18, the second-readers census).
- Step 4 done (section 5). Step 5 done: one push after the checks and the self-review, pull request #163 opened ready for review. Step 6 done (section 11). Step 7: this report.
- Not done: nothing the brief asked. The fixes of the violations are a Lovable lane's (the brief's LEFT).

## 2. Files changed

`git diff --name-only a3eee6bcd` (the report is the thirteenth, added by its own commit):

```
docs/features/e2e-harness.md
docs/features/failure-crawl.md
docs/governance/briefs/cursor-bundle-c12.md
e2e/a11y.spec.ts
e2e/helpers/a11y.ts
e2e/helpers/failure-crawl-judge.ts
e2e/helpers/failure-crawl.ts
roadmap.md
scripts/conformance/failure-crawl-allowlist.txt
scripts/conformance/failure-crawl.test.ts
scripts/conformance/failure-crawl.ts
src/test/failure-crawl.test.ts
```

New file proof: `git ls-files e2e/helpers/a11y.ts` answers the path. `git diff a3eee6bcd --shortstat`: 12 files changed, 493 insertions, 38 deletions. Under `src/`: only `src/test/failure-crawl.test.ts`.

## 3. Behaviour contract

| Function / file | At a3eee6bcd | Now |
|---|---|---|
| `audit` in `e2e/a11y.spec.ts` | runs axe itself, prints `[a11y] <name> <project> serious=<n> critical=<n>` and `[a11y-rules] …`, pushes the annotation, asserts `serious + critical` is 0 | calls `auditPage`; prints the same two lines in the same shape; same annotation; same assertion and message; the page is first awaited with `settled` (section 10) |
| `crawlPage` answer | `{ problems, reads, loads, ms }` | the same plus `audits` (what the audit found at each width, in the attachment); `problems` gains `<route> at <width>px: accessibility <impact> <rule> on <n> node(s)`, `… the accessibility audit failed: …`, and `failure-crawl-allowlist.txt:<n> stale allowance: a11y …` |
| `parseCrawlAllowlist` | key forms `page`, `footer`, `read`, `default` | also `a11y <route> [as <audience>] <rule id>`; a malformed `a11y` key is refused |
| `crawlCensus` | `read` and `default` lines found | also an `a11y` line whose route (and audience, when named) a row of the table opens |
| `judgeNormal`, `judgeForced`, `staleReads`, `allowedReads`, `malformedProbe` | — | unchanged |

Everything else is today's. The 768 px load is not audited (the brief: the first and the last width).

## 4. Censuses

- consumers: callers of `audit`: `e2e/a11y.spec.ts:30-33` (its two tests, five screens). Files naming the crawl helpers (`rg -n "failure-crawl" e2e scripts src -l`): the nine crawl specs, `e2e/helpers/failure-crawl-tests.ts`, `failure-crawl.ts`, `failure-crawl-judge.ts`, `crawl-pages.ts`, `scripts/conformance/failure-crawl.ts` and its test, `wired.test.ts:295-300`, `user-facing.ts` and its test (`pageRoutes`), `e2e-select.ts:255-262`, `changed-tests.test.ts:29`, `repeat-lane.test.ts:416-466`, `lane-weights.json:452-532`, the repeat-lane fixtures, `src/test/failure-crawl.test.ts`, `src/test/provider-errors.ts`. A second private audit exists, `e2e/house-style.spec.ts:20-28` (section 6).
- definition: the table has 62 rows (`rg -c 'id: "FCR-' e2e/helpers/crawl-pages.ts`: 62; 14 visitor, 20 member, 28 staff) over 54 routes. Every row is audited after this turn. Not opened: `page /admin` and `page /admin/impersonation/$sessionId` (allowlist lines 12-13) and the footer items `footer.about`, `footer.contact`, `footer.safety` (lines 14-16).
- tests: `src/test/failure-crawl.test.ts` affected; `scripts/conformance/failure-crawl.test.ts` affected; the nine crawl specs not affected as files (they run the new body through `crawlArea`); `e2e/a11y.spec.ts` affected.
- lists: `wired.test.ts:295-300` does not move (it asserts `CFC-5` is present; CFC-6 is added after it); `e2e-select.ts` does not move (no new spec; a changed `e2e/helpers/failure-crawl*.ts` or `a11y.ts` selects their importing specs by the import walk, `e2e-select.ts:545-567`); `changed-tests.test.ts`, `repeat-lane.test.ts` and `lane-weights.json` do not move; no exact-list assertion names the allowlist's kinds (a grep for the quoted kind words over `scripts/**/*.test.ts` found only unrelated hits in `dialogs.test.ts`, `press.test.ts` and `wired.test.ts`).
- old-file-readers: `rg -n "a11y" e2e scripts src`: `scripts/e2e-failure-report.ts:972-1009` reads the new lines (section second-readers); `repeat-lane.test.ts:255-256`, `lanes.test.ts`, `lane-plan.ts:30-31`, `local-backend-proof.yml` read the `@a11y` TAG, which the crawl does not carry — not affected; `house-style.spec.ts:26` prints its own `[a11y] dev-style …` line, not read by `grepA11y` (no `serious=`) — not affected; `e2e-select.ts:428` names `a11y.spec.ts` for `src/routes/**` — not affected.
- second-readers: `grepA11y` reads `[a11y] <word> <word> serious=<n> critical=<n>`; the crawl's line is `[a11y] FCR-11 mobile serious=2 critical=0`, so it reads it (FCJ-18, on lines captured from the smoke and the crawl, and the `[a11y-rules]` line is skipped). `a11ySection` then prints ONE line: `<n> page×project check(s): serious=<S> critical=<C> — <every line joined by " · ">` under "(DEC-084, gating)". With the crawl's 62 rows × 2 layouts beside the smoke's 10, that line carries about 134 entries and its totals count the violations an allowance line names. No fixture needed a change (the existing "10 page×project check(s)" assertion reads the smoke's captured log); a captured crawl line is in FCJ-18. The reporter is not edited (section 13).
- chunk-graph: no app module changes. `git diff --name-only a3eee6bcd | rg "^src/"` answers only `src/test/failure-crawl.test.ts`. `bundle-budget` and `marketplace-weight` passed in `bun run checks` and in CI.
- environments: CI's 16 lanes run the nine crawl specs whole (`local-backend-proof.yml:840`, `--grep-invert "@global-state|@a11y"`), each crawl test gaining two audits (both widths); `@a11y` tests (`a11y.spec.ts`) run in the serial smoke lane (`lane-plan.ts:30`); the repeat lane repeats what a changed helper selects: "9 of 62 tests repeated — specs directly changed 0/0, importers of a changed helper 1/9" (the evidence file); the nightly (`playwright.nightly.config.ts`) runs `e2e/nightly` only and none of this. Locally by id, FCR-8 gained 1.0 s (section 5).
- mechanisms: `audit` (private, five screens) — now `auditPage`; `crawlPage`/`crawlOne` — recorded reads, judged each load, no audit; `parseCrawlAllowlist` — the one parser of the allowlist's three cells, with a key-form check; `grepA11y` — reads the `[a11y]` line, de-duplicated; `kit.ts` `readAllowlist` — stale/duplicate/expired lines of the census.
- first-download: no app module changed (chunk-graph above); no page's first download moves; no cause to list.
- premises (each found wrong or loose):
  1. The scope names `e2e/helpers/failure-crawl.ts`, `-tests.ts` and `src/test/failure-crawl.test.ts` but not `e2e/helpers/failure-crawl-judge.ts`, where `parseCrawlAllowlist` and every verdict live (`failure-crawl-judge.ts:136-175`). The grammar cannot take the `a11y` kind elsewhere without a second parser; I edited the judge (section 10).
  2. `docs/features/e2e-harness.md` DEC-084 says "A violation may be exempted only by a DEC naming the rule id and the page"; the brief's allowance lines end on a date. I left the sentence as the smoke's rule and said so in the doc.
  3. "run on five screens only": the smoke runs five; `house-style.spec.ts` runs a sixth, with its own copy (section 6).
  4. `--grep "FCR-8"` (STEP 4) also matches FCR-82 (`/offline`); both ran, both passed.
  5. Two reds on pages that showed no a11y problem were not at fault of the audit (section 12).
- callee-codes: no door is called or changed. whole-app-calls: none new. gate-reach: no gate changed. user-cases: no control of a screen changed. permission-owner: no door or table added.
- findings: section 13.
- queued: `rg -n "accessibility check" docs/governance/briefs docs/governance/reports roadmap.md` answers only the brief itself (`cursor-bundle-c12.md:7,63`); built here.

## 5. Tests

- Added, `src/test/failure-crawl.test.ts`: FCJ-13 (an unnamed violation is a problem with rule, nodes and width; a clean page has none), FCJ-14 (a named one is not; a line whose rule shows at no width is stale), FCJ-15 (a rule at one width only is not stale; another page's or audience's line is not read), FCJ-16 (an audit that threw is a problem and judges no line stale; no audit is a problem), FCJ-17 (the line's grammar), FCJ-18 (`grepA11y` reads the crawl's captured lines beside the smoke's). The violations read by FCJ-13/14/15 are the `[a11y-rules]` lines and four problem lines a real run of FCR-11 printed (`bun run e2e:local -- e2e/failure-crawl-public.spec.ts --grep "FCR-11 "`, 2 Dec 2026, axe-core 4.13.0), copied verbatim; the clean line is FCR-8's. FCJ-16's thrown text is the opaque word `boom` (FCJ-5's own convention).
- Added, `scripts/conformance/failure-crawl.test.ts`: CFC-6 (planted: a route no row opens, an audience that does not open the page and the staff layout route fail as stale; three opened pages stand). Ids grep-checked free (`rg -n "FCJ-1[3-9]|CFC-[6-9]" src scripts e2e` found none). No red-first: the change is new behaviour; the planted lines are the proof.
- Unit: `bunx vitest run scripts --maxWorkers=2` on the final tree: 181 files, 1046 passed, 1 skipped; `bunx vitest run scripts/conformance src/test --maxWorkers=2` before FCJ-18: 150 files, 777 passed. `bun run typecheck`: clean. `bun run lint`: clean (0 warnings).
- `bun run checks` on the final code tree (541baa98f): `checks (fast): 27 PASS · 0 FAIL · 676s` and `checks: 39 PASS · 0 FAIL · 26 NOT RUN · 751s`. NOT RUN, each with its reason: scope's two GitHub-run steps; actionlint and gitleaks (their pinned binaries are linux/x64, this machine darwin/arm64); the four installs; dependency-audit (advisory service not reachable); e2e-preflight's four steps (staging credentials never held); the six e2e merge steps; promote's four; bundle-budget's install; semgrep's two SARIF steps. `bun scripts/brief/check-go.ts … --at c1c6a8725`: no finding.
- Browser, by id, `mobile-360` (the crawl sets its own widths and skips the desktop project, which counts as skipped):
  - `bun run e2e:local -- e2e/failure-crawl-public.spec.ts --grep "FCR-8"`: `2 passed, 2 skipped`; `[a11y] FCR-8 mobile serious=0 critical=0`, `[a11y] FCR-8 desktop serious=0 critical=0` (and FCR-82's two). FCR-8 took 8.8 s at the base (`--grep "FCR-8 "`, crawl 8542 ms) and 9.8 s now (crawl 9601 ms): +1.0 s. One whole crawl spec was not run, so no spec-wide number exists.
  - `bun run e2e:local -- e2e/a11y.spec.ts`: first run `3 passed, 1 failed` (A11Y-2 at desktop-1280, wizard-5, serious `color-contrast`×1), see below. After the settled change, five runs of `--grep "A11Y-2"` passed 10 of 10; the lines printed are `[a11y] home mobile-360 serious=0 critical=0`, `[a11y] home desktop-1280 …`, `auth`, `wizard-1`, `wizard-3`, `wizard-5` in the same shape as the base's.
  - The finding's evidence: the base spec (written from `git show a3eee6bcd:e2e/a11y.spec.ts` over the file, then put back) failed A11Y-2 on wizard-5 in 3 of 10 project-runs here (`serious:color-contrast×1`, on mobile or desktop), my tree before the change in 2 of 6, after it 0 of 10.
  - Captures for the fixtures, not proofs: `FCR-(1|5|6|7|11|12) ` and `FCR-11 ` (violations on `/dev/primitives` only among them). After the findings commit: `FCR-(11|3) ` passed (both with their lines).
  - `[ssr-error]` count by path: the crawl prints no `[ssr-error]` line in the runs read (`rg -c "\[ssr-error\]"` over the run logs answers none).
- J-audit (e2e/** changed): J1/J3 no fixture touched; J5 no locator; J7 `settled` is the wait, no `waitForTimeout`; no `test.only`.

## 6. K2 — siblings that bypass the mechanism

Greps: `rg -n "AxeBuilder|axe-core" e2e scripts src`; `rg -n "\[a11y\]" e2e scripts src`.
- `e2e/house-style.spec.ts:1,21-28` — HS-2 runs axe itself (`seriousOrCritical`) and prints `[a11y] dev-style <mode> <project> <rules or clean>`, a line `grepA11y` does not read. Left: not in the brief's scope. Should become `auditPage` with a 4-word name, in a later lane.
- No other file imports `@axe-core/playwright`.

## 7. Allowlists and guards

- `scripts/conformance/failure-crawl-allowlist.txt`: 72 → 79 lines (`rg -v '^(#|$)'`), seven new, each `a11y`, each ending `2026-12-31`, each with its reason in a person's words and its tally: `/admin/categories color-contrast` (35 places), `/admin/attributes color-contrast` (19, at 1280 only), `/admin/audit svg-img-alt` (1), `/c/$slug list` (1), `/c/$slug listitem` (2), `/dev/primitives color-contrast` (2), `/dev/primitives definition-list` (1). Duplicate `/c/$slug` lines are not needed: FCR-3 (visitor) and FCR-22 (member) show the same two rules, so one line without `as` serves both.
- The heading comment carries the kind. The "Allowances ending soon" check (DEC-512) passed: the lines end 29 days after today and it warns from 14 days, never failing.
- Guard: `scripts/conformance/failure-crawl.ts` (CF-CRAWL-1) with CFC-6; the planted lines are the proof; its caller stays named in `wired.test.ts:295-300`.

## 8. Strings

None. The brief carries `no-new-string`; the audit and the crawl print test-runner lines, no app string. `git diff --name-only a3eee6bcd | rg "i18n"` answers nothing: no key, no map moved.

## 9. Migrations

None (`no-migration`; `git diff --name-only a3eee6bcd | rg migrations` answers nothing).

## 10. Departures

- `e2e/helpers/failure-crawl-judge.ts` edited; not named by the scope (the scope says "by area"; its own test, "the judge", is named). Reason: section 4, premise 1.
- Commit `c63d5ef31`: `settled(page)` moved into `auditPage`. The brief had the audit run "once the page has settled"; the smoke's first run after Part A failed A11Y-2 with a contrast finding that the base also shows (3 of 10 runs), and the crawl already awaited `settled` before its audit; the one audit now reads the settled page for both callers. No assertion, name or printed line of the smoke moved; its run gains the wait for finite animations.
- Commit `541baa98f`: FCJ-18, a test the brief did not list, to answer "whether its fixtures need a captured line"; the reporter itself is not edited.
- Decide-and-name: the helper is `auditPage(page, name, where)` and answers `{ line, rules, serious, critical, violations[] }` (violations: rule id, impact, node tally); the layout words are `mobile` and `desktop` (`layoutOf(page)`, `e2e/helpers/layout.ts`, from the viewport the crawl set); a line needs `as <audience>` only where one audience of a route shows the rule and another does not — none today (`/c/$slug` is shown to both); the audit sits in `crawlOne` after `judgeNormal` and before the first load's reads are kept, at the first and the last width, so no read is in flight and no failure is forced.
- No STOP, no ruling.

## 11. CI

- Base: first six lines of the root `ci-status.md` (read at the start and again at the end): Commit `a3eee6bcd48f6c5b8d73cd75ae71db5e3b283d35`, Conclusion **SUCCESS**, Completed 2026-12-02T08:57:06Z, Run `…/runs/46844610332`, Lanes skipped (the code tree was proven by run 46836596989). Two-step check: the commit equals the base.
- First run of this pull request, on `541baa9` (run 46998049426, `branches/cursor/bundle-c12/ci-status.md`: Conclusion **FAILURE**, "ran — no proven code tree"): the build, guards, component tests, bundle, weight, i18n, semgrep and gitleaks jobs passed. Lanes 4, 5, 8, 11, repeat and the merged `e2e` job failed. Passed 2786, skipped 441, failed 10 (all gating). Class (e): every one of the 10 is an `a11y` problem line — the brief's expected red (STEP 6), the first full crawl answering which pages show a serious or critical violation:
  - FCR-50 `/admin/categories` (staff): `color-contrast` on 35 nodes at 360 and 1280 (lane 4 and twice in the repeat lane);
  - FCR-51 `/admin/attributes` (staff): `color-contrast` on 19 nodes at 1280;
  - FCR-65 `/admin/audit` (staff): `svg-img-alt` on 1 node at both;
  - FCR-22 `/c/$slug` (member) and FCR-3 `/c/$slug` (visitor): `list` on 1 and `listitem` on 2 at both;
  - FCR-11 `/dev/primitives` (visitor): `color-contrast` on 2 and `definition-list` on 1 at both.
  Two more reds were flaky and passed on retry (non-gating, DEC-030): `STG-1` in `sage-tiers.spec.ts` (`page.goto: WebKit encountered an internal error`) and `AW-3` in `app-worker.spec.ts` (the worker registration count 0, expected 1); neither names a path this turn changed. Measured lane spread: mean 556 s, largest 640 s (lane 7, +15%), within the 25% limit; the crawl lanes stayed under their timeouts.
- Fix: commit `afc23420e` "today's findings named", the seven allowance lines (section 7), proven locally by FCR-3 and FCR-11 passing with them.
- Last run: `afc23420e`, run 47009086929, conclusion SUCCESS (`ci-status.md` on `ci-evidence`, branch `cursor/bundle-c12`, completed 2026-12-03T01:32:03Z). `gh pr checks 163`: every check pass (lanes 1–16, email, smoke, webkit, repeat, the staging E2E, build/typecheck/lint, component tests, the guards, CodeQL, Semgrep, gitleaks); the one `skipping` is "Promote to main", which runs only on `dev`. The first run (before the allowance lines) was red on the crawl's a11y problem lines, the brief's expected outcome, answered by commit `afc23420e`.

## 12. Limits

- I ran one crawl page by the brief's id (FCR-8, with FCR-82 by the grep's prefix), the smoke spec, and for captures and the proof six public crawl pages and FCR-3; CI's lanes are the proof for every other page. Whole-spec crawl time was not measured: only FCR-8's +1.0 s (8.8 → 9.8 s).
- FCR-1 failed twice in a row on this computer at its start page (`[e2e:crawl] http://127.0.0.1:4173/dev/tall never settled (reads in flight)`, at the first `quiet` before any audit code runs), then passed twice: once on the base tree (my work stashed, then restored) and once more on mine (`[a11y] FCR-1 mobile serious=0 critical=0`, and desktop). I could not show a cause (a staging read left in flight); CI's lane for FCR-1 passed in the first run.
- A leftover preview server of a killed first run held port 4173 and was stopped by hand (PID 96581, mine) before the next run.
- The allowance reasons carry the rule and its tally, not the elements: the audit prints counts, not targets (section 13).
- `actionlint`, `gitleaks`, the dependency audit, the preflight and the merge steps did not run here (section 5); CI is the proof.
- Rule 40's two reds that passed on retry are named, not fixed (not in scope, not this turn's paths).

## 13. Findings

- `e2e/house-style.spec.ts:20-28` — a private copy of the audit (section 6).
- `scripts/e2e-failure-report.ts:984-1009` — the Accessibility section: its heading says "gating" while its serious/critical totals now count violations the allowance lines name, and its one line joins every page×project entry (about 134 with the crawl's). A reader of a green run sees non-zero totals under "gating"; suggest totals of the unallowed ones and a list of the non-zero entries. Not edited: the brief allows the reporter only where the census shows a need, and no fixture needs it.
- `e2e/helpers/a11y.ts:46-47` — the `[a11y-rules]` line prints rule and node tally but not the first node's selector; the Lovable lane that fixes the seven findings has only counts to go by. One selector per rule in the line would help it.
- `e2e/a11y.spec.ts` A11Y-2 wizard-5 — a `color-contrast` finding that comes and goes at the base (3 of 10 here); the `settled` wait removed it here (0 of 10); CI's smoke lane will say.
- `docs/features/e2e-harness.md` DEC-084 — "A violation may be exempted only by a DEC": the crawl's allowance lines are by brief, with a date; a ruling should say which governs.

## 14. Records

register row — "a page's accessibility" → `e2e/helpers/a11y.ts` → the crawl and its census (`scripts/conformance/failure-crawl.test.ts`) → the `a11y` allowance lines of `scripts/conformance/failure-crawl-allowlist.txt`.

changelog — Every page the crawl opens is audited for accessibility by the one audit; today's findings are allowance lines that end on 2026-12-31 (cursor bundle C12).

INC — the every-page audit found serious or critical violations on today's screens; the list is the `a11y` lines of the crawl's allowlist; owner a Lovable lane.

INC — `e2e/house-style.spec.ts:20-28` runs a private copy of the audit, with a line the reporter does not read; to move onto `auditPage`.

INC — the failure reporter's Accessibility section (`scripts/e2e-failure-report.ts:984-1009`) counts allowed violations under a "gating" heading and prints one line of about 134 entries; to be reshaped.

slip — none.
