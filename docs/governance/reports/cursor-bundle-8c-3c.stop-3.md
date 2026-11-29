STOP — cursor-bundle-8c-3c STEP 8: RFT-4 fails alone in Component tests; the red names this lane's paths
DONE: parts A, B, E, C; steps 0–7; ruling 2; the J3 fix (`197a4e437`, the nine new staff tests' scratch rows removed in an `afterEach`)
LEFT: CI green on the last code commit; the report (STEP 8)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `94b579a70251783f463b3c034fe3946d6a787ae7` (short `94b579a`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-11-29T00:26:12Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46205597458
FILES:
docs/features/ci-guards.md
docs/features/e2e-harness.md
docs/features/failure-notice.md
docs/features/settings-surface.md
docs/features/user-facing-list.md
docs/governance/briefs/cursor-bundle-8c-3c-ruling-1.md
docs/governance/briefs/cursor-bundle-8c-3c-ruling-2.md
docs/governance/briefs/cursor-bundle-8c-3c.md
docs/governance/reports/cursor-bundle-8c-3c.stop-1.md
docs/governance/reports/cursor-bundle-8c-3c.stop-2.md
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
src/components/select-list.test.tsx
src/components/select-list.tsx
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

The red. Run 46209678737 on `197a4e437`: 42 checks pass, one fails, Component tests. Its whole run passes (755 files, 4724 tests); the step "changed tests alone" (INC-1306, scripts/conformance/changed-tests.ts, `bunx vitest run <file>` per changed test file) fails `src/components/shell/rail-first-paint.test.tsx` RFT-4 after 1066 ms: `Error: the notice's reading is pending: server (reader pending)`, thrown by `src/test/failure-reason.ts:23` (`failureReasonOf`, this lane's Part E). The page drawn at the failure still carries `data-failure-class="server (reader pending)"`. The same red, same test, same step, stands on run 46202811948 (`3b3642a68`, the stop-2 report's commit), which I did not read at the time; run 46205597458 (`94b579a70`) passed it. The brief's TOLERANCES: "A red whose failure or server log names a path this lane changed is a STOP" — both paths are this lane's.

Reproduced here: the file alone, eight copies at once (load), RFT-4 failed 3 times in 112 runs on the lane's tree; alone with no load, 8 of 8 passed.

The cause, as read: `useFailureKind` (src/components/shell/failure-reason.ts:143–158) draws once with the reading made before the reader arrived, then its effect starts the reader's download and redraws when it lands. When the reader lands between that first draw and the effect (here: `failureReasonOf` itself starts the same `loadOnce` download as soon as `findByRole` sees the notice, and the module is already in the test's module graph), the effect finds `readerModule.ready() !== null` and returns without redrawing: the notice keeps the pending reading until something else redraws it. In the app the same window exists: a notice drawn in it keeps the carried reading (a refusal says the server's words) until a redraw. Before Part E, RFT-4 read only that the attribute existed, so it never saw this; the helper waits for the final reading and so meets it.

The supporting measure: a scratch copy of the tree (`/tmp/ethio-scratch/cursor-bundle-8c-3c/copy`) with the effect's early return made `if (readerModule.ready() !== null) { setArrived(true); return; }`: 0 failures in 80 runs under the same load, against 2 in 80 on the lane's tree in the same session. The lane's tree is not changed.

The fix sits in `src/components/shell/failure-reason.ts`, which this lane's SCOPE does not name (fix E names the test files, the one way and the census; fix B's source-file allowance is for the three specs' causes). The file rides every page (the shell), so its first-download change reaches every page's line. QUESTION — which of:
1. Bring `src/components/shell/failure-reason.ts` and its own test into SCOPE for the one change above, with a red-first unit test in `src/components/shell/failure-reason.test.ts` (the reader made ready after the first draw and before the effect, through a mocked `loadOnce`: the notice's reading must leave the pending mark), the every-page first-download check run on base and tree, and RFT-4 repeated alone under load.
2. Leave the hook to another lane, recorded as an INC; this lane ships with the red, named under §11.
3. Another ruling.
