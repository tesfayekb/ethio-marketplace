RULING — cursor-s2f1, stop 3: the two lines are allowed; finish the task. Base: cursor/s2f1 8df03729b5e52adee000090f9f46f19dfd50cfc0.

**MODEL — Claude Sonnet (5.6, as before), in the SAME Cursor chat that wrote stop 3.**

Save this ruling byte for byte as `docs/governance/briefs/cursor-s2f1-ruling-3.md` (new; scripted copy, saved bare; sha256 equal to `expected.txt`'s). Tier A.

1. CONTINUE. Stop 3 is read and accepted as written: its cause, its class and its fix. The stop was right to make: a red in a test of the base is not the executor's to allow.

2. THE EDIT. Append the two lines of the file `two-lines.txt` of this ruling's folder (sha256 in `expected.txt`) to the end of `scripts/conformance/notice-events-allowlist.txt`, by a scripted copy, each on its own line, after the line of `staff.item_unread`. They are the two lines your report asks for, byte for byte: the events `account.suspended` and `account.restored`, the reason of Part A's lines, the same date. No test, no migration and no other list changes. The list is read by name in `scripts/conformance/wired.test.ts` and judged by `scripts/conformance/notice-events.test.ts`; both stay as they are. Neither event is added to `scripts/notices/events.txt`: their list lines and words are lane LS2F1's, as the reason says.

3. THEN, in this order: `bun run checks` once on the final tree; the final report (`docs/governance/reports/cursor-s2f1.report.md`) with stop 3 named under Departures, its Records section, your review's MINOR finding under FINDINGS, as stop 3 words it, for lane CS2F2, and `/tmp/ethio-scratch/cursor-s2f1/` named; `gh pr ready 310` BEFORE the one final push, so that the browser lanes run on it (a draft's run skips them); the one push. No further stop is expected: a red whose failure touches a path this task changed is a STOP; any other is named under Limits and CI judges.

4. PREVENTION, for your record text: the class is "an event's database row lands before its list lines, and the allowance list is not given its line" (INC-1675's). It showed only at the last push because the two migration-stop pushes ended at the staging preflight and the push of file 18 ran as a draft. No new guard is asked of this task: `CF-NTC-4` (`scripts/conformance/notice-events.test.ts`) judges the list's lines, and the three browser tests judge the rows; the gap was the order of the runs, which item 3's `gh pr ready` before the push closes here.

SEEDED GATES: nothing here reads or changes a market's switch.

GATE REACH: every outcome asked here is opened by the tests' own rows on CI's temporary backend: the three tests named read the lists and the events' rows there; no market's switch is read.

EVERY MARKET: the two lines name events, no country, language or currency.

THE OPERATOR'S TIME: hands one paste of this ruling into the same Cursor chat (about 1 minute); wait about 30 minutes for the final run, which the supervisor reads; again never.

CHECKED (cursor, base 8df03729b, head 8df03729b+edits): `311 test files run, Tests  1606 passed (1606);typecheck, format check and lint OK on the whole tree` — `presend.sh` on a worktree of 8df03729b holding the two lines; `bunx vitest run scripts/conformance/notice-events.test.ts`: all passed; run 53255855283 read: its lanes failed; your report's count for it, Failed 6, is the three tests named in both projects; neither event is in `scripts/notices/events.txt` at 8df03729b.
