CURSOR BUNDLE C7 — every browser test the seven-day flake ledger repeats is fixed at its cause, and the style page's other tests open it the steady way. Base: dev 0efc30475

Stem: `cursor-bundle-c7` (brief `docs/governance/briefs/cursor-bundle-c7.md` (new); report `docs/governance/reports/cursor-bundle-c7.report.md` (new)). Tier B (browser tests and their helpers). FLAGS: no-migration, no-package-change, no-new-string, no-agents-change. NO PLANNING STOP (card A5). NO MIGRATION STOP.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

THE ORDER: the operator, 30 Nov 20:25 — Cursor is not idle and nothing of its own waits on the before-launch list. The permissions lanes follow in the order PL1 (Lovable), PC1 (Cursor), PL2 (Lovable); PC1 needs PL1 merged first, so this lane runs now. A finding made while the lane runs goes to §13, never into the lane, unless it is a security hole, a data loss or a block on the lane in flight (DEC-510).

BESIDE L9 (DEC-346's two-lane rule): Lovable's L9 (pull request #152) changes `src/components/shell/**`, `src/components/ui/touch-size.census.test.ts`, `scripts/conformance/shell-bands.test.ts`, `docs/features/design-foundation.md`, `e2e/shell-bands.spec.ts`, `e2e/shell.spec.ts` and `e2e/sage-bands.spec.ts`. This lane changes none of them. A file this lane needs from that list is a STOP naming it.

NOT HERE: FCR-34 (`e2e/helpers/crawl-pages.ts:67`, /settings as member) is INC-1383, a possible screen defect read first in Lovable's next lane; the staff gate's one-shot session read behind AG-1 (INC-1382) is Lovable's too (`docs/governance/reports/cursor-bundle-c6.report.md`, §13).

PREVENTION (G70): each cause ends in a red-first test or a positive control; CI's repeat lane repeats every changed spec file (DEC-283).

PART A. A BROWSER TEST PASSES ON ITS FIRST TRY (INC-1420, INC-1421, and the two-entry tests)
CONCERN: a test that passes only on a retry hides a defect in the test or in the screen; DEC-030 makes three entries in seven days an INC.
MECHANISM: the flake ledger on ci-evidence (`docs/tracking/flake-ledger.md`, read with `gh api` GET); each entry's run link leads to that run's failure bodies.
THE TESTS, as the supervisor read the ledger for 24 Nov to 1 Dec:
- INC-1420 (three or more entries): `e2e/legal-admin.spec.ts:1020` LGA-21, both projects.
- INC-1421 (three or more entries): `e2e/admin-listings.spec.ts:2087` AL-31, both projects.
- Two entries each, read and fixed in the same way when the cause is in the test; named in §13 when it is in the screen: `e2e/one-line-slots-admin.spec.ts:92` OLS-10; `e2e/admin-countries.spec.ts:262` CO-6; `e2e/admin-attributes-editor.spec.ts:797` AT-50 and `e2e/admin-attributes-editor.spec.ts:854` AT-51; `e2e/admin-translations-data.spec.ts:120` TR-14; `e2e/sage-ad-page.spec.ts:138` SAP-1 (WebKit; C6 made every lane keep the trace of a failed attempt, so read one when the next run has it, otherwise name it under Limits).
COVERED HERE: for each test, the failing attempt's body read first (G21) and its cause named, then fixed at the cause — in the spec or in a helper under `e2e/helpers/` — or, when the screen is the cause, named in §13 for Lovable with its file and line. Rule 20 binds: no assertion loosened, no timeout raised without a named cause, Playwright's own waiting only, `settled(page)` after an overlay opens, `layoutBoxes` for boxes compared.
CONFORMANCE GUARD: red-first per cause where it can be shown (a local run against the old code, nothing reverted committed); otherwise a positive control named; CI's repeat lane (`.github/workflows/local-backend-proof.yml`, its `repeat` lane) repeats each changed spec file (DEC-283).
EXCEPTIONS: none.

PART B. THE STYLE PAGE IS OPENED THE STEADY WAY (INC-1411's siblings)
CONCERN: a test on `/dev/style` acts only after the theme grid has drawn and the page is still; C6 found that grid's late mount behind DLG-E5 and CL-E10 and named three more files exposed to it (`docs/governance/reports/cursor-bundle-c6.report.md`, §6).
MECHANISM: `gotoStyle` (`e2e/helpers/ui.ts:325`).
COVERED HERE: every opening of `/dev/style` by a bare `gotoReady` moves onto `gotoStyle`: `e2e/house-style.spec.ts` (lines 65, 76, 89, 135, 178, 231, 247, 271, 284), `e2e/dark-cards.spec.ts` (lines 20 and 93), `e2e/sage-tiers.spec.ts:716`, and any other the census finds. No assertion changes.
CONFORMANCE GUARD: a census beside the helper's other laws (the census names where such a law already lives, under `scripts/conformance/` or `e2e/helpers/`) fails a `gotoReady(page, "/dev/style")` outside `gotoStyle` itself, proven on a planted line.
EXCEPTIONS: none.

SCOPE, by area (the census narrows it to files; each source file's own tests included): Part A: `e2e/legal-admin.spec.ts`, `e2e/admin-listings.spec.ts`, `e2e/one-line-slots-admin.spec.ts`, `e2e/admin-countries.spec.ts`, `e2e/admin-attributes-editor.spec.ts`, `e2e/admin-translations-data.spec.ts`, `e2e/sage-ad-page.spec.ts`, `e2e/helpers/**`. Part B: `e2e/house-style.spec.ts`, `e2e/dark-cards.spec.ts`, `e2e/sage-tiers.spec.ts`, any other spec file that opens `/dev/style` outside L9's list, `scripts/conformance/**` for the new census and `scripts/conformance/wired.test.ts`. Mechanical edits a standing guard demands of this turn's own change are in scope wherever they fall, byte for byte, named under Departures — except a file on L9's list, which is a STOP.

THE TURN, IN THIS ORDER
STEP 0 — on the lane: fetch, `git switch -c cursor/bundle-c7 origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c7.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-bundle-c7.md (the flake ledger's repeated tests at their cause; the style page opened the steady way). Previous: ` + the line as it stands after C6. Commit `cursor-bundle-c7: task saved`.
STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — every file each part changes, with the tests that read it.
<!-- CENSUS-ITEM: definition -->
- definition — Part A every test in the seven-day flake ledger with two or more entries, its INC or none, and whether this lane or another owns it; Part B every opening of `/dev/style` across `e2e/`.
<!-- CENSUS-ITEM: tests -->
- tests — the browser and unit tests that read each changed file, each marked affected | not affected.
<!-- CENSUS-ITEM: lists -->
- lists — `scripts/conformance/wired.test.ts` (the new census's caller); `scripts/route-budgets.mjs` (read by `scripts/check-bundle-size.mjs`; not expected to move).
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — readers of each changed helper across `src/`, `e2e/` and `scripts/` (the repeat lane's selector `scripts/e2e-select.ts` included), each resolved to a line.
<!-- CENSUS-ITEM: second-readers -->
- second-readers — not applicable: no artifact or shared output changes.
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — not applicable: no app file changes.
<!-- CENSUS-ITEM: environments -->
- environments — CI's sixteen lanes, smoke, WebKit and repeat; `bun run e2e:local` against ethio-staging for the changed ids, both projects, 0 retries.
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — the flake ledger, `gotoStyle`, `settled`, `layoutBoxes`, the conformance kit.
<!-- CENSUS-ITEM: first-download -->
- first-download — not applicable: no app file changes; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
<!-- CENSUS-ITEM: premises -->
- premises — every premise above you find wrong.
  - SOURCE: the supervisor's read of the flake ledger on ci-evidence at 22:5x, 30 Nov (the tests and lines named in Part A).
  - SOURCE: C6's report, §6 and §13 (the style page's siblings; AG-1's owner).
  - OPEN: the cause of each flake.
  - SOURCE: the controls — each red-first run, the new census's planted line.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — not applicable: no door changes.
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — none new.
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line; a screen defect behind a flake is named here for Lovable.
<!-- CENSUS-ITEM: permission-owner -->
- permission-owner — not applicable: no door or table is added or regated.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — not applicable: no gate changes.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — not applicable: no screen changes; the browser tests keep every row they prove.
<!-- CENSUS-ITEM: queued -->
- queued — `rg "INC-1411|INC-1420|INC-1421|LGA-21|AL-31"` across docs/governance/briefs, docs/governance/reports and roadmap.md; each item built here | left.
STEP 2 — Parts A and B, in that order, each with its tests; a commit per part (or per test in Part A), its title claiming only what happened (`cursor-bundle-c7 part A: <what>`).
STEP 3 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; the changed test ids by `--grep` through `bun run e2e:local` (both projects, 0 retries; the server log's `[ssr-error]` count by path); `bun run checks`; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c7.md --at <STEP 0's commit>`. Then the self-review (rule 80).
STEP 4 — ONE push after the checks and the self-review; `gh pr checks <number> --watch --interval 60`; no comment or other write on GitHub beyond rule 00's own.
STEP 5 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: each flake's cause and where it is fixed; where the new census lives — each under §10 with its law.

RECORDS: INC-1420 (LGA-21) and INC-1421 (AL-31) each FIXED (cause named) or PART (cause named for Lovable in §13); each two-entry test FIXED, PART or NOT REPRODUCED with what was read; INC-1411's siblings FIXED.

TOLERANCES (G60), by defect: a red whose failure names a path this turn changed is a STOP; another red is named under Limits and CI judges; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: a flake whose failing body cannot be read is named as such, with the positive control that stands in for red-first.

CHECKED (cursor task, base dev 0efc30475): `bun scripts/brief/check-go.ts` on this text at 0efc30475 — [check-go] no finding; routing: every SCOPE file is a browser test, a test helper or a guard, which force Cursor (card A1; DEC-492: e2e specs); the overlap with L9's changed files at 9f3fc741b is empty; every file:line above read on dev 0efc30475; the flake ledger read on ci-evidence at 22:5x.`
