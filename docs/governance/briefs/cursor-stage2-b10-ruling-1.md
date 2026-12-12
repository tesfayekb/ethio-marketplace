RULING — cursor-stage2-b10, stop 1: the five files read, accepted and applied on ethio-staging; the eight questions answered; the fourteen departures accepted; the client types patch; continue with STEP 4. Base: cursor/stage2-b10 bd690ce5d

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat (the second chat of this task, DEC-387's split).** It first reads the brief `docs/governance/briefs/cursor-stage2-b10.md`, the stop report `docs/governance/reports/cursor-stage2-b10.stop-1.md` and this ruling, then works from STEP 4.

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage2-b10-ruling-1.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). The same folder holds `cursor-stage2-b10-types.patch` (sha256 826a740694377e397fea9a6a857bc09110635fc8fa76d75a1a0f95fab5fc976d), STEP 4's types patch, applied by `git apply` from the folder and never committed as a file. Tier A.

FLAGS (the lane's, unchanged).

1. READ, ACCEPTED AND APPLIED. Stop 1 is read whole. The five files (each at the sha256 your report states and your branch holds) were read before any apply: each pre-check; every statement outside the proofs (the seven tables and their closing, `notify_emit`, the four trigger functions and their triggers, `notices_staff_scope` and the four doors, the prune and its job); the grants; every proof's writes (scratch rows, scratch roles, scratch markets XZ and XY, inside the sentinel rollback). Every function is new: no existing body changed, so no body diff was needed. No correction: no sixth file, no further migration stop. The marks stand.
- The five files are on ethio-staging (applied whole by the operator's paste, in file order, 12 Dec) and read back (execute_sql, read only, 12 Dec): each of the five marks 20261212030000 to 20261212030400 by its own value; every body by `md5(replace(prosrc, chr(13), ''))`, each equal to your table (`notice_facts_ok` 5e9884ebfa4efc458b5719b1befc4ddd, `notify_emit` 4df67ca5361928a94f1e543311ef5421, `notify_listing_decision` f4b0cf0355c68ec473a3cf1d49a4056e, `notify_appeal_result` 1424c61e8f4f2ff31499f1d1c034f9b6, `notify_job_failed` 82a134577201237e589487e522d5ec34, `notify_screening_setting` d9f2defa8a438c39b0858795aa46e6de, `notices_staff_scope` 8ab430c5c9aad0bf3ebd9e7ac9413075, `my_notices` b0babd6647343837f40afaa5163c1652, `my_notices_unseen` fc66b68a44d94e05515eb887991e842e, `my_notices_seen` 2a3b983a2e6485b5e2240a09cace9d64, `admin_screening_notices` dffb859d1ecbc34d7b515daedd61be66, `notices_prune` 7b26069f0f7786d3f8eb55dfbbb1d271); anon executes none of the twelve; authenticated executes the four doors alone; the eight tables with row security on and no browser read; eight events, the channel `email` off, eight pairings, eight setting actions; `notices`, `notice_outbox` and `notice_seen` empty; the dial `notice_seen` 300 in 3600; the four triggers; the job `notices-prune` with its daily line; the scratch codes XZ and XY absent.
- So the staging preflight of your final push is green, and the browser tests that need the doors run against them.

2. YOUR QUESTION 1 (policies): keep the four deny policies. Rule 30's born-closed form governs; the brief's "no policy" meant no permissive one.

3. YOUR QUESTION 2 (pooled accounts): keep the three EXEMPT lines. NTC uses scratch users; the 180-day prune bounds what a pooled account keeps; the member cap of 20 an hour does not reach a test that asserts on its own scratch user.

4. YOUR QUESTION 3 (the marks): keep 20261212030000 to 20261212030400. They are applied and read back.

5. YOUR QUESTION 4 (scratch markets' staff notices): the prune is not enough on staging, where every global holder's staff list fills with test notices. The reaper's line for `notices` by `country_code` joins the scratch-market reaper in task b12 as INC-1589 (assigned here; its text in your report's Records as: "INC-1589 — a scratch market's staff notices (`notices.country_code`, no person) are not removed by `removeScratchMarketRows` and stay until the 180-day prune. Class: test residue; mechanism: the scratch-market reaper. Owner: cursor-stage2-b12."). Nothing in this lane.

6. YOUR QUESTION 5 (staff recipients): Departure 2 accepted. The candidates are those the core's two grant paths can admit, and the core judges each; the recipients equal the contract's. The literal `'super_admin'` is the repository's existing form (`is_super_admin`); no new mechanism for it in this lane.

7. YOUR QUESTION 6 (a NULL country): as written. A changed screening setting reaches holders with a global grant only; the notice screens (lane LS2H, part 2) are built on that.

8. YOUR QUESTION 7 (a holder with no verified factor): nothing to add here; the door shell's step-up answer is the screen's to show (LS2H part 2).

9. YOUR QUESTION 8 (the register's owner column): keep `none`, by the register's own definition of the column.

10. DEPARTURES 1 TO 14: all accepted as named.

11. STEP 4, THE TYPES PATCH FIRST. `cursor-stage2-b10-types.patch` is built by script from this lane's `src/integrations/supabase/types.ts` at bd690ce5d and the types generated from ethio-staging after the apply: the eight tables and eight functions this task adds (`notice_audit_actions`, `notice_channels`, `notice_event_channels`, `notice_events`, `notice_outbox`, `notice_seen`, `notices`, `notices_prune_runs`; `admin_screening_notices`, `my_notices`, `my_notices_seen`, `my_notices_unseen`, `notice_facts_ok`, `notices_prune`, `notices_staff_scope`, `notify_emit`), every other line of the file byte for byte. The same script, run against ethio-prod (which holds the base's state), changes nothing: the proof that it reproduces every entry. `git apply` it from the folder in its own commit; the two censuses that read the file, `scripts/conformance/executor-hooks.test.ts` and `scripts/conformance/type-casts.test.ts`, pass on the patched tree (my run below). Then STEPS 5 to 7 unchanged: the spec with NTC-1 to NTC-10, its area line, the four `grant-without-caller` lines leaving `scripts/doors/check-doors-allowlist.txt` in the same commit as the spec, whose NTC tests call the four doors, and the owed runs.

GUARDS (notices): `scripts/conformance/notice-events.ts` (CF-NTC-1: only `notify_emit` writes the table; the spec writes none but through the triggers) and `scripts/conformance/e2e-helpers.test.ts` (it names `legal_notices`, another table; read, it judges nothing of this one).
GUARDS (notice_outbox): `scripts/conformance/notice-events.ts` (CF-NTC-1: only `notify_emit` writes it; no test of this lane writes it).

LAYOUT READS: none — this lane changes no component a page draws; the new doors are drawn by no screen until LS2H part 2.
GATE REACH: as the brief's — the switch `auto_decide.listing` is opened by NTC-2 to NTC-4 in their own scratch market; the enabled channel is not reachable in a browser lane and the file proofs on a scratch channel hold it; the staff reader's `screening:view` is opened by a scratch role whose tests call the door by rpc and open no admin page, so the area's gate (src/routes/admin.tsx :94 `ADMIN_PANEL_PERMISSION`) is not needed.
SEEDED GATES: as the brief's — NTC-2 to NTC-4 open `auto_decide.listing` in their own scratch market through the helper the brief names; the channel `email` stays off and no test turns it on.

RECORDS: this ruling assigns INC-1589 (point 5).

CHECKED: at cursor/stage2-b10 bd690ce5d, fetched fresh; the five files read whole; ethio-staging read back by execute_sql after the operator's apply; run 48919884236 (the stop's push) read job by job: the staging preflight alone; the types patch built by tools/types-norm.py and tools/types-patch.py (against ethio-prod: `types-patch: 0 entries changed`; against ethio-staging: `types-patch: 16 entries changed`, each this task's own); `git apply` of the types patch on a fresh worktree of bd690ce5d, the file it leaves equal to the generated one (cmp).
CHECKED (cursor, base bd690ce5d, head bd690ce5d+edits): `592 test files run, Tests  4497 passed (4497);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 1 changed files, no ERROR)`
