# CURSOR BUNDLE C7 — every browser test the seven-day flake ledger repeats is fixed at its cause, and the style page's other tests open it the steady way — report
Base: 0efc30475 · Final commit: 8412d246b · Brief: docs/governance/briefs/cursor-bundle-c7.md (sha256 46fb3f4c4e919a4bab49fd27d1199849db30b0de9e138202478e01212b1c3068)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 8412d24

CI of the base (ci-evidence, read with `gh api` GET): commit `0efc304758ba4945d61696a1596a1e15ce566844` (short `0efc304`), conclusion **SUCCESS**, completed 2026-12-01T04:01:31Z, run 46570474301, lanes skipped — the code tree was proven by run 46562595790 (pull_request, cursor/bundle-c6, head 37cd536). The commit equals the brief's base, so the two-step SHA check holds.

## 1. Done / not done, by part and step
- Step 0: done — branch `cursor/bundle-c7` from `origin/dev` at 0efc30475; brief saved by scripted copy (sha256 equal to the carrier's `expected.txt`); roadmap line 3 written; commit `cursor-bundle-c7: task saved` (9501243837633d4558d95fd2e16ee0c98bea2e99).
- Step 1: done — §4.
- Part A: done in part. One cause fixed in this lane (OLS-6…10, `e2e/one-line-slots-admin.spec.ts`); six of the eight named tests were already fixed at their cause by earlier turns (each with its commit, §5); LGA-21 is PART (one entry fixed earlier, one attributed to the sign-in chain, two whose cause the evidence does not show, §12). No screen is the cause of any flake in this list.
- Part B: done — every bare open of `/dev/style` is on `gotoStyle`; CF-HELPERS-16 holds it, proven on a planted line and named by `wired.test.ts`.
- Step 3: done — typecheck, lint, `bunx vitest run scripts`, `bun run checks`, `check-go.ts` (no finding), the changed ids by `--grep`, the self-review (last line above).
- Step 4: one push of `cursor/bundle-c7`; pull request https://github.com/tesfayekb/ethio-marketplace/pull/153.
- Step 5: this report.

## 2. Files changed
`git diff --name-only 0efc30475`:
```
docs/features/ci-guards.md
docs/features/e2e-harness.md
docs/governance/briefs/cursor-bundle-c7.md
docs/governance/reports/cursor-bundle-c7.report.md
e2e/dark-cards.spec.ts
e2e/house-style.spec.ts
e2e/one-line-slots-admin.spec.ts
e2e/sage-tiers.spec.ts
roadmap.md
scripts/conformance/e2e-helpers.test.ts
scripts/conformance/wired.test.ts
```
The brief and this report are new files (`git ls-files` lists both at the final commit). No `src/`, `supabase/`, `.github/`, `.cursor/`, `AGENTS.md`, package or lockfile path is in the list; none of L9's files is in it.

## 3. Behaviour contract — answer tables before → after
No route, door, screen or function of the product changed (`src/` has no diff). The only behaviour that changed is a test's:
| Where | Before (0efc30475) | After |
|---|---|---|
| `publicLanguages` (`e2e/one-line-slots-admin.spec.ts:31`) | clicks the language switcher, reads the option list at once, presses Escape | clicks, waits for the menu's own `language-option-en` row, waits for the page to be still (`settled`), reads, presses Escape, expects no menu |
| HS-1…6, HS-29, SLH-1, SLH-2 (`house-style.spec.ts`), DCC-1, DCC-2 (`dark-cards.spec.ts`), STG-6 (`sage-tiers.spec.ts`) | `gotoReady(page, "/dev/style")` | `gotoStyle(page)`; every assertion after it is unchanged |
| CF-HELPERS (`e2e-helpers.test.ts`) | 15 laws | 16 laws |

## 4. Censuses
- consumers — Part A: `e2e/one-line-slots-admin.spec.ts` (read by OLS-6…10 only; `publicLanguages` at line 31, called at line 69). Part B: `e2e/house-style.spec.ts` (HS-1…6, HS-29, SLH-1, SLH-2: lines 65, 76, 89, 135, 178, 231, 247, 271, 284), `e2e/dark-cards.spec.ts` (20, 93), `e2e/sage-tiers.spec.ts` (717), `scripts/conformance/e2e-helpers.test.ts` (the law and its planted test), `scripts/conformance/wired.test.ts:571`.
- definition — Part A: every test with two or more entries in the ledger's window 24 Nov – 1 Dec (83 entries, 58 tests; counted by `/tmp/ethio-scratch/cursor-bundle-c7/count.mjs` from `docs/tracking/flake-ledger.md` as read with `gh api`): AG-1 5 (owned by C6 and the staff-gate session read, INC-1382, Lovable's); LGA-21 4 (INC-1420, here); DLG-E5 4 and CL-E10 3 (C6, INC-1411, no entry after C6's fix); SAP-1 3 (here); FCR-34 3 (INC-1383, Lovable's); AL-31 3 (INC-1421, here); AT-50 2, AT-51 2, OLS-10 2, TR-14 2, CO-6 2 (here); `shell.spec.ts` three entries are three different tests (the count's key reads only the title's first word), each with one entry, and the file is L9's. Part B: every opening of `/dev/style` across `e2e/` (`rg -n "/dev/style" e2e scripts/e2e-select.ts`): `e2e/helpers/ui.ts:326` (`gotoStyle`'s own body); `e2e/phone-frame.spec.ts:93` (a route list, read for width); `e2e/helpers/crawl-pages.ts:47` (the crawl's FCR-12 row, read for its load); all the other opens already or now are `gotoStyle` (`dialogs.spec.ts` 51, 642, 692, 794, 960; `choice-lists.spec.ts` 400, 445, 563; the three files of this lane).
- tests — read by a changed file: `house-style.spec.ts`, `dark-cards.spec.ts`, `sage-tiers.spec.ts` STG-6, OLS-6…10: affected, run (§5). `e2e-helpers.test.ts`: affected, run. `wired.test.ts`: affected, run. Every other test: not affected (no helper, fixture or app file changed).
- lists — `scripts/conformance/wired.test.ts` names CF-HELPERS-16 (line 571); `scripts/route-budgets.mjs`: no ceiling moved (no app file changed; `bundle-budget › the NEAR band`: 0 NEAR in `bun run checks`).
- old-file-readers — `gotoStyle` is read by the files above and by `dialogs.spec.ts` and `choice-lists.spec.ts` (grep in §4 definition); `scripts/e2e-select.ts` reads spec paths, not helper bodies of a changed spec. `publicLanguages` exists twice: `e2e/one-line-slots-admin.spec.ts:31` (fixed) and `e2e/one-line-slots.spec.ts:35` (a copy, §6); `e2e/helpers/ui.ts:1551` names it only in a log text.
- second-readers, chunk-graph, first-download, callee-codes, permission-owner, gate-reach, user-cases — not applicable, as the brief says: no artifact, app file, door, table, gate or screen changes.
- environments — `bun run e2e:local` against ethio-staging for the ids in §5, both projects where the test runs in both, 0 retries; CI's lanes prove the rest.
- mechanisms — the flake ledger; `gotoStyle` (`e2e/helpers/ui.ts:325`); `settled`; the conformance kit (`visitTs`, `walkFiles`, `readAllowlist`).
- premises — all held, with two additions: (1) the brief's line numbers for TR-14 (120), AT-50 (797) and AT-51 (854) are the describe's older lines; the tests stand at `admin-translations-data.spec.ts:187`, `admin-attributes-editor.spec.ts:800` and `:860`; (2) OLS-10 shares its cause with OLS-6…9 (the same helper), so the fix is for all five.
- findings — §6 and §13.
- queued — `rg "INC-1411|INC-1420|INC-1421|LGA-21|AL-31" docs/governance/briefs docs/governance/reports roadmap.md -l` lists 42 files, most naming old, different tests called AL-31 or LGA-21 in earlier turns' reports; the items of this lane are in `docs/governance/reports/cursor-bundle-c6.report.md` §6 and §13 (INC-1411's siblings: built here) and the brief itself. Left: AG-1's staff-gate read (Lovable's), FCR-34 (Lovable's).

## 5. Tests
Each failing attempt's body was read first (G21): from the run's own `results.json` or lane log, downloaded under `/tmp/ethio-scratch/cursor-bundle-c7/`.

| Test (ledger entries) | Cause, as read | Where fixed | Verdict |
|---|---|---|---|
| OLS-6…10 (OLS-10: 2 entries, 11-27 and 12-01; OLS-7 and OLS-9 repeat the same body) | the language menu's code arrives on demand after the click; a read taken at once lists nothing, and an Escape pressed before the menu drew is lost, so the menu stays open behind the next step | `publicLanguages`, `e2e/one-line-slots-admin.spec.ts:31` — waits for `language-option-en` visible and `settled(page)` before the read | FIXED in this lane. Red-first: with the overlay module slowed by three seconds in a scratch copy of the spec (`/tmp/ethio-scratch/cursor-bundle-c7/scratch-spec/zz-c7-scratch.spec.ts`, never committed) the old read answered an empty list and the new read passed. `mobile-360`: OLS-6, 7, 8, 9, 10 pass (5 passed, 0 retries; local log read); `desktop-1280`: the five do not run in that project (5 skipped, by the spec's own project gate) |
| LGA-21 (4 entries; INC-1420) | 11-26 mobile: the ledger's text is `[e2e:setup] POST /factors/…/challenge failed (500)` — the sign-in mint's, fixed by `b1ec003a4` (DEC-480, a challenge 500 retried once). 11-25 mobile: a 60 s test timeout on a run before `4d68f24cf` (the sign-in's wait on a sign-out in flight, INC-1324); I attribute it to the staff sign-in chain by the run's time and the ledger's text, and did not prove it from a step list. 11-27 desktop and 11-28 desktop: the in-force card's visibility assertion failed; the attempt's record holds one client-error note (`net::ERR_FAILED`) and no step list or trace | the first two: earlier turns; the last two: no cause provable | PART. Positive control: LGA-21 passed 16 of 16 local runs on the current tree (`local-lga21.log`, `local-lga21-rep.log`); no red-first possible without the cause. §12 |
| AL-31 (3 entries, all 11-27; INC-1421) | the ledger's text, on all three: `[e2e:session] injected identity mismatch` — a session written while a sign-out was still in flight was cleared by the sign-out's own removal (INC-1324, docs/features/e2e-harness.md) | `4d68f24cf` (cursor-ci-speed part A: `signInStaff` waits for the stored session to clear, `untilSignOutCleared`) | FIXED earlier; passes on the current tree, `mobile-360` and `desktop-1280` (`local-others.log`, 0 retries) |
| AT-50, AT-51 | the ledger's text, on all four entries: `[e2e:setup] POST /factors/…/challenge failed (500)` | `b1ec003a4` (DEC-480, the challenge retried once with a fresh one) | FIXED earlier; pass on both projects (`local-others.log`) |
| TR-14 | the ledger's text on both entries: `expect(locator).toBeVisible() failed` (INC-1342's row) | cursor-bundle-8c-2b part A (`regionUnder`, merged 2026-11-28 02:05 −05:00; the gate waits for its fields) | FIXED earlier; passes on both projects |
| CO-6 | the rail dialog's save refuses the list when another test removed a root category between its read and the save (INC-1343, docs/features/e2e-harness.md) | cursor-bundle-8c-2b (`@global-state`, serial pass) | FIXED earlier; passes on both projects |
| SAP-1 (WebKit) | the ledger's text, `<tier> ad: the segment …` — the animations were listed before the page's first frames (INC-1328) | `ca90a8d40` (cursor-bundle-8c-3c part B: `settled` waits two frames before it lists the animations) | FIXED earlier; `webkit-390`: the 390 light and dark cases pass, the 834 and 1440 cases do not run in that project (2 passed, 4 skipped) |

Whether a ledger run's commit contained a fix was read from the GitHub compare of the fix's commit to the run's commit (a GET), and from the run's time; the lane merge commits are not in the clone.

Part B: HS-1…6, HS-29, SLH-1, SLH-2, DCC-1, DCC-2, STG-6 on `mobile-360` and `desktop-1280`: 28 passed, 0 retries (`local-partB.log`).
`[ssr-error]` count in every local log named above: 0 (`rg -c "\[ssr-error\]"` finds none).
Unit: `bunx vitest run scripts --maxWorkers=2` — Test Files 176 passed (176); Tests 1006 passed, 1 skipped (1007). `bun run typecheck` and `bun run lint`: exit 0.
Guard planted: CF-HELPERS-16's test "planted: CF-HELPERS-16 refuses dark-cards.spec.ts at 0efc30475 …" feeds lines 20 and 21 of that file as the base printed them (a bare `gotoReady(page, "/dev/style")`): one finding; `gotoStyle`'s own body at `e2e/helpers/ui.ts` passes; the same body in another file fails; a `goto`, a query, a hash and a template's head are findings, another path, the helper and a comment are not; the whole tree today gives none.
`bun run checks` fast line: `checks (fast): 27 PASS · 0 FAIL · 692s — laws-first, scope, build-and-check, component-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam`
`bun run checks` last line: `checks: 39 PASS · 0 FAIL · 26 NOT RUN · 769s`
NOT RUN, each with its printed reason: scope › Decide whether the lanes run, Index the code tree the lanes prove (GitHub Actions artifacts only); build-and-check › Workflow lint (actionlint, pinned binary is linux/x64, this machine darwin/arm64); the installs of build-and-check, component-tests, i18n-usage-map, dependency-audit, e2e-preflight, bundle-budget (dependencies already installed; a package change is its own turn); secrets-scan › Gitleaks (pinned binary linux/x64); dependency-audit › Audit (advisory service not reachable); e2e-preflight (4 steps, compares with ethio-staging through credentials the script never holds); e2e (6 steps, merge of the browser lanes' artifacts); promote (4 steps, only CI promotes); semgrep › Upload SARIF and its warning (GitHub only).
`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c7.md --at 9501243837633d4558d95fd2e16ee0c98bea2e99`: `[check-go] no finding`.
J-audit: e2e/** changed in `one-line-slots-admin.spec.ts`, `house-style.spec.ts`, `dark-cards.spec.ts`, `sage-tiers.spec.ts`; no `waitForTimeout`, `.first()`, `test.only`, new timeout, loosened assertion or new fixture was added (read in the diff); the waits are Playwright's own (`toBeVisible`, `settled`, `gotoStyle`'s grid wait and `stillPage`).

## 6. K2 — siblings that bypass the mechanism
Greps run: `rg -n "/dev/style" e2e scripts/e2e-select.ts`; `rg -n "publicLanguages" e2e`; `rg -n "language-switcher" e2e`; `rg -n "Escape" e2e/one-line-slots*.spec.ts e2e/sage-cards.spec.ts`.
- `e2e/one-line-slots.spec.ts:36–47` — an identical copy of the language-list read with the same race (`publicLanguages` at line 35, called at 68, 84, 106, 136, 162); outside this brief's scope list; left, §13.
- `e2e/sage-cards.spec.ts:303–312` — the same read-before-the-menu-drew pattern; outside scope; left, §13.
- `e2e/phone-frame.spec.ts:93` and `e2e/helpers/crawl-pages.ts:47` — `/dev/style` held in a list or a row by name; CF-HELPERS-16 does not see them (the guard's doc says so); they read a width or a load and act on no control.

## 7. Allowlists and guards
No allowlist changed: `scripts/conformance/e2e-helpers-allowlist.txt` is unchanged (count before → after: unchanged, no line added for CF-HELPERS-16). One guard added, CF-HELPERS-16, inside `e2e-helpers.test.ts`, planted on a real base line (§5), its caller named in `wired.test.ts:571`.

## 8. Strings
None. No key, locale file or `t(` call changed (`git diff --name-only 0efc30475` lists no `src/` path), so `bun run i18n:usage` was not owed; the `i18n-usage-map` job of `bun run checks` passed.

## 9. Migrations
None (FLAG no-migration; no `supabase/` path in the diff).

## 10. Departures
- DECIDE-AND-NAME: (a) each flake's cause and place of fix are in §5's table; every fix is in the spec (`one-line-slots-admin.spec.ts`), none in a helper; (b) the new census lives in `scripts/conformance/e2e-helpers.test.ts` as CF-HELPERS-16, beside the helper laws (the file that names `gotoReady`, `settled` and the other opening laws), which already has the planted-case convention and the caller line in `wired.test.ts`; no new file.
- The brief's Part A lists LGA-21 as one INC to be FIXED or PART: PART (§12).
- No ceiling moved; no STOP, no ruling in this turn.
- The branch is `cursor/bundle-c7`, as Step 0 of the brief names it (rule 00's `cursor/<stem>` form would read `cursor/cursor-bundle-c7`).
- Docs: `docs/features/e2e-harness.md` and `docs/features/ci-guards.md` each gained a section (standing allowance).

## 11. CI
Base: see the line under the title. Reds of earlier turns fixed here: none (the base's run is green).
This pull request's own run of the last code commit `8412d246b24b558432848d26e82ab6d27d19674f`: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46576666797 — `gh pr checks 153` after `--watch`: 43 pass, 0 fail, 2 skipping (the Lovable branch guard, which does not apply to a cursor branch, and Promote to main). All sixteen E2E lanes, the smoke, email, webkit and repeat lanes pass. No red on the code commit, so no class, no fix commit and no re-run.
The records-only commit `cursor-bundle-c7: report` (b7ad13dbc) then ran with one red: `Dependency vulnerability audit` (run 46579197976, job 142409193383): `bun audit` reports 1 critical (`cross-spawn >=7.0.0 <7.1.0`, reached through `eslint › cross-spawn`, the advisory GHSA-ghv9-86vm-4v8m, a Windows-only command-injection advisory) — new since the code commit's run an hour before, which passed the same job on the same lockfile. Class (rule 40): a dependency advisory published against an unchanged lockfile — not infrastructure (so no re-run), and not a path this turn changed (the diff holds no package, lockfile or `src/` path). This lane may not change a package (FLAG no-package-change; rule 00: a package change is its own turn); it is named under Limits, and the supervisor rules (a held-out line with a DEC, as DEC-531 did for picomatch, or a lockfile turn). (The branch's `ci-status.md` under `branches/` was not yet on ci-evidence when read; the verdict above is the pull request's own checks.)

## 12. Limits
- LGA-21's 11-27 and 11-28 desktop entries: the attempts' bodies were read (run 45935486979 shard 7, run 46152482494 shard 2): the in-force card's visibility assertion failed and the only record is one `net::ERR_FAILED` client-error note, with no step list and no trace (those runs predate C6's kept traces). The cause cannot be named from what exists; the positive control is 16 of 16 local passes, which does not prove the flake gone. INC-1420 is PART. If it repeats, the next run's kept trace is the evidence to read.
- Local browser runs were `mobile-360`, `desktop-1280` and `webkit-390`, one run each for the tests of Part A that earlier turns fixed: they show the current tree passes, not that a flake is gone; CI's repeat lane (DEC-283) repeats the changed spec files.
- The ledger runs' commits are not in the clone, so "fixed before this run" was read from the GitHub compare and the run's time.
- NOT RUN in `bun run checks`: listed in §5.
- Process listing: one `pgrep -fl` during the turn printed a local test process's environment, which held the E2E staging keys, into this chat's tool output. The values were not used, written anywhere or read back; the operator may wish to rotate the staging service-role and publishable keys.
- CI's `Dependency vulnerability audit` is red on the report commit for a new critical advisory in the eslint dev chain (`cross-spawn`), unrelated to this diff; not fixed here (§11). "Every check green" therefore holds for the code commit `8412d246b` and not for the pull request's head.
- Scratch under `/tmp/ethio-scratch/cursor-bundle-c7/` (CI logs, run results, the scratch spec, local run logs): named here; removal is the operator's.

## 13. Findings
- `e2e/one-line-slots.spec.ts:36–47` and `e2e/sage-cards.spec.ts:303–312` carry the language-list race fixed here (§6); neither is in this brief's scope; they will flake the same way when the machine is slow. A small follow-up: move the one fixed read into a helper under `e2e/helpers/` and call it from all three (a second local copy is a defect by rule 10 K1; this lane fixed the copy it was asked to).
- No screen defect lay behind any flake read in this lane; none is named for Lovable.
- AG-1 (INC-1382) and FCR-34 (INC-1383) remain Lovable's, as the brief says; their ledger counts in the window: AG-1 5, FCR-34 3.
- `e2e/phone-frame.spec.ts:93`, `e2e/helpers/crawl-pages.ts:47` — see §6 (a guard blind spot, by design).
- A new critical advisory (GHSA-ghv9-86vm-4v8m, `cross-spawn`, via `eslint`) turns the dependency audit red on every branch whose lockfile carries it; `docs/features/dependency-audit.md` holds the rulings; a ruling or a lockfile turn is the supervisor's.

## 14. Records
INC — INC-1420 (LGA-21): PART. One entry (the factor challenge 500, 2026-11-26) is the staff sign-in's, fixed by `b1ec003a4`; one (a 60 s timeout, 2026-11-25) predates `4d68f24cf` and is attributed to the sign-in chain without a step list; the two desktop entries (card not visible, a `net::ERR_FAILED` note, no trace) have no provable cause; the positive control is 16 of 16 local passes. Stays open until a run with a kept trace shows or does not show it again.
INC — INC-1421 (AL-31): FIXED. Its three entries (all 2026-11-27) read `injected identity mismatch` (a sign-out in flight, INC-1324), fixed by `4d68f24cf`; the test passes first try on both projects on the current tree.
INC — OLS-10 (two entries) with OLS-6…9: FIXED. The language list was read, and Escape pressed, before the menu's on-demand code had drawn; `publicLanguages` in `e2e/one-line-slots-admin.spec.ts` now waits for the menu's own row and for stillness. Shown red with the overlay module slowed by three seconds.
INC — AT-50 and AT-51: FIXED earlier (`b1ec003a4`, DEC-480). TR-14: FIXED earlier (cursor-bundle-8c-2b, INC-1342). CO-6: FIXED earlier (cursor-bundle-8c-2b, INC-1343). SAP-1: FIXED earlier (`ca90a8d40`). Each passes on the current tree; the entries in the window predate or equal the fix, none after it.
INC — INC-1411's siblings: FIXED. `e2e/house-style.spec.ts` (HS-1…6, HS-29, SLH-1, SLH-2), `e2e/dark-cards.spec.ts` (DCC-1, DCC-2) and `e2e/sage-tiers.spec.ts` (STG-6) open `/dev/style` through `gotoStyle`; CF-HELPERS-16 fails any bare open.
INC — a language-list read before the menu drew also stands in `e2e/one-line-slots.spec.ts:36–47` and `e2e/sage-cards.spec.ts:303–312`; one helper under `e2e/helpers/` for all three is a small follow-up lane.
register row — CF-HELPERS-16 | outside `gotoStyle` (`e2e/helpers/ui.ts`), no e2e file opens `/dev/style` by `gotoReady` or `page.goto`; read by syntax tree; planted on `dark-cards.spec.ts` at 0efc30475 | scripts/conformance/e2e-helpers.test.ts (`styleOpenFindings`) | named by scripts/conformance/wired.test.ts.
changelog — The tests that open `/dev/style` (house-style, dark-cards, sage-tiers STG-6) now open it through `gotoStyle`, and CF-HELPERS-16 fails any other open; the language list in OLS-6…10 is read once the menu has drawn.
roadmap — the flake ledger's repeated tests at their cause (INC-1420 PART, INC-1421 FIXED) and the style page opened the steady way: built in cursor-bundle-c7; tick after its CI.
slip — none.
