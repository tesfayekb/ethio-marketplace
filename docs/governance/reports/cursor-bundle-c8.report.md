# CURSOR BUNDLE C8 — the dependency audit is green again: cross-spawn moves to its patched release in the lockfile — report
Base: 0efc30475 (the brief's; the branch was cut from `origin/dev` eb259e08f, C7's merge, see §10) · Final commit: 64420b65d (the last code commit; the later commits record the stop, the ruling and this report) · Brief: docs/governance/briefs/cursor-bundle-c8.md (sha256 03729c692975740d91d9e11177a566cfc5fdfc65638802117d20a00742c9fd6e)
Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on c8ac298

## 1. Done / not done, by part and step
- Step 0: done. Brief saved by scripted copy, `sha256sum` equal to the carrier's; roadmap line 3 written in the chain's form; commit `13b0ebc10` `cursor-bundle-c8: task saved`.
- Step 1 (census): done, §4.
- Step 2: done. `bun.lock` line 746 and the dated line in `docs/features/dependency-audit.md`; commit `64420b65d` `cursor-bundle-c8: cross-spawn 7.1.2 in the lockfile`.
- Step 3: done except the frozen install, which the hook refused (§10, ruling 1 says CI's install is the proof). Run on commit `c8ac298`, whose tree equals `64420b65d`'s plus records: `git diff --stat origin/dev -- bun.lock` (one line), `bun audit`, `bun run lint`, `bun run typecheck`, the two test files, `bun run checks`, `check-go`; the self-review (the Review line above).
- Step 4: one code push of the lockfile (commit `7f201c178`, with the stop report, was pushed as a draft at the stop; `c8ac298` followed on ruling 1); the pull request is marked ready; its checks are in §11.
- Step 5: this report.

## 2. Files changed
`git diff --name-only origin/dev` (eb259e08f; the brief's base 0efc30475 would also list C7's own merged files, which this branch does not touch):
```
bun.lock
docs/features/dependency-audit.md
docs/governance/briefs/cursor-bundle-c8-ruling-1.md
docs/governance/briefs/cursor-bundle-c8.md
docs/governance/reports/cursor-bundle-c8.report.md
docs/governance/reports/cursor-bundle-c8.stop-1.md
roadmap.md
```
New files, proven by `git ls-files`: the brief, the ruling, the stop report (all three listed by `git ls-files`) and this report. `package.json` and the lockfile's version line are not in the list.

## 3. Behaviour contract
`git diff --stat origin/dev -- bun.lock`: `bun.lock | 2 +-` — `1 file changed, 1 insertion(+), 1 deletion(-)`. The line, before → after: `cross-spawn@7.0.6` (tarball `cross-spawn-7.0.6.tgz`, integrity `sha512-uV2QOWP2…`) → `cross-spawn@7.1.2` (tarball `cross-spawn-7.1.2.tgz`, integrity `sha512-8BPK2r+s…`); the three dependencies (`path-key ^3.1.0`, `shebang-command ^2.0.0`, `which ^2.0.1`) are the same text. No route, door, screen or function is touched.

## 4. Censuses
- consumers — `rg -n "cross-spawn" bun.lock`: line 746 (the entry) and line 796 (`eslint@9.39.4`, range `^7.0.6`). `rg -c "cross-spawn@" bun.lock` = 1: one version in the tree. The tool that runs it: eslint (`bun run lint`, and CI's lint job on Linux).
- definition — `bun audit` at the base (`/tmp/ethio-scratch/cursor-bundle-c8/audit-base.txt`): `9 vulnerabilities (1 critical, 6 moderate, 2 low)`; the one critical is `cross-spawn >=7.0.0 <7.1.0`, `eslint › cross-spawn`, GHSA-ghv9-86vm-4v8m. After the change (`audit-after.txt`): `8 vulnerabilities (6 moderate, 2 low)`; no critical, no high. The picomatch line the brief mentions is not printed by `bun audit`; it is held by `scripts/audit-exceptions.txt` for the gate's own script, which was not run here.
- tests — CF-LOCK-1…3 (`scripts/conformance/lockfile-hosts.test.ts`): affected (the new line's URL is read by CF-LOCK-1; passes). `scripts/audit-gate.test.ts` (15 tests): not affected (it judges the gate script and the exception list, neither changed; passes).
- lists — `scripts/audit-exceptions.txt` (1 data line) and `scripts/conformance/lockfile-hosts-allowlist.txt` (1 data line): `git diff --quiet origin/dev --` over both is empty; unchanged.
- old-file-readers — not applicable: no file is renamed or moved across src/, e2e/ and scripts/.
- second-readers — not applicable: no output another step reads changes.
- chunk-graph — not applicable: cross-spawn is a lint tool's dependency, never in a page.
- environments — CI's install (pinned bun 1.3.14, `.github/workflows/ci.yml:543`'s job) and the local one (bun 1.3.14, the same version; its install was refused, so the local `node_modules` holds cross-spawn 7.0.6, read from `node_modules/cross-spawn/package.json`).
- mechanisms — the audit job, the hold-out list, CF-LOCK-1: all used as they are.
- first-download — not applicable: no page changes.
- premises — none found wrong. SOURCE: the audit's advisory and range are read in `bun audit`'s own output here (range `>=7.0.0 <7.1.0`, via eslint). The registry's records for 7.0.6 and 7.1.2 are the supervisor's reading (brief, ruling 1 point 3); I did not re-read the registry. OPEN item "whether the pinned bun writes the one-line form": not shown locally (the install was refused); CI's frozen install on this branch is the proof (ruling 1 point 1).
- callee-codes, permission-owner, gate-reach, user-cases — not applicable: no door, gate or screen changes.
- whole-app-calls — none new.
- findings — §13.
- queued — `rg "GHSA-ghv9-86vm-4v8m|INC-1422" docs/governance/briefs docs/governance/reports roadmap.md`: `docs/governance/reports/cursor-bundle-c7.report.md:104` and `:120` (C7's note of the advisory: left, a record of C7), and this brief's own lines 7, 62, 70 (built here: the fix; INC-1422 is in §14).

## 5. Tests
- Ids added or changed: none. No browser test applies; the E2E values were not used.
- `bunx vitest run scripts/conformance/lockfile-hosts.test.ts scripts/audit-gate.test.ts`: `Test Files  2 passed (2)`, `Tests  18 passed (18)`.
- `bun run typecheck`: exit 0 (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`). `bun run lint`: exit 0 (`eslint . --max-warnings 0`, no output). `bunx prettier --check roadmap.md docs/features/dependency-audit.md`: clean.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c8.md --at 13b0ebc10`: `[check-go] no finding`.
- `bun run checks` (on `c8ac298`; log `/tmp/ethio-scratch/cursor-bundle-c8/checks.txt`):
  `checks (fast): 27 PASS · 0 FAIL · 719s — laws-first, scope, build-and-check, component-tests, secrets-scan, …`
  `checks: 39 PASS · 0 FAIL · 26 NOT RUN · 793s`
  NOT RUN, each with the runner's reason: scope (2: Decide whether the lanes run, Index the code tree — GitHub's artifacts API only); build-and-check › Workflow lint (the pinned actionlint is linux/x64, this machine darwin/arm64); the Install dependencies steps of build-and-check, component-tests, i18n-usage-map (the sandbox's dependencies are installed; a package change is its own turn); secrets-scan › Secrets scan (the pinned gitleaks is linux/x64); dependency-audit › Install dependencies and Audit (the advisory service is not reachable from the sandbox; CI's verdict is the judge); e2e-preflight (4: Cache bun install, Bun cache hit?, Install dependencies, Migration parity preflight — needs staging credentials); e2e (6: the artifact downloads, report publish and verdict — GitHub's artifacts); promote (4: only CI promotes); bundle-budget › Install dependencies; semgrep (2: the SARIF upload and its warning — GitHub only).
- The proof the local run cannot give: that `bun install --frozen-lockfile` accepts the lockfile and that the audit gate passes. `lint`, `typecheck` and the unit tests ran on the installed cross-spawn 7.0.6; 7.1.2 has the same three dependencies and the same API surface (ruling 1 point 2), so those runs show that nothing else in the tree broke, not that 7.1.2 loads. CI's install and its `dependency-audit` job prove the rest.

## 6. K2 — siblings that bypass the mechanism
Greps run: `rg -n "cross-spawn" bun.lock package.json` (the entry and eslint's range only; `package.json` does not name it), `rg -n "7\.0\.6" bun.lock | rg cross` (one hit, line 796: eslint's own range `^7.0.6`, which 7.1.2 satisfies; no resolved 7.0.6 is left). No second place pins or overrides cross-spawn; none left unfixed.

## 7. Allowlists and guards
`scripts/audit-exceptions.txt`: 1 → 1 data line (the picomatch line, untouched); `scripts/conformance/lockfile-hosts-allowlist.txt`: 1 → 1. No line added; no guard written or changed; CF-LOCK-1 and the audit gate's tests ran green (§5).

## 8. Strings
None — the brief's flag `no-new-string`; no `t(` key touched (`git diff --name-only origin/dev` lists no `src/` file).

## 9. Migrations
None — the brief's flag `no-migration`; `git diff --name-only origin/dev` lists no `supabase/` path.

## 10. Departures
- The brief's base is 0efc30475; `origin/dev` was eb259e08f (C7's merge). `git diff --name-only 0efc30475..eb259e08f` touches neither `bun.lock` nor `docs/features/dependency-audit.md`; it touches `roadmap.md` (line 3, C7's own). Ruling 1 point 6: "no stop".
- STOP 1 (`docs/governance/reports/cursor-bundle-c8.stop-1.md`), step 3's `bun install --frozen-lockfile` refused. The command I typed, word for word:
  `cd /Users/tesfayemackbookpro/ethio-marketplace && git diff --stat origin/dev -- bun.lock; bun install --frozen-lockfile 2>&1 | tail -15; echo "exit=$?"; git status --short; ls node_modules/cross-spawn/package.json && rg '"version"' node_modules/cross-spawn/package.json`
  The hook's answer, word for word: `Rejected: Command execution was blocked by a hook: {"permission":"deny","user_message":"Refused: this command is on rule 50's never-run list (rule 50, DEC-527).","agent_message":"Refused by rule 50 (package-change): adding, removing or updating a package is a turn of its own, never part of another. A refusal is final: do not look for another way to do the same thing."}`
  Ruling 1 says the hook's package judge (`.cursor/hooks/judge-packages.ts`) passes a bare `bun install --frozen-lockfile`; my command was that command inside a longer line (a `;` list with a pipe). I do not know which part the hook refused. I did not run any form of install, then or after.
- RULING 1 (`docs/governance/briefs/cursor-bundle-c8-ruling-1.md`, sha256 01e25e5e44ec817f2a788f46f55887f2808b7e4c4e6e2750a80175e082932c6c, equal to its `expected.txt`): "CI's install is the proof; finish the turn" — points 1–7 followed: no install; the other checks run on the tree as it is; the registry not re-read; the doc line keeps REMEDIATED (it stands once `dependency-audit` is green on this branch, §11); the roadmap form kept (C7's entry reads `Previous: docs/…`); dev's move no stop; the pull request marked ready (#154).
- Roadmap line 3: built on the line as it stands on `origin/dev`, with C7's entry shortened to the chain's `Previous: docs/…` form (ruling 1 point 5).

## 11. CI
Base's CI: the last `ci-status.md` on ci-evidence is for `0efc304758ba4945d61696a1596a1e15ce566844`: Conclusion **SUCCESS**, completed 2026-12-01T04:01:31Z, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/46570474301, lanes skipped (the code tree was proven by run 46562595790). It predates the advisory; the red the brief names is C7's report-commit run 46579197976 (the `Dependency vulnerability audit` job, §13 of C7's report). The two-step SHA check: ci-evidence's commit is not `origin/dev`'s head (eb259e08f), so it is the base's, not dev's head's, evidence.
Reds of earlier turns fixed here: the one this turn exists for, the audit's cross-spawn critical (C7's report-commit run 46579197976); the fix is `64420b65d`.
This pull request's own runs: the last code commit is `64420b65d`; the head the checks judged is `c8ac298cd48a1016de3fdc482866e184732466ce` (it adds only the stop report and the ruling to that code tree). Its run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46590529342 (event `pull_request`, conclusion `success`); `gh pr checks 154 --watch` ended with 20 pass, 0 fail, 4 skipping (Promote to main, E2E lanes, First-paint bundle budget, Lovable branch guard — each shown as `skipping` by the checks list; I did not read why the lanes and the budget job skipped, `Scope (docs-only push, DEC-365)` passed). `Dependency vulnerability audit (enforcing on high/critical)` passed in 9 s (job of run 46590529342): the job that was red on C7's report commit is green on this branch, so the doc line's REMEDIATED stands (ruling 1 point 4). `Component tests` (which hold CF-LOCK-1) passed in 10m24s; `Build, typecheck, lint` passed. The earlier run on `7f201c178` (the draft push) shows `cancelled`, a run superseded by the next push; no re-run was made. Reds of this pull request's own runs: none.
The records-only report commit that follows is not re-judged (rule 40).

## 12. Limits
- `bun install --frozen-lockfile` was not run by me (§10). The installed copy of cross-spawn is 7.0.6; CI's install in the `dependency-audit` job (green, §11) is the proof of the lockfile (ruling 1).
- The registry was not read by me; the 7.1.2 facts (dependencies, publisher, repository, integrity `sha512-8BPK2r+s…`) are the supervisor's, read at registry.npmjs.org on 1 Dec (the brief; ruling 1 point 3).
- `bun audit` ran with the advisory service reachable from this machine (it printed findings); `bun run checks`' own `dependency-audit` step reports NOT RUN for the gate (the runner says the service is not reachable from the sandbox), so the gate script `scripts/audit-gate.sh` was not run here; CI's job is the verdict.
- The local `bun run checks` NOT RUN list is in §5. No browser test, no staging credential, no `db:proof` was used.
- A first background attempt of `bun run checks` was killed when its shell call returned (no result; no side effect); the run reported here is the second, complete one.
- Scratch: `/tmp/ethio-scratch/cursor-bundle-c8/` (the two audit outputs, the checks log, the PR checks log); removal is the operator's.

## 13. Findings
- A command that holds a bare `bun install --frozen-lockfile` inside a `;` list with a pipe was refused by the hook (the refusal text above names rule 50 and DEC-527; I did not read the hook's source, so which hook file refused it is not known to me), although ruling 1 says the bare command passes the package judge. For the supervisor: a package turn that names the install in step 3 cannot reach it through this agent if the hook judges the whole line; the brief's template could state that the command is typed alone.
- `bun audit` exits 1 on moderate and low findings (6 moderate, 2 low remain: `@vitest/mocker`, `@babel/core`, `minimatch`, `seroval`, `esbuild`, `js-yaml`), none high or critical; they are below the gate's threshold, and not this brief's. Listed for the record: `bun.lock` entries for those packages.
- Otherwise none, after the read of the diff (`git diff origin/dev..HEAD`) and the censuses in §4.

## 14. Records
INC — INC-1422 FIXED — a new critical advisory in cross-spawn (through eslint) turned the dependency audit red on every push from 1 Dec; the lockfile moves to the patched release 7.1.2.
