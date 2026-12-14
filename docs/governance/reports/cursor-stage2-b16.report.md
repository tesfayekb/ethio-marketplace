# Stage 2, Cursor's task b16: two browser tests that race their own page (INC-1608, TR-30; INC-1609, ASF-3) read the page's own state — report
Base: 1bfb28153 · Final commit: 18be0d813 · Brief: docs/governance/briefs/cursor-stage2-b16.md (sha256 a48ab1e81916bc0cc625d92062d608e33d7c7e2af59b3f3405718521b7fd2df8; the brief states none of its own — this is the sha256 of the saved file, byte-identical to the attached `cursor-stage2-b16.md` by `cmp`)
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on 18be0d8 · tree 7195fe08ecc3befed91c74b114dcb95d3e240dde

CI of the base (rule 40, two-step read): `git show origin/ci-evidence:docs/tracking/ci-status.md | head -6` printed Commit `1bfb28153a74bc1c4c240838b0669d239df0f420`, Conclusion **SUCCESS**, run 49201838557; that commit is the base, and `git rev-parse origin/dev` after a fetch at the end of the turn still printed `1bfb28153a74bc1c4c240838b0669d239df0f420` (dev did not move).

## 1. Done / not done, by part and step

- STEP 0 done: `cursor/stage2-b16` from `origin/dev` (1bfb28153); the brief saved by scripted copy (`cmp` identical, sha256 above); roadmap line 3 written; commit `470dafe94 cursor-stage2-b16: task saved`.
- STEP 1 done: the census, §4.
- STEP 2 done, one commit each:
  - `d9dd3a622 cursor-stage2-b16 INC-1608: TR-30 waits for the roster's coverage read`
  - `072e09664 cursor-stage2-b16 INC-1609: ASF-3 expects the rows the page drew from`
  - `23f95f07e cursor-stage2-b16: census of a control sampled before its read` (the census CF-E2E-READ-1/2, its caller in `wired.test.ts`, the feature doc's paragraph, and the two other samples it found, CT-29's Next and `exceptionRow`'s Next)
  - `18be0d813 cursor-stage2-b16: the census's planted test takes no id` (a fix to the commit before it, §10 item 5)
- STEP 3 done, with the limits of §12: both spec files whole in both projects; TR-30 and ASF-3 by id with `--repeat-each 12` (ASF-3 whole in both projects; TR-30 only its part B, §12); `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2` (inside `bun run checks`), `bun run checks`, `check-go`; the self-review.
- STEP 4: this report. The pull request, its CI and the final push are §11 and the chat.
- Not done: the brief's guard that the fixed TR-30 passes CI's repeat lane — the lane did not repeat it (§11, §12 item 3); everything else the brief asked for is done.

## 2. Files changed

`git diff --name-only 1bfb28153` at the last code commit (18be0d813); the report adds one path, `docs/governance/reports/cursor-stage2-b16.report.md`:

```
docs/features/e2e-harness.md
docs/governance/briefs/cursor-stage2-b16.md
e2e/admin-categories-console.spec.ts
e2e/admin-services.spec.ts
e2e/admin-translations-governance.spec.ts
roadmap.md
scripts/conformance/e2e-reads.test.ts
scripts/conformance/wired.test.ts
```

`git ls-files --error-unmatch scripts/conformance/e2e-reads.test.ts docs/governance/briefs/cursor-stage2-b16.md` printed both paths. `git diff 1bfb28153..HEAD --shortstat`: 8 files changed, 446 insertions(+), 11 deletions(-). No file under `src/`, `supabase/`, `e2e/helpers/` (`git diff 1bfb28153..HEAD -- e2e/helpers | wc -l` printed 0), `.github/`, `.cursor/`, `AGENTS.md` or any package file changed.

## 3. Behaviour contract — answer tables before → after

No route, door, screen or function under `src/` or `supabase/` changed (§2), so every answer a person or a client gets is today's. What changed is what four tests read before they judge:

| Test | Reads before (base) | Reads after |
|---|---|---|
| TR-30 (`e2e/admin-translations-governance.spec.ts`) | one `publish.isEnabled()` right after the switch drew | the response of the page's own `admin_translation_stats` read (registered before the navigation, `ok()` asserted, the read named), then the language's coverage cell containing a figure (polling, message naming the read), then the branch; each branch records itself with a `branch` annotation and keeps its assertions (click → step-up → `lang-flags-error`; or the gate caption) |
| ASF-3 (`e2e/admin-services.spec.ts`) | the viewer's own `admin_screening_dials` and `admin_screening_overview` calls, made before the page loaded, built `expectedDialRows` | the page's own two responses (registered before the load, `ok()` asserted with each door named), parsed; `expectedDialRows`, the range, the per-row assertions and the "no private number to a viewer" loop all read them; the holder's own `admin_screening_dials` call stays, for what the page never shows |
| CT-29 (`e2e/admin-categories-console.spec.ts`) | `next.isEnabled()` sampled right after a page's icons were read | the same, after the pager's range (`category-pagination-range`, drawn only once the list's total is known) is visible |
| `exceptionRow` (consumers ASF-8, ASF-9) | `next.isDisabled()` sampled after the walk's first checks | the same, after the list's total (`safety-exceptions-<kind>-total`) is visible |

## 4. Censuses (STEP 1, each by its key word)

**consumers** — `rg -n "isEnabled\(\)" e2e`:

```
e2e/admin-translations-governance.spec.ts:2287:      if (await publish.isEnabled()) {
e2e/admin-categories-console.spec.ts:799:      if (!(await next.isEnabled().catch(() => false))) break;
```

At the base (`git grep -n "isEnabled()" 1bfb28153 -- e2e`) the same two samples stood at `e2e/admin-categories-console.spec.ts:793` and `e2e/admin-translations-governance.spec.ts:2268`. What decides each control's state:
- `admin-translations-governance.spec.ts:2268`, `publish` (`lang-public-<code>`): `blocked`, `src/features/admin/translations/languages-page.tsx:622`, which reads `statsByLang`, fed by the roster's `admin_translation_stats` read; until it answers the switch draws enabled.
- `admin-categories-console.spec.ts:793`, `category-pagination-next`: `DataTablePagination` draws Next `disabled={!known || to >= total}` (`src/components/shell/data-table.tsx`); `known` and `total` come from the list's own read.

The same sample under its opposite word, `rg -n "isDisabled\(\)" e2e`: `e2e/admin-attributes-links.spec.ts:796` (a `poll:` callback, repeated, not a sample) and `e2e/admin-services.spec.ts:891` (base: `:885`, `next.isDisabled()` in `exceptionRow`, decided by the exceptions list's own read, `admin_screening_exceptions`). The census counts `isDisabled()` because it is the same sample (§10 item 1).

Every spec that passes an earlier read into an expected count of a page's rows of a shared list: searches `rg -n "expected(Dial)?Rows\(|\.length\b.*(toHaveText|toHaveCount)|toHaveCount\(.*\.length" e2e --glob '*.spec.ts'` and (Grep tool) `pagination-range|-range["`]` in `e2e/**/*.spec.ts`; each hit read:
- `admin-services.spec.ts:975/1361` `expectedDialRows`: the one hit built from a read of a shared list (the markets) made before the page loaded — ASF-3, fixed.
- `photo-pipeline.spec.ts:1480/1500`, `ad-page.spec.ts:1624`: counts of the test's own uploaded shapes. `sage-bands.spec.ts:135`: the test's own 15 seeded ads in its own scratch category. `user-guides.spec.ts:100/138/158`: constants of the app. `admin-shell.spec.ts:109/239`: the permissions of a role, read before the page (a role's grants are not grown by other tests). `admin-audit.spec.ts:256`, `admin-listings.spec.ts:769–1040`, `admin-roles.spec.ts:471–589`, `admin-users.spec.ts:597`: ranges of the test's own scratch rows (`1–1 of 1`) or constants. `admin-services.spec.ts:1025` `showReading`: each page judged once its range has drawn, no count from an earlier read.
- Limit of this search: it is a form search over specs; a count built through a helper that hides the read is not found by it.

**definition** — a shared list is one other tests of the same lane add rows to (markets, languages, dials, categories). ASF-3's list was the markets (every market draws a row per dial, since #216).

**tests** — TR-30 and ASF-3 (§3). Moved by the census: CT-29, and ASF-8 and ASF-9 (they call `decideAtExceptions` → `exceptionRow`, `admin-services.spec.ts:1709/1757`). No other test moves.

**lists** — no spec file is added, so the areas of `scripts/e2e-select.ts` do not move. No helper is added or changed, so no exact list of helper names is read. The one list the new census joins is `scripts/conformance/wired.test.ts` (its caller, K3). The census's ids `CF-E2E-READ-1` and `CF-E2E-READ-2`: `rg -n "CF-E2E-READ" .` at the end of the turn prints only `scripts/conformance/e2e-reads.test.ts`, `scripts/conformance/wired.test.ts` and `docs/features/e2e-harness.md`; `git grep -n "CF-E2E-READ" 1bfb28153` printed nothing (free at the base). Its planted titles carry no test id (`TI-1`, §10 item 5).

**old-file-readers**: not applicable — no file moves. **second-readers**: not applicable — no export moves between modules. **chunk-graph**: not applicable — no file under `src/` changes. **callee-codes**: not applicable — no door changes. **cell-meaning**: not applicable — no dial and no country cell changes. **first-download**: not applicable — no file under `src/` changes. **whole-app-calls**: not applicable — no route or screen changes. **user-cases**: not applicable — nothing a person sees changes. **permission-owner**: not applicable — no new door and no new permission.

**environments**: no new secret and no new setting (`git diff 1bfb28153..HEAD --name-only` shows no `.env*`, workflow or settings file).

**mechanisms**: `gotoReady`; the harness's own response wait, `page.waitForResponse` registered before the navigation that makes the call with `.ok()` asserted and the read named (the form `e2e/admin-services.spec.ts` already used at its `answered` waits, e.g. lines 861–869 and 892–899 in `exceptionRow`); the polling locator assertions with a message. No new helper (DECIDE-AND-NAME 1, §10).

**premises** — both OPEN premises were shown red on the base (§5): (1) TR-30, as a forced interleaving of the delayed read (§5 and §12 say what is emulated); (2) ASF-3 with a scratch market added between its own reads and the page's load. Neither is a CONTROL.

**gate-reach**: neither test's outcome is gated by a switch this task changes; TR-30 is `@global-state` and desktop-only (its `mobile-360` run is skipped by the spec), ASF-3 runs in a numbered lane. **seeded-gates**: none read by the changed assertions; no dial or switch changes.

**queued** — read: `docs/governance/reports/cursor-stage2-b15.report.md` §13 item 4 (line 203): "A time-of-check/time-of-use race in TR-30 … `e2e/admin-translations-governance.spec.ts:2266–2269` reads `publish.isEnabled()` once and clicks if true, while `src/features/admin/translations/languages-page.tsx:613–624` and `:654` leave the switch enabled until the language's coverage count has loaded (INC-1591…) and then disable it for a pseudo-language (`blocked`, `:622–624`); a click sent in that window waits 300 s on a disabled control … the test should wait for the count (or poll `isEnabled`/read the gate caption) before it samples; arguably the roster should not offer an enabled switch that becomes disabled a moment later." And `docs/tracking/incidental-findings.md` INC-1608 (lines 10873 and 10878): "TR-30 … timed out twice today on lovable/next (runs 49078349325 and 49119515173): the zxa publish switch was read enabled, then stayed disabled through the click's 300 s." The test is fixed here; the "arguably the roster…" half is a `src/` question, §13 item 1.

**mechanisms of the census itself (DECIDE-AND-NAME)** — see §7.

## 5. Tests

Ids changed (no id added, none re-pointed): TR-30, ASF-3, CT-29 (their own wait before a sample); ASF-8 and ASF-9 through `exceptionRow`. Added: `CF-E2E-READ-1`, `CF-E2E-READ-2` (a unit census).

**Red-first, INC-1608 (premise 1)**, `/tmp/ethio-scratch/cursor-stage2-b16/tr30-base-red.log` (+ `tr30-base-red.patch`, `tr30-base-red-test-results/`): the base TR-30 with an uncommitted scratch route holding the page's `admin_translation_stats` response, released right after `isEnabled()` returned true (a delay alone lets the click land on the still-enabled switch and passes, so the interleaving is forced), and part A skipped by an env flag (§12):

```
  ✘  1 [desktop-1280] › e2e/admin-translations-governance.spec.ts:2201:3 › … › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state (13.8s)
    TimeoutError: locator.click: Timeout 10000ms exceeded.
      - element is not enabled
  1 failed
```

The failing control is `<button disabled … data-testid="lang-public-zxa">`; the page snapshot shows the row blocked ("0 of 4,538 approved"). The 10 s is the scratch variant's click timeout; CI waited the test's 300 s.

**Red-first, INC-1609 (premise 2)**, `asf3-base-red.log` (+ `asf3-base-red.patch`, `asf3-base-red-test-results/`): the base ASF-3 with `await scratchMarket()` between its own reads and the page's load, both projects:

```
    Expected: "1–18 of 18"
    Received: "1–30 of 30"
  2 failed
    [mobile-360] › e2e/admin-services.spec.ts:1303:3 › … › ASF-3 Dials draws every real-door row …
    [desktop-1280] › e2e/admin-services.spec.ts:1303:3 › … › ASF-3 Dials draws every real-door row …
```

30 − 18 = 12: the two projects ran at once, each added one market (six rows each), and each page saw both. (The patch file also holds the `exceptionRow` wait, which that run did not exercise.)

**Green after the fixes**, logs under `/tmp/ethio-scratch/cursor-stage2-b16/` (the operator's to remove), `retries 0`, both projects unless noted:
- `admin-services.spec.ts` whole: `1 skipped · 47 passed (5.5m)`; the skip is ASF-5 on `mobile-360` (INC-1557: the stop test runs in one project). `[ssr-error]` count 0.
- `admin-translations-governance.spec.ts` whole: `1 failed · 4 skipped · 27 passed (7.6m)`; the failure is TR-30 on `desktop-1280` at line 2225 (`strings-pseudo-summary`, 240 s), part A, before the first line this task changed (§12 item 1). `[ssr-error]` count 0.
- ASF-3 by id, `--repeat-each=12`, both projects: `24 passed (3.4m)`.
- TR-30 part B by id with the scratch part-A flag, `--repeat-each=12`, `desktop-1280`: `12 passed (37.9s)`.
- Positive control: the fixed TR-30 (part B) with the `admin_translation_stats` response held 4 s: `1 passed`, the test 7.6 s (the wait lasted the delay).
- CT-29 by id: `2 passed (18.1s)`.
- `[ssr-error]` in the kept logs: `grep -c ssr-error` printed 0 for every browser-run log (and for the others); no path to name.

**Unit and laws**: `bun run typecheck` exit 0; `bun run lint` exit 0 (`--max-warnings 0`). `bunx vitest run scripts --maxWorkers=2` on the tree of `23f95f07e`: `1 failed | 203 passed` — TI-1, `P-1` used by the census's planted test and by CF-BRANCH-2's (§10 item 5); fixed in `18be0d813`; the laws ran again inside `bun run checks` (`laws-first › scripts/ tests first (INC-1030)  PASS (230s)`). `bunx vitest run scripts/test-ids.test.ts scripts/conformance/e2e-reads.test.ts scripts/conformance/wired.test.ts scripts/conformance/e2e-branches.test.ts`: all passed.
- Census proof on the real base specs (`census-on-base-specs.log`): the three spec files written from `git show 1bfb28153:<path>`, CF-E2E-READ-1 printed `files read: 220, bare samples: 3` and exactly `admin-categories-console.spec.ts:793`, `admin-services.spec.ts:885`, `admin-translations-governance.spec.ts:2268`; the committed files were then written back (`git status --short` empty). On the final tree it prints no sample.

**`bun run checks`** (final tree, 18be0d813): 
```
checks (fast): 27 PASS · 0 FAIL · 935s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard
checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1046s
```
NOT RUN, each with its printed reason: `scope` (2) and `lovable-guard-ran` (1) — GitHub's Actions API; `build-and-check › Workflow lint (actionlint)` and `secrets-scan › Secrets scan (gitleaks)` — the pinned binaries are linux/x64, this machine is darwin/arm64; the five `Install dependencies` steps (build-and-check, component-tests, changed-tests, i18n-usage-map, bundle-budget) — already installed; `dependency-audit` (2) — the advisory service is not reachable; `e2e-preflight` (4) — needs the staging credentials, which the script never holds; `e2e` (6) — merges the lanes' artifacts from GitHub; `promote` (4) — only CI promotes; `semgrep › Upload SARIF` and `Warn: the SARIF upload failed` — GitHub-only. `git status --short` after the run: empty.

**`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b16.md --at 1bfb28153`**:
```
[check-go] at 1bfb28153a74bc1c4c240838b0669d239df0f420 (--at 1bfb28153): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-P5KBMf; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

**J-audit (rule 20; e2e changed)**, against `docs/features/e2e-harness.md` §Authoring laws: J1 identity ✓ — no fixture added; ASF-3 still leases its viewer and holder and signs the viewer in; TR-30 still uses the pseudo-language's own row. J2/J3 fences ✓ — no sweep, no row made, none deleted; the diff adds no scratch row. A read that takes `data` takes its `error` ✓ — the holder's `holderDialsAnswer.error` is asserted null before its `.data`; the page's two responses are asserted `ok()` before `.json()`. Single-project ✓ — every changed assertion runs in the projects of the test around it. Seed-before-navigate ✓ — the response waits are registered before `gotoReady`. Locators ✓ — test ids and `langRow` (J5 twins); the coverage cell is read through the viewport's own row. Added lines grepped (`.first()`, `waitForTimeout`, `test.only`, `: any`, `as any`, a non-null `!`, `@ts-ignore`, `@ts-expect-error`, `as unknown as`): none (exit 1). No timeout raised; the new waits carry `20000`/`20_000` and `30_000`, the sizes their neighbours use. No helper under `e2e/helpers/` changed, so no importing spec runs by id.

## 6. K2 — siblings that bypass the mechanism

Searches run: `rg -n "isEnabled\(\)" e2e`; `rg -n "isDisabled\(\)" e2e`; `rg -n "if \(.*await .*\.isVisible\(" e2e`; the expected-count searches of §4. The census (CF-E2E-READ-1) now covers every awaited `isEnabled()`/`isDisabled()` under `e2e/`; the in-scope instances are fixed (TR-30, CT-29, `exceptionRow`). The sibling the census does not cover and this task did not touch (the same one-shot sample, spelled `isVisible()`, which answers at once and waits for nothing), each a branch or a return decided by one sample — to be read, one by one, for whether a read decides the element:
- `e2e/admin-translations-console.spec.ts:728` (`runError.isVisible()`), `e2e/admin-countries.spec.ts:328` (`notARoot.isVisible()`), `e2e/post-wizard-place.spec.ts:710` and `e2e/post-wizard-specs.spec.ts:254` (a checks group), `e2e/shell.spec.ts:434`, `:4080`, `:4502`, `e2e/photo-pipeline.spec.ts:1125`, `e2e/helpers/filters.ts:16`, `:75`, `:81`, `e2e/helpers/ui.ts:1339`, `e2e/helpers/alias-check.ts:92`.

Not covered by anything: `e2e/admin-categories-console.spec.ts:799` keeps `.catch(() => false)` on its `isEnabled()` (a failed read of the control becomes "not enabled" and ends the walk) — a catch-and-continue in a test; left as it was (the brief covers the sample, not the catch).

## 7. Allowlists and guards

- New census `CF-E2E-READ-1` / `CF-E2E-READ-2` in `scripts/conformance/e2e-reads.test.ts` (through `kit.ts`: `walkFiles`, `visitTs`, `report`, `TREE_SCAN_MS`). **No allowlist** (EXCEPTIONS: none) — count 0 → 0; no file's allowlist line moves (`scripts/conformance/*-allowlist.txt` untouched, `non-null-allowlist.txt` untouched).
- Shape (DECIDE-AND-NAME 2): every awaited `.isEnabled()` / `.isDisabled()` (also through `.catch(…)`) in a `.ts` file under `e2e/` must have, as the statement directly before the one that holds it, a wait for the read that decides it: (a) `await expect(<a locator other than the sampled one>, "<message naming the read>").<polling matcher>(…)`; (b) `await expect.poll(…)…`; (c) a statement that awaits `page.waitForResponse(…)` or a name bound in the file to one. A `poll:` callback is not an awaited sample. The statement is found by the syntax tree, not by a line number, so formatting does not move it. A wait on the sampled control itself does not count (the pre-fix TR-30 had exactly that: `await expect(publish).toBeVisible()` then `publish.isEnabled()`).
- Proven on a planted case: `CF-E2E-READ-2` plants eleven files — six must fail by `file:line` (no wait; a wait on the control itself; the `.catch` form; the `isDisabled` form; an unnamed assertion; a plain non-polling `expect`) and five pass (a named wait, a poll, the page's answer, a poll callback, a comment). And it was shown to hold on the real base specs (§5, `census-on-base-specs.log`).
- Caller named in `scripts/conformance/wired.test.ts` (it asserts `e2e-reads.test.ts` contains `CF-E2E-READ-2`, beside CF-E2E-CODE-2).
- What it does not prove: it judges the form (the line before is a named wait on another element), not that the wait is the right one; `exceptionRow`'s wait is the same total the function already waited for at its top (§10 item 2).

## 8. Strings

None — FLAG `no-new-string`; `git diff 1bfb28153..HEAD --name-only` shows no `src/i18n/**` file; no `t(` key touched, so `bun run i18n:usage` was not owed (`i18n-usage-map › The build's map equals a fresh generation` PASS inside `bun run checks`).

## 9. Migrations

None — FLAG `no-migration`; no file under `supabase/migrations/` in the diff.

## 10. Departures

1. **The census also counts `isDisabled()`.** The brief names `isEnabled()`. `isDisabled()` is the same one-shot sample under the opposite word, and `exceptionRow`'s `next.isDisabled()` (`admin-services.spec.ts:885` at the base) is the same race (a dead Next before the list's total). Covered by the brief's "every other instance your census finds"; named here.
2. **Two other tests edited: CT-29 and `exceptionRow`.** The census found them (§4); the brief's COVERED HERE is "every other instance your census finds of the two shapes". CT-29's wait is real (the pager draws Next dead until the total is known). `exceptionRow` already waited for the list's total once, at the top of the function, so its first turn was not racing and a later turn follows a page change that waits its own response; the added in-loop wait is what the census's rule asks for and costs nothing — a form-only change, said so.
3. **Rule 20 says "a spec file runs whole locally only when the turn wrote it new" and "repeats … never by local `--repeat-each` runs"; the brief's STEP 3 orders both.** I followed the brief and say so here; every such run is named in §5 and each limit in §12. Rule 20 also says "a spec file not fully green is not committed": `admin-translations-governance.spec.ts` was not fully green locally (§12 item 1), for a cause outside the lines changed.
4. **No draft pull request existed to mark ready.** The brief says to run `gh pr ready <n>` FIRST and then push once; no pull request and no remote branch existed at that point (`gh pr list --head cursor/stage2-b16 --state all` printed `[]`; `git ls-remote --heads origin cursor/stage2-b16` printed nothing), and a pull request cannot exist before its branch is pushed. The ONE push is followed by `gh pr create` (not a draft); the pull request's number and link are in the chat.
5. **One commit was red.** `23f95f07e` (the census) failed `scripts/test-ids.test.ts` TI-1: its planted test used the title id `P-1`, which CF-BRANCH-2's planted case in `e2e-branches.test.ts:94` already holds. I ran the laws after that commit, not before it. Rule 00 §Git forbids `commit --amend` only after a push, but the hook refused an amend (`Refused by rule 50 (git-forbidden)`), so the fix is its own commit, `18be0d813` (the planted title takes no id). The red commit stays in the history; the pull request's CI judges the last commit.
6. **Roadmap line 3** reads `The brief in force: docs/governance/briefs/cursor-stage2-b16.md (…). Previous: The brief in force: docs/governance/briefs/cursor-stage2-b15.md (…). Previous: …` — the whole of the old line after "Previous: ", the form cursor-stage2-b15's line 3 has for the same instruction (b15's `Previous: The brief in force: …records-turn-r22.md`); the brief's literal words ("the line as it stands after 'The brief in force: '") could also be read as dropping the second "The brief in force: ". Either leaves the first brief named first, which is all the checks read.
7. **One command outside the rules' list ran once:** an `rm -rf` of a path that did not exist under `/tmp/ethio-scratch/cursor-stage2-b16/` (a no-op, `2>/dev/null`); rule 00 forbids `rm -rf` outside build output. It removed nothing.

DECIDE-AND-NAME, as the brief asked: (1) the waits — TR-30 awaits the page's own `admin_translation_stats` response and then the coverage cell's figure (the brief's first option plus a polling assertion), ASF-3 awaits the page's own two responses; no new helper (the census found none that fits: `gotoReady` navigates, no helper waits for a named response, and the spec's own inline form is the shared pattern); (2) the census: file `scripts/conformance/e2e-reads.test.ts`, ids `CF-E2E-READ-1` and `-2`, the shape of §7; (3) the commit titles of §1; (4) no list the census demanded that the brief did not name — `scripts/conformance/wired.test.ts` is the caller line K3 requires, named in §4 lists.

No STOP and no ruling in this turn.

## 11. CI

Base (`git show origin/ci-evidence:docs/tracking/ci-status.md | head -6`):
```
# CI Status (auto-generated — do not edit by hand)

- Commit: `1bfb28153a74bc1c4c240838b0669d239df0f420` (short `1bfb281`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-14T03:11:25Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49201838557
```
Two-step check: conclusion SUCCESS; reported commit equals the base I started from. `e2e-last-failure.md` for that run: "ran no lanes — the code tree was proven by run 49193582568"; its `guards-last-failure.md` is for the same run (commit 1bfb28153, attempt 1). No red of an earlier turn stood at the base, so none was fixed first. (The INC-1608 reds this task fixes are runs 49078349325, 49119515173 and 49193582568 attempt 1 — the TR-30 race itself, not a red of the base.)

This pull request ([#221](https://github.com/tesfayekb/ethio-marketplace/pull/221)): run [49242745119](https://github.com/tesfayekb/ethio-marketplace/actions/runs/49242745119) on the pushed head `5539ab5bc9917df5208a2ef7bd2e48297b4a2b46` (the report commit; the last code commit is `18be0d813`, and the report commit changes only reports, so its tree is the one of the Review line, `7195fe08ecc3befed91c74b114dcb95d3e240dde`). `gh pr checks 221`, tallied by its state column: **45 pass · 2 skipping · 0 fail · 0 pending**; the two skipping are `Promote to main (fast-forward on green)` (it runs only on `dev`) and `Lovable branch guard (DEC-413)`. No red, so no class to name, nothing fixed and no re-run. The branch's evidence, `git show origin/ci-evidence:docs/tracking/branches/cursor/stage2-b16/ci-status.md | head -7`:
```
# CI Status (auto-generated — do not edit by hand)

- Commit: `5539ab5bc9917df5208a2ef7bd2e48297b4a2b46` (short `5539ab5`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-14T08:43:44Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49242745119
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-245ff4af8a1e… (0 read)
```
Two-step check: SUCCESS, and the reported commit equals the pushed head. (The branch's `e2e-last-failure.md` — "last E2E run 49242745119 passed" — names `7daadbc673de7ab53187a3ccef0c9543f8f844ec` as its commit, not the head; I did not trace why (I read it as the merge commit the lanes ran on, unverified); the run id is the same.)

**The repeat lane's count for the two tests** (the brief asks for it). From the run's `local-backend-proof.md` for the branch and its `e2e-results-repeat` artifact (read with `jq` over `results.json`): the plan was "Repeat: each 3 on both projects; 57 tests selected, 18 repeated; budget 990 s at 17.0 s a test; directly changed: 2 of 3 repeated".
- **ASF-3: repeated by id, each 3 on `mobile-360` and `desktop-1280` — 6 results, 6 passed** ("Repeat by id: e2e/admin-services.spec.ts — ASF-3 (1 of 24 tests, the ids on lines this push changed)"; `Not repeated: e2e/admin-services.spec.ts (23 tests)`).
- **CT-29: 6 results, 6 passed** (its file, `admin-categories-console.spec.ts`, was repeated whole).
- **TR-30: NOT repeated.** The plan line reads "Not repeated: e2e/admin-translations-governance.spec.ts (16 tests)" and the repeat artifact holds no TR-30 result; the line gives no reason beyond the plan's budget. TR-30 ran once in the smoke lane (`@global-state`): `desktop-1280` passed (parts A and B, full), `mobile-360` skipped by the spec (`jq` over `e2e-results-smoke`).
So the brief's guard "the two fixed tests pass CI's repeat lane" is met for ASF-3 and **not met for TR-30**, by the repeat plan's selection and not by a red: the proof for TR-30 on this pull request is one green full run in the smoke lane, which cannot show a race absent (§12 item 3). If a repeated proof is wanted, that is the operator-dispatched Flake check (DEC-184, rule 20) or a ruling.

## 12. Limits

1. **TR-30 cannot finish locally against ethio-staging.** Its part A runs the pseudo generator, which writes one rpc per key — 4,538 keys on staging; in an earlier local run of TR-30 this turn (part A's text is the base's) 2,843 had been written when the test's 240 s wait ended and the whole generation took about 385 s (figures from that run, whose log I did not keep; the whole-file run of §5 shows the same timeout) — so TR-30 on `desktop-1280` times out at `strings-pseudo-summary` (spec line 2225, before the first line this task changed, 2263). That is the failure in the whole-file run of §5, and it is not caused by this change; CI's local backend is the proof, and no timeout was raised. To run part B, an uncommitted scratch flag (`B16_SKIP_A=1`, gating part A and its row poll) was in the working tree for the red-first run, the delayed positive control and the 12 repeats of part B; it is not in any commit, and the tree was written back from `git show HEAD:` and checked clean each time. So no local run proves part A of the fixed TR-30; only CI does.
2. **The TR-30 red-first is an emulated interleaving** (§5): a scratch route holds the stats response and releases it between the sample and the click. It shows the failure mode the brief names (a click on a switch that then disables); it is not the CI timing, and CI's reds (runs 49078349325, 49119515173, 49193582568 attempt 1) are the proof of the real one.
3. **One green run does not prove a race absent, and TR-30 was not repeated by CI.** CI's repeat lane (DEC-283) repeated ASF-3 (6 of 6) and CT-29 (6 of 6) but not TR-30 (§11: the plan left `admin-translations-governance.spec.ts` out); TR-30 has one green full run in CI's smoke lane. Locally: ASF-3 24 of 24 (12 × 2 projects), TR-30 part B 12 of 12 (desktop only; TR-30 is skipped on `mobile-360` by the spec) — and part A has no repeat anywhere.
4. **ASF-3's holder's private values are still read by the test, before the page loads.** They are what the page never shows. A dial another test of the lane changes between that read and the page's load could only make the "no private number appears" assertion test a stale number (a false pass on that one number, never a false red); the row count, the markets and every figure the page draws come from the page's own answers.
5. **The TR-30 branch the fixed test takes** is the disabled one on every run against a pseudo-language whose coverage read has answered (the language has 4,538 untranslated keys), so the enabled branch (a click the server refuses) is kept in the test as the brief asks but is not reached while the language stays blocked (§13 item 1). Local runs did not record the branch annotation in the line reporter's output; I did not read it from a trace.
6. **Partial runs:** the first attempt at the TR-30 red-first ran in a background shell that was killed when the tool call returned; a stale preview server of my own on port 4173 then made `e2e-port-guard` refuse the next run, and I stopped that server (my own process) and re-ran with the output redirected to a file. Every log kept under `/tmp/ethio-scratch/cursor-stage2-b16/` is of a completed run.
7. Local browser runs were `mobile-360` and `desktop-1280` against ethio-staging (the E2E values were in the environment; names tested, never read). No `webkit-*` project (neither test is `@webkit`). Local logs were read only for the counts and failures quoted here.

## 13. Findings

1. **TR-30's enabled branch is unreachable while the language stays blocked, and the roster still offers an enabled switch that goes dead (`src/features/admin/translations/languages-page.tsx:613–624`, `:654`).** b15's §13 item 4 said "arguably the roster should not offer an enabled switch that becomes disabled a moment later". Today the switch draws enabled until the coverage read answers; after it, for `zxa`, `blocked` is always true, so the server's refusal of a publish click for `zxa` is no longer exercised by a click in TR-30 (a click in the window would have been the only way, and it was the race). A fixture that is publishable-looking (a language whose keys are all approved) or a `src/` change that draws the switch disabled while the count is unread would give the refusal its own test. For the supervisor to plan; no `src/` file is in this task.
2. **The `isVisible()` branch samples of §6** are the same one-shot class; the supervisor may want a second census (the matching one for `isVisible()` branches), each site read for whether a read decides it. `isVisible()` is also named in INC-1608's prevention text, which the records turn holds.
3. **`e2e/admin-categories-console.spec.ts:799`** `.catch(() => false)` on `isEnabled()` makes a failed read of the control "not enabled" (a catch-and-continue in a test).
4. **TR-30's part A costs one rpc per key (4,538 on staging)** (`src/features/admin/translations/use-translations.ts`, `usePseudoGenerate`), about 385 s against staging from this computer: a test whose local run cannot finish inside its own wait is a test nobody can run before a push. Raised, not fixed (a `src/` change or a batch door).
5. **Rule 20 and a brief's STEP 3 disagree** about local whole-file and `--repeat-each` runs (§10 item 3); one of them wants a line.
6. **The hook refuses an amend before a push** (§10 item 5), which rule 00 §Git allows; the rule text and the hook differ.

7. **The repeat plan left a directly changed spec out** (`local-backend-proof.md` for the branch: "directly changed: 2 of 3 repeated"; "Not repeated: e2e/admin-translations-governance.spec.ts (16 tests)"), so "every changed spec repeated" in the brief's guard is not what the lane did; the file holding the test the brief most wanted repeated is the one the plan left out (its budget is 990 s; the line states no reason). The plan's selection and weights are `scripts/e2e-select.ts` and the weights file — raised, not touched.

The self-review's three MINORs (rule 80; none a BLOCKER or MAJOR): (a) `exceptionRow`'s added wait repeats the total the function already waited for at its top — a form-only change (§10 item 2); (b) `scripts/conformance/e2e-reads.test.ts` is 304 lines, at rule 10's "~300" line for a split; (c) the TR-30 enabled branch is kept but not reached while the language stays blocked (item 1 above, §12 item 5).

## 14. Records

register row — a browser test judges a page by the page's own read: a control's state (`isEnabled()` / `isDisabled()`) is sampled under `e2e/` only after the wait for the read that decides it, named on the statement before, and a page's expected rows of a list other tests grow come from the answers the page itself received; mechanism: the harness's own waits (`gotoReady`, `page.waitForResponse` registered before the navigation, a polling assertion with its message); guard: `CF-E2E-READ-1` / `CF-E2E-READ-2` in `scripts/conformance/e2e-reads.test.ts` (no allowlist), caller named in `scripts/conformance/wired.test.ts`; doc: `docs/features/e2e-harness.md`.

changelog — Stage 2 b16: TR-30 and ASF-3 read the page's own state (INC-1608, INC-1609)

INC — INC-1609 (14 Dec; class: a browser test compares a page with an earlier read of a list other tests grow, G28): ASF-3 expected the Dials page's range from its own earlier read of the markets while another test of the lane added a market (run 49197905186, lane 15).

INC — INC-1608: FIXED in cursor-stage2-b16, commit d9dd3a622 (TR-30 waits for the roster's own `admin_translation_stats` read and the coverage it drew before it takes its branch). Open remainder: §13 item 1 (the enabled branch is unreachable while the language stays blocked; the roster's switch draws enabled before its count is read).

INC — INC-1609: FIXED in cursor-stage2-b16, commit 072e09664 (ASF-3 builds its expected rows from the dials and overview responses the page itself received).
