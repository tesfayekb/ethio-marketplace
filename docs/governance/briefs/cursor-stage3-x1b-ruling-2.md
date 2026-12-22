RULING — cursor-stage3-x1b, stop 2: CF-MSG-11's callers are widened as you propose, with one dated allowlist line; finish the lane in one push. Base: cursor/stage3-x1b 24910ed5a

**MODEL — Claude Sonnet 5.5, in the same chat.** Save this ruling byte for byte as `docs/governance/briefs/cursor-stage3-x1b-ruling-2.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier A.

FLAGS: no-package-change, no-agents-change, no-new-string.

RULES NO CODE: this ruling words one guard's rule and answers your findings; the code is yours.

Your stop is right and the fault is mine: the brief ordered the guard's rule without running it on the tree. I have run it now: my own probe reads the same functions you read and leaves the same one after the wider rule.

1. CF-MSG-11, THE RULE. It replaces the brief's wording and its "No allowlist".
   - Judged: every function whose newest declaration sits in a migration whose `e2e-areas` header names `messages`, which service_role may execute and no browser role may.
   - A caller is one of four: its quoted name in a server file under `src/server` or anywhere under `src/routes`; a call in another function's newest body; a trigger that runs it; a registered job.
   - Never a caller: the function's own body, a comment (SQL or TypeScript), a `COMMENT ON` or grant line, a proof's `DO` block, a test file, a script, a doc. The migrations' proofs call almost every one of these functions, so a guard that counts them would have passed INC-1698.
   - Planted, each read by the same code as the real tree: a function with no caller; one called by itself alone; one called in a `DO` block alone; one named in a server file's comment alone. Each is a finding. Then one with each of the four real callers, and none is a finding.
   - Not vacuous: the real tree judges `message_starter_answer`, and finds its caller in `src/server/messages/starter.ts`.

2. THE ONE EXCEPTION, in `scripts/conformance/messages-callers-allowlist.txt` (new), read by CF-MSG-11 in `scripts/conformance/messages-store.test.ts` through `readAllowlist` (a stale or expired line fails), grammar `key | reason | until`, one line:

```
conversation_unblock_staff | the staff desk of bundle 2 calls it (cursor stage 3 x1, 20261219160200): a person's block is lifted by staff alone, and no staff screen for conversations exists yet | 2027-02-28
```

   The line leaves with that desk. A list or census that a new allowlist file must join is in scope, named under Departures.

   That function is the whole residue on your tree (residue: 1).

<!-- CENSUS-SIM: bash /home/claude/sup/tools/callers-sim.sh /tmp/x1b2 => 1 -->

3. YOUR MAJOR (an automatic answer marks the conversation read for the person it speaks for): confirmed in the store: `supabase/migrations/20261220100000_11be9a40-b946-4465-9c16-ce8356de8a28.sql:373` (`SET last_seen_seq = v_seq, archived_at = NULL`) runs for every kind of message, and the trigger `message_mail_returned` then skips the queued e-mail. It is filed as INC-1710 and is bundle 2's database task's (CX2), with its proof and its browser test. Not here: it needs a migration and a second staging apply, and every market's messaging stays off until after that task (card A6). Your report's Records names it by that number.

4. YOUR MINORS. The browser tests' door callers with no deadline, and the one stall of `RPM-1` on `mobile-360`, are filed together as INC-1711 for the next tests and CI turn; you changed no wait and no timeout, and that is right. The send route waiting for the starter's reads is accepted: it is one first message, and the answer must be stored before the buyer's screen reads the conversation.

5. YOUR DEPARTURES are accepted as named, each one: the two extra types entries; no answer to a message the judge hid; the reserved word; the market's language over the base; a place the public read does not show is not named; `src/server/messages/starter.ts` and `scripts/conformance/messages-doors.ts`; `wordsReader`'s key pattern and `base()`; `shapeEntityBundle` taken out.

6. TO THE END. Write part 5; `bunx vitest run scripts/conformance --maxWorkers=2`; `bun run checks` on the final tree; the self-review (rule 80); `gh pr ready 248` FIRST, then ONE push; `gh pr checks 248 --watch --interval 60`; the final report (rule 60's headings), its last commit pushed BEFORE you say the task is done. The three browser specs you did not run again after `74484061d` are CI's to judge; no further local browser run is owed.

BEFORE THE MERGE: the supervisor measures the branch head itself (pr-gate.sh) and reads the final push's CI run before the pull request is merged.

CI ON THE BASE: run 51025629026 (CI, pull_request, head 24910ed5a) ended success; the pull request is a draft, so its browser lanes and its page budget were skipped. They run for the first time on your final push. A red there is read by THE RED LAW: one fix push, then a stop.

OWED RUN: none beyond point 6; this ruling changes no spec and no helper.

GATE REACH: each asked outcome's gate is opened by the test's own scratch market with `messaging_open` true and its scratch people, removed in `afterEach`, as the brief states; this ruling adds no gate and no dial.

SEEDED GATES: unchanged; every market's `messaging_open` stays off.

RECORDS: INC-1710 and INC-1711 are the supervisor's to write; the report's Records section names them by number. The allowlist line and CF-MSG-11's wording are this ruling's.

CHECKED: the caller rule of point 1 run by the supervisor's own probe on a worktree of 24910ed5a with its dependencies installed (its output: "messaging, wide+sql: conversation_unblock_staff"); the diff of every file outside the migrations read; the seen mark read at its line; run 51025629026 read; `git merge-tree` of this branch with the open #249: no conflict.
