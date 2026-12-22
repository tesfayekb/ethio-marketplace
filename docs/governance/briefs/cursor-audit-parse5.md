Package turn: parse5 8.0.1 to 8.1.1 in the lockfile, the patched release for advisory GHSA-wp8c-jm64-5g84 (DEC-717). Base: dev 4d521258a

Stem: `cursor-audit-parse5` (brief `docs/governance/briefs/cursor-audit-parse5.md` (new); report `docs/governance/reports/cursor-audit-parse5.report.md` (new)). Tier B. FLAGS: no-agents-change, no-new-string, no-migration. NO PLANNING STOP and no stop at all (DEC-492, card A5): the change is fixed below to the byte.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

DESIGN: DEC-717 (the supervisor, 22 Dec, under G42: a package change is its own turn with its own CI run). The advisory, published 21 Dec, covers parse5 from 7.0.0 before 8.1.1 (high: an uncaught exception on two consecutive low surrogates). `parse5` is in the tree only through `jsdom`, a development dependency (`package.json:102`); `jsdom` asks for `^8.0.1`, so the patched release is inside its range and `package.json` does not change. Until it lands, the job "Dependency vulnerability audit" fails on every pull request (`scripts/audit-gate.sh`).

THE ORDER: on a NEW branch `cursor/audit-parse5` from dev and a NEW pull request. The branch `cursor/stage3-x1b` is left as it is; this task touches nothing of it.

THE SYSTEM (G0)
CONCERN: no high or critical advisory stands against an installed package without a recorded exception.
MECHANISM: `scripts/audit-gate.sh` with `scripts/audit-exceptions.txt`, run by CI's audit job; the lockfile's addresses kept by `restoreAddresses` of `scripts/restore-lock-addresses.ts` (CF-LOCK-1).
CONSUMERS: `bun.lock` alone. Every unit test that runs under jsdom reads the new parser.
COVERED HERE: the one advisory. LEFT: nothing.
CONFORMANCE GUARD: `scripts/audit-gate.sh`, the audit job's own script; no new guard. No exception line is written, because a patch exists.
EXCEPTIONS: none.
FIVE LENSES — security: the advisory is closed by its patch · performance: none (a development tool) · failure modes: a unit test that fails under the new parser is a STOP, not a loosened assertion · consistency: one lockfile, addresses kept · future growth: none.
FORWARD-SCAN: none. REGISTER: no row changes.

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/audit-parse5 origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-audit-parse5.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-audit-parse5.md (the parse5 patch, DEC-717). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the report), then the change. Answer by key word:
- consumers: `bun.lock` is read by every install; the packages that ask for `parse5` or `entities`, by `rg -n '"parse5"|"entities"' bun.lock`, the command and its hits pasted in the report.
- definition: an advisory of severity high or critical that `bun audit` prints and `scripts/audit-exceptions.txt` does not hold.
- tests: not applicable — no test changes; the unit suite under jsdom is the proof.
- lists: not applicable — no list gains a name.
- old-file-readers: not applicable — no answer's shape changes.
- second-readers: not applicable — no export moves.
- chunk-graph: not applicable — a development dependency; no page's chunk holds it.
- environments: not applicable — no secret and no setting.
- mechanisms: `scripts/audit-gate.sh`, `scripts/restore-lock-addresses.ts`.
- first-download: not applicable — no file a page downloads changes.
- callee-codes: not applicable — no door.
- whole-app-calls: not applicable — no call is added.
- findings: anything major outside the task, file and line.
- gate-reach: not applicable — no asked outcome sits behind a gate.
- seeded-gates: not applicable — no dial and no switch.
- user-cases: not applicable — no screen changes.
- permission-owner: not applicable — no door.
- queued: nothing is queued for this turn.
- premises:
  - (1) the patched release is inside jsdom's range. SOURCE: `bun.lock`'s jsdom line (`parse5` `^8.0.1`) and the advisory's patched version 8.1.1.
  - (2) `entities` 9.0.0 serves every package that asks for `entities`. SOURCE: `bun.lock` at the base, where `parse5` is the one package whose dependencies name `entities`.

THE CHANGE: `bun update parse5`, then `bun scripts/restore-lock-addresses.ts`. The diff of `bun.lock` against dev is then exactly two lines: the `parse5` line (8.0.1 to 8.1.1, its dependency `entities` from `^8.0.0` to `^9.0.0`) and the `entities` line (8.0.0 to 9.0.0), each with its registry address and integrity; the file's sha256 is aa4a26e32eca172710891ddcfca399d04f9beac4f4dfbdba6f8feb2415eb2b77. `package.json` is unchanged. A different diff is a STOP with the diff pasted (your bun may differ from mine; the supervisor then rules the exact lines).

STEP 2 — the proofs: `rm -rf node_modules && bun install --frozen-lockfile` exits 0; `bash scripts/audit-gate.sh` prints its pass line with the recorded exception only; `bun run checks` on the final tree. A unit test that fails is a STOP with its failure, never a changed assertion.

STEP 3 — the self-review (rule 80); mark the pull request ready FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`; the report (rule 60's headings), its last commit pushed BEFORE you say the task is done.

DECIDE-AND-NAME: nothing is left open but the report's wording.

RECORDS: DEC-717; the changelog line "parse5 8.1.1 for advisory GHSA-wp8c-jm64-5g84 (a development tool; the lockfile only)".

TOLERANCES (G60), by defect: a red whose failure names `bun.lock`, the audit or a test under jsdom is a STOP; any other red is named under Limits and CI judges; no timeout is raised; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in the report with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: one advisory, one lockfile; the staging preflight of this run passes because this branch holds no migration file ahead of ethio-staging.

CHECKED (cursor, base 4d521258a, head 4d521258a+edits): `254 test files run, Tests  1425 passed (1425);bun run checks --no-tests: checks: 36 PASS · 0 FAIL · 32 NOT RUN · 792s · --no-test` Run on a worktree of the base holding STEP 1's two lockfile lines; there `bun install --frozen-lockfile` exits 0 and `bash scripts/audit-gate.sh` passes; the unit suite under jsdom was not run by the supervisor (STEP 2 and CI run it); `check-go.ts --at 4d521258a`: no finding.
