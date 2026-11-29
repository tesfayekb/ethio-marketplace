# CURSOR BUNDLE 8c-3c — every remaining row of the user-facing list gets its test (INC-1278); the flaky retries on WebKit and in three staff specs are fixed at their causes (INC-1328, INC-1357, INC-1327); a notice's reason is never read before its reader arrives (INC-1360); the harness's small debts (INC-1335, INC-1336's remainder, INC-1337, INC-1325) — report

Base: 6493ccfff · Final commit: 3cc56e999 · Brief: docs/governance/briefs/cursor-bundle-8c-3c.md (sha256 6f3fefe22fcce66e8ae681264ccd2df90bebf628a74f0be0b12e06068956fb77) · Ruling 1: docs/governance/briefs/cursor-bundle-8c-3c-ruling-1.md (sha256 deb37e6b0d8fff8768b3c5775f12ac4ce1e3140872078ce5fbb46023c8575b26) · Ruling 2: docs/governance/briefs/cursor-bundle-8c-3c-ruling-2.md (sha256 762c8ece7700b327ed68b8d9908833d03161bbebcac7723c3d739928aec11d62) · Ruling 3: docs/governance/briefs/cursor-bundle-8c-3c-ruling-3.md (sha256 eaecc61a57a68cd0553b633cb9b07f67bbf7063e28cc0010e06769168c7a3296)
Review: READY · 0 BLOCKER · 1 MAJOR · 6 MINOR · on 3cc56e9

CI: dev `c20e38de1` SUCCESS (run 46209572697); this lane `3cc56e999` SUCCESS (run 46213398614), every pull request check green

## 1. Done / not done, by part and step

- STEP 0–1: brief saved (sha256 equal), roadmap line 3, the census and stop 1 (`c1e1e6131`); ruling 1 saved (`0a33a5eb9`, sha256 equal).
- Part A (fix A, INC-1278), done in four commits:
  - `1ca8503b1` component rows and rows proven today: `uf:` tokens on tests that already prove a row, and new component tests UFP-36, UFP-37, UFW-46, UFW-47, UFM-23, UFA-84, UFA-85, RWS-U1 (extended);
  - `b4f46c798` member rows: FS-19, LGC-7, LGC-8, LGP-6, LGP-7, SP-9, SO-17, PW-194, PW-195 (`e2e/post-wizard-session.spec.ts`, new);
  - `095273630` staff rows: IMP-7, AL-34, AL-35 (`e2e/admin-listings-detail.spec.ts`, new), RP-18, TR-43, TR-44, TR-45, LGA-23, LGA-24, LT-20, CO-10, SV-6;
  - `84fc38249` the four pages: screens S15–S18 written into the manifest with every row and its test (`same_password` included, ruling 1 decision 2); the four `page` lines gone; `src/routes/auth-landing-states.test.tsx` (UFP-38…45), `src/routes/settings-states.test.tsx` (UFM-24…31), B-6, R-10, and ACS-E5's title gained `uf:S18.10`.
  - The user-facing allowlist holds no `| INC-1278` line after this lane; INC-1278 stays open (ruling 1, decision 10).
- Part B (fix B):
  - SAP-1 (INC-1328), `ca90a8d40`: `settled(page)` waits two animation frames before it lists the running animations; SAP-4 proves it, red on the base helper.
  - LGA-21 (INC-1327), `330d4d7ff`: `e2e/fixtures.ts` records each failed request (method, path only, the browser's reason); no retry, timeout or assertion changed; INC-1327 stays open.
  - AL-31 (INC-1357): no code change, the control (§5).
  - DLG-E12 (INC-1273), `a6b68cc13` and the review's `94b579a70`: the select list's blur rule bounded by the rows' panel (ruling 2, decision 1).
- Part E (fix E, INC-1360), `cd10f8020`: `failureReasonOf` (src/test/failure-reason.ts), 25 test files moved onto it, the census CF-FRR-1…4 with its allowlist, wired.
- Part C (fix C), `e280aedc6`: the manifest header's copy path and its check (INC-1335); one title reader (INC-1337); thirteen inline twin rules onto `isCardTwin` and CF-HELPERS-15 widened (INC-1336's remainder); INC-1325 left by its judge (nine runs, §10).
- STEP 5 docs: `15a12c277`, `b86c0ff9b`.
- Stop 2 (`3b3642a68`), ruling 2 saved (`90fb82fe0`, sha256 equal).
- STEP 6: the checks, check-go, the browser checks by id, the self-review. STEP 7: the push of `94b579a70`, `gh pr ready 128`. STEP 8: this report. After ruling 3: STEP 6 again on the final tree (below), one push (`3cc56e999`), `gh pr ready 128`.
- J3, `197a4e437`: the nine new staff tests' scratch rows (IMP-7, CO-10, LT-20, RP-18, SV-6, TR-43, TR-44, TR-45, LGA-24) are removed in an `afterEach`, no longer in a body `finally`; found while this report was written, after the push (§10), and pushed as its own commit; ruling 3 (decision 3) accepted it.
- Stop 3 (`aa8c80424`): RFT-4 failed alone in CI's changed-tests-alone step on `3b3642a68` and `197a4e437`; ruling 3 saved (`b2d291ea2`, sha256 equal).
- INC-1366, `63487ef65` (ruling 3, decision 1): `useFailureKind`'s effect marks the reader arrived when the reader landed between the first draw and the effect; FR-U21, red on the base hook.
- `54d74410f` (ruling 3, decision 2): the phone menu's line in `scripts/conformance/submenu-allowlist.txt` keyed to DEC-511 (sha256 `1f1687271cd1…` before, `88ef63128c53…` after, both as the ruling states).
- Not done: none.

## 2. Files changed

`git diff --name-only 6493ccfff..3cc56e999` (95 paths):

```
docs/features/ci-guards.md
docs/features/e2e-harness.md
docs/features/failure-notice.md
docs/features/settings-surface.md
docs/features/user-facing-list.md
docs/governance/briefs/cursor-bundle-8c-3c-ruling-1.md
docs/governance/briefs/cursor-bundle-8c-3c-ruling-2.md
docs/governance/briefs/cursor-bundle-8c-3c-ruling-3.md
docs/governance/briefs/cursor-bundle-8c-3c.md
docs/governance/reports/cursor-bundle-8c-3c.stop-1.md
docs/governance/reports/cursor-bundle-8c-3c.stop-2.md
docs/governance/reports/cursor-bundle-8c-3c.stop-3.md
e2e/admin-ai-calls.spec.ts
e2e/admin-audit.spec.ts
e2e/admin-categories-console.spec.ts
e2e/admin-countries.spec.ts
e2e/admin-listings-detail.spec.ts
e2e/admin-locations.spec.ts
e2e/admin-roles.spec.ts
e2e/admin-screening-reject.spec.ts
e2e/admin-screening.spec.ts
e2e/admin-services.spec.ts
e2e/admin-translations-console.spec.ts
e2e/admin-translations-governance.spec.ts
e2e/auth-reset.spec.ts
e2e/auth-signin-errors.spec.ts
e2e/auth-signout.spec.ts
e2e/feed-screens.spec.ts
e2e/fixtures.ts
e2e/helpers/categories.ts
e2e/helpers/ui.ts
e2e/legal-admin.spec.ts
e2e/legal-certify.spec.ts
e2e/legal-pages.spec.ts
e2e/my-listings-promote.spec.ts
e2e/name-check-queue.spec.ts
e2e/post-wizard-session.spec.ts
e2e/sage-ad-page.spec.ts
e2e/settings.spec.ts
roadmap.md
scripts/ci/lane-weights.json
scripts/conformance/e2e-helpers.test.ts
scripts/conformance/failure-reason-reads-allowlist.txt
scripts/conformance/failure-reason-reads.test.ts
scripts/conformance/failure-reason-reads.ts
scripts/conformance/non-null-allowlist.txt
scripts/conformance/submenu-allowlist.txt
scripts/conformance/user-facing-allowlist.txt
scripts/conformance/user-facing-manifest.txt
scripts/conformance/user-facing.test.ts
scripts/conformance/user-facing.ts
scripts/conformance/wired.test.ts
scripts/e2e-select.ts
scripts/test-ids.test.ts
scripts/test-ids.ts
src/components/marketplace/feed-states.test.tsx
src/components/select-list.test.tsx
src/components/select-list.tsx
src/components/shell/app-header-sign-in.test.tsx
src/components/shell/failure-reason.test.ts
src/components/shell/failure-reason.ts
src/components/shell/rail-first-paint.test.tsx
src/components/shell/table-filters-choices.test.tsx
src/features/account/saved-remove.test.tsx
src/features/ad-page/share-ad.test.tsx
src/features/admin-ai/ai-calls-states.test.tsx
src/features/admin-ai/ai-spend-days-states.test.tsx
src/features/admin-listings/listing-page-failure.test.tsx
src/features/admin-listings/listing-page-levels.test.tsx
src/features/admin-listings/listing-photos.test.tsx
src/features/admin-listings/listings-page-levels.test.tsx
src/features/admin-listings/listings-page-reports.test.tsx
src/features/admin-listings/tier-dialog.test.tsx
src/features/admin-screening/job-line-failure.test.tsx
src/features/admin-screening/screening-read-failures.test.tsx
src/features/admin/audit/audit-page-facets.test.tsx
src/features/admin/legal/legal-version-states.test.tsx
src/features/admin/roles/role-detail-failure.test.tsx
src/features/admin/roles/role-detail-states.test.tsx
src/features/admin/users/user-detail-failure.test.tsx
src/features/auth/mfa/staff-factor-gate.test.tsx
src/features/my-listings/my-listing-page-draft.test.tsx
src/features/my-listings/my-listing-page-states.test.tsx
src/features/posting/map/map-pin-gate.test.tsx
src/features/posting/photo-editor.test.tsx
src/features/posting/step-category-retry.test.tsx
src/features/posting/step-photos.test.tsx
src/features/posting/step-pricing.test.tsx
src/features/posting/step-specifications-options-failure.test.tsx
src/features/posting/step-specifications-retry.test.tsx
src/features/posting/step-specifications-states.test.tsx
src/features/posting/step-who.test.tsx
src/routes/auth-landing-states.test.tsx
src/routes/settings-states.test.tsx
src/test/failure-reason.ts
```

New files (`git ls-files` lists all 17): docs/features/failure-notice.md, docs/governance/briefs/cursor-bundle-8c-3c.md, docs/governance/briefs/cursor-bundle-8c-3c-ruling-1.md, docs/governance/briefs/cursor-bundle-8c-3c-ruling-2.md, docs/governance/briefs/cursor-bundle-8c-3c-ruling-3.md, docs/governance/reports/cursor-bundle-8c-3c.stop-1.md, docs/governance/reports/cursor-bundle-8c-3c.stop-2.md, docs/governance/reports/cursor-bundle-8c-3c.stop-3.md, e2e/admin-listings-detail.spec.ts, e2e/post-wizard-session.spec.ts, scripts/conformance/failure-reason-reads-allowlist.txt, scripts/conformance/failure-reason-reads.test.ts, scripts/conformance/failure-reason-reads.ts, src/components/shell/app-header-sign-in.test.tsx, src/routes/auth-landing-states.test.tsx, src/routes/settings-states.test.tsx, src/test/failure-reason.ts.

Every path is in SCOPE (brief, ruling 1 decision 12, ruling 3 decisions 1 and 2), the standing allowance, or a guard-demanded edit named in §10 (`scripts/ci/lane-weights.json`, `scripts/e2e-select.ts`, `scripts/conformance/non-null-allowlist.txt`). No UF-4 file, locale file, `supabase/`, `.github/`, `AGENTS.md`, package file or `src/integrations/supabase/` path is in the list.

## 3. Behaviour contract

| Touched | At 6493ccfff | Now |
| --- | --- | --- |
| `SelectList`'s blur (src/components/select-list.tsx), a controlled open list | closes when focus moves to a node outside the rows (`[data-filter-rows]`, else the list's own box); a blur with no `relatedTarget` keeps it open (Decision M) | the same, except focus that moves to a node holding the rows inside their panel (the nearest `[role="dialog"]`) keeps it open; with no panel, no ancestor keeps it; focus to the body or outside the panel closes |
| `useFailureKind` (src/components/shell/failure-reason.ts), the reader landing after the first draw and before the effect | the effect returns without a redraw: the notice keeps the reading made before the reader (a refusal says the server's words) until another draw | the effect marks the reader arrived; the notice redraws with the reader's reading |
| `SelectList`, uncontrolled | unchanged (the blur rule reads only a controlled list) | unchanged |
| `settled(page)` (e2e/helpers/ui.ts) | lists the running finite animations at once and awaits them | waits two animation frames, then lists and awaits them |
| the client-error fixture (e2e/fixtures.ts) | on a failed test, attaches the client errors and the refusals | also the last twelve failed requests: `request failed: <method> <path> (<reason>)`; nothing on a passing test |
| `idsIn` (scripts/test-ids.ts) | ids read from titles by its own TITLE regex | ids read at a title's start by ONE_ID from `titlesIn`; its anywhere form unchanged; two titles now read that were missed (§4) |
| the user-facing reader (scripts/conformance/user-facing.ts) | its own `titlesIn` and `TEST_ID` grammar | imports `titlesIn` and `leadingIdOf`; the manifest header's `copy:` path is checked |
| CF-HELPERS-15 | refuses a second `isCardTwin` definition | also refuses an inline twin rule (§7) |

No route, door, string or migration changed; the one screen behaviour is the notice's row above (ruling 3). The 25 moved component tests assert the same reasons they asserted before (§5).

## 4. Censuses

- STEP 1's census, the rows' routing and the premises: docs/governance/reports/cursor-bundle-8c-3c.stop-1.md.
- The title grammars (ruling 1, decision 4): every manifest id read under both grammars, 613 ids, 0 differ (`/tmp/ethio-scratch/cursor-bundle-8c-3c/grammar-compare.ts`). The test-id census's readings before and after the switch differ only by two added uses: `scripts/conformance/briefs.test.ts:110` (CF-BRIEF-2, the old lookahead refused the comma after the id) and `:802` (CF-BRIEF-3, the old reader stopped at a raw `\'` escape); no id is used twice.
- `data-failure-reason` / `useFailureKind(` in `src/**/*.test.ts(x)`: 25 files moved (the list is §5), 2 allowed (the notice's and the reader's own tests); `failureReadCensus` reads 0 findings on the final tree.
- The twin rules: every `viewportSize()?.width` read in `e2e/` (22 lines today) read by hand; the thirteen ruled places moved; the rest are layout checks or §6's alias forms.
- Spec sizes (ruling 1, decision 1), read by `titlesIn`: every spec this lane added to holds 25 tests or fewer (admin-translations-console 24, admin-locations 23, auth-signout 23, legal-admin 24, legal-certify 24; the two new specs 2 each).
- origin/dev moved to `6f184c0ea` (Lovable UF-4, pull request #129): its nine files and this lane's list share none (`comm -12`), and none of its five changed tests reads `data-failure-reason` or calls `useFailureKind(`.
- The toolbar panel's role (ruling 2, decision 1): the phone's sheet is `SheetContent` over `@radix-ui/react-dialog`'s content, which renders `role: "dialog"` (node_modules/@radix-ui/react-dialog/dist/index.mjs:223); the desktop's popover is `PopoverContent` over `@radix-ui/react-popover`'s content, `role: "dialog"` (node_modules/@radix-ui/react-popover/dist/index.mjs:243); neither src/components/shell/toolbar-panel.tsx, src/components/ui/popover-impl.tsx nor src/components/ui/sheet.tsx sets a role (`rg -n "role"`). DLG-E12 green on webkit-390 (the sheet) and webkit-1280 (the popover) is the runtime proof.

## 5. Tests

Added (browser): FS-19, LGC-7, LGC-8, LGP-6, LGP-7, SP-9, SO-17, PW-194, PW-195, IMP-7, AL-34, AL-35, RP-18, TR-43, TR-44, TR-45, LGA-23, LGA-24, LT-20, CO-10, SV-6, B-6, R-10, SAP-4.
Added (component and scripts): UFP-36…45, UFW-46, UFW-47, UFM-23…31, UFA-84, UFA-85, LSP-U11, FR-U21, CF-FRR-1…4, TI-8.
Changed titles: ACS-E5 (`e2e/settings.spec.ts`) gained `uf:S18.10`; RWS-U1 now also proves that Remove takes the ad off the list (`uf:S12…`); CF-HELPERS-15's planted test names its second plant; ALP-U2, ALP-U4, UFL-1, UFL-3, JHL-U5, JHL-U6, RD-8, RD-9, UD-F1, UD-F2, SCR-U1 became `async` only (Part E).

Part E's moved assertions, each `expect(await failureReasonOf(x)).toBe(<the same kind>)`, in: feed-states, rail-first-paint, table-filters-choices, ai-calls-states, ai-spend-days-states, listing-page-failure, listing-page-levels, listings-page-levels, listings-page-reports, tier-dialog, job-line-failure, screening-read-failures, audit-page-facets, role-detail-failure, role-detail-states, user-detail-failure, staff-factor-gate, my-listing-page-draft, photo-editor, step-category-retry, step-pricing, step-specifications-options-failure, step-specifications-retry, step-specifications-states, step-who. One shape changed: rail-first-paint's presence check reads `.toBeTruthy()` on the helper's answer where it read `.not.toBeNull()` on the attribute.

Red first:
- SAP-4: 4 failed on the base `settled` (`sap4-red.log`), 4 passed after (`sap4-green.log`); SAP-1 on WebKit after the change: 6 passed, 6 skipped (`sap1-wk.log`).
- CF-FRR: red on TD-8's line 208 at 3dc448dc3 (`frr-red.log`).
- INC-1335: CF-UF-1's plant of the header as it stood at 6493ccfff is found (`uf-red.log`).
- CF-HELPERS-15 widened: the plant of admin-services.spec.ts lines 285–289 at 6493ccfff is found; the tree is clean.
- FR-U21 (INC-1366): on the base hook, `expected 'server' to be 'noAccess'` (1 failed, 17 passed); after the fix, 18 passed; `bunx vitest run src/components/shell`: 58 files, 318 passed.
- RFT-4 alone under load (eight copies of `bunx vitest run src/components/shell/rail-first-paint.test.tsx` at once): on the lane's tree before the fix 3 failures in 112 runs (1 in 32, then 2 in 80); after the fix 0 in 80 (`rft-r3/`).
- LSP-U11: red on the base rule at its panel case (`select-list.test.tsx:160`); green after.
- DLG-E12: red on webkit-1280 on the base rule (the second row's list `style-filters-size-list` not found after one press, `e2e/dialogs.spec.ts:833`); green on mobile-360, desktop-1280, webkit-1280, webkit-390 after (4 passed), and again after the review's fix (4 passed).

The browser checks by id (0 retries; `bun run e2e:local -- <files> --grep "<ids>"`; the auth specs on mobile-360 only):
- member rows: first run 14 passed, 4 failed (FS-19, PW-195, both projects); both fixed in the tests; then 4 passed (FS-19, AL-35) and the rest green;
- staff rows: IMP-7 2 passed; the eleven staff ids 16 passed, 4 failed (CO-10, TR-44), 2 skipped; CO-10 and TR-44 4 passed after their fixes; SV-6 rewritten, 2 passed;
- B-6 and R-10: 2 passed; ACS-E5: 2 passed;
- the thirteen twin places' tests (SV-4, SV-5, LVP-3, CT-8, CT-9a, CT-9b, CI-5, AT-48, SC-22, SRJ-1…5, AS-2, NCQ-E2E-1, 2, 4, ACR-E1): 33 passed, 5 skipped (the band-only blocks on the band they do not assert);
- SAP-4, SAP-1 and DLG-E12 as above;
- after the J3 commit, the nine ids `IMP-7 |CO-10 |LT-20 |RP-18 |SV-6 |TR-43 |TR-44 |TR-45 |LGA-24 ` on mobile-360 and desktop-1280: 17 passed, 1 skipped (TR-45 on mobile-360, by its own `test.skip`) (`j3/run.log`).
No changed spec file ran whole locally except the two the lane wrote new. CI's lanes and repeat lane prove the rest.

AL-31 (INC-1357), the control: the flake ledger at ci-evidence `d3f643d41` holds 0 entries for AL-31 since 27 Nov 19:36Z; its three 27 Nov entries (runs 45915473124, 45928742041, 46000329861) are all `[e2e:session] injected identity mismatch`, before that time.

Unit and laws: `bunx vitest run scripts --maxWorkers=2`: 155 files, 896 passed, 1 skipped (on the J3 tree; its first run there failed CF-LANES-4 on TR-45's hook, fixed by the tagged describe before the commit). `bunx vitest run src/components/shell src/components/select-list`: 61 files, 329 passed. `bun run typecheck`: exit 0. `bun run lint`: exit 0.

`bun run checks` on `54d74410f`, the final code tree (the doc commit `3cc56e999` after it changes Markdown only):
- fast line: `checks (fast): 25 PASS · 0 FAIL · 781s`
- last line: `checks: 36 PASS · 0 FAIL · 26 NOT RUN · 859s`

Each changed test file alone (`CHANGED_BASE=6493ccfff… bun scripts/conformance/changed-tests.ts run`, CI's step): `changed tests alone: 42 file(s) in 55.1 s`, every file passed.

The earlier gate, on `a6b68cc13`: `checks (fast): 25 PASS · 0 FAIL · 802s`; `checks: 36 PASS · 0 FAIL · 26 NOT RUN · 870s`.
- NOT RUN, each with the runner's reason: scope's two steps (the Actions API's artifacts exist only in a GitHub run); workflow lint and gitleaks (pinned linux/x64 binaries, this machine darwin/arm64); the four installs (dependencies already installed); dependency audit's two steps (the advisory service is not reachable); e2e-preflight's four steps (staging credentials); e2e's six merge steps (the lanes' artifacts); promote's four steps (only CI promotes); semgrep's SARIF upload and its warning (GitHub only).

`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-8c-3c.md --at 6493ccfff`: `[check-go] no finding`.

J-audit (e2e/** changed): every new staff test creates its scratch rows in the test and registers each in a typed list its describe's `afterEach` drains (J3: "deleted in a hook", which a body timeout does not skip); LGA-24's kind joins legal-admin's file-level set through `scratch()`; LT-20's region joins its describe's existing hook; TR-45's language reap sits in its own `@global-state` describe, so CF-LANES-4 (DEC-378 a) reads the hook's `languages` write as serial; SV-6 works on a scratch AI feature and answers the feature list through `whilePageLives` (CF-RG-1); no `.first()`, `waitForTimeout` or `test.only` in the added lines (`rg` over the diff's added lines: 0 each).

## 6. K2 — siblings that bypass the mechanism

- `isCardTwin`: six alias-form twin rules outside the ruled list read the width into a name first, with a `?? 0` fallback (unlike `isCardTwin`'s wide default): e2e/my-listings-promote.spec.ts:151 and :155, e2e/my-listings-ad.spec.ts:82 and :88, e2e/my-listings-page.spec.ts:93 and :103. The widened CF-HELPERS-15 does not see this form (§7). Left: not in the ruled list.
- `failureReasonOf`: none outside the allowlist (`failureReadCensus` over `src/`); browser tests under `e2e/` that read the attribute are not the census's subject.
- INC-1366's pattern (ruling 3): `rg -n "ready\(\) !== null\) return" src --glob "!*.test.*"` finds `src/lib/supabase-door.ts:381` besides the fixed line; it sits in a storage-event listener, not a hook that draws, so it is not the class. Left.
- `titlesIn`: no third reader of test titles (`rg -n "TITLE_CALL|\(test\|it\)" scripts`).
- The failed-request record: the refusal capture beside it in e2e/fixtures.ts is its sibling by design, a separate buffer.
- J3's hook: the eight specs this lane added staff tests to still hold 46 `} finally {` blocks in tests this lane did not write (admin-audit 255; admin-countries 222, 252, 367, 423; admin-locations 246, 357, 431, 511, 606, 743, 802, 848, 904, 999, 1265; admin-services 244, 301; admin-translations-console 179, 199, 296, 377, 544, 626, 745, 787, 843, 949, 998, 1059, 1177, 1273; admin-translations-governance 288, 439, 595, 708, 974, 1121, 1244; legal-admin 332, 381, 516, 537, 571, 586, 1130), and `e2e/*.spec.ts` holds 254 in 49 files; not each one is a scratch reap (some unroute or restore), and none was read one by one. Left: not in the brief (§13).
- Greps run: `rg -n "\} finally \{" e2e`, `rg -n "viewportSize\(\)\??\.width" e2e`, `rg -n "data-failure-reason|useFailureKind\(" src -g "*.test.ts*"`, `rg -n "settled\(" e2e` (36 call sites in 12 files).

## 7. Allowlists and guards

- `scripts/conformance/user-facing-allowlist.txt`: 45 entries → 7 (38 `| INC-1278` lines out: 34 rows and the four `page` lines; the seven `permanent` lines stay).
- `scripts/conformance/failure-reason-reads-allowlist.txt` (new): 2 lines, both `permanent` (ruling 1, decision 3): `src/components/shell/failure-notice.test.tsx`, `src/components/shell/failure-reason.test.ts`.
- `scripts/conformance/non-null-allowlist.txt`: `scripts/test-ids.ts (5)` → `(1)`; 141 lines → 141.
- New guard CF-FRR-1…4 (scripts/conformance/failure-reason-reads.ts through kit.ts), planted (CF-FRR-2, CF-FRR-3), stale-line proof (CF-FRR-4), named in wired.test.ts.
- CF-UF-1 widened: the header's `copy:` path; planted on the base header.
- CF-HELPERS-15 widened: a comparison of `<page>.viewportSize()?.width` (with or without `??`) against a number or a `*_BOUNDARY` name that picks a twin (the condition of a conditional whose branch draws `data-table-cards` or a `-card` id, or a name such a conditional of the same block reads); planted on admin-services.spec.ts at 6493ccfff and on four planted forms (two found, two not); blind spot: a width read into a name first.
- TI-8: the one title reader.
- `scripts/conformance/submenu-allowlist.txt`: line 2's until `2026-11-30` → `DEC-511` (ruling 3, decision 2); 2 lines → 2; `submenu.test.ts` 5 passed.

## 8. Strings

none — FLAGS no-new-string; no `t(` key added or changed in app code (`git diff 6493ccfff -- src | rg '^\+.*\bt\("'` outside tests: 0). The i18n map job passed in `bun run checks`.

## 9. Migrations

none (FLAGS no-migration; no file under `supabase/` in §2).

## 10. Departures

- Stops and rulings: stop 1 (the census) → ruling 1; stop 2 (DLG-E12's blur rule against FP-U28, and UFA-71) → ruling 2; stop 3 (RFT-4 alone in CI) → ruling 3, which brought `src/components/shell/failure-reason.ts` with its test and `scripts/conformance/submenu-allowlist.txt` into SCOPE, each for one change.
- Correction to my reading of CI: run 46202811948 (`3b3642a68`) was red on RFT-4 in the changed-tests-alone step, and I did not read it when it completed; stop 3 named it. DLG-E12 is built as ruling 2 words it, not as ruling 1's decision 6; FP-U28 is unchanged.
- The review's fix (`94b579a70`): when the rows are not found, the blur closes the list, as the base did; the first build of ruling 2's rule returned without closing there.
- A BLOCKER the first self-review missed (on `94b579a70`) and this report's J-audit found after the push: the nine new staff tests removed their scratch rows in a body `finally`, where J3 says "deleted in a hook" (docs/features/e2e-harness.md:742; its reason at :309, a body timeout skips a `finally`'s remaining work, an `afterEach` still runs). Fixed in `197a4e437`, followed by typecheck, lint, the laws and the nine ids by `--grep`; the gate was not rerun for it (rule 00 step 8). TR-45 now sits in a nested describe `U4g a language added by hand` tagged `@global-state` (the test already carried the tag, so its lane is unchanged; its title path gained the describe's name).
- Guard-demanded edits (DECIDE-AND-NAME): `scripts/ci/lane-weights.json` gained the two new specs' entries, measured from local runs (CI's green dev run replaces them); `scripts/e2e-select.ts` adds `e2e/admin-listings-detail.spec.ts` to the admin-listings area; `scripts/conformance/non-null-allowlist.txt`'s count for `scripts/test-ids.ts` fell from 5 to 1; the planted `TestTitle` literals in user-facing.test.ts gained `titleLine: 1`.
- Hypotheses refuted by what was read: FS-19's first wording (the listings page stays in place) was wrong; the app lands on Home with the notice, and the test asserts what the app does (DEC-279, ruling 1 decision 1). SV-6's first form edited a real feature's price on staging; it was rewritten onto a scratch feature (§13).
- `admin-audit.spec.ts`'s twin boundary is now 928 px (the table's own default `cardUntil`), where it read 768; no project draws between 768 and 927 px.
- `settled(page)` costs two frames per call (about 33 ms at 60 Hz) over 36 call sites.
- The title reader now reads two titles the old one missed (§4).
- TR-44 and TR-45 set `test.setTimeout(120_000)` as the file's other staff-console tests do (TR-29 among them), with no cause written beside it. MINOR.
- INC-1325: nine completed dev runs after `f4775290e` (`3c9086dc0`, `b6a2945c5`, `b355cbe00`, `f61239565`, `8474f91d7`, `3dc448dc3`, `3dd7bcacc`, `6493ccfff`, `6f184c0ea`); the judge needs ten, so `afterTotpStep` and its callers stay (ruling 1, decision 11).
- The failure notice had no feature doc; `docs/features/failure-notice.md` is new (the brief names "the failure notice's" doc).
- The first-download growth of INC-1366's fix, chunk by chunk (a build of the tree with `failure-reason.ts` as at `aa8c80424` against the final tree, both built here, raw bytes compared for every chunk): only the entry chunk `index` changed, raw 496431 → 496438 bytes (+7), gzip 150334 → 150340 (+6); every page carries it; 0 NEAR (`bundle-budget › the NEAR band`, the gate above), so no ceiling line moved.
- The first-download growth of DLG-E12's fix, chunk by chunk (base vs final select-list, both built here): `select-list` raw 4345 → 4429 bytes (+84), gzip 2034 → 2069 (+35); no other chunk's bytes changed (their names' hashes did). Page lines moved by 0.1 KiB either way through rounding; no page is within 0.35 KiB of its ceiling; `bundle-budget` PASS, NEAR 0.
- Self-review MINORs, standing: TR-44/TR-45's budgets above; §6's alias forms and CF-HELPERS-15's blind spot; `settled`'s added wait; the audit boundary; the two new id readings; rail-first-paint's assertion shape. MAJOR: the run5 write (§13).

## 11. CI

dev, read at the raw ci-evidence copy (`docs/tracking/ci-status.md`, first six lines):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `c20e38de1617720445a01fe83646dc7f809cb82d` (short `c20e38d`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-11-29T01:18:33Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46209572697
```

This lane (`docs/tracking/branches/cursor/bundle-8c-3c/ci-status.md`, first six lines):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `3cc56e999a1e0355f1e78ef4aaa928873852e979` (short `3cc56e9`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-11-29T02:15:23Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46213398614
```

The two-step SHA check: the page's commit equals `git rev-parse HEAD` on the lane's last code commit (`3cc56e999a1e0355f1e78ef4aaa928873852e979`), and `gh run list` gives run 46213398614 that head sha, concluded `success`. `gh pr checks 128` on it: 43 pass, 3 skipping, 0 fail. Run 46213398361 on the same commit was cancelled when the newer run of the same commit took its concurrency group; it is not a red.

The lane's reds, each classified:
- run 46158750266 (`c1e1e6131`): UFA-71 (`src/features/admin-monetisation/monetisation-page-states.test.tsx`) timed out at 5298 ms; not this lane's (ruling 2, decision 2; INC-1227's class, Records). It did not recur on the final push.
- run 46202811948 (`3b3642a68`) and run 46209678737 (`197a4e437`): RFT-4 failed alone in the changed-tests-alone step (`the notice's reading is pending: server (reader pending)`); its cause, INC-1366, is fixed in `63487ef65` (ruling 3, decision 1). The first of these two was not read when it completed (§10).

origin/dev moved during the lane, `6493ccfff` → `6f184c0ea` (Lovable UF-4, pull request #129) → `c20e38de1` (Lovable 9-1, pull request #130): `git diff --name-only 6493ccfff..origin/dev` lists 25 files, none in this lane's list (`comm -12`: empty). 9-1's history holds a commit keying the phone menu's allowlist line to DEC-511 (`41eb88941`) and a later one that takes the census and allowlist changes out of that lane (`2e000254f`, DEC-394); `scripts/conformance/submenu-allowlist.txt` is not among dev's changed files, so this lane carries the line (ruling 3, decision 2). The merged tree is the supervisor's (LIMITS TO STATE).

## 12. Limits

- No database read was made to confirm the real AI feature price SV-6's first form touched is back to its value (§13); the test restored it and passed.
- The lane weights for the two new specs are local measures.
- CI's WebKit lane, the repeat lane and the tree merged with UF-4 are CI's and the supervisor's (the brief's LIMITS TO STATE).
- The comparison copies of the tree live under `/tmp/ethio-scratch/cursor-bundle-8c-3c/` (`copy/`, its build), the operator's to remove.
- gitleaks and actionlint did not run locally (linux/x64 pins); CI runs them.

## 13. Findings

- MAJOR, already fixed in code: during Part A, a local run (run5) of SV-6's first form changed the price of a real AI feature on ethio-staging and saved it back in the same test, which passed; rule 50 allows only scratch rows. SV-6 now uses a scratch feature and answers the list through `whilePageLives` (e2e/admin-services.spec.ts). The restoration was not checked by a read.
- `src/i18n/locales/en-guide.ts:191` `settings.guide.part.methods` still says "Password and Google: add or remove a way to sign in." DEC-435 removed linking and unlinking; the guide's words are stale (no-new-string kept it out of this lane).
- Spec files over rule 20's size beyond INC-1364's four (`titlesIn` counts at STEP 1's census): e2e/post-wizard-bundle2.spec.ts (35), e2e/post-wizard-specs.spec.ts (39), e2e/post-wizard-pricing.spec.ts (26), e2e/admin-screening.spec.ts (30).
- J3's two readings: docs/features/e2e-harness.md:742 says scratch entities are "deleted in a hook", but e2e/admin-countries.spec.ts's own header says its markets are "destroyed in `finally` (J3)", and 254 `} finally {` blocks stand in 49 spec files (§6). Which reading binds, and whether the rest are converted, is the supervisor's.
- UFA-71's timeout on `c1e1e6131` (ruling 2, decision 2; INC-1227's class, Records).

## 14. Records

DEC — DEC-508 (the supervisor's, G17, overridable; it amends the operator's split of 28 Nov, 05:31 New York) — Cursor 8c-3c answers every dated row of the user-facing list, S6d.2 included, because its allowlist line sits between two of this lane's rows and two lanes cannot remove neighbouring lines; it also carries LGA-21's retried passes (INC-1327) and the sweep of INC-1360. Lovable UF-4 takes INC-1310's last three switches, which are screen-only. Why: the split follows the files each item touches, and no two open lanes share a file or a neighbouring line.

INC — INC-1359 — closed, not a defect (28 Nov): the five switches are link gates, held `permanent` in `scripts/conformance/door-permissions-allowlist.txt` by INC-1281's design (a page, section or link gate reads the page's own permission, not a door's).

INC — INC-1363 — The listing editor's route (`src/routes/admin.listings_.$listingId_.edit.tsx`) opens for a staff member with `listings:view`; the wizard draws, and the save is refused only at the door (found by Cursor 8c-3c's census, P4). Class: a page whose acts a viewer cannot perform opens for that viewer (mechanism: the section gate and `useMayCall`). Owner: the before-launch list. Status: open.

INC — INC-1364 — Rule 20's size law for a spec file has no guard, and four spec files are over it: `e2e/shell.spec.ts`, `e2e/ad-page.spec.ts`, `e2e/admin-listings.spec.ts`, `e2e/admin-categories-lifecycle.spec.ts` (found by Cursor 8c-3c's census, F6). Class: a written test law with no guard. Owner: the before-launch list. Status: open.

INC — INC-1227 (later word, 28 Nov; Cursor 8c-3c stop 2): one more test of the class — UFA-71 in `src/features/admin-monetisation/monetisation-page-states.test.tsx` timed out at 5,298 ms (limit 5,000 ms) in Component tests on run 46158750266 (cursor/bundle-8c-3c, `c1e1e6131`, base code); the file's three tests take 1.28 s together alone; dev's three later runs passed. Owner: Lovable L4 (DEC-510). Status: open.

INC — INC-1273: fixed — the select list's blur keeps the list open when focus falls to the rows' panel or a node between the panel and the rows, and closes it when focus leaves the panel (ruling 2, decision 1); DLG-E12 red on webkit-1280 before, green on the four projects after.

INC — INC-1366 — the failure notice could keep its provisional reading: `useFailureKind` (`src/components/shell/failure-reason.ts`) returned from its effect without marking the reader arrived when `@/lib/reader-failure` loaded between the first draw and the effect, so a refusal could show the server's words until another draw (found by Cursor 8c-3c's `failureReasonOf` through RFT-4 in CI's changed-tests-alone step, runs on `3b3642a68` and `197a4e437`; 3 failures in 112 local runs under load). Class: a hook reads an on-demand module's readiness only at its first draw (mechanism: `useFailureKind`, `loadOnce`). Fixed in Cursor 8c-3c (ruling 3, decision 1). Status: fixed when the lane merges.

DEC — DEC-511 (the supervisor's, G17, overridable; 28 Nov) — the submenu census's line for `src/components/shell/app-rail.tsx` (3) is keyed to this decision, not to a date: it lasts while D255 stands (phones keep today's menu). A dated line whose reason is a standing product decision expires with nobody owning it (S850). This lane carries the change because a Lovable branch may only remove an allowance (DEC-396).

INC — INC-1328 fixed: SAP-1 retried on webkit-390 because `settled(page)` listed the running animations at once, before the ad page's segment fade had begun on its next style update; `settled` now waits two animation frames before it lists and awaits them (e2e/helpers/ui.ts), SAP-4 proves it, red on the base helper.

INC — INC-1360 fixed: a component test read a failure notice's reason before `@/lib/reader-failure` arrived, so it could read the first, carried reading; `failureReasonOf(notice)` (src/test/failure-reason.ts) waits for the reader, then for the notice's reason, 25 test files moved onto it, and a census (`failure-reason-reads.ts`, CF-FRR-1…4, its allowlist of two `permanent` lines, wired) refuses a reason read any other way, red first on TD-8's line 208 at 3dc448dc3.

INC — INC-1335 fixed: the user-facing manifest's header named a census copy under docs/features that the tree does not hold; it names `docs/governance/census/user-facing-8d64790.md`, and CF-UF-1 refuses a header whose `copy:` path is not in the tree, planted on the header as it stood at 6493ccfff.

INC — INC-1337 fixed: test titles had two readers with two grammars; `titlesIn` (scripts/test-ids.ts) is the one reader, `idsIn` reads an id at a title's start by `ONE_ID`, and the user-facing reader imports `titlesIn` and `leadingIdOf`; TI-8 judges it; the switch reads two titles the old reader missed (CF-BRIEF-2 and CF-BRIEF-3 in scripts/conformance/briefs.test.ts), and every manifest id reads the same under both grammars (613 ids).

INC — INC-1336's remainder fixed: thirteen inline card-twin rules, the eight more places included, use `isCardTwin`, and CF-HELPERS-15 refuses an inline twin rule beside the one definition, planted on e2e/admin-services.spec.ts lines 285–289 as they stood at 6493ccfff; blind spot: a width read into a name first (six such rules in three my-listings specs).

INC — INC-1357 closed: its cause was INC-1324's, fixed by the CI-speed lane; this lane's control: the flake ledger at ci-evidence `d3f643d41` holds no AL-31 entry since 27 Nov 19:36Z, and its three entries of 27 Nov are all `[e2e:session] injected identity mismatch`, before that time.

INC — INC-1327 open, with the failed-request record: on a failed test, `e2e/fixtures.ts` attaches the last twelve failed requests (method, path, the browser's reason), so LGA-21's next retried pass names its request; no retry, timeout or assertion changed.

INC — INC-1325 by DEC-488's judge, as found: nine completed dev runs after `f4775290e` (`3c9086dc0` … `6f184c0ea`) where the judge needs ten; `afterTotpStep` and its callers stay.

INC — INC-1278 open (ruling 1, decision 10): the user-facing allowlist holds no `| INC-1278` line after this lane (45 entries → 7, the seven `permanent` lines); the four pages are rows S15–S18 of the manifest, each answered.

INC — new, unnumbered: J3 has two readings in the tree: docs/features/e2e-harness.md:742 says scratch entities are "deleted in a hook", e2e/admin-countries.spec.ts's header says its markets are "destroyed in `finally` (J3)", and `e2e/*.spec.ts` holds 254 `} finally {` blocks in 49 files (not each a scratch reap). Class: a test's cleanup that a body timeout skips.

INC — new, unnumbered: `src/i18n/locales/en-guide.ts:191` `settings.guide.part.methods` still says "Password and Google: add or remove a way to sign in."; DEC-435 removed linking and unlinking. Class: a guide's words that outlive the screen they describe.

INC — new, unnumbered: spec files over rule 20's size beyond INC-1364's four: e2e/post-wizard-bundle2.spec.ts (35), e2e/post-wizard-specs.spec.ts (39), e2e/post-wizard-pricing.spec.ts (26), e2e/admin-screening.spec.ts (30), counted by `titlesIn`.

register row — the user-facing list's row (`scripts/conformance/user-facing-manifest.txt`, `user-facing.ts`, `user-facing.test.ts`, `user-facing-allowlist.txt`), amended: the four pages are rows S15–S18; the allowlist holds only its seven `permanent` lines; the header's `copy:` path is checked (CF-UF-1); titles are read by the one reader `titlesIn` (scripts/test-ids.ts).

register row — the failure notice's row (row 183), amended: `useFailureKind` redraws with the reader's reading even when the reader lands between the first draw and the effect (INC-1366, FR-U21); a component test reads a notice's reason only through `failureReasonOf(notice)` (src/test/failure-reason.ts), after the failure reader has arrived; guard `scripts/conformance/failure-reason-reads.ts` (CF-FRR-1…4, wired), allowlist `failure-reason-reads-allowlist.txt` (two `permanent` lines, the notice's and the reader's own tests).

register row — the e2e helpers' row (row 135), amended: a card twin is decided only by `isCardTwin` (e2e/helpers/layout.ts), inline form included (CF-HELPERS-15 widened); `settled(page)` waits two animation frames before it awaits the running animations (SAP-4); a failed test carries its last twelve failed requests (e2e/fixtures.ts); test titles have one reader, `titlesIn` (TI-8).

changelog — 2026-11-28 — Cursor bundle 8c-3c: every remaining row of the user-facing list has its test, the four pages written as rows S15–S18 (INC-1278's dated lines gone); SAP-1's retries fixed in `settled` (INC-1328); a notice's reason read only after its reader (`failureReasonOf`, CF-FRR, INC-1360); the select list's blur bounded by the rows' panel (INC-1273); one title reader, the manifest's real census path, the twin rule inline (INC-1337, INC-1335, INC-1336); LGA-21's failed requests recorded (INC-1327); the failure notice redraws when its reader lands between draw and effect (INC-1366); the phone menu's allowlist line keyed to DEC-511.

slip — during Part A a local run of SV-6's first form changed the price of a real AI feature on ethio-staging and saved it back in the same passing test; rule 50 and J3 allow only scratch rows. SV-6 now works on a scratch feature; the restoration was not checked by a read.

slip — the first self-review (on `94b579a70`) missed that the nine new staff tests removed their scratch rows in a body `finally`, where J3 says "deleted in a hook"; this report's J-audit found it after the push, and `197a4e437` moved them into `afterEach` hooks.

slip — run 46202811948 (`3b3642a68`) failed RFT-4 in the changed-tests-alone step and I did not read it when it completed; the same red on `197a4e437` led to stop 3 and INC-1366.
