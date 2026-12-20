RULING — cursor-stage3-x1, stop 3: the two correction files are on ethio-staging and read back; take dev's merge, apply the types patch, then points 2 to 8 of ruling 3. Base: cursor/stage3-x1 e7c7a831b

**MODEL — Claude Sonnet 5.5, in the SAME Cursor chat that wrote stop 3.** First read this ruling whole, then ruling 3 again; your stop report stands as written.

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage3-x1-ruling-4.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier A.

FLAGS: no-package-change, no-agents-change. New strings: none.

RULES NO CODE: this ruling names the behaviour of each change; every line is yours, to the task's laws (rule 30, rule 40, G74, G75), except the types patch, which is applied as it travels.

PREVENTION. The class of this stop's one block: a lane merged into dev while another lane was open and both changed one line, so GitHub ran no CI on this lane's push (INC-1682). Repository: not needed (no file of the repository caused it). Instructions and my gates: my merge step now trial-merges every other open pull request with the one it merges and refuses on a conflict. Cursor rules: not needed (the merge of dev is the operator's step, and rule 00 already allows your one fast-forward). Knowledge and AGENTS.md: not needed.

READ BACK ON ETHIO-STAGING (20 Dec, after the operator's apply from my links pinned to e7c7a831b): marks 20261220120000 and 20261220120100 present; every body's md5 equal to your table (`reveal_listing_contact` 562d5df4, `message_fallback` 22c8ba52, `message_store` 29de2945, `reply_speed_run` aac4c8d4, `reply_speed_due` f2b00ddb, `reply_speed_core` e1a01252 unchanged); execute held by `service_role` alone on all but `reveal_listing_contact` (`authenticated` and `service_role`); `reply_speed_due` STABLE, SECURITY DEFINER, `search_path=public`; the index `seller_tools_reply_at_idx` as written; no scratch country and no `s3x1r3` function left. The two files are landed: they are not edited again.

0. DEV'S MERGE IS ON YOUR BRANCH. The operator merged dev 5b734e704 (Stage 5's lane, #238) into `cursor/stage3-x1` on GitHub as commit e7c7a831b; its one conflict, the `/settings` line of `scripts/route-budgets.mjs`, was resolved to dev's line, and the file now equals dev's. Before anything else: `git fetch origin`, then `git merge --ff-only origin/cursor/stage3-x1` (rule 00 §Git, the one form allowed), then `git log -1` names e7c7a831b. A fast-forward that refuses is a STOP with its output; no other git step.

1. ACCEPTED AS BUILT: the two files; your departures (the service-only `reply_speed_due` with its defaulted cap, the partial index `seller_tools_reply_at_idx`, the five minutes, one day and 500 kept as constants); point 5's format fix taken early (981268b34).

2. THE TYPES PATCH: `git apply cursor-stage3-x1-ruling-4-types.patch` from the package's folder (sha256 052b222c479d79b632e82c275688c6116825d45d12998745c74e10f588192ad4; built by script from ethio-staging after the apply; one entry, `reply_speed_due`, between `reply_speed_core` and `reply_speed_run`, equal to your stop report's). It changes `src/integrations/supabase/types.ts` alone; commit it with this ruling.

3. YOUR K2 SIBLINGS, each changed in this push: (a) in `src/server/messages/contact-hold.ts`, the line `return answer.data.strikes > 0;` reads `messaging.strikes`, by point 2 of ruling 3, and its answer's schema takes the track's shape; (b) in `scripts/conformance/refusal-classes.txt`, the `contactHeld` line's sentence names the messaging-track strike of the person who asks for the contact (DEC-710); its class does not change; (c) STL-4 in `e2e/messages-safety.spec.ts` by point 6 of ruling 3; (d) in `src/server/jobs/message-minute.ts`, the comment line of step 3 ("every seller's typical reply time, refreshed") names the bound `reply_speed_due` gives, in place of "every seller".

4. MSJ-3 IS THE ONE RED. CI run 50616762835 on e7c7a831b: every failure is MSJ-3 (`e2e/messages-judge.spec.ts:365`, expected "delivered", received "pending"; shard 7 on mobile-360 and the repeat lane). Point 4 of ruling 3 stands: name its cause from the job's and the message's rows read before and after the fallback's call in one local run, then fix it at that cause. If the cause is in a migration file, it is a STOP (RED LAW (4)); this chat writes no SQL.

5. Then points 2 to 8 of ruling 3, as written. NCP-12 was green on run 50616762835; point 7 (b) still asks its cause from the two red runs' logs.

RED LAW: (1) `bun run checks` runs whole before every push, and its last line is in the report. (2) After a push whose CI is red you make at most one fix push; a second red push is a STOP with each failure's body, never a third push. (3) A test that existed at the base e0c44b777 is not edited, skipped, retried or given a longer wait to turn it green: a red in such a test is a STOP naming the test and its body, unless ruling 3 or this ruling names the edit. (4) A red whose cause is in a migration file is a STOP: you do not work around the database in a test or a helper. (5) No retry loop, no planted row and no raised timeout stands in for a cause you have not named from the run's own rows and log.

STOP REDS: a red whose failure body or server log touches a path this task changed is a STOP with its body; any other red is named under Limits and CI judges.

CI ON THE BASE: run 50616762835 (CI, pull_request, head e7c7a831b) ended failure: 3549 browser tests passed, 6 failed, all MSJ-3 (point 4); the staging preflight was behind by the two files, now applied; "E2E (Playwright, ethio-staging)" is the lanes' verdict job. Every other job passed: build, typecheck, lint, component tests, the bundle budget, the migration linter and every guard.

OWED RUN: as ruling 3's OWED RUN, unchanged; and MSJ-1 to MSJ-3 whole, alone, retries 0, after the fix of point 4.

GATE REACH: as ruling 3's: every gate the changed browser tests pass is opened by the test itself, as at the base: its own scratch market with `messaging_open` true and its own policy code; no real dial and no market's switch changes.

SEEDED GATES: unchanged; every market's `messaging_open` stays off.

GUARDS (messages): `scripts/conformance/messages-store.ts` with `scripts/conformance/messages-store.test.ts`, `scripts/conformance/messages-ladder.ts` (CF-MSG-10 of ruling 3's point 2), `scripts/conformance/pause-switches.ts` with `scripts/conformance/pause-switches.test.ts`.
GUARDS (seller_tools): `scripts/conformance/messages-ladder.ts` with `scripts/conformance/messages-store.test.ts`; the new index is read by no guard.
CALLERS: `reply_speed_due` is called by `reply_speed_run` alone (the database); `reply_speed_run` by `src/server/jobs/message-minute.ts`; `standing_state` by `src/server/messages/contact-hold.ts`.
READERS src/integrations/supabase/types.ts: every typed call reads it, and the typecheck of `bun run checks` is its proof; `scripts/conformance/mail-sender.ts` with `scripts/conformance/mail-sender.test.ts` skips the file as no caller of the mail doors; `scripts/conformance/type-casts.test.ts` asserts the file is the generated one; `scripts/conformance/executor-hooks.test.ts` uses its path as a test input. The patch adds one entry and none of the four reads an entry.
READERS scripts/conformance/refusal-classes.txt: `scripts/conformance/refusal-readers.ts` with `scripts/conformance/refusal-readers.test.ts` reads each line as `code | reason` and refuses a duplicate key; `src/lib/reader-failure.ts` (cited only) names the file in a comment. The key does not change.
READERS src/server/jobs/message-minute.ts: `src/server/jobs/screening-run.ts` (cited only) imports `messageMinuteWork`; `src/server/messages/report-review.ts` (cited only) names it in a comment; a comment changes no step.
READERS scripts/route-budgets.mjs: `scripts/check-bundle-size.mjs` and `scripts/budget-band.mjs` (both cited only) read it; the file equals dev's and this ruling changes it not at all.
CENSUS RUN: the run's own jobs on e7c7a831b (run 50616762835): the scripts suite, the component tests and every guard green.
CHECKED (supervisor): the two files at e7c7a831b byte-equal to the files I read at 10dfba5ac, their four changed bodies read old against new; ethio-staging read before the apply (the five bodies the files expected) and after (above); the types patch built by `tools/types-norm.py` and `tools/types-patch.py` from ethio-staging, which changed one entry alone, and `git apply --check` clean on e7c7a831b's file; `scripts/route-budgets.mjs` at e7c7a831b sha256 equal to dev's.
