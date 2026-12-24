STOP — cursor-stage3-x2 ruling 3: file 14 cannot be applied to ethio-staging as written

DONE: ruling 3, points 1 to 6: the patch, `db:proof`, `bun run checks`, the one push, the report's part.
LEFT: file 14 on ethio-staging; a green preflight; every check green.
CI: run 51631855765, the branch's `ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `7ba6eddc00369f7117a7c3b4dc35fc7faf34cb9d` (short `7ba6edd`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-24T17:51:28Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51631855765
```

FILES (ruling 3's own, `git diff --name-only af34f9d2a..93ab1f3f7`; the reports aside):

```
docs/governance/briefs/cursor-stage3-x2-ruling-3.md
e2e/ad-translation-jobs.spec.ts
e2e/admin-screening.spec.ts
e2e/admin-services.spec.ts
e2e/messages-safety.spec.ts
e2e/messages-seller-tools.spec.ts
e2e/screening-pipeline.spec.ts
src/features/admin-operations/job-names.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/server/age/age-words.ts
supabase/migrations/20261223231300_d41b7e60-93c5-4a2f-8e17-5b0c96fa2d38.sql
```

Review: NOT READY · 1 BLOCKER · 1 MAJOR · 11 MINOR · on 93ab1f3 · tree 1ae85273f9f0416560e6e167ec914c235c7e5a53

THIS REPORT IS NOT PUSHED. The push judge takes a READY line only.

## The red

The staging preflight waited its 28 tries, 17:24:46Z to 17:39:00Z, and failed:

`STAGING BEHIND: apply 20261223231300_d41b7e60-93c5-4a2f-8e17-5b0c96fa2d38.sql to ethio-staging before E2E can pass`

The same script, run by hand after the run ended, answered the same. Every other check passed.

## Why the apply cannot succeed

- File 14, line 13: `IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224031300')` raises.
- Pull request #260 (dev `744aacc9c`) adds `20261224160000_c41d7e92-…`, mark `20261224180000`.
- #260's own preflight passed against ethio-staging (run 51631698464), so staging holds that file. I did not read the ledger's marks themselves.
- So file 14 refuses on ethio-staging. I do not know whether anyone has tried it.

## Production

All fourteen files of this task refuse a database that records a mark at or past their own (`20261224030000` to `…031300`). Once production records `20261224180000`, none of them can apply there. I have not read production.

If `c41d7e92` is not on production yet: apply the fourteen first, then `c41d7e92`. Its pre-check asks for `20261223160000` and refuses only its own mark.

## Why my proofs did not see it

CI's lanes apply in file-name order (`supabase migration up`), so file 14 runs before #260's file. `db:proof` ran on a tree without #260.

## The question for the supervisor

Which form does file 14 take? The ruling fixes its bytes, so the choice is not mine. My proposal: replace it, as it stands applied on no real database. The new pre-check requires `20261224031200` and refuses only its own mark, and that mark is chosen at its commit, above `20261224180000`.

## Departures of this stop

- The pull request is a draft again (rule 00, Stopping).
- The report pushed in `7ba6eddc0` says READY with a MINOR for this mark. That was wrong. Its corrected line and this report are local commits.
