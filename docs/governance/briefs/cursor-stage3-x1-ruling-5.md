RULING — cursor-stage3-x1, stop 4: NCP-12 is Lovable's; fix PRR-4's cost; MSJ-3's cause is named by its rows: prove the language under the version the fallback reads. Base: cursor/stage3-x1 0b9a27b4a

**MODEL — Claude Sonnet 5.5, in the SAME Cursor chat that wrote stop 4.** First read this ruling whole; your stop 4 report stands as written. The operator is away: work through it to the one push, or to a STOP.

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage3-x1-ruling-5.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier A.

FLAGS: no-package-change, no-agents-change. New strings: none.

RULES NO CODE: this ruling names the behaviour of each change; every line is yours, to the task's laws (rule 30, rule 40, G74, G75).

PREVENTION. The class of this stop: a test whose cost grows with a shared list or catalogue, inside Testing Library's or vitest's fixed window (NCP-12, INC-1683; PRR-4, INC-1684). Repository: NCP-12's fix and a census that refuses a whole-page timed role query in the notice control page's tests land in a Lovable lane on dev (LNCP); PRR-4's fix is this lane's, below. Instructions and my gates: not needed beyond the record. Cursor rules: not needed (the red law already makes a new test's red a fix at its cause). Knowledge and AGENTS.md: not needed.

1. NCP-12 IS NOT YOURS. Its cause is measured (INC-1683): this lane's eight notice kinds grew the notice control page the test draws by about 70%, and its whole-page role queries pass Testing Library's one-second window under load. The fix and its census are in `src/features/admin-notices/` and go to Lovable (lane LNCP) on dev; the operator brings dev into this branch on GitHub once that lands, and you take it by `git merge --ff-only origin/cursor/stage3-x1` when the next ruling says so. Do not change `src/features/admin-notices/notice-control-page-states.test.tsx`. A red NCP-12 on your next push is named under Limits; it is no fix push.

2. PRR-4 (INC-1684, the law you added to `src/test/pool-reset-map.test.ts` in this lane) ran out of vitest's 5 s window on run 50640523490's Component tests job (5701 ms); on my copy of 0b9a27b4a it took 3916 ms and 5450 ms, and failed once in two runs. Measure where its time goes (the catalogue's read, the walk of the pipeline functions, or the planted cases), and remove that cost at its cause: one read shared by the file's tests, or a walk that reads only the functions it must. Keep every assertion and every planted case. A longer per-test timeout is allowed only if your measurement shows the cost is one read of the whole catalogue that cannot be shared; then the comment beside it names the measured time. PRR-4 then passes ten runs in a row on your machine, each under half its window; the times go in the report.

3. MSJ-3's CAUSE IS NAMED by the rows your push printed (run 50640523490, shard 7, INC-1685). On CI's lane-seeded backend the route's at-once judge has already run the first pass on the third message: that message's own `first` verdict reads `en` under the rules version `c7.f3.s3.a3.a76f89bb+c9d6bb044aa9`, while the scene proved the language under `e2e-judge+c9d6bb044aa9` alone (`proven`: the first false, the second true). `message_fallback` reads the newest verdict on the message itself first (`ORDER BY (o.id = v_msg.id) DESC`) and holds a message whose language is not proven under that verdict's version, as the contract says. On ethio-staging the third message had no verdict of its own, so the first message's `e2e-judge` verdict was read, and the test passed. Every other condition held in those rows: both people had written, the sender is three days old with a delivered message (trust 1 day, 1 message), no strike on either track.
   The fix is in MSJ-3's scene, before the fallback's call: the language is proven under the rules version the fallback will read, which the scene reads from the third message's own verdicts after the at-once judge (or, when it has none, the version of the verdict it would read), never typed; its assertions do not change. Not a retry and not a loop. If proving under that version needs a writer the scene does not already use, or the version cannot be read from the rows `msgFallbackReading` reads, STOP with what is missing.

4. Then: `bun run checks` whole on the final tree; MSJ-1 to MSJ-3 and the file `src/test/pool-reset-map.test.ts` by id, alone, retries 0; ONE push; the report while CI runs. If that push's CI is red in anything but NCP-12, the red law's one fix push, then STOP.

RED LAW: (1) `bun run checks` runs whole before every push, and its last line is in the report. (2) After a push whose CI is red you make at most one fix push; a second red push is a STOP with each failure's body, never a third push. (3) A test that existed at the base e0c44b777 is not edited, skipped, retried or given a longer wait to turn it green: a red in such a test is a STOP naming the test and its body, unless ruling 3, ruling 4 or this ruling names the edit. (4) A red whose cause is in a migration file is a STOP: you do not work around the database in a test or a helper. (5) No retry loop, no planted row and no raised timeout stands in for a cause you have not named from the run's own rows and log.

STOP REDS: a red whose failure body or server log touches a path this task changed is a STOP with its body; any other red is named under Limits and CI judges.

CI ON THE BASE: run 50640523490 (CI, pull_request, head 0b9a27b4a) ended failure: its gating browser failures are MSJ-3 alone (shard 7 on mobile-360 and the repeat lane); Component tests failed in PRR-4 alone (a timeout; every other component test passed); every other job passed, the staging preflight included.

OWED RUN: as ruling 3's OWED RUN, unchanged; and MSJ-1 to MSJ-3 whole, alone, retries 0, after point 3's fix.

GATE REACH: as ruling 3's: every gate the changed browser tests pass is opened by the test itself, as at the base: its own scratch market with `messaging_open` true and its own policy code; no real dial and no market's switch changes.

SEEDED GATES: unchanged; every market's `messaging_open` stays off.

GUARDS (messages): `scripts/conformance/messages-store.ts` with `scripts/conformance/messages-store.test.ts`, `scripts/conformance/messages-ladder.ts`.
CALLERS: `judgedPersonTables` and `readCatalogue` (`scripts/doors/catalogue.ts`, cited only) are read by `src/test/pool-reset-map.test.ts`; `msgFallbackReading` by `e2e/messages-judge.spec.ts`.
READERS src/test/pool-reset-map.test.ts: vitest runs it; `scripts/conformance/schema-template.ts` (cited only) names it in a comment as the home of the pool-reset census's definition of a person column, which the PRR-4 fix does not change; `scripts/conformance/wired.test.ts` (cited only) names its caller.
READERS src/features/admin-notices/notice-control-page-states.test.tsx: vitest alone (cited only; this ruling changes it not at all).
CENSUS RUN: the base's own run 50640523490, as above.
CHECKED (supervisor): the branch's e2e-last-failure.md for run 50640523490 (MSJ-3's rows read whole: messages, jobs, verdicts, proven, trust dials, the sender's age, standing, runs) against `message_fallback`'s body in file 11be9a40; run 50640523490's Component tests log (`× PRR-4 … 5701ms`, `Test timed out in 5000ms`, the job's one failure); PRR-4 timed twice on my worktree of 0b9a27b4a (3916 ms passed, 5450 ms failed); NCP-12's cause measured on my worktrees of e0c44b777 and 0b9a27b4a (the page's elements counted by `document.querySelectorAll("*").length` in a scratch edit, undone, about 70% more at the head; one whole-page role query about 94 ms at the base, about 143 ms at the head).
