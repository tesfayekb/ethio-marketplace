CURSOR BUNDLE C9 — the permission register and its census join the door judge with today's findings as their expected list, and the local browser-test run hands its keys to its children by environment. Base: dev eb259e08f

Stem: `cursor-bundle-c9` (brief `docs/governance/briefs/cursor-bundle-c9.md` (new); report `docs/governance/reports/cursor-bundle-c9.report.md` (new)). Tier A (permission tooling; a secret's handling). FLAGS: no-migration, no-package-change, no-new-string, no-agents-change. No dependency moves: the one edit of `package.json` is inside its `scripts` block. NO PLANNING STOP (card A5). NO MIGRATION STOP.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

DEV MOVES ONCE BEFORE YOU START: the operator merges C8 (pull request #154: `bun.lock`, one line of `docs/features/dependency-audit.md`, C8's brief and reports, roadmap line 3). None of it is in this lane's scope; start from `origin/dev` as it then stands and name the difference in the report, no stop.

THE ORDER: the operator, 30 Nov 18:11 and 18:26 (the permission standard, DEC-538) and 20:25 (Cursor works beside Lovable on what only Cursor may change). Lovable's PL1 makes the screens and their tests name the door; this lane builds the judge of the standard. PC1 (the doors' move, one migration stop) follows both merges and empties this lane's expected list. A finding made while the lane runs goes to §13, never into the lane, unless it is a security hole, a data loss or a block on the lane in flight (DEC-510).

BESIDE PL1 (DEC-346's two-lane rule): Lovable's PL1 changes `src/**` and, under `scripts/`, only `scripts/conformance/door-permissions.ts` and `scripts/conformance/package-price.ts`, their tests (`scripts/conformance/door-permissions.test.ts`, `scripts/conformance/package-price.test.ts`), and `scripts/conformance/door-permissions-allowlist.txt`. This lane changes none of them. A file this lane needs from that list is a STOP naming it.

PREVENTION (G70): Part A ends in a census that fails a secret written into a command's arguments; Part B is itself the guard of DEC-538, each kind planted in the judge's self-test.

PART A. A KEY REACHES A CHILD PROCESS BY ENVIRONMENT ONLY (INC-1423)
CONCERN: a secret a local run needs is never part of any process's command line, and the executor's shell refuses the commands that print another process's environment.
MECHANISM: the local run's script `e2e:local` (`package.json:24`), which writes each backend key as `NAME=$VALUE` before its two commands; the executor's command hook `.cursor/hooks/refuse-env-print.ts` with its forms (`.cursor/hooks/env-forms.ts`), judged by `scripts/conformance/env-print-hook.test.ts`.
COVERED HERE: (1) the census names every place a secret-named variable (a name ending in KEY, TOKEN, SECRET or PASSWORD) is expanded into a command's arguments: every script of `package.json`, every shell file under `scripts/`, every `run:` block of `.github/workflows/`. (2) The local run is started by a launcher (a new file under `scripts/`, its name yours) that builds its children's environment in its own process and writes no value into an argument; `e2e:local` and every script that shares its form call it; what a person types (`bun run e2e:local -- <spec> --grep <id>`) and everything the run sets today (the stand-in flags, the worker and shard defaults, the three guards before the build) stay exactly as they are. (3) The hook refuses the forms that print a process's environment (for one: a process listing asked for its environment); the census reads which forms it already refuses and adds what is missing, each planted in its test. (4) INC-1425: in C8 the hook refused a line that held a frozen install with a redirect and a pipe inside a `;` list (the line is quoted word for word in C8's report, §10, on dev once pull request #154 is merged), though a frozen install adds, removes and updates nothing. Plant that line in the hook's test, name the rule that fired, and make a frozen install pass in every such position while an install that names a package, an add, a remove and an update stay refused.
CONFORMANCE GUARD: a census `scripts/conformance/secret-args.ts` (new) with `scripts/conformance/secret-args.test.ts` (new), through `scripts/conformance/kit.ts`: no script of `package.json`, no shell file under `scripts/` and no workflow `run:` block expands a secret-named variable into a command's arguments; proven on a planted script; its caller named in `scripts/conformance/wired.test.ts`. The hook's new forms in `scripts/conformance/env-print-hook.test.ts`.
EXCEPTIONS: none expected; a place the census finds that cannot move is a STOP naming it.

PART B. THE PERMISSION REGISTER AND ITS CENSUS (DEC-538, INC-1424)
CONCERN: a staff door's write asks a permission of the resource that owns the table; a staff read asks `view` of the resource whose rows it answers; a door's name and its permission say the same act; every exception is a line with its reason, and a line nothing needs fails.
MECHANISM: the door judge. `calleeReach` (`scripts/doors/judge.ts:223`) already walks every function a body names and every trigger on a table it writes; `staticRows` (`scripts/doors/rows.ts:53`) gives each function's last declaration; `parseManifest` (`scripts/doors/manifest.ts:263`) each door's class and permission; `tableCreatesOf` (`scripts/conformance/migration-reader.ts:388`) the tables; `seededVocabulary` (`scripts/conformance/perm-vocabulary.ts:95`) the resources. The house form of a register beside the manifest is `scripts/doors/staff-rules.txt`, judged by `scripts/doors/staff-rules.ts` through `scripts/doors/check-doors.ts`, its allowances in `scripts/doors/check-doors-allowlist.txt`.
COVERED HERE:
(1) THE REGISTER: `scripts/doors/permission-register.txt` (new), the supervisor's exact text — the package's file `permission-register.txt`, copied by script, its sha256 equal to the package's `expected.txt`. One line per table of schema public (`table | owner | note`; the owner a resource, `shared`, or `none`), then its exception lines (`effect`, `reader`, `reference`, `also`, `verb`), each with its reason.
(2) ONE WALK: the chain walk inside `calleeReach` becomes the one walk the refusal reader and the new readers share (the functions a body names, the triggers on the tables it writes, to any depth); no second copy of its patterns anywhere. `calleeReach`'s own answers do not change (its tests prove it).
(3) THE JUDGE: `scripts/doors/permission-register.ts` (new) reads the register and gives findings of new kinds joined to `FINDING_KINDS` (`scripts/doors/judge.ts:90`), run by `scripts/doors/check-doors.ts` in its static mode on every push. The kinds, by what each finds (their names are yours, in the judge's own style):
   - a table on no register line; a register line for no table; an owner that is no resource (nor `shared`, nor `none`);
   - a staff door (class `staff` or `staff-reader`) whose chain writes a table its permission's resource does not own, with no `effect` line for that door and table (`shared` tables are every door's);
   - a staff reader that asks an action other than `view`, with no `reader` line;
   - a staff reader whose name says another resource's rows (the first subject word in its name decides; the word list is the prototype's `WORDS`, kept in the register's own module), with no `reference` line; a `reference` line whose door no longer asks the permission the line names;
   - a function on a staff door's chain that asks a further permission (a literal `has_permission…` or `require_step_up_if_needed` call) on no `also` line of that door, permission and kind;
   - a door named delete, create, upsert or import whose action is another (the prototype's `VERBS`), with no `verb` line;
   - a register line nothing needs (stale);
   - a body on a staff door's chain whose writes cannot be read (dynamic SQL).
(4) THE EXPECTED LIST: this lane moves no door, so today's findings stand as allowance lines in `scripts/doors/check-doors-allowlist.txt`, in its own grammar, each `until INC-1424`; PC1, a Cursor lane, empties them (no Lovable lane removes one, so the rule of `scripts/ci/lovable-branch-guard.sh` that lets a Lovable branch remove a line of this file is not relied on). The package's `prototype-findings.txt` is the supervisor's list, made by the package's two prototype files on production's own definitions. Compare yours with it line by line and paste the difference in the report; say for each differing line why (your reader reads more or less; a declaration differs). A difference you cannot explain is a STOP with both lists.
(5) THE PLANTS: each new kind planted in the judge's self-test (`scripts/doors/check-doors.test.ts`, DEC-334), test ids grep-checked free.
(6) THE DOCS: the doors' feature doc gains the register's paragraph; the register row's text for `docs/governance/mechanisms.md` goes in §14 Records.
The two prototype files (`prototype-analyze.py`, `prototype-census.py`) are the specification of each rule, written against a local copy of production; they are read, never committed.
CONFORMANCE GUARD: `scripts/doors/check-doors.test.ts` (each kind's plant), `scripts/conformance/wired.test.ts` (the register's judge named with its caller).
EXCEPTIONS: the expected list's lines, each `until INC-1424`.

FIVE LENSES — security: a borrowed permission can no longer land unseen; no key in a command line. Performance: the census reads the rows the judge already holds; no page changes. Failure modes: an unreadable body is a finding, never a silent pass. Consistency: one walk, one register, one allowlist grammar. Future growth: a new table, door or resource is one register line.

SCOPE, by area (the census narrows it to files; each source file's own tests included): Part A: `package.json` (its `scripts` block only), the launcher and its test under `scripts/`, `scripts/conformance/secret-args.ts` and `scripts/conformance/secret-args.test.ts` (new), `.cursor/hooks/**` with `scripts/conformance/env-print-hook.test.ts`, `scripts/conformance/wired.test.ts`, `docs/features/e2e-harness.md`. Part B: `scripts/doors/**`, `scripts/conformance/wired.test.ts`, the doors' feature doc under `docs/features/`. Mechanical edits a standing guard demands of this turn's own change are in scope wherever they fall, byte for byte, named under Departures — except a file on PL1's list, which is a STOP.

THE TURN, IN THIS ORDER
STEP 0 — on the lane: fetch, `git switch -c cursor/bundle-c9 origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c9.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-bundle-c9.md (the permission register and its census; keys by environment). Previous: ` + the line as it stands after C8. Commit `cursor-bundle-c9: task saved`.
STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — every file each part changes, with the tests that read it.
<!-- CENSUS-ITEM: definition -->
- definition — Part A every place a secret-named variable is expanded into a command's arguments, and every form the hook refuses today; Part B every staff door with the tables its chain writes and the permissions its chain asks, and every table of schema public.
<!-- CENSUS-ITEM: tests -->
- tests — the tests that read each changed file, each marked affected | not affected.
<!-- CENSUS-ITEM: lists -->
- lists — `scripts/doors/check-doors-allowlist.txt` (read by `scripts/doors/check-doors.ts`; it gains the expected list); `scripts/conformance/wired.test.ts`; `scripts/route-budgets.mjs` (read by `scripts/check-bundle-size.mjs`; not expected to move).
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — every reader of the script `e2e:local` by name across src/, e2e/ and scripts/ and the workflows (the rules, the docs, the selector `scripts/e2e-select.ts`), each resolved to a line and to what it reads after the turn.
<!-- CENSUS-ITEM: second-readers -->
- second-readers — every caller of `calleeReach` and every reader of `FINDING_KINDS`.
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — not applicable: no app file changes.
<!-- CENSUS-ITEM: environments -->
- environments — the local run against ethio-staging (both projects, the named ids), CI's lanes (say with the workflow's line how they start the browser tests), the judge's static mode and its self-test.
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — the hook and its forms, the conformance kit, the door judge, the manifest, the migration reader, the vocabulary reader, the allowlist grammar.
<!-- CENSUS-ITEM: first-download -->
- first-download — not applicable: no app file changes; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
<!-- CENSUS-ITEM: premises -->
- premises — every premise above you find wrong.
  - SOURCE: `package.json:24` read by the supervisor at the base (the keys written as `NAME=$VALUE`).
  - OPEN: which process's command line held a key during C7's run. Reproduce with a probe that prints only a count of matches, never a value; if no command line holds one, say what did.
  - SOURCE: the supervisor's prototype on production's definitions (`prototype-findings.txt`).
  - OPEN: whether the static rows' last declarations give the same findings as production's.
  - SOURCE: the controls — each kind's plant, the planted script, the hook's planted forms.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — not applicable: no door changes.
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — none new.
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line.
<!-- CENSUS-ITEM: permission-owner -->
- permission-owner — no door or table is added or regated; the register this lane lands is the owner list every later task's answer reads.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — not applicable: no gate changes.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — not applicable: no screen changes.
<!-- CENSUS-ITEM: queued -->
- queued — `rg "INC-1423|INC-1424|INC-1425|DEC-538|permission-register"` across docs/governance/briefs, docs/governance/reports and roadmap.md; each item built here | left.
STEP 2 — Part A, then Part B, each with its tests; a commit per part, its title claiming only what happened (`cursor-bundle-c9 part A: <what>`).
STEP 3 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun scripts/doors/check-doors.ts` (its last line pasted); one named browser test of your choice through the new launcher, both projects, no retries, by the form a person types today, with the probe's count pasted; `bun run checks`; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c9.md --at <STEP 0's commit>`. Then the self-review (rule 80).
STEP 4 — ONE push after the checks and the self-review; `gh pr checks <number> --watch --interval 60`; no comment or other write on GitHub beyond rule 00's own.
STEP 5 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: the launcher's name and form; the hook's added forms; the new kinds' names and their keys; where the walk lives — each under §10 with its law.

RECORDS: INC-1423 FIXED (the cause named by the probe; the census and the hook's forms its prevention). INC-1425 FIXED (the rule that fired named; the planted line its prevention). INC-1424 PART: the judge and its expected list landed; the doors move in PC1. The register's row for `docs/governance/mechanisms.md`.

TOLERANCES (G60), by defect: a red whose failure names a path this turn changed is a STOP; another red is named under Limits and CI judges; a difference from the prototype's findings that you cannot explain is a STOP; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: the judge reads names and patterns, not meaning: a reader's subject is its name's first subject word, and a write hidden behind dynamic SQL is named, not read.

CHECKED (cursor task, base dev eb259e08f): `bun scripts/brief/check-go.ts` on this text at eb259e08f — [check-go] no finding; routing: `scripts/doors/**`, `.cursor/hooks/**`, `package.json` and the guards under `scripts/` force Cursor (card A1; the walk the census shares is private to `scripts/doors/judge.ts`); the overlap with PL1's files (my prototype's patch against eb259e08f) is empty; every file:line above read at eb259e08f; the register's text parsed (one line per table, its exception lines by kind); the prototype's findings are its own output on production's definitions of 30 Nov; C8 read at 816d82a46 with both its CI runs green.`
