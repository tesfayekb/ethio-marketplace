Stage 2, Cursor's task b13: the test lanes balanced again, and the code values in the browser tests drawn from their helpers. One task by DEC-628 (C). Base: dev 19119fe40

Stem: `cursor-stage2-b13` (brief `docs/governance/briefs/cursor-stage2-b13.md` (new); report `docs/governance/reports/cursor-stage2-b13.report.md` (new)). Tier B (browser-test files and CI's lane plan; no database, no door, no screen). FLAGS: no-migration, no-package-change, no-agents-change, no-new-string. NO STOP (no migration; DEC-492, card A5). ONE CHAT for the whole task (DEC-628 E).

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

DESIGN: each item's design is its recorded Fix and Prevention, written here; the supervisor's word, approved by the operator's "b13 yes" of 12 Dec 22:17 New York.

THE ORDER (DEC-602: a problem found inside Stage 2 is fixed inside it): after b12 (#210, merged 19119fe40), on a NEW branch `cursor/stage2-b13` from dev and a NEW pull request. b11 (the e-mail sender) follows once the operator has named the mail sink and the sending domain. INC-1595 and INC-1596 (two censuses under `scripts/conformance/`) are Lovable's next lane by the routing of card A2, not this task's.

THE SYSTEM (G0) — INC-1587: every browser lane ends near the mean
CONCERN: no browser lane runs much longer than the others, so a run's wall time is set by the mean and not by one long file.
MECHANISM: the lane plan's `SPREAD_LIMIT` (`scripts/ci/lane-plan.ts:49`) and its weights `WEIGHTS_FILE` (`scripts/ci/lane-weights.ts`, which writes `scripts/ci/lane-weights.json` from one green run's lane results).
CONSUMERS: every spec file the numbered lanes run; the weights' tests in `scripts/ci/lane-weights.test.ts` (LWM-11 among them).
COVERED HERE: the one file that alone is longer than a lane's ceiling, `e2e/failure-crawl-admin-system.spec.ts` (b12's stop 2: one group of 745 s on mobile-360 against LWM-11's ceiling of 653 s), split by area in the form the other `e2e/failure-crawl-admin-*.spec.ts` files already take; then the weights written again from a green run that holds every lane. LEFT: none.
CONFORMANCE GUARD: LWM-12 (new) in `scripts/ci/lane-weights.test.ts`: the spec files the numbered lanes run that the committed weights do not hold, each costed at the file's test count times the plan's median cost, put a lane at most `SPREAD_LIMIT` above the mean; proven on a planted unweighed file that breaks it.
EXCEPTIONS: none.
FIVE LENSES — security: none touched · performance: the run's wall time falls toward the mean lane · failure modes: a file that cannot be split below the ceiling is a STOP with its measured group · consistency: one weighing step, one plan · future growth: a new spec file is costed before its first measured run.
FORWARD-SCAN: Stage 3's spec files join the plan through the same weights. REGISTER: the lane plan's row gains "unweighed files costed by LWM-12".

THE SYSTEM (G0) — INC-1588's prevention: a code value in a browser test comes from its helper
CONCERN: a language, country or currency code a browser test types is drawn from the shared helpers (`e2e/helpers/language-reap-plan.ts`, the scratch-market helpers), never written as a literal that a real row may already hold.
MECHANISM: the helpers' draws (`malformedLanguageCodes` and `drawScratchLanguageCode` at `e2e/helpers/language-reap-plan.ts:36` and beside it; the scratch-market maker).
CONSUMERS: every spec file under `e2e/` that writes such a code, by `rg` (the census pastes the command and its hits).
COVERED HERE: every hit moved onto a helper's draw. LEFT: none.
CONFORMANCE GUARD: a census under `scripts/conformance/` (new; DECIDE-AND-NAME its name) that refuses a code-shaped literal passed to a scratch row's writer in an `e2e/` spec file; proven on a planted literal. It lands with no allowlist line: every hit is moved first.
EXCEPTIONS: none.
FIVE LENSES — security: none touched · performance: none · failure modes: a literal that meets a real row fails a test far from its cause; the draw removes it · consistency: one way to make a test code · future growth: a new code kind joins the helper.
FORWARD-SCAN: Stage 3's markets take their codes from the same helpers. REGISTER: a new row "a code a browser test writes" → the helpers' draws → the census.

THE ITEMS
1. INC-1587: the split of `e2e/failure-crawl-admin-system.spec.ts` by area; `e2e/helpers/crawl-pages.ts` stays as it is if the split can read its rows by route, and if it cannot, the area line it needs is named under Departures (G60); then the weights from the newest green run that holds all sixteen lanes, by `bun scripts/ci/lane-weights.ts <folder> --run <id>`; then LWM-12.
2. INC-1588's prevention: the census above, with every hit it finds moved onto a helper's draw first.

SEEDED GATES: none — no test here reads a switch, a band or a mark.

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/stage2-b13 origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-stage2-b13.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-stage2-b13.md (Stage 2 b13: the lanes balanced, the browser tests' codes drawn). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: the spec files the numbered lanes run that the committed weights do not hold, by command; the code literals of item 2, by `rg`, the commands and their hits pasted.
- definition: a code literal is a two- or three-letter language, country or currency code passed to a scratch row's writer in an `e2e/` spec file.
- tests: every test whose expected count or list the split moves (the crawl's own census of areas, the lane plan's tests), each named with what it reads after this task.
- lists: every list the new spec files join, each cited with the test that reads it (`scripts/conformance/wired.test.ts` for the new census; the selector's areas in `scripts/e2e-select.ts`).
- old-file-readers: every reader of `e2e/failure-crawl-admin-system.spec.ts` by name, by `rg` across `scripts/`, `e2e/` and `.github/`, moved in the same commit.
- second-readers: not applicable — no export moves between modules.
- chunk-graph: not applicable — no file under `src/` changes.
- environments: no new secret and no new setting.
- mechanisms: the lane plan; the weighing step; the crawl's areas; the helpers' draws.
- first-download: not applicable — no file under `src/` changes.
- premises: (1) the admin-system crawl is the one file over a lane's ceiling, OPEN: the newest green run's measured groups, pasted; (2) a green run with all sixteen lanes' results exists on dev, OPEN: its id, read by `gh run view`.
- callee-codes: not applicable — no door changes.
- whole-app-calls: the failure crawl's rows: each moved row named with its new file, none dropped (the row count before and after, by command).
- findings: anything major outside the task, file and line.
- gate-reach: not applicable — no gated outcome.
- seeded-gates: as SEEDED GATES above.
- user-cases: not applicable — nothing a person sees changes.
- permission-owner: not applicable — no new door and no new permission.
- queued: b12's report, §13 (F1 to F8), and b12's ruling 2 item 1 (INC-1587's recorded text).

STEP 2 — item 1, then item 2, each in its own commits, with the mechanical lists each change demands in the same commit.

STEP 3 — the browser runs, both projects, retries 0, each file run whole and alone with its output kept: every spec file the split makes; every spec file item 2 changes.

OWED RUN: every crawl spec file the split makes, whole; every spec file item 2 changes, whole; on CI, every lane. If item 1 changes `e2e/helpers/crawl-pages.ts` or `e2e/helpers/failure-crawl-tests.ts`, every spec that imports them directly or through `e2e/helpers/failure-crawl.ts` runs whole: `e2e/admin-services.spec.ts`, `e2e/failure-crawl-admin-catalog.spec.ts`, `e2e/failure-crawl-admin-content.spec.ts`, `e2e/failure-crawl-admin-legal.spec.ts`, `e2e/failure-crawl-admin-people.spec.ts`, `e2e/failure-crawl-admin-system.spec.ts`, `e2e/failure-crawl-member-account.spec.ts`, `e2e/failure-crawl-member-listings.spec.ts`, `e2e/failure-crawl-member-public.spec.ts`, `e2e/failure-crawl-public.spec.ts`. If item 2 changes `e2e/helpers/language-reap-plan.ts`, its importers run whole: `e2e/notifications-core.spec.ts`, `e2e/ad-translation-jobs.spec.ts` and `e2e/ad-translation-counts.spec.ts`.

STEP 4 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b13.md --at 19119fe40` (its output pasted); the self-review (rule 80, its heading 4 included: the new census named in `scripts/conformance/wired.test.ts`); mark the pull request ready (`gh pr ready <n>`) FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`.

STEP 5 — the report while CI runs: rule 60's headings; §14 Records word for word; the operator's steps: none (no migration, nothing a person sees).

DECIDE-AND-NAME: the split's file names and their areas; the census's file name; the new tests' ids (free, grep-checked); the order of the commits; a list a census demands that this brief did not name (in scope, named under Departures, G60); the commit titles.

RECORDS: the register rows of the two THE SYSTEM headers; the changelog line "Stage 2 b13: the browser lanes balanced again (the admin-system crawl split, LWM-12); the browser tests' codes drawn from their helpers"; the roadmap text "Stage 2, b13 (tests and CI): done; b11 (the e-mail sender) follows"; INC-1587's later word "FIXED in cursor-stage2-b13" with its commit; INC-1588's later word "its prevention landed in cursor-stage2-b13" with its commit.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this task changed is a STOP; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: the weights are measured on one green run; the next runs publish their own and the plan reads the newest.

CHECKED (cursor, base 19119fe40): `bun scripts/brief/check-go.ts` on this file at 19119fe40: no finding; gate/task-lists.py: pass; the cited lines read at 19119fe40 (`SPREAD_LIMIT` at `scripts/ci/lane-plan.ts:49`, the weighing step's header in `scripts/ci/lane-weights.ts`, the area `admin-system` in `e2e/helpers/crawl-pages.ts`, `malformedLanguageCodes` at `e2e/helpers/language-reap-plan.ts:36`); the named files routed by gate/route.py: the spec files and `scripts/ci/` are Cursor's, and the two censuses Lovable may take go to its next lane. Not run: a prototype or presend of the design, by DEC-628 A and D (the design is the executor's from the recorded Fix; CI judges the pull request).
