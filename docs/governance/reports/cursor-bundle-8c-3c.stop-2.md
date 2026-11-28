QUESTION — cursor-bundle-8c-3c part B: DLG-E12's blur rule against FP-U28 (ruling 1, decision 6); and the lane's red on c1e1e6131, UFA-71, in a file outside scope
DONE: part A (all four commits); part B except DLG-E12 (SAP-1 ca90a8d40, LGA-21 330d4d7ff, AL-31's control counted); part E (cd10f8020); part C (e280aedc6); STEP 5's docs (15a12c277, b86c0ff9b)
LEFT: part B's DLG-E12; STEPS 6–8 (the gate, the browser check by id, check-go, the self-review, the push, the report)
CI: lane `c1e1e6131ecc20f5024d543012f554046598e807` — Conclusion: **FAILURE** — Completed (UTC): 2026-11-28T15:26:10Z — run 46158750266 (ci-evidence `docs/tracking/branches/cursor/bundle-8c-3c/ci-status.md`). dev `6f184c0ea592002aac617a6f8fd39c3eaffe6206` — Conclusion: **SUCCESS** — Completed (UTC): 2026-11-28T23:05:35Z — run 46199172564. origin/dev moved from the base 6493ccfff to 6f184c0ea (Lovable UF-4, pull request #129); the nine files it changed are UF-4's and none is this lane's (`comm` over both name lists is empty); none of UF-4's five changed tests reads `data-failure-reason` or calls `useFailureKind(`, so CF-FRR holds on the merged tree.
FILES:
docs/features/ci-guards.md
docs/features/e2e-harness.md
docs/features/failure-notice.md
docs/features/settings-surface.md
docs/features/user-facing-list.md
docs/governance/briefs/cursor-bundle-8c-3c-ruling-1.md
docs/governance/briefs/cursor-bundle-8c-3c.md
docs/governance/reports/cursor-bundle-8c-3c.stop-1.md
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
scripts/conformance/user-facing-allowlist.txt
scripts/conformance/user-facing-manifest.txt
scripts/conformance/user-facing.test.ts
scripts/conformance/user-facing.ts
scripts/conformance/wired.test.ts
scripts/e2e-select.ts
scripts/test-ids.test.ts
scripts/test-ids.ts
src/components/marketplace/feed-states.test.tsx
src/components/shell/app-header-sign-in.test.tsx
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
docs/governance/reports/cursor-bundle-8c-3c.stop-2.md

## Q1 — DLG-E12: the ruled blur rule breaks FP-U28's last step

Ruling 1, decision 6, words the rule: "the blur closes the list only when focus moves to a node that is neither inside the rows nor an ancestor of them". Built as written (parked under `/tmp/ethio-scratch/cursor-bundle-8c-3c/dlg-e12-parked/`: `select-list.tsx`, its test LSP-U11, and `dlg-e12.diff`), it proves:

- red first: DLG-E12 fails on webkit-1280 on the base tree (`dlg-red.log`: 1 failed; after one press on the second row's control, its list `style-filters-size-list` is not found, `e2e/dialogs.spec.ts` line 833);
- green: DLG-E12 passes on desktop-1280, mobile-360, webkit-1280 and webkit-390 with the rule (`dlg-green.log`: 4 passed, retries 0); LSP-U11 passes;
- but FP-U28 (`src/components/shell/filter-panel-body.test.tsx` line 40) fails: its last step blurs the open list's search with `relatedTarget: document.body` and expects the list closed. `document.body` is an ancestor of the rows, so under the ruled rule the list stays open.

The tolerances make an assertion change beyond those a ruling names a STOP. In a real browser, focus that leaves to nowhere blurs with `relatedTarget` null (which the rule already ignores, Decision M); the body as a `relatedTarget` is FP-U28's synthetic event. The two ways forward:

- (a) the rule as ruled, and FP-U28's last blur moves its `relatedTarget` to an element outside the panel (an assertion's input changes; what it asserts, "focus that moves outside closes the list", does not);
- (b) the rule narrowed: "neither inside the rows nor an ancestor of them other than the document's body"; FP-U28 is untouched; DLG-E12's case (focus falling to the panel, `role="dialog"`, an ancestor below the body) is still kept open.

The first-download growth is named chunk by chunk once the rule is settled (STEP 6's bundle check).

## Q2 — the lane's red on c1e1e6131: UFA-71 timed out (a file outside scope)

Run 46158750266 (stop 1's commit, which carries only the brief and the stop report over the base's code) failed Component tests on one test: `src/features/admin-monetisation/monetisation-page-states.test.tsx` UFA-71 ("product prices search by scope and currency, Columns toggle and next, previous and page size change rows uf:A25.7"), `Test timed out in 5000ms` (5298 ms); 4685 others passed. Rule 40 (e): read before touching. As found:

- the file is Lovable's (UF-2, `31b1f5b61`, 28 Nov) and outside this lane's scope; the flake ledger has no line for it;
- locally the file's three tests take 1.28 s together (Duration 2.57 s); dev's three completed runs since (3dd7bcacc, 6493ccfff, 6f184c0ea) passed Component tests;
- the test draws 26 prices, pages to them, sets a 50-row page and asserts `toBeVisible()` on rows across five searches, with role queries (`getByRole("textbox", { name })`, `getByRole("switch", { name })`) and a Columns panel found by `findByRole("dialog")` after the overlay loads on demand. Under the job's load (setup 430 s, environment 773 s summed over 747 files) it crossed the 5 s default once. That is the cost as read, not yet a proven cause.

A re-run is not allowed (not class b or d), and loosening its timeout is not a fix. The question: is UFA-71 this lane's to fix (its file added to SCOPE, the cause measured and the slow queries replaced, its assertions unchanged), or Lovable's, filed as an INC in this lane's Records and carried as a known red if it recurs on this lane's run?
