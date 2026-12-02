STOP — cursor-bundle-c11 step 7: the pull request conflicts with dev, so GitHub starts no CI run on it
DONE: parts 0 to 8 of the brief; steps 0 to 6; the first CI run (46797235223, on the tree of `b5d8fe1c8`) failed RP-7 alone, fixed in `564f67099` (report Departure 9)
LEFT: step 7's green run on the last commit; the report's CI section (section 11) and its commit; the pull request comment
CI: dev's newest completed run `6d28e0b` SUCCESS (run 46794664233). This pull request: no run for `b5d8fe1c8` or `564f67099`; `gh pr view 160` answers mergeable CONFLICTING, mergeStateStatus DIRTY
FILES:
docs/features/admin-roles.md
docs/features/ci-guards.md
docs/features/e2e-harness.md
docs/features/failure-crawl.md
docs/governance/briefs/cursor-bundle-c11.md
docs/governance/reports/cursor-bundle-c11.stop-1.md
e2e/admin-roles.spec.ts
e2e/admin-translations-governance.spec.ts
e2e/global-setup.ts
e2e/helpers/failure-crawl.ts
e2e/legal-admin.spec.ts
roadmap.md
scripts/conformance/answer-shapes-allowlist.txt
scripts/conformance/answer-shapes.test.ts
scripts/conformance/e2e-scratch-removal-allowlist.txt
scripts/conformance/shared-values-allowlist.txt
scripts/conformance/wired.test.ts
scripts/e2e-migration-preflight.test.ts
scripts/e2e-migration-preflight.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
scripts/public-surface-allowlist.txt
scripts/route-budgets.mjs
src/features/auth/auth-service.test.ts
src/features/auth/auth-service.ts
src/server/ad-share.test.ts
src/server/ad-share.ts
src/server/ad-view.test.ts
src/server/ad-view.ts
src/server/jobs/name-check-catchup.test.ts
src/server/jobs/name-check-catchup.ts
src/test/failure-crawl.test.ts
supabase/migrations/20261201234700_c8e80c57-da69-4c05-b098-f60fc6e02296.sql
`origin/dev` is `6d28e0bc7` (pull request #161), the base was `8612180db`. The one file both changed is `scripts/route-budgets.mjs`: dev raised `/admin/roles_/$roleId` from 289 to 290 and my ceilings commit `3a29a13f6` raises the same page's line to 290 with my cause (report Departure 6). A pull request with a merge conflict starts no `pull_request` run, which is why no run exists for my last two pushes.
Rule 00 §Git forbids me to merge or rebase. I need one ruling: (a) the operator merges `dev` into the pull request on GitHub and resolves that one line (keep one line, 290, with both causes), then I run `git merge --ff-only origin/cursor/bundle-c11`, check what the merge changed (the first-download numbers of every page, since dev changed 35 other files) and push if needed; or (b) the re-land form: `cursor/bundle-c11-2` from `origin/dev`, my files copied by script.
The report is written and uncommitted in the working tree (`docs/governance/reports/cursor-bundle-c11.report.md`); its section 11 is filled in once CI is green.
