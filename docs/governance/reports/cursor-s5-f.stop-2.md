STOP — cursor-s5-f ruling 1, step 5: ethio-staging still lacks file 4 after three waits

DONE: the brief's steps 0–3; ruling 1's steps 1–4 (the ruling saved and
proven, the patch applied, `db:proof --fresh` PASS with four files, the push,
`bun run checks` whole)
LEFT: ruling 1's steps 5 and 6 (the browser runs, the OWED RUN, STEP 5)
CI: run 52668405080 on `09f3f1bab`, the branch's head:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `09f3f1bab096ea31f4cd60834497c0a6db8d5c13` (short `09f3f1b`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-30T03:22:34Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52668405080
```

The one red job is `E2E preflight (migration parity, staging)`; the lanes are
skipped on the draft.

FILES:

```
docs/features/categories.md
docs/features/ci-guards.md
docs/features/compare.md
docs/features/feed-engine.md
docs/features/imports.md
docs/features/routes.md
docs/features/search.md
docs/governance/briefs/cursor-s5-f-ruling-1.md
docs/governance/briefs/cursor-s5-f.md
docs/governance/reports/cursor-s5-f.report.md
docs/governance/reports/cursor-s5-f.stop-1.md
e2e/admin-services.spec.ts
e2e/find-bar.spec.ts
e2e/find.spec.ts
e2e/helpers/find-scene.ts
e2e/search.spec.ts
roadmap.md
scripts/brief/apply-blocks.test.ts
scripts/ci/lovable-branch-guard.test.ts
scripts/ci/redact.test.ts
scripts/ci/start-failure-excerpt.test.ts
scripts/conformance/after-answer.test.ts
scripts/conformance/agents-lines.test.ts
scripts/conformance/ai-features-shipped-off.ts
scripts/conformance/ai-providers.test.ts
scripts/conformance/ai-response-schema.test.ts
scripts/conformance/ai-task-versions.txt
scripts/conformance/auth-answers.test.ts
scripts/conformance/auth-templates.test.ts
scripts/conformance/card-tiers.test.ts
scripts/conformance/catalogue-readers.txt
scripts/conformance/ci-images.test.ts
scripts/conformance/door-words.test.ts
scripts/conformance/e2e-ai-keys.test.ts
scripts/conformance/e2e-codes.test.ts
scripts/conformance/e2e-helpers.test.ts
scripts/conformance/e2e-menu-rows.test.ts
scripts/conformance/e2e-scratch-removal.test.ts
scripts/conformance/e2e-spec-size.test.ts
scripts/conformance/e2e-waits.test.ts
scripts/conformance/event-base.test.ts
scripts/conformance/fonts.test.ts
scripts/conformance/format.test.ts
scripts/conformance/import-doors.test.ts
scripts/conformance/kit-adoption.test.ts
scripts/conformance/kit.test.ts
scripts/conformance/lane-seed.test.ts
scripts/conformance/language-records.test.ts
scripts/conformance/locale-imports.test.ts
scripts/conformance/migration-proof-keys.test.ts
scripts/conformance/overlay-shift.test.ts
scripts/conformance/overlays.test.ts
scripts/conformance/page-wide-selectors.test.ts
scripts/conformance/rls-initplan.test.ts
scripts/conformance/route-client.test.ts
scripts/conformance/scan-limits.test.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/scratch-market-removal.test.ts
scripts/conformance/screening-worker.test.ts
scripts/conformance/section-notices.test.ts
scripts/conformance/server-log.test.ts
scripts/conformance/signed-in-routes.test.ts
scripts/conformance/stale-reload.test.ts
scripts/conformance/test-environments.test.ts
scripts/conformance/uncalled-writers-allowlist.txt
scripts/conformance/uncalled-writers.test.ts
scripts/conformance/unused-deps.test.ts
scripts/conformance/wired.test.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/components/forms/control-role.census.test.ts
src/components/forms/gate-report-effects.census.test.ts
src/components/marketplace/feed-find.tsx
src/components/shell/date-day.census.test.ts
src/components/shell/failure-notice.census.test.ts
src/components/shell/id-cells.census.test.ts
src/components/ui/button.census.test.ts
src/components/ui/dialog-parts-footer.census.test.ts
src/components/ui/loading-state.census.test.ts
src/components/ui/touch-size.census.test.ts
src/features/admin-ai/ai-service.ts
src/features/admin-ai/ai-spend-days.test.tsx
src/features/admin-notices/role-query.census.test.ts
src/features/admin-operations/job-names.ts
src/features/admin-search/number-names.census.test.ts
src/features/feed/find-rows.test.ts
src/features/feed/find-spec.test.ts
src/features/feed/find-spec.ts
src/features/legal/agree-to-document.test.tsx
src/features/legal/legal-kinds.test.ts
src/features/legal/use-legal-gate.test.tsx
src/features/notices/mark-seen.census.test.ts
src/features/notices/unseen-reader.census.test.ts
src/features/posting/preview/listing-detail.census.test.ts
src/features/saved/searches-refusals.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/i18n/message-values.census.test.ts
src/i18n/unread-keys.census.test.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/env-flags.test.ts
src/lib/error-stack.census.test.ts
src/lib/error-text.test.ts
src/lib/job-health.census.test.ts
src/lib/reader-failure.test.ts
src/lib/route-client.census.test.ts
src/lib/schemas/jobs.ts
src/lib/schemas/server-fns.test.ts
src/lib/untrusted-text.test.ts
src/look-law.test.ts
src/routes/api/-find-query.ts
src/routes/api/categories.tree.test.ts
src/routes/api/categories.tree.ts
src/routes/api/feed.test.ts
src/routes/api/search.test.ts
src/routes/api/search.ts
src/server/ai/gateway.census.test.ts
src/server/ai/gateway.test.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/jobs/job-core.census.test.ts
src/server/jobs/job-core.ts
src/server/jobs/notice-send.test.ts
src/server/jobs/route.ts
src/server/jobs/search-words.test.ts
src/server/jobs/search-words.ts
src/server/route.test.ts
src/server/route.ts
src/server/search/words-task.test.ts
src/server/search/words-task.ts
src/server/stand-in.test.ts
src/server/upstream.test.ts
src/test/i18n-stand-in.census.test.ts
src/test/no-line-number-keys.census.test.ts
src/test/regexp-escape.census.test.ts
supabase/migrations/20261230100000_5e2b9c74-1a6d-4f83-b0e7-93c4d816af25.sql
supabase/migrations/20261230100100_c8f14d30-7b92-4e6a-a5d1-20e96b3f7c48.sql
supabase/migrations/20261230100200_a47e63b2-0c95-4d18-8f6a-5b1d92e7c340.sql
supabase/migrations/20261230100300_f27b80d5-4a19-4c63-9e5f-71c2d90a6b38.sql
```

Review: READY · 0 BLOCKER · 0 MAJOR · 8 MINOR · on 288d3a0 · tree e5d86ada9a0b447b8b1913fe7d1bb6cdb847c7b8

## The stop

Ruling 1, step 5: "If the preflight says ethio-staging is behind the mark
20261230120300, wait ten minutes and run it again; behind after three such
waits is a STOP."

The browser run by id (FND-14, FND-15, SRCH-7, SRCH-9, SV-2, SV-4, SV-5;
`mobile-360` and `desktop-1280`; retries 0) was started four times. Each time
the preflight stopped it before any test, with the same lines:

```
STAGING BEHIND: apply 20261230100300_f27b80d5-4a19-4c63-9e5f-71c2d90a6b38.sql to ethio-staging before E2E can pass
[e2e:preflight] missing migration file(s):
  - 20261230100300_f27b80d5-4a19-4c63-9e5f-71c2d90a6b38.sql
```

The runs ended at 03:30, 03:40, 03:51 and 04:01 UTC on 30 December, with a wait
of ten minutes between each. The three earlier files are on ethio-staging: the
preflight names file 4 alone. No browser test has run.

apply f27b80d5 → expect mark 20261230120300

Once the mark is read back, `continue` lets step 5 run again.

## What ruling 1's steps proved

- The ruling: sha256 `b9d3bd5691b8fe105473082384640bd7014ef49e398455104a92b03f9b65dfbf`,
  proven with `shasum -a 256 -c expected.txt` and on the saved copy. The patch:
  `4b2bb1849112ebcf058a1cd41d9e016d29c186bac4d8392fe0dafcde52c97908`. Every hunk
  applied: 13 files changed, 415 insertions(+), 48 deletions(-).
- File 4: sha256 `ac57e8978bdc62e07fb51b874ada6df3cb2beb1506d30c801f4ccb18aecfb831`;
  its pre-check reads the four bodies at the md5s of files 1 and 2 and of
  `20261229100000`; the new bodies equal the ruling's md5s.
- `bun run db:proof --fresh`, last line:

```
db:proof PASS (production-shaped) — applied 815/815, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 222 s
```

- The push went once, at `09f3f1bab`: the patch's commit `288d3a068` and a
  report-only commit with the review line, as the push judge requires. The
  checks followed the push, as decision 2 orders; the ruling's RED LAW line
  asks for them before it. The turn's first push of code had them, and the
  one red before this push was the expected staging preflight.
- `bun run checks` on `09f3f1bab`:

```
checks (fast): 28 PASS · 0 FAIL · 1245s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1339s
```

  The 30 NOT RUN are the same steps as in stop 1, for the same reasons.
- `bun run typecheck` and `bun run lint` passed; the touched unit files with
  every test under `src/server/jobs/`: 16 files, 118 tests; the laws: 238
  files, 1373 passed, 1 skipped.
- Red-first, on stop 1's code: AIM-7, MSD-5r and SRQ-7 failed; with stop 1's
  `job-core.ts` alone, SWJ-3 and SWJ-6 failed. With the fix, 42 of 42 passed.
- One minor finding, in the interim report's §13: the task still takes 1,000
  categories at most, and the rest are cut in silence.
- Scratch, for the operator to remove: `/tmp/ethio-scratch/cursor-s5-f/r1/`.
