RULING — cursor-bundle-c2a, stop 4: no re-run; the run your stop report's push started is the second reading. Base: cursor/bundle-c2a 02e99c16d

**MODEL — Claude Sonnet 5.5, in the SAME Cursor chat.**

Stem: `cursor-bundle-c2a-ruling-4`, saved as `docs/governance/briefs/cursor-bundle-c2a-ruling-4.md` (new) by scripted copy; `expected.txt` in the folder holds its sum. It answers `docs/governance/reports/cursor-bundle-c2a.stop-4.md`. The brief and rulings 1 to 3 stand.

1. NOT INFRASTRUCTURE, AND NOT THIS LANE: a timing margin dev already has. UFA-71 alone on an idle machine takes 2.5 to 2.8 s at `e44c5b7ef` and 2.6 to 2.7 s at dev's `f450a9ed0` (vitest's verbose line, two runs each), over half of vitest's 5 s default. In dev's own green run `46251683127` its file took 5,697 ms. This lane's changes under `src/` touch neither `src/features/admin-monetisation/` nor anything UFA-71 draws. INC-1394 records it; its fix is not this lane's.

2. NO RE-RUN. Your stop report's push (`02e99c16d`) started run `46269172825` with every job, because no green run has proven this code tree ("Lanes: ran — no proven code tree"). Its code is `e44c5b7ef`'s, so its Component tests job is the second reading. Do not run `gh run rerun`.

3. WHEN RUN `46269172825` COMPLETES, read it (`gh pr checks`, or the branch's `ci-status.md` with the two-step check against `02e99c16d`):
   - every job green: `§11` of your report carries that run's first six lines, and `§11` and `§12` name run `46267383259`'s one red as INC-1394. Commit the report alone (`cursor-bundle-c2a: report for ruling 4`), push it, then add the "Every check green" comment. That push carries records only, and the tree is then proven, so it runs no lane;
   - UFA-71 red again and nothing else: stop 5 with its failure lines; change nothing;
   - any other red: stop 5 with its classification.

4. The report's `§14` gains INC-1394's text, word for word:

- "INC-1394 (the supervisor's record) — UFA-71 (product prices: paging, search and the Columns panel on a two-page price table) takes about 2.6 s alone and about 5 s in CI's full run, at vitest's 5 s default, and timed out once in run 46267383259 on Cursor bundle C2a, whose diff does not touch it (read: src/features/admin-monetisation/monetisation-page-states.test.tsx:160). Class: a component test with no time budget of its own near the default timeout (mechanism: none yet). Owner: Lovable L5 for the test; lane C3's test-and-CI part for a duration census in CI."

RULES NO CODE: this ruling changes no file but the report and saves itself.

CHECKED (cursor, base 02e99c16d): `read run 46267383259: Component tests the only failure, UFA-71 Test timed out in 5000ms, every other job in its status file green (37 success) but Promote, skipped; UFA-71 alone 2761 ms and 2536 ms at e44c5b7ef, 2680 ms and 2639 ms at f450a9ed0; run 46251683127 (dev f450a9ed0) monetisation-page-states.test.tsx 5697 ms; git diff --name-only f450a9ed0 e44c5b7ef -- src names no admin-monetisation path; run 46269172825 on 02e99c16d runs every job, Component tests in progress at 13:50 UTC`
