STOP — cursor-bundle-c8 step 3: `bun install --frozen-lockfile` refused by the rule-50 hook
DONE: parts (none lettered), steps 0, 1 (census in the chat only; the report is not written), 2, 3 in part
LEFT: step 3 (frozen install, lint, typecheck, `bun run checks`, check-go, self-review), steps 4, 5
CI: - Commit: `0efc304758ba4945d61696a1596a1e15ce566844` (short `0efc304`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-01T04:01:31Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46570474301
(the last ci-status.md on ci-evidence; it is for a commit before the audit turned red, so it does not show the red the brief names)
FILES:
bun.lock
docs/features/dependency-audit.md
docs/governance/briefs/cursor-bundle-c8.md
roadmap.md

The step the brief requires: "prove the lockfile whole with the repository's own bun: `bun install --frozen-lockfile` passes and leaves `git status --short` showing only `bun.lock`."

The conflict: the `beforeShellExecution` hook refused `bun install --frozen-lockfile` with "Refused by rule 50 (package-change): adding, removing or updating a package is a turn of its own, never part of another" (DEC-527). Rule 50, "What you may never run": "A refusal is final: do not look for another way to do the same thing." I ran nothing else to install. The brief is itself a package turn and names this command; the hook does not tell the two apart.

PROVEN without an install (each command run in this chat, on commit 64420b65d):
- `git diff --stat origin/dev -- bun.lock`: 1 file changed, 1 insertion(+), 1 deletion(-)
- `bun audit` at the base: 9 vulnerabilities (1 critical, 6 moderate, 2 low); the critical is GHSA-ghv9-86vm-4v8m, `eslint › cross-spawn`, range `>=7.0.0 <7.1.0`.
- `bun audit` after the change: 8 vulnerabilities (6 moderate, 2 low); no critical, no high. (`bun audit` exits 1 because of the moderate and low findings; the gate's own script, not run here, applies the high/critical threshold.)
- `bunx vitest run scripts/conformance/lockfile-hosts.test.ts scripts/audit-gate.test.ts`: 2 files, 18 tests passed.
- `bunx prettier --check roadmap.md docs/features/dependency-audit.md`: clean.
- Brief saved by scripted copy; `sha256sum` equals the carrier's `03729c692975740d91d9e11177a566cfc5fdfc65638802117d20a00742c9fd6e`.

NOT PROVEN (not run): `bun install --frozen-lockfile` (refused); `bun run lint`, `bun run typecheck` (they would run on a `node_modules` still holding cross-spawn 7.0.6, so they prove nothing about this change); `bun run checks`; `bun scripts/brief/check-go.ts … --at 13b0ebc10`; the self-review. The registry facts the brief states for 7.1.2 (dependencies, publisher, integrity) are the supervisor's reading; I did not re-read the registry (no network tool is allowed).

BASE vs HEAD: the brief's base is 0efc30475; `origin/dev` is eb259e08f (the C7 merge). `git diff --name-only 0efc30475..eb259e08f` touches neither `bun.lock` nor `docs/features/dependency-audit.md`; it touches `roadmap.md` (line 3, C7's own), so line 3 here is built on C7's line as it stands. In it C7's entry now reads `Previous: docs/governance/briefs/cursor-bundle-c7.md (…)`, without its "The brief in force:" prefix, the form every earlier entry in the chain has.

The doc line says REMEDIATED; it is true only if CI's frozen install and audit job pass on this branch. It is the draft pull request's first run that can show that.

QUESTION for the supervisor / operator, one of:
1. Rule the install proven by CI: the draft pull request's `dependency-audit` job runs `bun install --frozen-lockfile` and `bun audit` on the pinned bun, and CF-LOCK-1 runs there too; I then continue at step 3 with the rest of the checks and the report.
2. The operator runs `bun install --frozen-lockfile` outside this agent (or lifts the hook for this turn by a ruling) and pastes `git status --short` after it.
3. Rework the brief so this turn's step 3 does not name the install.
