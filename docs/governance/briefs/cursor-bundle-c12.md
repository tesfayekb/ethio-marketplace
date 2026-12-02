CURSOR BUNDLE C12 — the page crawl judges every page it opens for accessibility with the one audit, and today's findings are named as allowance lines. Base: dev a3eee6bcd

Stem: `cursor-bundle-c12` (brief `docs/governance/briefs/cursor-bundle-c12.md` (new); report `docs/governance/reports/cursor-bundle-c12.report.md` (new)). Tier A (the E2E harness). FLAGS: no-migration, no-new-string, no-package-change, no-agents-change. NO PLANNING STOP (card A5).

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

WHY NOW. The operator's word of 2 Dec: an accessibility check on every page is built before Stage 2. Today the one audit is `audit` (`e2e/a11y.spec.ts:28`), private to its spec and run on five screens only: the home, the sign-in page and wizard steps one, three and five. The page crawl already opens every page as its own audience with its own scratch rows, through `crawlArea` (`e2e/helpers/failure-crawl-tests.ts:20`), and loads each page clean at every width of `CRAWL_WIDTHS` (`e2e/helpers/failure-crawl.ts:319`) before it forces a failure. The audit belongs in that clean load. No screen changes in this lane: what the audit finds on today's screens is named here and fixed by a Lovable lane.

THE SYSTEM (G0)
CONCERN: every page a person can open is judged for serious and critical accessibility violations by one audit, as its own audience.
MECHANISM: NONE YET — built in Part A as `e2e/helpers/a11y.ts` (new): the one audit, used by `e2e/a11y.spec.ts` and by the crawl.
CONSUMERS (read at a3eee6bcd): `e2e/a11y.spec.ts` — uses its private copy; the nine crawl spec files — bypass (no audit); the reporter's `grepA11y` (`scripts/e2e-failure-report.ts:973`) — reads every `[a11y]` line a run prints.
COVERED HERE: both callers, in Parts A and B. LEFT: the violations the audit finds on today's screens, as allowance lines that end on 2026-12-31; their fixes are a Lovable lane.
CONFORMANCE GUARD: `scripts/conformance/failure-crawl.test.ts` — the crawl's census gains the `a11y` line kind; it fails on a planted `a11y` line that names a route the crawl does not open; allowlist `scripts/conformance/failure-crawl-allowlist.txt` (a reason and an end on every line). The crawl itself fails an `a11y` line whose page no longer shows that rule.
EXCEPTIONS: the allowance lines of Part C; none else.
FIVE LENSES — security: axe stays in the test runner and never reaches the app bundle. Performance: the audit adds time to each crawl test and none to the site; `CRAWL_TIMEOUT_MS` (`e2e/helpers/failure-crawl-tests.ts:11`) is not raised, and the report states the seconds one crawl spec gained on your run. Failure modes: an audit that throws is a problem line of its page, never a skipped page; no line states zero for a page that was not audited. Consistency: one audit, one rule (a serious or critical violation fails), one allowance grammar. Future growth: a new page joins by its row in the crawl's table and is audited from that day.
FORWARD-SCAN: Stage 2's staff screens join the crawl's table and are audited with no new code. REGISTER: a new row — "a page's accessibility" → `e2e/helpers/a11y.ts` (new) → the crawl and its census (`scripts/conformance/failure-crawl.test.ts`) → the allowance lines of Part C.

SCOPE, by area (each source file's own tests included): `e2e/helpers/a11y.ts` (new) and `e2e/a11y.spec.ts`; `e2e/helpers/failure-crawl.ts` and `e2e/helpers/failure-crawl-tests.ts` with `src/test/failure-crawl.test.ts`; `scripts/conformance/failure-crawl.ts`, `scripts/conformance/failure-crawl.test.ts` and `scripts/conformance/failure-crawl-allowlist.txt`; `scripts/e2e-failure-report.ts` and `scripts/e2e-failure-report.test.ts`, only where the census's second-readers item shows its Accessibility line needs it; `docs/features/e2e-harness.md`; the brief, the report and roadmap line 3. Nothing under `src/` but that one test file. A mechanical edit a standing conformance guard demands as a consequence of this turn's own change is in scope wherever it falls, byte for byte, named under Departures.

OWED RUN: the two crawl helpers reach `failure-crawl-admin-catalog.spec.ts`, `failure-crawl-admin-content.spec.ts`, `failure-crawl-admin-legal.spec.ts`, `failure-crawl-admin-people.spec.ts`, `failure-crawl-admin-system.spec.ts`, `failure-crawl-member-account.spec.ts`, `failure-crawl-member-listings.spec.ts`, `failure-crawl-member-public.spec.ts` and `failure-crawl-public.spec.ts`; CI's lanes run them whole, and you run one page of one of them by id (STEP 4).

STEP 0 — on the lane: fetch, `git switch -c cursor/bundle-c12 origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c12.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-bundle-c12.md (every crawl page audited for accessibility). Previous: ` + the line as it stands. Commit `cursor-bundle-c12: task saved`.
STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — every caller of `audit` and every file that names the two crawl helpers (`rg -n "failure-crawl" e2e scripts src`), with the tests that read them.
<!-- CENSUS-ITEM: definition -->
- definition — every page route by the concern's definition (the crawl's table and the allowlist's `page` lines): each marked audited after this turn | not opened, with its line.
<!-- CENSUS-ITEM: tests -->
- tests — `src/test/failure-crawl.test.ts`, `scripts/conformance/failure-crawl.test.ts`, the nine crawl specs and `e2e/a11y.spec.ts`, each marked affected | not affected.
<!-- CENSUS-ITEM: lists -->
- lists — `scripts/conformance/wired.test.ts`, `scripts/e2e-select.ts` (a new spec is not expected), `scripts/conformance/changed-tests.test.ts`, `scripts/conformance/repeat-lane.test.ts`, and every exact-list assertion that names a crawl file or the allowlist's kinds, each marked moves | does not move.
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — every reader of an `[a11y]` line and of the crawl's problem lines across `src/`, `e2e/` and `scripts/` (`rg -n "a11y" e2e scripts src`), each marked reads the new lines | not affected.
<!-- CENSUS-ITEM: second-readers -->
- second-readers — the failure reporter's Accessibility line: what it prints when a run carries the crawl's `[a11y]` lines beside the smoke's, and whether its fixtures need a captured line.
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — no app module changes; say so from your diff.
<!-- CENSUS-ITEM: environments -->
- environments — which of CI's lanes, the repeat lane and the nightly run a crawl spec, and what the audit adds to each; a local run by id.
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — `audit`, `crawlPage`, `parseCrawlAllowlist`, `grepA11y`, `kit.ts`: what each already does for this concern.
<!-- CENSUS-ITEM: first-download -->
- first-download — a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
<!-- CENSUS-ITEM: premises -->
- premises — every premise above you find wrong.
  - SOURCE: `audit` (`e2e/a11y.spec.ts:28`), `crawlArea` (`e2e/helpers/failure-crawl-tests.ts:20`), `CRAWL_WIDTHS` (`e2e/helpers/failure-crawl.ts:319`), `grepA11y` (`scripts/e2e-failure-report.ts:973`), read by the supervisor at the base.
  - SOURCE: the allowlist's own heading, which says an end is a date, an INC or DEC number, or `permanent`.
  - OPEN: which pages show a serious or critical violation today; the first full crawl answers it.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — no door is called or changed.
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — none new.
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — no gate changes; the crawl signs in as each row's audience as before.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — no control or response of a screen changes; the audit reads the pages as they are.
<!-- CENSUS-ITEM: permission-owner -->
- permission-owner — no door or table is added or regated.
<!-- CENSUS-ITEM: queued -->
- queued — `rg -n "accessibility check" docs/governance/briefs docs/governance/reports roadmap.md`; each item built here | left.

PART A — one audit. The audit moves out of the spec to `e2e/helpers/a11y.ts` (new) as one function: it runs axe on the page, prints the `[a11y]` line in the shape `grepA11y` reads (two words without spaces, then the two tallies) and answers the serious and critical violations with each rule's id and node tally. `e2e/a11y.spec.ts` calls it; its two tests keep their assertions, their names for the screens and their printed lines byte for byte.
PART B — the crawl audits. In the crawl's clean loads, at the first and the last of `CRAWL_WIDTHS` (the phone's and the desktop's), once the page has settled and before any forced failure, the audit runs. A serious or critical violation that no allowance line names is a problem line of that page, in the form the crawl's other problems take, naming the rule, its node tally and the width. An allowance line whose page shows no such rule at either width is a problem line too. The `[a11y]` line carries the row's id and one word for the layout.
PART C — the allowance kind, and today's findings. `a11y <route> <rule id>` joins the allowlist's grammar and its heading comment, with `as <audience>` where the read lines take it; the census judges the kind as the guard line above says. After STEP 5's run, every violation that run lists becomes one line: its reason says in a person's words what the rule found there and on how many places; its end is `2026-12-31`.

STEP 2 — Parts A and B with their unit tests; one commit `cursor-bundle-c12: one audit; the crawl audits every page`.
STEP 3 — Part C's grammar, census and planted proof; one commit `cursor-bundle-c12: the a11y allowance kind and its census`.
STEP 4 — `bunx vitest run scripts/conformance src/test --maxWorkers=2`; `bun run lint`; `bun run typecheck`; `bun run checks`; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c12.md --at <STEP 0's commit>`; then the self-review (rule 80). By id: `bun run e2e:local -- e2e/failure-crawl-public.spec.ts --grep "FCR-8"` and `bun run e2e:local -- e2e/a11y.spec.ts`; paste each count line, the `[a11y]` lines and the seconds FCR-8 took at the base and now.
STEP 5 — ONE push after the checks and the self-review; open the pull request ready for review (a draft runs no browser lane); `gh pr checks <number> --watch --interval 60`.
STEP 6 — read that run's failures in your lane's failure file. Each `a11y` problem line is a finding about today's screens: answer it with its allowance line (Part C), one commit `cursor-bundle-c12: today's findings named`, and push that fix as rule 80 has a red answered. A failure that is no `a11y` problem line is judged by TOLERANCES.
STEP 7 — the report while CI runs: rule 60's headings; §14 Records word for word; the list of pages and rules found, as a table.

TESTS (ids of the two files' own families, each grep-checked free before you assign it): in `src/test/failure-crawl.test.ts`, the judge — a violation no line names is a problem; a named one is not; a line whose rule the page does not show is a problem. In `scripts/conformance/failure-crawl.test.ts`, the parser takes the `a11y` kind and a planted line for a route the crawl does not open fails. The violations the judge's tests read are captured from a real axe run (rule 40), never authored.

DECIDE-AND-NAME: the helper function's name and what it answers; the one word for each layout in the `[a11y]` line; whether a line needs `as <audience>`; the place in `crawlOne` where the audit sits — each under §10 with its reason.

RECORDS: register row — "a page's accessibility" → `e2e/helpers/a11y.ts` → the crawl and its census → the `a11y` allowance lines. Changelog — "Every page the crawl opens is audited for accessibility by the one audit; today's findings are allowance lines that end on 2026-12-31 (cursor bundle C12)." The finding, unnumbered (the supervisor numbers it) — "the every-page audit found serious or critical violations on today's screens; the list is the `a11y` lines of the crawl's allowlist; owner a Lovable lane."

TOLERANCES (G60), by defect: a failure that is no `a11y` problem line and names a path this turn changed is a STOP; another red is named under Limits and CI judges; a crawl test that passes its timeout because of the audit is a STOP with the measured seconds, and the timeout is not raised; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number. If the pull request shows a conflict on roadmap line 3 (a records turn writes that line while you work), it is not yours to resolve: say so in the report and the operator resolves that one line on GitHub.

LIMITS TO STATE: you run one crawl page and the smoke spec by id; CI's lanes are the proof for every other page.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

CHECKED (cursor task, base dev a3eee6bcd): `bun scripts/brief/check-go.ts` on this text at dev `a3eee6bcd` and `task-lists.py`, both run by `package-task.sh` on this very file; read at the base: `audit` (`e2e/a11y.spec.ts:28`), `crawlArea` (`e2e/helpers/failure-crawl-tests.ts:20`), `CRAWL_WIDTHS` (`e2e/helpers/failure-crawl.ts:319`), `grepA11y` (`scripts/e2e-failure-report.ts:973`), the allowlist's heading; the nine specs the two helpers reach, computed by the import walk of `task-lists.py`; the branch name and the stem free on origin.
