STOP — cursor-stage3-x3 STEP 7: the CodeQL check is red on two spec files this task adds (ruling 1, STOP REDS)
DONE: STEPS 0 to 6; STEP 7; STEP 8 up to the final push and its CI run
LEFT: every check green on the pull request, then the report's section 11
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `71b9622ded36832db52823b3e2e941ff9b7719ab` (short `71b9622`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T00:17:05Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52027489836
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-255e0d533fed… (0 read)

THE RED (the check `CodeQL` on 71b9622de, not a job of the run above; its body):

```
2 new alerts including 2 high severity security vulnerabilities
e2e/telegram-deny.spec.ts:19 [failure] Creating biased random numbers from a cryptographically secure source: Using modulo on a [cryptographically secure random number](1) produces biased results.
e2e/telegram-link.spec.ts:23 [failure] Creating biased random numbers from a cryptographically secure source: Using modulo on a [cryptographically secure random number](1) produces biased results.
```

The cause: each spec's `newChat` draws a scratch chat number as `randomBytes(4).readUInt32BE(0) % 1_000_000_000`. It is
test code; no product file is named. `bun run checks` does not run CodeQL.

Everything else on 71b9622de: the CI run is green, 0 flaky; every other check passes (two are skipped by design: the
promote job and the Lovable branch guard); the first-download job passes, so no page is over its size line.

THE QUESTION. May I replace the draw in both specs with `randomInt(1_000_000_000, 2_000_000_000)` from `node:crypto`?
The same range, without the modulo. Then: typecheck, lint, the laws, TGL-1, TGL-3, TGD-1 and TGD-2 by `--grep`, a new
review line, and the one fix push the red law leaves.

FILES:
docs/features/conversations.md
docs/features/legal.md
docs/features/notifications-core.md
docs/features/site-channels.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x3-ruling-1.md
docs/governance/briefs/cursor-stage3-x3.md
docs/governance/reports/cursor-stage3-x3.report.md
docs/governance/reports/cursor-stage3-x3.stop-1.md
e2e/help-page.spec.ts
e2e/helpers/pool-reset-map.ts
e2e/messages-seller-tools.spec.ts
e2e/records-hold.spec.ts
e2e/site-channels.spec.ts
e2e/staff-inbox.spec.ts
e2e/telegram-deny.spec.ts
e2e/telegram-link.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/ai-task-versions.txt
scripts/conformance/ai-tools.test.ts
scripts/conformance/ai-tools.ts
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/holds.test.ts
scripts/conformance/holds.ts
scripts/conformance/job-rows-allowlist.txt
scripts/conformance/link-rule.test.ts
scripts/conformance/link-samples.ts
scripts/conformance/market-columns.txt
scripts/conformance/market-dials-allowlist.txt
scripts/conformance/market-dials.ts
scripts/conformance/messages-callers.ts
scripts/conformance/messages-store.test.ts
scripts/conformance/messages-store.ts
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/migration-reader.test.ts
scripts/conformance/migration-reader.ts
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/scheduled-jobs.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/site-channels.test.ts
scripts/conformance/site-channels.ts
scripts/conformance/sql-locale-allowlist.txt
scripts/conformance/telegram.test.ts
scripts/conformance/telegram.ts
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/notices/telegram-webhook.test.ts
scripts/notices/telegram-webhook.ts
scripts/public-surface-allowlist.txt
src/features/ad-page/ad-page-refusals.ts
src/features/admin-operations/job-names.ts
src/features/contact/contact-refusals.ts
src/features/messages/question-refusals.ts
src/features/messages/safety-refusals.ts
src/features/my-listings/listing-result.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/am-mail.ts
src/i18n/locales/en-admin.ts
src/i18n/locales/en-mail.ts
src/i18n/mail-words.census.test.ts
src/integrations/supabase/types.ts
src/lib/dials.ts
src/lib/door-codes.generated.ts
src/lib/links.ts
src/lib/reader-failure.ts
src/lib/schemas/contact.ts
src/lib/schemas/jobs.ts
src/lib/schemas/site-channels.ts
src/routeTree.gen.ts
src/routes/api/admin/site-channels/check.test.ts
src/routes/api/admin/site-channels/check.ts
src/routes/api/public/contact.confirm.ts
src/routes/api/public/contact.test.ts
src/routes/api/public/contact.ts
src/routes/api/public/telegram.test.ts
src/routes/api/public/telegram.ts
src/routes/sitemap.test.ts
src/server/age/age-run.test.ts
src/server/age/age-run.ts
src/server/age/age-tasks.ts
src/server/ai/gateway.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
src/server/ai/tasks.ts
src/server/channels/channel-check.ts
src/server/channels/post-content.ts
src/server/desk/assistant.test.ts
src/server/desk/assistant.ts
src/server/desk/case-mail.ts
src/server/jobs/case-minute-lease.test.ts
src/server/jobs/case-minute.ts
src/server/jobs/channel-posts.test.ts
src/server/jobs/channel-posts.ts
src/server/jobs/job-core.ts
src/server/jobs/message-minute.ts
src/server/jobs/notice-send.ts
src/server/jobs/route.ts
src/server/jobs/screening-run.ts
src/server/jobs/telegram-send.test.ts
src/server/jobs/telegram-send.ts
src/server/mail/open-link.test.ts
src/server/mail/open-link.ts
src/server/messages/links.ts
src/server/sitemap.ts
src/server/telegram/bot.test.ts
src/server/telegram/bot.ts
src/server/telegram/stand-in.ts
src/server/telegram/update.ts
src/server/telegram/webhook-secret.ts
src/test/link-boxes.census.test.ts
supabase/migrations/20261227110000_1d6f3b82-7c40-4e95-a2b8-5f09c3e7d101.sql
supabase/migrations/20261227110100_2e7a4c93-8d51-4fa6-b3c9-60ad14f8e202.sql
supabase/migrations/20261227110200_3f8b5da4-9e62-4b17-84da-71be25f90313.sql
supabase/migrations/20261227110300_4a9c6eb5-af73-4c28-95eb-82cf36fa1424.sql
supabase/migrations/20261227110400_5bad7fc6-b084-4d39-a6fc-93d047ab2535.sql
supabase/migrations/20261227110500_6cbe80d7-c195-4e4a-b70d-a4e158bc3646.sql
supabase/migrations/20261227110600_7dcf91e8-d2a6-4f5b-b81e-b5f269cd4757.sql
supabase/migrations/20261227110700_8ed0a2f9-e3b7-4a6c-892f-c6a37ade5868.sql
supabase/migrations/20261227110800_9fe1b30a-f4c8-4b7d-9a30-d7b48bef6979.sql
supabase/migrations/20261227110900_a0f2c41b-05d9-4c8e-ab41-e8c59cf07a8a.sql
supabase/migrations/20261227111000_b103d52c-16ea-4d9f-bc52-f9d6ad018b9b.sql
supabase/migrations/20261227111100_c214e63d-27fb-4ea0-8d63-0ae7be129cac.sql
supabase/migrations/20261227111200_d325f74e-380c-4fb1-9e74-1bf8cf23adbd.sql
supabase/migrations/20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql
supabase/migrations/20261227111400_f547b960-5a2e-4bd3-a196-3d0aeb45cfdf.sql

Review: READY · 0 BLOCKER · 1 MAJOR · 1 MINOR · on 93b49f2 · tree 60d2e4de26fa609f0580e1af7ec35dc995dbf341

The MAJOR is the red check above. The MINOR is the one the report names.
