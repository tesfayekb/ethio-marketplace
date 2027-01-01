STOP — cursor-stage3-set1 STEP 6: a test of the base is over its time budget on the judging run
DONE: parts STEP 0 to STEP 6, the one final push, the report
LEFT: a green run on the pull request; the report's CI section
CI: run 53123867829 on 0e421cff8, the branch's `ci-status.md`
# CI Status (auto-generated — do not edit by hand)

- Commit: `0e421cff8c3169e85c554b96b37de486f79e04e2` (short `0e421cf`)
- Conclusion: **FAILURE**
- Completed (UTC): 2027-01-01T10:32:39Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53123867829
FILES:
docs/features/conversations.md
docs/features/notifications-core.md
docs/features/site-channels.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-set1-ruling-1.md
docs/governance/briefs/cursor-stage3-set1.md
docs/governance/reports/cursor-stage3-set1.report.md
docs/governance/reports/cursor-stage3-set1.stop-1.md
docs/governance/reports/cursor-stage3-set1.stop-2.md
e2e/helpers/messages-scene.ts
e2e/helpers/pool-reset-map.ts
e2e/messages-safety.spec.ts
e2e/messages-seller-tools.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/messages-store.test.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/telegram.test.ts
scripts/conformance/telegram.ts
scripts/conformance/uncalled-writers-allowlist.txt
scripts/conformance/wired.test.ts
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/notices/audit-actions.txt
scripts/notices/telegram-webhook.test.ts
scripts/notices/telegram-webhook.ts
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/schemas/site-channels.ts
src/routeTree.gen.ts
src/routes/api/admin/site-channels/telegram-webhook.test.ts
src/routes/api/admin/site-channels/telegram-webhook.ts
src/server/telegram/bot.ts
src/server/telegram/webhook-register.test.ts
src/server/telegram/webhook-register.ts
supabase/migrations/20270101061600_437c2c7f-f878-4936-8082-bd31bc4fa67e.sql
supabase/migrations/20270101061601_629894a4-4092-4d88-97fc-126a6e50002c.sql
supabase/migrations/20270101061602_c031a194-340c-40ea-9aae-f0bddec8b617.sql
supabase/migrations/20270101061603_e032dc4f-141a-4db5-9f76-fb43ab5a23c6.sql
supabase/migrations/20270101061604_180fbead-73b8-428c-8f2a-ab0ec5ec03c5.sql
supabase/migrations/20270101062600_c23b8c0a-61bd-4dcb-8176-642fa051d000.sql
Review: READY · 0 BLOCKER · 0 MAJOR · 5 MINOR · on 686de4f · tree f37a9c349559c758381f450c9ef9e0eaa367caaa

## What happened

Run 53123867829: 40 jobs green (every browser lane among them), `promote` skipped, one job red: `Component tests`. All its tests passed (1242 files). The red is its step "Slow component tests" (INC-1394, DEC-535):

```
slow test: scripts/conformance/migration-guards.test.ts › the migration guard's proof rules (INC-1207) MGR-17 a function that locks a screening_appeals row before the ad's is refused; the ad first, one table only, a lock only a comment names, and the tree's own functions are not (INC-1480, DEC-566): 24003 ms, over 24000 ms (0.8 of its 30000 ms timeout, from own call)
slow-tests: 9171 tests timed, 1 past 0.8 of their timeout (fail), 0 of the past allowed, 9 past 0.5 (warned) (configured 5000 ms)
```

`MGR-17` existed at the base, so under the RED LAW I have not edited it, retried it, given it a longer wait or run the job again, and I have pushed no fix.

## The cause, from the runs' own logs

| Run | Commit | Migrations | `MGR-17` | Its file | Whole suite | Tests past 0.5 |
|---|---|---|---|---|---|---|
| 53091832814 | a7680c80b (base) | without the six | 12333 ms | 31015 ms | 614 s | 0 |
| 53108758018 | b47507712 (stop push) | with the six | 14780 ms | 37072 ms | 678 s | 1 |
| 53123867829 | 0e421cff8 | with the six, unchanged | 24003 ms | 59243 ms | 1082 s | 9 |

No migration and no file of this guard changed between the last two rows, and the same test took 1.6 times as long in a run where the whole suite took 1.6 times as long. This runner was slow. The six files do cost the test about 2.4 s (rows 1 and 2), which leaves it at about 0.5 of its timeout on an ordinary runner. The test is 3 ms past its line.

## What is needed

One ruling:

1. (Recommended) Allow one re-run of the failed job, `gh run rerun 53123867829 --failed`, as a slow runner. Rule 40 does not list a slow runner as infrastructure, so I will not do it on my own.
2. Or name an edit that makes `MGR-17` cheaper (for example, the guard parsing the migrations once for its tests), as a fix of its own.

Beside this: `MGR-17` and its file grow with every migration, so the guard will cross this line on an ordinary runner in time. That belongs in the records as an incident whichever is chosen.
