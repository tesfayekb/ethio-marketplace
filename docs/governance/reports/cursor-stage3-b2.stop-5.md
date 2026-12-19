STOP — cursor-stage3-b2 step 10: CI's first full run is red on three browser tests that read the rows of `messages.received`; ruling 4 keeps the files that would make them green
DONE: steps 0 to 9 (every step of the brief and rulings 1 to 4 but ruling 1 point 3, which ruling 4 withdrew); the final report at `docs/governance/reports/cursor-stage3-b2.report.md` is written and complete but for the CI line of a green run; the pull request was made ready and pushed once (`6b6975e78..cc210c65d`), then CI ran
LEFT: step 10 (CI green on the last code commit, the report's CI line, the pull request comment, the chat's last line); nothing else
CI:
```
# CI Status (auto-generated — do not edit by hand)

- Commit: `cc210c65d7111904bb9497481527b7add47f0d2c` (short `cc210c6`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-19T09:15:02Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50467426307
```
(`branches/cursor/stage3-b2/ci-status.md`; its line `Lanes:` reads `ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9b7595499d3d… (1 read: 50466909505 not green)`. Dev's root `ci-status.md` is `196116b53`, SUCCESS.)
FILES: `git diff --name-only e7c7b28e1..HEAD` before this file (67 paths), one per line, and this stop report as the 68th:
- `docs/features/ai-gateway.md`
- `docs/features/conversations.md`
- `docs/features/screening-pipeline.md`
- `docs/governance/briefs/cursor-stage3-b2-ruling-1.md`
- `docs/governance/briefs/cursor-stage3-b2-ruling-2.md`
- `docs/governance/briefs/cursor-stage3-b2-ruling-3.md`
- `docs/governance/briefs/cursor-stage3-b2-ruling-4.md`
- `docs/governance/briefs/cursor-stage3-b2.md`
- `docs/governance/reports/cursor-stage3-b2.report.md`
- `docs/governance/reports/cursor-stage3-b2.stop-1.md`
- `docs/governance/reports/cursor-stage3-b2.stop-2.md`
- `docs/governance/reports/cursor-stage3-b2.stop-3.md`
- `docs/governance/reports/cursor-stage3-b2.stop-4.md`
- `e2e/helpers/scratch-market-rows.ts`
- `e2e/messages-deny.spec.ts`
- `e2e/messages-judge.spec.ts`
- `roadmap.md`
- `scripts/check-migrations.sh`
- `scripts/conformance/ai-task-versions.txt`
- `scripts/conformance/iban-registry.test.ts`
- `scripts/conformance/messages-store.test.ts`
- `scripts/conformance/messages-store.ts`
- `scripts/conformance/migration-reader.test.ts`
- `scripts/conformance/migration-reader.ts`
- `scripts/conformance/wired.test.ts`
- `scripts/doors/manifest.txt`
- `scripts/e2e-select.test.ts`
- `scripts/e2e-select.ts`
- `scripts/fixtures/bad-explain-text-proof-example.sql`
- `scripts/fixtures/bad-marks-duplicate-example/29990101000000_first.sql`
- `scripts/fixtures/bad-marks-duplicate-example/29990101000100_second.sql`
- `scripts/fixtures/bad-marks-order-example/29990101000000_first.sql`
- `scripts/fixtures/bad-marks-order-example/29990101000100_second.sql`
- `scripts/fixtures/good-explain-text-proof-example.sql`
- `scripts/fixtures/good-marks-example/29990101000000_first.sql`
- `scripts/fixtures/good-marks-example/29990101000100_second.sql`
- `src/integrations/supabase/types.ts`
- `src/lib/door-codes.generated.ts`
- `src/routes/api/messages/send-judge.test.ts`
- `src/routes/api/messages/send.test.ts`
- `src/routes/api/messages/send.ts`
- `src/server/ai/gateway.test.ts`
- `src/server/ai/gateway.ts`
- `src/server/ai/response-schema.test.ts`
- `src/server/ai/tasks.ts`
- `src/server/jobs/screening-photos.test.ts`
- `src/server/jobs/screening-run.test.ts`
- `src/server/jobs/screening-run.ts`
- `src/server/jobs/screening-test-run.test.ts`
- `src/server/messages/judge.ts`
- `src/server/messages/rules.test.ts`
- `src/server/messages/rules.ts`
- `src/server/messages/send.ts`
- `src/server/screening/claim-shape.ts`
- `src/server/screening/doors.test.ts`
- `src/server/screening/doors.ts`
- `src/server/screening/judge-answer.ts`
- `src/server/screening/judge-material.test.ts`
- `src/server/screening/message-judge.test.ts`
- `src/server/screening/message-judge.ts`
- `src/server/screening/worker-types.ts`
- `src/server/screening/worker.test.ts`
- `src/server/screening/worker.ts`
- `supabase/migrations/20261219010000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql`
- `supabase/migrations/20261219010100_0a385a09-a96f-4433-8937-e7d543b48c31.sql`
- `supabase/migrations/20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql`
- `supabase/migrations/20261219010300_5ac71272-f68c-4753-bd30-512ef3eb7019.sql`
- `docs/governance/reports/cursor-stage3-b2.stop-5.md`


THE RED, read before touching code (rule 40, class (e): mine). Run 50467426307, `Passed: 3462 · Skipped: 476 · Failed: 6`, six gating failures in three tests, each in `mobile-360` and `desktop-1280`:
- `e2e/notice-control.spec.ts` NCT-4 (shard 5): `my_notice_prefs` for a member lists six member events where the test, built from `scripts/notices/events.txt`, expects five; the extra one is `["messages.received", "messages", "important", "account", []]`.
- `e2e/notice-control.spec.ts` NCT-7 (shard 5): its last assertion, "every event-channel row is enabled", finds `{ event: "messages.received", channel: "email", enabled: false }`.
- `e2e/notifications-core.spec.ts` NTC-10 (shard 12): "the table holds the events file's rows" finds `messages.received | member | -` in the table and not in the file.
Cause: migration file 1 (`supabase/migrations/20261219010000_9d75af88-0af0-49a0-b46d-b707eb521acd.sql:68-70`) inserts the event and its e-mail channel row (`enabled = false`); the three tests read `notice_events` and `notice_event_channels` and compare them with the events file; ruling 4 point 1 keeps `scripts/notices/events.txt`, `src/lib/notice-events.ts`, NCT-7 and `EVENT_CONTROL` as at the base. Reproduced here against ethio-staging, which holds the four files: `bun run e2e:local -- e2e/notice-control.spec.ts e2e/notifications-core.spec.ts --grep "NCT-4|NCT-7|NTC-10" --retries=0` → `6 failed`, the same three bodies. They were red from the day ethio-staging held the file (ruling 3); I ran only this task's test ids and the owed whole spec, not the specs that read the events table, so I did not see it before the push.
CORRECTION to my stop 4: it said "I found no census that compares them" (the database rows with the two lists). It was wrong: I had searched `scripts/` and `src/`; these three browser tests are the census, and they run only in CI's lanes on a backend that holds the migration. Ruling 4's premise ("until then the database rows stand with no client entry") held for every unit law and failed for these three.

1. QUESTION — how do the three tests go green while the two lists stay as at the base? Any green needs a change to a file ruling 4 says stays (NCT-7) or to two files outside this task's scope (rule 00 A1), so I stop and do not choose. One of:
   (a) THE THREE TESTS NAME THE ROW. A test-side change only, `e2e/notice-control.spec.ts` and `e2e/notifications-core.spec.ts`, each with a comment `until bundle 1 replaces messages.received (cursor-stage3-b2, ruling 5)`: NCT-4's expected list gains the literal row `["messages.received", "messages", "important", "account", []]` after the file's member events (no `EVENT_CONTROL` entry; `notice-panel-paths.ts` untouched); NCT-7's last assertion names exactly one disabled row, `{ event: "messages.received", channel: "email", enabled: false }` (the sentence of ruling 1 point 3, its second bullet; nothing else of NCT-7 changes: its loop over the events file is unchanged); NTC-10's expected rows are the file's plus `messages.received | member | -`. No product file changes, no new string, no list changes; bundle 1 deletes the three exceptions when its two events land. Staging holds the row, so red-first and green are both shown locally by `--grep` in both projects. RECOMMENDED: the narrowest change, and it keeps ruling 4's whole premise (the lists stay at the base).
   (b) The event joins the two lists after all (ruling 1 point 3 restored): needs `src/features/notices/notice-words.ts` and its tests NW-8 to NW-10 and NWC-3, the options of stop 4 item 1 (a scope and a string flag change, and strings I never write). Not recommended; ruling 4 chose against it.
   (c) A migration change in chat 1 so that the event row does not exist until bundle 1: not possible, `notify_emit('messages.received', …)` and file 2's and 3's proofs read the row, and the four files stand on ethio-staging.
   (d) Leave the three red and merge: against the pass bar of rule 40 ("both viewport projects green at retries 0"); not proposed.

2. QUESTION — a line of mine in the server-error census. Run 50467426307 lists, off the allowlist (DEC-083, non-gating), `screening-at-once screening job [account id] left for the minute run at second` ×96 (shard 13 and the repeat lane; MSJ-4, MSJ-5, MSD-4 among the tests that finished next). `src/server/screening/worker.ts:229` logs a job the first judge sends on to the second (the judge at once's `firstOnly`) through the run's `log`, which `screenMessageNow` wires to `logRouteError` (`src/server/jobs/screening-run.ts:139`), so a normal hand-off to the minute run is written as `[ssr-error]`. It is not a failure. One of: (i) remove the line (the run's end is already `left` and `[screening-at-once] <job> <outcome> asked … clean … unavailable …` is still logged; MJW-5 and MJW-8 stop asserting the log text and assert the result alone) — RECOMMENDED; (ii) keep it and add its line to the census's quiet allowlist; (iii) leave it and read it as a finding. The ad start's `screening-start … refused transport` lines in the same census (21) are not new: the b1 lane's evidence at `df309644c` holds the same four lines (10, 3, 3, 1).

3. Also in the run, not asked: one flaky pass, `failure-crawl-member-account.spec.ts` FCR-35 (`/legal/accept`, `mobile-360`, shard 6: `/api/media/photo-links` failed and the screen said nothing); the flake ledger holds it twice (2026-12-03, 2026-12-19), so under the three-in-seven-days bar; none of this task's files. Everything else of the run is green: 14 of 16 lanes, smoke, e-mail, webkit, repeat (93 of 1715 tests), the first-paint budget, the migration linter, the preflight, gitleaks, semgrep, CodeQL.

WHAT I DO ON `continue` (with the answers): the edits of 1 and 2 as ruled, each in its own commit; red-first and green by `--grep "NCT-4|NCT-7|NTC-10"` in both projects; `bun run typecheck`, `bun run lint`, the touched unit tests, `bunx vitest run scripts --maxWorkers=2` (a test and the e2e-select lists are touched); the self-review again on the new tree (the code tree moves, so the review line and the report's header move with it); one push; `gh pr ready 235`; CI; the report's CI line; the comment. The pull request is a draft again while this stop waits (`gh pr ready 235 --undo`): the stop's push runs no browser lane.

SELF-REVIEW (rule 80): this stop adds records only (the report's CI section and findings, this file); the code tree is the one reviewed at `6082d31` (tree below), so the review stands: no BLOCKER, 1 MAJOR (MSJ-1 to 3 are proof lines by ruling 4 point 2), 5 MINOR (the report's §1 to §13 name them). MAJOR (new, mine): NCT-4, NCT-7 and NTC-10 are red on CI because I did not look for the census among the browser specs; the stop is the fix's first step. 
Review: READY · 0 BLOCKER · 1 MAJOR · 5 MINOR · on 6082d31 · tree 9009ef0412c4e983f61aa1271d2083b6cdf0a764
