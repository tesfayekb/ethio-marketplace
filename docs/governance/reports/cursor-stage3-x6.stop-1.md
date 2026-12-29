STOP — cursor-stage3-x6 STEP 5: HM-3 red in lane 1, the second red push
DONE: STEPS 0 to 5; the report is pushed (docs/governance/reports/cursor-stage3-x6.report.md)
LEFT: every check green on the pull request
CI:
# CI Status (auto-generated — do not edit by hand)
- Commit: `3f8ad856a6a238830d5a4f2ab35bd38bdd7517d0` (short `3f8ad85`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-29T16:26:15Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52556192123
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-670cc21ccbdf… (1 read: 52546907082 not green)
FILES:
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x6.md
docs/governance/reports/cursor-stage3-x6.report.md
docs/governance/reports/cursor-stage3-x6.stop-1.md
roadmap.md
scripts/conformance/ai-task-versions.txt
scripts/conformance/desk-writer.test.ts
scripts/conformance/desk-writer.ts
src/server/ai/tasks.ts
src/server/desk/desk-tasks.ts
src/server/desk/writer-sources.test.ts
src/server/desk/writer-sources.ts
src/server/desk/writer.test.ts
src/server/desk/writer.ts
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on c3a7f09 · tree df75ab777312f5b092d4673f48628f3da0d87b26

The code tree is the one reviewed; the two MINOR are those the report names.

THE RULE. Rule 00, THE RED LAW (2): "After a push whose CI is red you make at most one fix push; a second red push is a STOP with each failure's body, never a third push". The first red push was run 52546907082 on `1959aa35d`: HM-3 in attempt 1, HM-2 in attempt 2, which the operator started in GitHub. Their bodies are in the report's section 11. The second was the report's own push, which named that red under Limits by the brief's TOLERANCES and changed no code.

THE RED. Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52556192123. Commit: `2a71eb9bf0cb5e11171065eafc3992498e81b09a` (the merge of `3f8ad856a` into `8b26a2b10`). `gh pr checks 289`: 44 pass, 2 fail (`E2E lanes / Lane 1 on temporary Supabase` and the merged `E2E (Playwright, ethio-staging)`), 2 skipping. Passed: 3430 · Skipped: 478 · Failed: 1; Flaky (passed on retry, DEC-030, non-gating): 0.

`shell.spec.ts › HM-3 the strip mirrors the menu's level; its back item returns it one level up`, `mobile-360`, shard 1:

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   0
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   0

  4291 |     const { back: backBox, strip: stripBox } = await layoutBoxes({ back, strip });
  4292 |     expect(backBox.y - stripBox.y).toBeLessThanOrEqual(1);
> 4293 |     if (dir === "rtl") expect(stripBox.x).toBeGreaterThan(300);
       |                                           ^
  4294 |     else expect(stripBox.x).toBeLessThanOrEqual(1);
  4295 |     // The menu shows the same level.
  4296 |     let menu = await openRailScope(page);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:4293:43
```

Outside this task: `rg "desk/writer|desk-tasks|writer-sources|ai/tasks|desk_write|desk-writer|case-minute"` over the failed log (4920 lines) finds only `LANE_WEIGHTS` lines; `e2e-last-failure.md` names only `desk-writer.spec.ts`, 8 tests in shard 8, none failed. Shard 1 has no `[ssr-error]` and no `[client-error]` line. The census: "79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted."; the four are the `screening-start … refused transport` forms.

THE LIKELY CAUSE, read in the code and not proven by a run. The report (finding 3) left untraced why the known race INC-1118 grew frequent on 29 December. The chain found since:

1. HM-2 and HM-3 open `/c/phones-tablets` and write `dir="rtl"` on the root element after hydration (`e2e/shell.spec.ts:4252`, `:4280`).
2. Since pull request #288 (L5K, `dd9e172ad`, 29 December) every category list mounts `CompareOnListPlace` (`src/components/marketplace/feed-find-bar.tsx:82`, `:112`).
3. After the page is drawn it loads its module and then asks for the `member` strings layer (`src/features/compare/compare-place.tsx:17-29`). Before #288 that bar asked for the layer only on an approach or with a find in the address (`feed-find-bar.tsx:71-72`).
4. A layer asked for runs the provider's loader again (`src/i18n/provider.tsx:791`), which sets new `messages` and `englishMessages` (`:698`, `:701`, `:712`).
5. Those are dependencies of the effect (`:825`) that writes `document.documentElement.dir` (`:800`), so the test's `rtl` becomes `ltr` again.

The flake ledger agrees in time: after one HM-3 line on 13 November, the next lines are both tests in run 52525579741, the run that proved #288. On this branch one of the two failed in each of three attempts.

`e2e/shell.spec.ts`, `src/i18n/provider.tsx` and `src/features/compare/` are outside SCOPE. Nothing was changed for this red and no `gh run rerun` was made. `origin/dev` is still `8b26a2b10`.

QUESTION. How should this lane end: may it widen to `e2e/shell.spec.ts` (or to the provider's effect) and by which fix, or does it wait for a fix on `dev` and then take it?
