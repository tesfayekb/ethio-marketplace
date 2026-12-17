Cursor's task vite-817: the build tool vite moves from 8.1.6 to 8.1.7, which a published advisory demands (INC-1656, DEC-701). One package change and nothing else (G42). Base: dev 73ffefdde

Stem: `cursor-vite-817` (brief `docs/governance/briefs/cursor-vite-817.md` (new); report `docs/governance/reports/cursor-vite-817.report.md` (new)). Tier B (the build stack and CI's dependency audit; no door, no screen). FLAGS: no-agents-change, no-new-string, no-migration. NO STOP (card A5). ONE CHAT for the whole task.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat (the design is written here, card A5).**

DESIGN: approved by the operator's word of 16 Dec 18:44 New York ("vite yes"). A package change is never Lovable's (card A1), so it is yours.

WHY NOW: dev's newest CI run on 73ffefdde, run 49915360710, ended failure in one job of its twenty, `Dependency vulnerability audit (enforcing on high/critical)`, step Audit. That red is this task's subject and is expected until this task lands; no other job is red. `bun audit` reports GHSA-p4f5-76q4-ffq7, critical, for vite >=8.0.0 <8.1.7 (a development server open to a network). main is not promoted and every pull request's audit job fails until the lockfile holds 8.1.7. The published site serves built files and runs no development server.

THE SYSTEM (G0)
CONCERN: a published high or critical advisory against a package the repository installs is met by the first fixed release, in a turn of its own, or by a dated line of the exception list.
MECHANISM: CI's dependency audit, `scripts/audit-gate.sh`, with its exception list `scripts/audit-exceptions.txt` (DEC-405).
CONSUMERS: `package.json` (the one line that names `vite`) and `bun.lock`; every tool that runs through vite is a reader of the result: the build, vitest, the E2E serve stack.
COVERED HERE: the `vite` line and the lockfile's entries for vite and its own rolldown, the nested copy under vitest included. LEFT: nothing; the nine moderate and one low findings the audit lists are below the gate's bar (law H2) and stay as they are.
CONFORMANCE GUARD: `scripts/audit-gate.sh` in CI (it fails on any high or critical finding not on the exception list), and `scripts/conformance/lockfile-hosts.test.ts` (CF-LOCK-1) for the lockfile's addresses.
EXCEPTIONS: none added; no line joins `scripts/audit-exceptions.txt`.
FIVE LENSES — security: the advisory's range leaves the lockfile; no new package joins · performance: on my prototype every page's first download moves by 1 B to 71 B (rolldown 1.1.8's output) and every ceiling and the entry limit still pass · failure modes: a failure that names vite, rolldown, nitro or the build is judged by DEC-701's frozen rule below · consistency: one vite for the build, the tests and the serve stack, as before · future growth: the range stays a caret range, and a move to a newer minor is a turn of its own.
FORWARD-SCAN: none. REGISTER: no new row; the dependency audit's row stands.

DEC-701 (the supervisor, under G42 and G22, on DEC-213's precedent of 20 Oct; the operator's word "vite yes"): vite moves from `^8.1.6` to `^8.1.7`, the advisory's first fixed release on our 8.1 line, with the lockfile held at vite 8.1.7; one turn holding nothing else. FROZEN RULE, written before any run: KEEP when CI's run on the last code commit passes, apart from failures whose bodies name a cause other than this change (each named). REVERT (`git revert` of the turn's code commit) when the build, the typecheck, a unit test or a browser test fails with a body that names vite, rolldown, nitro or the build and one fix inside this task's files does not clear it; the advisory then goes to the operator as a dated exception line, his decision.

THE ITEM
1. `package.json`: the line `"vite": "^8.1.6",` becomes `"vite": "^8.1.7",`. No other line of package.json changes.
2. `bun.lock`, written only by `bun install` with the bun version CI pins (never by hand): it holds ONE vite, `vite@8.1.7`, and no nested copy. Two traps, both measured on my prototype with bun 1.3.14: a bare `^8.1.7` resolves a newer minor (8.4.4), which this task does not take; and a changed range alone leaves a nested `vitest/vite` entry at 8.1.6, which the audit still fails on. The way that leaves one copy, on DEC-213's precedent of temporary manifest constraints: set the line to `"vite": "8.1.7",` and add `"vite": "8.1.7",` as the first line of `overrides`; run `bun install`; remove the override line and set the line to `"vite": "^8.1.7",`; run `bun install` again, which must report no changes. On my prototype that leaves `vite@8.1.7` with its own `rolldown@1.1.8` (vite 8.1.7 asks `~1.1.7`), no `vitest/vite` entry, `bun install --frozen-lockfile` reporting no changes and `bun audit` listing no high or critical finding. The same install drops the entries only the nested copy asked for (`tsx`, `get-tsconfig`, `resolve-pkg-maps` and tsx's own esbuild); package.json names none of them and that is expected. Only the final state is committed; `rg -o '"[^"]*vite": \["vite@[0-9.]+' bun.lock` then prints one line.
3. `docs/features/dependency-audit.md`: after the last section of the file, this section, byte for byte:

```
## 2026-12-16 Audit — vite (GHSA-p4f5-76q4-ffq7), REMEDIATED (INC-1656, DEC-701)

- Advisory: GHSA-p4f5-76q4-ffq7, 1 critical — a vite development server that is open to a network permits remote code execution; the published site serves built files and runs no development server.
- Paths: `vite` itself (>=8.0.0 <8.1.7), and through `@tanstack/react-start`, `@tanstack/router-plugin`, `@vitejs/plugin-react`, `nitro`, `vite-tsconfig-paths` and `vitest` › `@vitest/mocker`.
- Remediation: `vite` ^8.1.6 → ^8.1.7 (package.json), the lockfile held on the 8.1 line.
- Resolved: `vite@8.1.7` in `bun.lock`, with its own `rolldown` inside `~1.1.7`.
- Rule (DEC-701, frozen before the run): keep when the commit's CI run passes; revert when a failure's body names vite, rolldown, nitro or the build and one fix inside the task's files does not clear it.
- The clean-audit verdict comes from CI's `dependency-audit` job.
```

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/vite-817 origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-vite-817.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-vite-817.md (vite 8.1.7: the dependency audit's advisory, INC-1656). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: every file that names the vite version by `rg -n "8\.1\.6" package.json scripts .github src e2e`, the command and its hits pasted; and `bun audit` before the change, its lines for vite pasted.
- definition: the advisory's range is vite >=8.0.0 <8.1.7; the fix is the lockfile's `vite@8.1.7`.
- tests: `scripts/conformance/lockfile-hosts.test.ts` (CF-LOCK-1, CF-LOCK-2), named with what it reads after this task.
- lists: `scripts/audit-exceptions.txt` is read and not changed; no other list moves.
- old-file-readers: not applicable — no file moves.
- second-readers: not applicable — no export moves between modules.
- chunk-graph: the build's chunk records before and after, by `node scripts/check-bundle-size.mjs` on your build: its JS and CSS lines and any page it names.
- environments: no new secret and no new setting.
- mechanisms: the dependency audit and its exception list.
- callee-codes: not applicable — no door changes.
- cell-meaning: not applicable — no dial and no country cell changes.
- first-download: as FIRST DOWNLOAD below.
- premises: (1) SOURCE: `bun audit` on dev names GHSA-p4f5-76q4-ffq7 for vite <8.1.7; (2) SOURCE: the registry lists vite 8.1.7 with `rolldown` `~1.1.7`; (3) SOURCE: `.github/workflows/ci.yml` installs with `bun install --frozen-lockfile`, so the committed lockfile is what CI runs.
- whole-app-calls: not applicable — no route or screen changes.
- findings: anything major outside the task, file and line.
- gate-reach: as GATE REACH below.
- seeded-gates: as SEEDED GATES below.
- user-cases: not applicable — nothing a person sees changes.
- permission-owner: not applicable — no new door and no new permission.
- queued: nothing earlier is queued for this task.

GATE REACH: no test's outcome is gated by a switch this task changes.

SEEDED GATES: none; this task changes no dial or switch.

FIRST DOWNLOAD: a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number. The one named cause here is the bundler's own output under vite 8.1.7. If `node scripts/check-bundle-size.mjs` on your build passes, no ceiling line changes. If it names a page or the entry, that line of `scripts/route-budgets.mjs` or `scripts/check-bundle-size.mjs` takes DEC-296's form from your build, the cause named, in the same commit.

STEP 2 — the item, in one code commit: `package.json`, `bun.lock`, the document's section. Before the commit paste: `git diff --stat`; the lockfile's changed entries by name (`git diff bun.lock | rg '^[+-] +"' | cut -c1-90`); `bun install --frozen-lockfile`'s last line; `bun audit`'s summary line.

STEP 3 — `bunx vitest run scripts/conformance/lockfile-hosts.test.ts`; `bun run build`; `node scripts/check-bundle-size.mjs`; `bunx prettier --check` on the touched files; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-vite-817.md --at 73ffefdde` (its output pasted); the self-review (rule 80); mark the pull request ready (`gh pr ready <n>`) FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`; the report's last commit is pushed BEFORE you say the task is done, and you say so only after it is on the pull request.

OWED RUN: on CI, every lane: the whole browser suite runs on the build vite 8.1.7 makes, and the dependency audit job gives the clean-audit verdict. No browser test is owed locally.

STEP 4 — the report while CI runs: rule 60's headings; §14 Records word for word.

DECIDE-AND-NAME: the commit titles; a list a census demands that this brief did not name (in scope, named under Departures, G60); a lockfile entry other than vite's and its rolldown's that `bun install` changes by itself, named under Departures with its old and new version; another order of temporary constraints that ends on the same manifest and one vite.

RECORDS: the changelog line "vite 8.1.6 to 8.1.7: the dependency audit's advisory GHSA-p4f5-76q4-ffq7 (INC-1656, DEC-701)"; DEC-701 as written above; INC-1656's status "fixed by this task".

TOLERANCES (G60), by defect: a second vite entry left in the lockfile is a STOP; a direct dependency of package.json other than vite that changes version is a STOP; a lockfile address on a host other than registry.npmjs.org is a STOP (CF-LOCK-1); a red whose failure or server log names vite, rolldown, nitro or the build is judged by DEC-701's rule; any other red is named under Limits and CI judges; a local failure is fixed at its cause, never retried or loosened; no timeout is raised.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: the clean-audit verdict is CI's; lane LS3A's page ceilings are measured after this task is on dev.

CHECKED (cursor, base 73ffefdde): `bun scripts/brief/check-go.ts` on this file at 73ffefdde; gate/task-lists.py; the item made on a worktree of 73ffefdde with bun 1.3.14 (one vite, 8.1.7; `bun audit` with no high or critical finding; the build and `node scripts/check-bundle-size.mjs` passing) and run through gate/presend.sh: `240 test files run, Tests  1351 passed (1351);typecheck, format check and lint OK on the whole tree`
