RULING — cursor-bundle-8c-3c, stop 3: the reader's arrival between the draw and the effect is fixed at its cause (INC-1366), and the phone menu's allowlist line is keyed to DEC-511. Base: cursor/bundle-8c-3c aa8c80424

**MODEL — Claude Sonnet 5.5, in the SAME Cursor chat.**

Save this ruling as `docs/governance/briefs/cursor-bundle-8c-3c-ruling-3.md` (new), by scripted copy (sha256 in `expected.txt`). It REPLACES the addendum 3 I sent at 20:0x New York, which has the same file name. If that addendum was already saved, this file overwrites it.

PREVENTION (G70)
- Class (INC-1366): a hook that reads an on-demand module's readiness only at its first draw misses an arrival between that draw and its effect. `useFailureKind` (`src/components/shell/failure-reason.ts` lines 143 to 159) draws the provisional reading while `readerModule.ready()` is null. If the module arrives before the effect runs, the effect returns at line 146 without marking it. The notice then keeps the provisional reading, the server's words for a refusal, until something else redraws it. This is the app's own defect. Your helper `failureReasonOf` waits for the final reading, as ruling 1 asked, and so exposed it.
  - Repository: fixed here, with its red-first test. The census of the pattern, `rg -n "ready\(\) !== null\) return" src --glob "!*.test.*"`, finds one other line: `src/lib/supabase-door.ts` line 381. It sits in a storage-event listener, not a hook that draws, so it is not the class. Name it in §6.
  - Instructions, Cursor rules, Knowledge: not needed.
- Class (S853, mine): I gave Lovable L1 two `scripts/` changes that its role forbids, and its branch guard refused them (`scripts/ci/lovable-branch-guard.sh`, DEC-394). One of them is the allowlist line in decision 2.
  - Instructions: changed, in force now. Every Lovable ruling's simulated diff passes the branch guard before it is sent.
  - Repository: a check-go mode for Lovable tasks, in the next rules turn.

DECISIONS

1. Stop 3: your option 1. The fix lands here.
   - SCOPE gains `src/components/shell/failure-reason.ts` with its test file `src/components/shell/failure-reason.test.ts`, for this one change: the effect's early return marks the reader as arrived (`setArrived(true)`, then return). Nothing else in the file changes.
   - SIMULATED: on dev `c20e38de1`, with that change, `bunx vitest run src/components/shell`: every test passed. Your measurement under load: 0 failures in 80 runs, against 2 in 80 on the lane's tree.
   - Red first: a test in `src/components/shell/failure-reason.test.ts` (its id checked free) that draws with the module pending, lets the module arrive before the effect runs, and asserts the final reading. It fails on the base hook and passes with the fix.
   - RFT-4 is repeated alone under load as you measured, and its count goes in §5.
   - First download: the shell's chunk changes on every page. Name the growth chunk by chunk in §5. A page that enters the NEAR band gets its ceiling line in DEC-296's form from your own build, named in §10.

2. The phone menu's allowlist line: carried by this lane before 1 Dec (G71 (1): from 2026-12-01 00:00 UTC, `readAllowlist`, `scripts/conformance/kit.ts` line 122, fails it in every run, this lane's included).
   - SCOPE gains `scripts/conformance/submenu-allowlist.txt` (read by `scripts/conformance/submenu.test.ts`), for one change only. The end of line 2 changes from `each still serves phones | 2026-11-30` to `each still serves phones | DEC-511`.
   - The file's sha256: `1f1687271cd16fc1eed872cbcdb752342ecd7a51f0b33b300fac2d07d0dcae22` before (as on your branch), `88ef63128c53ef79401f7e11444664ba0dd6cb65d63e7a5c028e0bb9519f4ac1` after.
   - SIMULATED: on dev `6f184c0ea`, `bunx vitest run scripts/conformance/submenu.test.ts` passed every test.
   - Commit: `cursor-bundle-8c-3c: the phone menu's allowlist line keyed to DEC-511`.

3. The J3 fix (`197a4e437`) is accepted. Name it under §10.

4. THE STEPS from here:
   - Commit `cursor-bundle-8c-3c: a reading's reader arrives between draw and effect` and the allowlist commit.
   - Then STEP 6's checks on the final tree (`bun run checks`, each changed test file alone), check-go `--at` the commit STEP 0 began from, and the self-review.
   - Then ONE push, `gh pr ready`, CI on the last code commit, and the report.

RECORDS (§14), word for word, beside rulings 1 and 2:
- "INC-1366 — the failure notice could keep its provisional reading: `useFailureKind` (`src/components/shell/failure-reason.ts`) returned from its effect without marking the reader arrived when `@/lib/reader-failure` loaded between the first draw and the effect, so a refusal could show the server's words until another draw (found by Cursor 8c-3c's `failureReasonOf` through RFT-4 in CI's changed-tests-alone step, runs on `3b3642a68` and `197a4e437`; 3 failures in 112 local runs under load). Class: a hook reads an on-demand module's readiness only at its first draw (mechanism: `useFailureKind`, `loadOnce`). Fixed in Cursor 8c-3c (ruling 3, decision 1). Status: fixed when the lane merges."
- "DEC-511 (the supervisor's, G17, overridable; 28 Nov) — the submenu census's line for `src/components/shell/app-rail.tsx` (3) is keyed to this decision, not to a date: it lasts while D255 stands (phones keep today's menu). A dated line whose reason is a standing product decision expires with nobody owning it (S850). This lane carries the change because a Lovable branch may only remove an allowance (DEC-396)."

NUMBERS ASSIGNED (G66): INC-1366. DEC-511 was assigned on 28 Nov. S853 is the supervisor's own record.
