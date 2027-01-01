RULING — cursor-stage3-set1, stop 2: no re-run; the guard's test reads the tree once, then one push and the pull request ready again. Base: cursor/stage3-set1 538bafce8

**MODEL — the same Cursor chat goes on**, on the Sonnet model it runs on. Save this ruling byte for byte as `docs/governance/briefs/cursor-stage3-set1-ruling-2.md` (new; scripted copy, saved bare; its sha256 is in the operator's line and in `expected.txt` in the package folder). Tier A.

FLAGS: no-package-change, no-agents-change.

DECISIONS ONLY (DEC-628 A): this ruling carries no edit of the supervisor's; every change it names is yours to write and prove.

EVERY MARKET (DEC-726): read against Kenya. The change is to one test file of the migration guard; nothing names a country, a language or a currency.
MARKET WORDS: 0 line(s) read (this ruling adds no word a person sees).

PREVENTION. Class: a guard's test whose cost grows with every migration, judged on a slow runner. The repository: changed by point 1 (the test file reads the tree once, so the cost that grows is paid once in that file). The deeper change, one read of the migration files shared by the readers of `scripts/conformance/migration-reader.ts` (cited only), is filed as INC-1799 for the tests and CI lane, and is not built here. The supervisor's instructions, the Cursor rules, Knowledge and AGENTS.md: not needed; the step "Slow component tests" did its work.

1. THE RED OF RUN 53123867829 IS ANSWERED BY A FIX, NOT BY A RE-RUN. Your table is accepted: the runner was slow, and the six files cost MGR-17 about what you measured. In `scripts/conformance/migration-guards.test.ts`, the reads of the repository's own tree are made once for the file: `lastDeclarations(process.cwd())`, `listingUpdateTriggers(process.cwd())` and `adChildTables(process.cwd())` are each read once, lazily, into a constant of the file, and every test of the file that makes one of these calls with `process.cwd()` uses the constant: MGR-17's two expectations, and the tests that make the two other calls. Nothing else changes: no expectation, no input, no test id, no timeout, no allowance for the slow-test step, and no line of `scripts/conformance/migration-guards.ts` or of the reader. A test that changes what a read returned keeps its own read, and Departures names it. The report states MGR-17's time and the file's time before and after, from a run of the file alone on your machine.

2. THEN: the checks your rules ask for a changed test file, ONE push, and the pull request marked ready as rule 00 has it, which starts the run that judges. A second red on that run is a STOP with its body; a red of the same step on a runner as slow as the last one is named with the run's whole-suite time beside the base's.

3. YOUR FINDING AND YOUR NOTES: filed by the supervisor, none built here. INC-1798: a code's severity is read in the writer's home market by the ladder and in the message's market by the message's stop (read on both databases on 1 January: every real severe code is severe for every market; the only rows scoped to a market are the scratch rows of your two left-over test markets on ethio-staging). INC-1799: this guard's cost grows with every migration. The two scratch markets a failed run of yours left on ethio-staging are the harness's to remove on a later run; the supervisor reads that they are gone at the verification. Name the three under Limits by what they are.

4. `dev` MOVED (pull request 306): you merge, rebase or pull nothing (rule 00); the supervisor makes the trial merge at the verification.

5. THE FINAL REPORT is brought level: its CI section, with this ruling and your second report listed in it; the second report's own file is left as you wrote it.

PERMISSIONS: none added, removed or renamed (PV-1, PL2 and the e2e i18n-coverage read no change).

THE OPERATOR'S TIME: hands one paste of this ruling's block into the same Cursor chat, about 1 minute, then one paste of the final report and one run of Apply migrations on ethio-prod; wait none; again never

CHECKED (cursor, base a7680c80b, head 538bafce8): no file of this ruling is the supervisor's (DEC-628 A). Read at 538bafce8: `scripts/conformance/migration-guards.test.ts` lines 217 to 244 (MGR-17 reads the tree's declarations and the ad's triggers twice and the child tables once) and its three other reads of the tree; the cost measured on a worktree of b47507712 by a script that times each call once: the three reads take nearly all of it and the two calls of the guard's judge almost none. Run 53123867829 read by the supervisor's job reader: one job not green, Component tests, in its step "Slow component tests". `check-go.ts --at 538bafce8`: no finding.
