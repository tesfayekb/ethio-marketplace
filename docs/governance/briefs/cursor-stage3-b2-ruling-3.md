RULING — cursor-stage3-b2, stop 3: the four files are on ethio-staging and read back equal to your stop reports; build STEPS 4 to 8 in a NEW chat, with the types patch and the points rulings 1 and 2 left for the final push. Base: cursor/stage3-b2 5ed71f9a2

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat (the task's second chat, DEC-387's split).** First read, in this order: `docs/governance/briefs/cursor-stage3-b2.md`, `docs/governance/reports/cursor-stage3-b2.stop-1.md`, `docs/governance/reports/cursor-stage3-b2.stop-2.md`, `docs/governance/reports/cursor-stage3-b2.stop-3.md`, `docs/governance/briefs/cursor-stage3-b2-ruling-1.md`, `docs/governance/briefs/cursor-stage3-b2-ruling-2.md`, then this ruling. This chat writes no SQL: a migration change is a STOP back to the first chat.

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage3-b2-ruling-3.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier A.

FLAGS: no-package-change, no-agents-change, no-new-string.

READ BACK ON ETHIO-STAGING (the supervisor, 19 Dec 02:5xZ, after the operator's apply of files 3 and 4): the marks 20261219020000 to 20261219020300; the fifteen function bodies, each `md5(replace(prosrc, chr(13), ''))` equal to your files at 5ed71f9a2 (`message_store` 30aa50fa…, `message_fallback` ff432d77…, `screening_apply` dd878f33…, `my_conversations` 4fa01857…, and the eleven others of your stop 1 table); authenticated executes only the four read doors and anon none; `my_conversations` takes `p_before_id`; `screening_kinds.message` built; no message, conversation or message job row.

1. STEP 4 — the types patch: `git apply cursor-stage3-b2-types.patch` (in the package; sha256 c689d768…), its own commit. It changes `src/integrations/supabase/types.ts` alone (the censuses that read it, `scripts/conformance/executor-hooks.test.ts`, `scripts/conformance/mail-sender.ts` with `scripts/conformance/mail-sender.test.ts` and `scripts/conformance/type-casts.test.ts`, passed on my copy with the patch, in the CENSUS RUN): `messages` gains `warn`, `hidden_code`, `judged_at`; `message_fallback`, `message_frozen`, `message_notify_received` and `message_verdict_outcome` join; `my_conversations` takes `p_before_id`. A patch that does not apply is a STOP with the refused hunk. I built it by script from ethio-staging's generated types after the read-back (G75) and applied it on a worktree of 5ed71f9a2.

2. STEPS 5 to 8 as the brief says, with these points of the earlier rulings, each in the final push:
- ruling 1 point 3: `scripts/notices/events.txt` gains `messages.received | member | -` and `src/lib/notice-events.ts`'s list gains `"messages.received"`; the existing test NCT-7 of `e2e/notice-control.spec.ts` names the `messages.received` e-mail row as the one disabled row in its last assertion;
- ruling 1 point 5: `scripts/check-migrations.sh` refuses one mark declared by two files and a file whose name and mark disagree in order, with planted fixtures;
- ruling 1 point 6: the worker's instructions for a `message` item (a private message about the ad; only its words judged; the title as context; ad-form codes do not apply, the census naming them);
- ruling 2 point 3: `scripts/check-migrations.sh` refuses an `EXPLAIN`-text assertion in a proof, from floor 20261219010000, with a planted fixture.

3. The callers of `my_conversations` take the new argument in this push: `e2e/messages-deny.spec.ts` and every other reader the brief's `old-file-readers` item names. The OWED RUN of the brief stands.

WHAT CI FOUND on your stop-3 push (run 50431317651, head 5ed71f9a2, failure): one job only is not green (`gate/job-read.py 50431317651`: "not success or skipped: 1"), `E2E preflight (migration parity, staging)`, STAGING BEHIND for files 3 and 4, which are on ethio-staging since 21:49 New York; the next push's preflight is green.

CENSUS RUN: the whole `bunx vitest run scripts --maxWorkers=2` on a worktree of 5ed71f9a2 with the types patch applied: Test Files 207 passed (207), Tests 1242 passed (1242).

GATE REACH: the judge at once and the fallback are opened by the test's scratch market with `messaging_open` true and by the AI's test mode the screening specs already use; the HELD branches by a scratch account under 7 days and one with fewer than 3 delivered messages; the severe branch by the proofs' planted verdict under their rolled-back block (not reachable from a browser test unless the AI's test mode answers a severe code); the types patch opens no gate.

SEEDED GATES: the brief's SEEDED GATES stand (every market's `messaging_open` off; no real dial changed).

GUARDS (messages): `scripts/conformance/messages-store.test.ts` with `scripts/conformance/messages-store.ts`, `scripts/conformance/pause-switches.test.ts` with `scripts/conformance/pause-switches.ts`, as the brief names them, with its CF-MSG-5 and CF-MSG-6.
GUARDS (pause_switches): `scripts/conformance/pause-switches.ts`.

CHECKED (supervisor): ethio-staging read back after the apply (gate/db-reads.jsonl); the types patch built by `tools/types-norm.py` and `tools/types-patch.py` from the staging generator's output (six entries) and applied on a worktree of 5ed71f9a2 (`git apply --check` passes).
CHECKED (cursor, base 5ed71f9a2, head 5ed71f9a2+edits): `touched tests only (S920): the changed tests and their folders' tests; readers and the full scripts set run at pr-gate and in CI;no test names a changed file;typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 1 changed files, no ERROR)`
