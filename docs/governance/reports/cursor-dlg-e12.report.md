# CURSOR DLG-E12 — the filter row's browser test reads a select's choice from its text and its name from its label, true before and after Lovable L4 (INC-1401) — report
Base: cbb0c1f5b · Final commit: 42653b3 · Brief: docs/governance/briefs/cursor-dlg-e12.md (sha256 6ae0283dc9cea4b264932694b0f8fd593ead0db79d1e6ca812e831b8a7d5c47f)
Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on 42653b3

CI of the base (rule 40): `cbb0c1f5b` (dev's head, the brief's base), SUCCESS, run 46272071846, 2026-11-29T14:29:10Z; `origin/dev` = `cbb0c1f5b` at the start and at the push.

## 1. Done / not done, by part and step
- STEP 0 done: `git switch -c cursor/dlg-e12 origin/dev` (`git status --short` empty; `origin/dev` = `cbb0c1f5b` = the brief's base). The brief was saved by scripted copy from the folder's `cursor-dlg-e12.md`; `sha256sum` equals `expected.txt` (6ae0283d…5c47f). `roadmap.md` untouched (THE ORDER). `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-dlg-e12.md --at cbb0c1f5b` printed `[check-go] no finding`. Commit `68617e287 cursor-dlg-e12: task saved`.
- STEP 1 done: the census (§4).
- STEP 2 done: `e2e/dialogs.spec.ts` :839 became the two lines of THE CHANGE; `bunx prettier --check e2e/dialogs.spec.ts` passed. Commit `42653b3 cursor-dlg-e12: DLG-E12 reads the choice from the select's text`.
- STEP 3 done: typecheck, lint, the browser run by id, `bun run checks` (§5).
- STEP 4: one push, pull request https://github.com/tesfayekb/ethio-marketplace/pull/139 into dev.
- STEP 5: this report.
- Not done: none.

## 2. Files changed
`git diff --name-only cbb0c1f5b..42653b3`:
```
docs/governance/briefs/cursor-dlg-e12.md
e2e/dialogs.spec.ts
```
The brief is new (`git ls-files docs/governance/briefs/cursor-dlg-e12.md` lists it); this report is the third file, added by the report commit.

## 3. Behaviour contract — answer tables before → after
No route, door, screen or function changed (no app code). The one assertion, `e2e/dialogs.spec.ts` :839:

| | before | after |
|---|---|---|
| line 839 | `await expect(size).toHaveAccessibleName(/Large/);` | `await expect(size).toHaveAccessibleName(/^Size/);` |
| line 840 | (none) | `await expect(size).toHaveText(/Large/);` |

## 4. Censuses
- consumers: `rg -n "toHaveAccessibleName" e2e/` on the tree: `e2e/dialogs.spec.ts` :789 (the panel, not a select), :797 (`colour`, `/^Colour/`), :839 (`size`, this lane's); `e2e/admin-screening.spec.ts` :1502 (`tierSelect`, `^${en["admin.listings.filter.level"]}`, a prefix of the label). The others (`e2e/shell.spec.ts` :1625, :1631, :2756, :2759, :2796, :4064, :4067, :4076, :4252; `e2e/house-style.spec.ts` :95; `e2e/ad-page.spec.ts` :179) name a nav link, location-level controls, a favourite toggle and row, a back button, a row-actions button and a section — none is a `SelectList` trigger. The brief's three readers are confirmed; no difference.
- definition: the same list narrowed by the select triggers' test ids (`style-filters-colour`, `style-filters-size`, `admin-screening-filter-tier`): the three above; no difference.
- tests: DLG-E12 alone (`e2e/dialogs.spec.ts` :775).
- lists, old-file-readers, second-readers, chunk-graph, first-download, callee-codes, whole-app-calls, gate-reach, user-cases: not applicable, as the brief says (no name joins a list, nothing moved or renamed, no browser code, no door, no gate, no screen).
- environments: `e2e:local` against ethio-staging (the three `E2E_SUPABASE_*` names are set; values never read); CI's lanes on temporary backends.
- mechanisms: `SelectList`, `src/components/select-list.tsx`; the trigger's `aria-labelledby={labelId === undefined ? undefined : `${labelId} ${id}`}` is at :158 on dev (the label and the trigger's own text), as the brief says.
- premises: `src/components/select-list.tsx` on dev shows the chosen labels in the trigger (`const chosen = options.filter(...).map((o) => o.label)`, :145) and `SIZE_LABEL = "Size"` is at `src/routes/dev.style.tsx` :396. I did not read `lovable/next`; L4's side is the brief's SOURCE and CONTROL, proved by L4's own run. No premise found wrong.
- findings: none beyond the task (see §13).
- queued: `rg "DLG-E12|INC-1401" docs/governance/briefs docs/governance/reports roadmap.md`: DLG-E12 appears in earlier briefs and reports (`cursor-bundle-5`, `-6`, `-8c-3c` and their rulings: INC-1273, the blur rule and the WebKit trace — all about the list's opening, none about the name); `INC-1401` appears only in this brief. Built here: THE CHANGE. Left: none; `roadmap.md` has no DLG-E12 or INC-1401 line.

## 5. Tests
- Changed: DLG-E12 (`e2e/dialogs.spec.ts` :775): the select's name is now read as the label first (`/^Size/`) and its choice from its text (`/Large/`). No test id added, no assertion loosened: the old name regex is split into a stricter name check and a text check. No `.first()`, `waitForTimeout` or `test.only` added.
- No red-first run: the brief asks for none (the test is red only on L4's tree, which this lane does not have).
- `bun run typecheck`: passed (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`, no output). `bun run lint`: passed (`eslint . --max-warnings 0`, no output).
- Browser, by id, 0 retries, `bun run e2e:local -- e2e/dialogs.spec.ts --grep "DLG-E12"`: `4 passed (26.0s)` — `desktop-1280`, `mobile-360`, `webkit-1280`, `webkit-390` (the test is `@webkit`). The first attempt ran before the browsers were installed on this computer: Chromium's projects passed (`2 passed`) and the two WebKit projects failed to launch (`Executable doesn't exist … webkit-2248`); I ran `bunx playwright install chromium` and `bunx playwright install webkit` (the guard's remedies) and ran again whole: 4 passed. `[ssr-error]` count: not read separately (the run printed none in the lines I read; no file was searched for it).
- The gate, `TURN_BASE=cbb0c1f5b CHECKS_BASE=cbb0c1f5b bun run checks`:
  - fast line: `checks (fast): 25 PASS · 0 FAIL · 678s — laws-first, scope, build-and-check, component-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, …`
  - last line: `checks: 36 PASS · 0 FAIL · 26 NOT RUN · 750s`
  - NOT RUN, with the reasons the run printed: build-and-check, bundle-budget, component-tests, i18n-usage-map, dependency-audit and e2e-preflight › Install dependencies / Cache bun install / Bun cache hit? (dependencies already installed here; the staging comparison needs credentials the script never holds); build-and-check › Workflow lint and secrets-scan › Secrets scan (pinned linux/x64 binaries; this machine is darwin/arm64); dependency-audit › Audit (the advisory service is not reachable from here); e2e › Download error contexts, Download job log tails, Download shard results, Publish merged E2E report, Verdict, Verify the downloaded artifacts (merge the lanes' GitHub artifacts); e2e-preflight › Migration parity preflight (staging); promote › Configure the actions bot, Fast-forward guard, Promote dev to main, Promote token present (only CI promotes, DEC-020); scope › Decide whether the lanes run, Index the code tree the lanes prove (the Actions API); semgrep › Upload SARIF, Warn: the SARIF upload failed (GitHub only).
- J-audit line: no J-audit command was found by `rg -n "J-audit|J audit" docs/features/e2e-harness.md scripts`; the change adds a locator-free assertion on the existing `size` locator and no fixture, row, wait or retry, so J1–J9 are not engaged — read, not run by a tool.
- CI on the pull request is the full proof (every lane); L4's own pull request run proves the form on L4's tree.

## 6. K2 — siblings that bypass the mechanism
Greps: `rg -n "toHaveAccessibleName" e2e/` and `rg -n "toHaveAccessibleName|getByRole" e2e/` narrowed to select triggers' test ids. Siblings of the concern (a select's name read in a test): `e2e/dialogs.spec.ts` :797 and `e2e/admin-screening.spec.ts` :1502 read a prefix of the label and hold on both trees; they bypass nothing and were left. None bypass a mechanism.

## 7. Allowlists and guards
No allowlist touched (counts unchanged). No guard added or changed; the supervisor's `task-lists.py` check 7 (named in the brief) is outside this repository's lane.

## 8. Strings
None (FLAG `no-new-string`; no key added or changed).

## 9. Migrations
None.

## 10. Departures
None. Beyond the brief's steps: I installed Playwright's Chromium and WebKit through `bunx playwright install` (rule 50 lists the first; the second is the guard's own remedy) because the browsers were missing on this computer; no package or lockfile changed (`git status --short` empty after the runs).

## 11. CI
- The base's CI: first six lines of `ci-status.md` (ci-evidence, read after `git fetch origin dev main ci-evidence`): Commit `cbb0c1f5b961759906ed3d120b5dd8eac5a00bf7`, Conclusion **SUCCESS**, Completed (UTC) 2026-11-29T14:29:10Z, Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/46272071846, Lanes: skipped — the code tree was proven by run 46269172825 (pull_request, cursor/bundle-c2a, head 02e99c1). Two-step SHA check: the file's commit equals `origin/dev` (`cbb0c1f5b`).
- Reds of an earlier turn fixed: none (the base is green).
- This pull request's run on the last code commit `42653b3e6b4d8f64103b4b587985164565768fa0`: run 46310571280 (with 46310569235 and 46310571272), read by `gh pr checks 139`: 43 pass, 2 skipping (Lovable branch guard (DEC-413), which applies to Lovable's branch; Promote to main, which runs only on dev), 0 failing. No red in this pull request's runs, so no class, cause or re-run to report.

## 12. Limits
- This lane's run proves the new form on dev; L4's pull request run proves it on L4's tree (the brief's limit). I did not read `lovable/next`.
- The NOT RUN steps of `bun run checks` are named in §5.
- `[ssr-error]` was not counted separately (§5).

## 13. Findings
None beyond the task. Read: the census in §4 and the diff (two files).

## 14. Records
INC — INC-1401 FIXED (its test half; L4 lands the select's naming).
