STOP — cursor-s5-b STEP 6: the Feed bench needs a dispatch that rule 50 forbids the executor

DONE: steps 0 to 5, the owed spec run, ruling 1, and step 7's checks, check-go and self-review (patch 1, the types patch, patch 2)
LEFT: step 6 (the Feed bench on this branch); the final report
CI: `ci-evidence` `branches/cursor/s5-b/ci-status.md`, first six lines, for `f1e24fb60` (the last pushed commit; this code is not yet run):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `f1e24fb60d05bc01236af8ad844e74027316be0c` (short `f1e24fb`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-25T16:51:36Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51815582977
```

FILES: `git diff --name-only f374e4bb7` before this report

```
.github/workflows/local-backend-proof.yml
docs/features/search.md
docs/governance/briefs/cursor-s5-b-ruling-1.md
docs/governance/briefs/cursor-s5-b.md
docs/governance/reports/cursor-s5-b.stop-1.md
e2e/search.spec.ts
roadmap.md
scripts/ci/local-backend-db.sh
scripts/conformance/find-readers.test.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/schema-template-allowlist.txt
scripts/conformance/shared-value-tables.txt
scripts/db-proof.sh
scripts/doors/permission-register.txt
scripts/e2e-select.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
scripts/search-quality/catalogue.json
scripts/search-quality/corpus.jsonl
scripts/search-quality/judge.ts
scripts/search-quality/run.test.ts
scripts/search-quality/run.ts
scripts/search-quality/set.jsonl
src/features/admin-operations/job-names.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/lib/dials.ts
src/routeTree.gen.ts
src/routes/api/-find-query.ts
src/routes/api/-page-answer.ts
src/routes/api/feed.count.ts
src/routes/api/feed.ts
src/routes/api/search.test.ts
src/routes/api/search.ts
supabase/migrations/20261226100000_5e2c7a90-1f43-4b68-9d27-a4c1e80b3f51.sql
supabase/migrations/20261226100100_b81d4f36-7c0a-4e59-8a12-6f3d92c7e045.sql
supabase/migrations/20261226100200_94a6e3d7-2b58-4c1f-b0e9-17d5c8f2a63e.sql
```

Review: READY · 0 BLOCKER · 0 MAJOR · 5 MINOR · on 38f8ca9 · tree c2010b62d88761e9a4c974b1c3e43ef344e6c495

## The question

STEP 6 says `gh workflow run feed-bench.yml --ref cursor/s5-b`. Rule 50, "What you may never run": "never `gh pr merge`, approve, close, comment on others' threads, `gh api` with a writing method, `gh secret`, `gh workflow`, or any change to settings." `.github/workflows/feed-bench.yml` starts only on its weekly schedule or by `workflow_dispatch`, so nothing on this pull request runs it.

Needed from the operator, in a quiet window: GitHub → Actions → "Feed bench" → Run workflow → branch `cursor/s5-b` (or the brief's command in the operator's own terminal). Then say so; the executor reads the result and writes the final report.

## Results on this tree

- `bun run typecheck` exit 0; `bun run lint` exit 0; the search, feed and bench tests: 39 passed; `bunx vitest run scripts --maxWorkers=2`: 226 files, 1328 passed, 1 skipped.
- `bun run checks`: `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1021s`. NOT RUN: the install steps (dependencies already installed); actionlint and gitleaks (linux/x64 binaries, this machine is darwin/arm64); `e2e-preflight` (staging credentials); `scope`, `lovable-guard-ran`, `red-law`, `promote`, `e2e` and the Semgrep SARIF upload (they need GitHub). With gitleaks not run, the staged diffs were read for secret-shaped text: none.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-b.md --at f374e4bb7`: `[check-go] no finding`.
- Browser, by id, `mobile-360` and `desktop-1280`, `--retries=0`: SRCH-1 to SRCH-6 and SDN-1 to SDN-3, `18 passed (1.4m)`. No test in the spec was changed.
- Owed run, whole, both projects, `--retries=0`: `find`, `feed-route`, `feed-bench-path`, `post-wizard-finder`, `posting-routes`, `136 passed (13.2m)`.
- `[ssr-error]` lines in both browser logs: 0. The owed run's log holds one `[first-screen] tree deadline passed; the browser reads the tree` (`src/server/first-screen.ts:172`, not changed here); no test failed on it.
- `src/lib/door-codes.generated.ts`: rewritten by `door-types.ts`, unchanged.

## First download, base f374e4bb7 against this tree

Both built on this computer (the base job's log in CI run 51810561049 answers 404). 348 chunks in each; none joins or leaves; none moves by 30 B or more, gzipped. The named ones: `wizard` +20 B (the dial in `src/lib/dials.ts`, which `src/features/posting/types.ts` imports); `en-admin` +20 B and `am-admin` +13 B (the job's name); `admin.operations` +15 B (`job-names.ts`); `index` +16 B and the rest, chunk addresses. `check-bundle-size.mjs` prints the pages 0.1 KiB apart at most, either way; no ceiling moved and none is in the NEAR band.

## Findings of the review (MINOR, all left)

1. to 3. The three of stop 1 (ruling 1, decision 5: left as they are).
4. `src/routes/api/search.test.ts:79` sets `process.env` directly, not `vi.stubEnv`, as `feed.test.ts` and `feed.readers.test.ts` do.
5. `src/routes/api/search.ts:31` repeats the `size` and `after` shape of `src/routes/api/feed.ts:45`.

## Departures and one correction

- Step 7 ran before step 6: the bench needs this code pushed.
- The base build's copy (tracked files, the changed `src/` files restored by `git show`, `node_modules` linked) is in `/tmp/ethio-scratch/cursor-s5-b/base`; the scratch folder is the operator's to remove.
- Correction to stop 1: it said CI's smoke lane prints the search-quality lines on that push. The lanes did not run.
