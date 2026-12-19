RULING — cursor-stage3-b2, stop 4: leave `messages.received` out of the two lists, keep MSJ-1 to 3 as proof lines, and run STEP 8. Base: cursor/stage3-b2 6b6975e78

**MODEL — Claude Sonnet 5.5, in the same chat (the task's second chat).** Save this ruling byte for byte as `docs/governance/briefs/cursor-stage3-b2-ruling-4.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier A.

FLAGS: no-package-change, no-agents-change, no-new-string.

RULES NO CODE: the ruling withdraws one point of ruling 1 and accepts your stop's work as it stands at 6b6975e78; it asks for no line you have not already written.

1. Your question 1 (ruling 1 point 3): answer (a). Ruling 1 point 3 is withdrawn: `scripts/notices/events.txt` and `src/lib/notice-events.ts` stay as at the base, and NCT-7 of `e2e/notice-control.spec.ts` and `EVENT_CONTROL` of `e2e/helpers/notice-panel-paths.ts` stay as they are. My ruling was wrong: it said the notice words answer an event without words with the general notice, and `src/features/notices/notice-words.ts:113` (`satisfies Record<NoticeEvent, NoticeKind>`) with NW-8, NW-9 and NW-10 of `src/features/notices/notice-words.test.ts` and NWC-3 of `src/features/notices/notice-words.census.test.ts` refuse exactly that. The next task (bundle 1) replaces `messages.received` by two events, one for buying and one for selling, and lands their lists, their kind rows and their words together in one lane. Until then the database rows of `messages.received` stand with no client entry; no market's `messaging_open` is on, so no person receives such a notice. Write this under Departures in the report.

2. Your question 2 (MSJ-1 to 3): answer (b). MSJ-1 to 3 stay proof lines, as the spec's header and `docs/features/conversations.md` already say; the report names them under Limits with the migrations' proofs and MJA-1 to MJA-10 that hold their outcomes. You were right that a message's verdict has no remover: `screening_verdicts_final` deletes a verdict only when the ad it names is gone, and a message's verdict names none. The remover, and MSJ-1 to 3 as browser tests, go to the next task's migration stop (bundle 1), which also adds the question kind; the verdicts row of every kind that is not an ad gets its own branch there, with a census that refuses a built kind without one. Write it as a finding in your report's §13 (Records: INC-1674, the class "a built screening kind whose verdict has no remover").

3. Accepted as they stand: MSD-4's change (INC-1670 reads a hidden message only when it was delivered before it was hidden); your lines in `e2e/helpers/scratch-market-rows.ts` (the one remover of a scratch market also removes its message jobs; the scratch law); the two review fixes of 1339c66; MSJ-6 shown without a red first, stated under Limits.

4. The judge at once answering `switch_off` on ethio-staging is expected: I read `ai_features` on ethio-staging, and `screening_first` and `screening_second` are switched off by staff since 6 Dec (the Stage 2 chat's switch). Write the log line under Limits; nothing to change.

5. CI already ran on your stop's push: run 50442979195 (CI, pull_request, head 6b6975e78) is green in all its jobs, browser lanes included, so `e2e/messages-deny.spec.ts` is proven whole and is not re-run. STEP 8 as the brief says: `bun run checks` on the final tree, the build's first-download figures, `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-b2.md`, the self-review, the report with its Records, `gh pr ready 235`, then the one push, then CI.

OWED RUN: this ruling changes no helper under `e2e/helpers/`; your lines in `e2e/helpers/scratch-market-rows.ts` are already at 6b6975e78, and every spec that imports it, directly or through another helper, ran green in run 50442979195; the final push's run judges them again.

GATE REACH: unchanged from the brief: each asked outcome's gate is opened by the test's own scratch market with `messaging_open` true; MSJ-1 to 3's outcomes are not reachable as scratch tests (point 2) and the migrations' proofs and MJA-1 to MJA-10 hold them.

SEEDED GATES: the brief's SEEDED GATES stand (every market's `messaging_open` off; no real dial changed).

GUARDS (messages): `scripts/conformance/messages-store.test.ts` with `scripts/conformance/messages-store.ts`, as the brief names them, with its CF-MSG-5 and CF-MSG-6.
GUARDS (ai_features): not written here (read only, in the fourth point); its standing guards `scripts/conformance/ai-features-shipped-off.ts`, `scripts/conformance/e2e-ai-keys.test.ts`, `scripts/conformance/lane-seed.test.ts`, `scripts/conformance/migration-guards.test.ts` and `scripts/conformance/migration-guards.ts` are unchanged.
CALLERS: `EVENT_CONTROL` is called by `e2e/notice-control.spec.ts:7` (imported) and stays unchanged.
CHECKED (supervisor): your stop 4 report read at 6b6975e78; run 50442979195 read job by job (CI, pull_request, head 6b6975e78, "jobs: 20; not success or skipped: 0" by gate/job-read.py); ethio-staging read for `screening_verdicts`' keys and `ai_features` (gate/db-reads.jsonl); this ruling run through check-go at 6b6975e78 and the ruling gate; no code ruled, so no presend run.
