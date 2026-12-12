RULING — cursor-stage2-b12, stop 2: option A for INC-1587, the sibling chained, then finish. Base: cursor/stage2-b12 747d13562

**MODEL — the same chat (DEC-628 E): go on in it.**

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage2-b12-ruling-2.md` (new; scripted copy, saved bare). FLAGS (the task's, unchanged): no-package-change, no-agents-change, no-new-string.

DECISIONS ONLY (DEC-628 A): I answer with decisions and the exact text below; you build, run the brief's gate, and CI judges the one push.

CI: run 49033166517 of the stop-2 push (747d13562) completed success (gate/job-read.py).

1. INC-1587 — option A. Land neither half here. Your report's Records section carries this line word for word:
   - "INC-1587 OPEN (cursor-stage2-b12 stop 2; owner: the next Cursor tests-and-CI lane). Cause: `e2e/failure-crawl-admin-system.spec.ts` grew to one 745 s group on mobile-360 (15 tests over the pages of `e2e/helpers/crawl-pages.ts` area admin-system), above LWM-11's 653 s ceiling, so one lane's wall time is at least 745 s whatever the plan does; and the committed fallback `scripts/ci/lane-weights.json` lacks 13 spec files, which CF-LANES-2 costs at the median file and cannot see. Fix: split that crawl spec by area (cursor-bundle-c6 part C's form), then re-weigh by `scripts/ci/lane-weights.ts` from a green all-lanes run. Prevention: LWM-12 in `scripts/ci/lane-weights.test.ts` (the files the committed weights do not hold, costed by tests × `medianCost`, at most SPREAD_LIMIT of one lane's mean seconds), landed with the re-weigh."

2. Your K2 sibling is the same class as INC-1588's chain, so it is fixed here (card P1): in the afterEach at `e2e/ad-translation-counts.spec.ts:81`, `reapTargets(languages)` goes in a `finally` after `reapScreening(reap)`, exactly as lines 90 to 96 of `e2e/ad-translation-jobs.spec.ts` now do. Run PLT-3 and PLT-7 alone again and paste their count lines.

3. INC-1588's prevention is accepted as you decided it. Your Records section carries: "INC-1588 FIXED (cursor-stage2-b12): the three siblings and the afterEach chain in both ad translation specs. Its prevention, a census of code-shaped literals in `e2e/` specs with a dated allowlist, is owned by the next Cursor tests-and-CI lane."

4. The ruling's sha256 you saved, fd4e1a2badf76a8717553192c2123e499f9682b6626a5908257ba7f4d4ecb196, is the one I sent. No departure is needed for it.

OWED RUN: this ruling changes no helper under `e2e/helpers/`; item 2 changes one spec file, run as item 2 says.

SEEDED GATES: none — item 2 reads no dial or switch; ruling 1's seeded gates stand.

5. THEN step 6's gate on the final tree, the self-review, `gh pr ready 210`, the one push, `gh pr checks`, and step 7's report.

CHECKED (cursor, base 747d13562): the stop-2 report `docs/governance/reports/cursor-stage2-b12.stop-2.md` read whole at 747d13562; lines 78 to 86 of `e2e/ad-translation-counts.spec.ts` and lines 90 to 96 of `e2e/ad-translation-jobs.spec.ts` at 747d13562; run 49033166517 read by gate/job-read.py. Not run: the tests and the gate, by DEC-628 A (your gate and CI judge the one push).
