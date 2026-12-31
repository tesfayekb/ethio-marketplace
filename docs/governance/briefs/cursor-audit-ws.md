Package turn: ws 8.23.1 to 8.23.4, by the override's floor and the lockfile, the release that is patched for the four advisories GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr, GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525 (DEC-755). Base: dev 593e33805

Stem: `cursor-audit-ws` (brief `docs/governance/briefs/cursor-audit-ws.md` (new); report `docs/governance/reports/cursor-audit-ws.report.md` (new)). Tier B. FLAGS: no-agents-change, no-new-string, no-migration. NO PLANNING STOP and no stop at all (DEC-492, card A5): the change is fixed below to the byte.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

THE OPERATOR'S TIME: hands one paste of this task; wait none; again never; his word: 30 Dec 16:29 New York

DESIGN: DEC-755 (the supervisor, 30 Dec, under G42: a package change is its own turn with its own CI run). The four advisories, shown by `bun audit` on 30 December, are all high and all a denial of service: two cover ws from 8.0.0 before 8.23.2 and two cover it before 8.23.4, so 8.23.4 is the first release patched for all four. `ws` is in the tree only through `@lovable.dev/vite-tanstack-config`, by `@tanstack/devtools-vite` and `@tanstack/devtools-event-bus`: a development tool, in no page's download and in no server build. `@tanstack/devtools-event-bus` asks for `^8.18.3` and the override at `package.json:122` for `^8.23.0`, so a patched release is inside both ranges. The override's floor moves to the first release patched for all four, `^8.23.4`, so no install can choose an unpatched one again; that is the one line of `package.json` that changes (Cursor's hook passes a plain `bun install` in a package turn and refuses every updating form, DEC-534). Until it lands, the job "Dependency vulnerability audit" fails on every pull request of every lane (`scripts/audit-gate.sh`).

THE ORDER: on a NEW branch `cursor/audit-ws` from dev and a NEW pull request, before any other task of this chat. It touches no file another open lane touches but `bun.lock`.

EVERY MARKET (DEC-726, section W of the operating card), read against Kenya: one line of the lockfile, for a development tool; nothing a visitor in any market meets changes, and no market is named.

THE SYSTEM (G0)
CONCERN: no high or critical advisory stands against an installed package without a recorded exception.
MECHANISM: `scripts/audit-gate.sh` with `scripts/audit-exceptions.txt`, run by CI's audit job; the lockfile's addresses kept by `restoreAddresses` of `scripts/restore-lock-addresses.ts` (CF-LOCK-1).
CONSUMERS: `package.json`'s overrides and `bun.lock`. The development server's tools read the new release; no test and no build imports it.
COVERED HERE: the one advisory. LEFT: nothing.
CONFORMANCE GUARD: `scripts/audit-gate.sh`, the audit job's own script; no new guard. No exception line is written, because a patch exists.
EXCEPTIONS: none.
FIVE LENSES — security: the advisory is closed by its patch · performance: none (a development tool) · failure modes: a check that fails with the new release is a STOP, not a loosened assertion · consistency: one lockfile, addresses kept · future growth: none.
FORWARD-SCAN: none. REGISTER: no row changes.

THE TURN, IN THIS ORDER
THE BASE: this brief was read on dev 593e33805 (#298 in it). Branch from dev's head as it stands when you start. If `bun.lock` or `package.json` changed on dev since, the three lines of THE CHANGE are still the whole diff against that head, and the two sha256 named below no longer hold: say so in the report and go on.
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/audit-ws origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-audit-ws.md` (new) by a scripted copy, checked against its sha256. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-audit-ws.md (the ws patch, DEC-755). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the report), then the change. Answer by key word:
- consumers: `bun.lock` is read by every install; the packages that ask for `ws`, by `rg -n '"ws"' bun.lock`, the command and its hits pasted in the report.
- definition: an advisory of severity high or critical that `bun audit` prints and `scripts/audit-exceptions.txt` does not hold.
- tests: not applicable — no test changes; the audit's own script and the whole gate are the proof.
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
  - (1) a patched release is inside the range of the one package that asks for `ws`, and the override names a floor below it. SOURCE: `bun.lock`'s `@tanstack/devtools-event-bus` line (`ws` `^8.18.3`), package.json:122 (`"ws": "^8.23.0"`) and the advisories' patched versions, 8.23.2 for two and 8.23.4 for two.
  - (2) no other package asks for `ws`. SOURCE: `rg -n '"ws"' bun.lock` at the base: the override's line, the event bus's line and the package's own.

THE CHANGE: in `package.json`, under `overrides`, the line `"ws": "^8.23.0"` becomes `"ws": "^8.23.4"` (package.json:122), by an anchored edit of that one line; then `bun install` with no package named, then `bun scripts/restore-lock-addresses.ts`. The diff against dev is then exactly three lines: the override's line of `package.json`, its copy in `bun.lock`, and the `ws` line of `bun.lock` (8.23.1 to 8.23.4) with its registry address and integrity. The sha256 of `bun.lock` is a9943b61f6bab57289a5793f1f988632b8a047485f49b866b50226bbccfb1b1b and of `package.json` 430f8260161b5fc61f28192276aeddb631d0c07feda31f4ca3b9615cb199ed4c. A different diff is a STOP with the diff pasted (a newer patched release may have been published; the supervisor then rules the exact lines).

STEP 2 — the proofs: `bun install --frozen-lockfile` exits 0; `bash scripts/audit-gate.sh` prints its pass line with the recorded exception only; `bun run checks` on the final tree. A check that fails is a STOP with its failure, never a changed assertion.

STEP 3 — the self-review (rule 80); mark the pull request ready FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`; the report (rule 60's headings), its last commit pushed BEFORE you say the task is done.

DECIDE-AND-NAME: nothing is left open but the report's wording.

RECORDS: DEC-755; INC-1791 closed by this task; the changelog line "ws 8.23.4 for the advisories GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr, GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525 (a development tool; the override's floor and the lockfile)".

TOLERANCES (G60), by defect: a red whose failure names `bun.lock` or the audit is a STOP; any other red is named under Limits and CI judges; no timeout is raised; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in the report with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: four advisories of one package, one override and one lockfile; the staging preflight of this run passes because this branch holds no migration file ahead of ethio-staging.

CHECKED (cursor, base 593e33805, head 593e33805+edits): `307 test files run, Tests  1585 passed (1585);bun run checks --no-tests: checks: 38 PASS · 0 FAIL · 32 NOT RUN · 786s · --no-test` Run on a worktree of the base holding THE CHANGE's three lines; there `bun install --frozen-lockfile` exits 0 and `bash scripts/audit-gate.sh` passes, and on the base it fails naming ws 8.23.1 with the four advisories; `check-go.ts --at 593e33805`: no finding.
