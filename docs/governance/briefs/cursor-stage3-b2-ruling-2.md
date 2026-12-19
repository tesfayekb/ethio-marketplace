RULING — cursor-stage3-b2, stop 2: files 1 and 2 are on ethio-staging; file 3 refused itself there at its proof (b), whose plan assertion depends on the planner's statistics; correct that proof in place (DEC-345) by my script, push, and stop once more for files 3 and 4. Base: cursor/stage3-b2 6e6617102

**MODEL — Claude Opus 5.5, in this same Cursor chat (the first chat of this task).** The second chat on Sonnet 5.5 starts only after files 3 and 4 are on ethio-staging, from my next ruling.

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage3-b2-ruling-2.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier A.

FLAGS: no-package-change, no-agents-change, no-new-string.

PREVENTION. CAUSE: a migration proof that asserts a plan's text. The planner chooses an index by the table's statistics, so the same SQL gets a different plan on the local stack and on ethio-staging. On ethio-staging, proof (b) of file 3 got `conversation_parties_pkey` where it asserted `conversation_parties_user_idx`, though both lead with `user_id`. The proof raised and the whole file rolled back. Read: the operator's paste of the error (18 Dec, 20:45 New York) and file 3's proof (b) at `supabase/migrations/20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql:766`. FIX: point 1. PREVENTION: point 3, in your final push (INC-1673).

WHAT STANDS ON ETHIO-STAGING (read by the supervisor at 01:5xZ on 19 Dec): marks 20261219020000 and 20261219020100 (files 1 and 2); file 3 rolled back whole (no mark 20261219020200, no `message_fallback`, `my_conversations` still four arguments); file 4 not applied.

1. CORRECT FILE 3 IN PLACE (DEC-345: the file is applied nowhere; every schema statement, mark and grant stays byte-identical; only proof text changes):
- Run `python3 <package folder>/r2-edit.py supabase/migrations/20261219010200_704dbce2-ead1-4979-a615-6136d66ab4e1.sql` (new in the package; it removes the plan helper `pg_temp.s3b2f3_plan` with its REVOKE line, the plan block of proof (b) and its `v_plan` declaration, and the header's clause about the plan). Its last line reads "declaration removed".
- `sha256sum` of the file must then be `931f2e00ca9d8e8729366ea00ad7fc36d7dc449c23c89f495396e114efc92948`; any other value is a STOP.
- Proof (b) keeps everything it proves about the pages: two conversations of one time are read on two pages without a gap or a repeat, and a lone `p_before` or `p_before_id` is refused with `badValue`.
- I made this change on a worktree of your head: `bash scripts/check-migrations.sh` ends "Migration guard OK.", and every function body of the file hashes as at stop 1.

2. The stop report gains `docs/governance/reports/cursor-stage3-b2.stop-3.md` (new): the file's new sha256, `git diff --stat` of the commit, `bun run db:proof --fresh` PASS with its last line, and the pairing lines for files 3 and 4 only. Push and STOP. No other change in this push.

3. THE PREVENTION, in your final push (STEP 5), beside point 5 of ruling 1: `scripts/check-migrations.sh` refuses a migration whose proof compares the text of an `EXPLAIN` to a pattern, from a floor at this task's first stamp (20261219010000), proven on its own planted fixture. A query's speed is judged by the index's existence (the file's own pre-check or a catalog read of `pg_index`), never by the plan text of scratch rows.

WHAT CI FOUND on your stop-2 push (run 50412593552, head 6e6617102, failure): one job only is not green (`gate/job-read.py 50412593552`: "not success or skipped: 1"), `E2E preflight (migration parity, staging)`, STAGING BEHIND; it stays red until files 3 and 4 are applied and is not re-run.

CENSUS RUN: the whole `bunx vitest run scripts --maxWorkers=2` on a worktree of 6e6617102 with point 1's correction made: Test Files 207 passed (207), Tests 1242 passed (1242).

SEEDED GATES: the correction changes no gate; the brief's SEEDED GATES stand (every market's `messaging_open` off; no real dial changed; the `messages` pause switch parked only inside the rolled-back proof block).

GATE REACH: proof (b) keeps its pages opened by its own scratch market with `messaging_open` true inside its rolled-back block, as at stop 1; the removed plan assertion opened no gate.

GUARDS (messages): `scripts/conformance/messages-store.test.ts` with `scripts/conformance/messages-store.ts`, `scripts/conformance/pause-switches.test.ts` with `scripts/conformance/pause-switches.ts`, as the brief names them; this correction changes no writer.
GUARDS (pause_switches): `scripts/conformance/pause-switches.ts`; the proofs' parked row is unchanged.

After your stop-3 push I send the operator the links for files 3 and 4, read them back, and send the types patch with the second chat's ruling.

CHECKED (supervisor): ethio-staging read after the error (three marks, file 3 rolled back, file 4 absent, gate/db-reads.jsonl); the correction made by `r2-edit.py` on a worktree of 6e6617102: the file's sha256 931f2e00…, `bash scripts/check-migrations.sh` "Migration guard OK.", `tools/file-bodies.py` equal before and after.
CHECKED (cursor, base 6e6617102, head 6e6617102+edits): `touched tests only (S920): the changed tests and their folders' tests; readers and the full scripts set run at pr-gate and in CI;no test names a changed file;typecheck, format check and lint OK on the whole tree`
