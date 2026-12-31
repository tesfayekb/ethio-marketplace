# Package turn: ws 8.23.1 to 8.23.4 (DEC-755) — report

Base: 593e33805 · Final commit: ce4ae37f1 · Brief: docs/governance/briefs/cursor-audit-ws.md (sha256 34ca67a89d23224b0f49d47b9cb85567e80f7cb1c045e10e43dc3c32dc0909b1)
Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on ce4ae37 · tree 45b8e997b834e4f841d9d4f41480ec19b182a724

## 1. Done / not done, by part and step

- Step 0 (the lane): done.
- Step 1 (the census, then the change): done.
- Step 2 (the proofs): done.
- Step 3 (self-review, push, pull request, CI, report): done; [#300](https://github.com/tesfayekb/ethio-marketplace/pull/300), CI in section 11.
- Not done: nothing.

## 2. Files changed

`git diff --name-only 593e33805`:

```
bun.lock
docs/governance/briefs/cursor-audit-ws.md
docs/governance/reports/cursor-audit-ws.report.md
package.json
roadmap.md
```

New files: the brief and this report. `roadmap.md` changes on line 3 only.

The sha256 of the two changed files equals the values the brief names:

```
a9943b61f6bab57289a5793f1f988632b8a047485f49b866b50226bbccfb1b1b  bun.lock
430f8260161b5fc61f28192276aeddb631d0c07feda31f4ca3b9615cb199ed4c  package.json
```

## 3. Behaviour contract

No route, door, function or screen is touched. The one difference is the installed release of a development tool's dependency: `ws` 8.23.1 before, 8.23.4 after.

## 4. Censuses

- consumers: `rg -n '"ws"' bun.lock` at the base answered three lines: `bun.lock:101` (the override's copy, `^8.23.0`), `bun.lock:565` (`@tanstack/devtools-event-bus@0.4.2`, `ws` `^8.18.3`) and `bun.lock:1181` (the package, `ws@8.23.1`). The chain above the event bus: `@lovable.dev/vite-tanstack-config` (`bun.lock:275`) asks for `@tanstack/devtools-vite` (`bun.lock:569`), which asks for the event bus. An `rg` for an import or require of `ws` over `src`, `e2e`, `scripts`, `supabase` and `vite.config.ts` answered none.
- definition: an advisory of severity high or critical that `bun audit` prints and `scripts/audit-exceptions.txt` does not hold.
- tests: not applicable, no test changes.
- lists: not applicable, no list gains a name.
- old-file-readers: not applicable, no answer's shape changes.
- second-readers: not applicable, no export moves.
- chunk-graph: not applicable, a development dependency.
- environments: not applicable, no secret and no setting.
- mechanisms: `scripts/audit-gate.sh`, `scripts/restore-lock-addresses.ts`.
- first-download: not applicable, no file a page downloads changes.
- callee-codes: not applicable, no door.
- whole-app-calls: not applicable, no call is added.
- findings: section 13.
- gate-reach: not applicable.
- seeded-gates: not applicable.
- user-cases: not applicable, no screen changes.
- permission-owner: not applicable, no door.
- queued: nothing.
- premises: (1) holds: `^8.18.3` at `bun.lock:565`, `"ws": "^8.23.0"` at `package.json:122`, and 8.23.4 is inside both. (2) holds: the three hits above are all there are.

## 5. Tests

No test is added, changed or re-pointed. No browser test ran: the turn adds and changes no test id.

- `bun run typecheck`: passed.
- `bun run lint`: passed.
- `bunx vitest run scripts --maxWorkers=2`: 238 files, 1374 passed, 1 skipped.
- Component tests inside `bun run checks`: 1231 files, 9106 passed, 1 skipped.
- `bun install --frozen-lockfile`: exit 0, no changes.
- `bash scripts/audit-gate.sh`: exit 0, "No high or critical advisories beyond the recorded exceptions." The one exception it names is GHSA-fc5q-39xc-vjpf (DEC-531).
- `bun run checks`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1160s`

The NOT RUN lines, by job:

- Needs GitHub's Actions API or artifacts: `scope` (Decide whether the lanes run; Index the code tree), `lovable-guard-ran` (Judge the guard's run), `red-law` (the judge's code from the base; Count the red pushes).
- Pinned linux/x64 binary, this machine is darwin/arm64: `build-and-check` (Workflow lint), `secrets-scan` (gitleaks).
- Dependencies already installed: Install dependencies in `build-and-check`, `component-tests`, `changed-tests`, `i18n-usage-map`, `bundle-budget`, `dependency-audit`.
- `component-tests` (Read dev's job times): CI reads them.
- `e2e-preflight` (Cache bun install; Bun cache hit?; Install dependencies; Migration parity preflight): needs staging credentials.
- `e2e` (Download shard results; job log tails; error contexts; Verify the artifacts; Publish the report; Verdict): needs the browser lanes' artifacts.
- `promote` (token; bot; fast-forward guard; Promote): only CI promotes.
- `semgrep` (Upload SARIF; Warn): GitHub only.

## 6. K2 — siblings that bypass the mechanism

None. `git ls-files` shows one lockfile (`bun.lock`) and one `package.json`. `rg '\bws@'` outside `bun.lock`, `node_modules` and `docs` answered nothing.

## 7. Allowlists and guards

`scripts/audit-exceptions.txt`: 1 line before, 1 after. No other allowlist changes. No new guard.

## 8. Strings

None; the diff of section 2 holds no locale file.

## 9. Migrations

None; the diff of section 2 holds no file under `supabase/`.

## 10. Departures

- The task came as a folder holding the brief and `expected.txt`, not as pasted text. The brief was copied by `cp`, and its sha256 equals the one in `expected.txt`.
- The brief's MODEL line names Claude Sonnet 5.5; this turn ran on Claude Sonnet 5.6.
- The turn ran in the main checkout, not in a separate worktree. It stood clean on `cursor/s5-g` and was switched to `cursor/audit-ws`.
- Step 3 says to mark the pull request ready before the push. No pull request existed, so it is opened, not as a draft, right after the push.
- The report's push was first typed as a bare `git push`. The hook refused it (rule 50, a push names the lane's branch) and nothing in that command ran. It was sent in rule 00's form, `git push -u origin cursor/audit-ws`.
- No STOP and no ruling.

## 11. CI

The base's CI, the first six lines of the root `ci-status.md`; the commit it names is the base:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `593e338054b7ac9fdd7af7348f62aeca948f16f3` (short `593e338`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T21:23:34Z
```

This pull request's last code commit is ce4ae37f1; its one run was on the pushed head 683a7d89e, which adds only this report (run 52907635199). `gh pr checks 300` answered exit 0: every job `pass`, and two `skipping` (Promote to main; Lovable branch guard, DEC-413). No red, no re-run. "Dependency vulnerability audit" passed. The first six lines of `branches/cursor/audit-ws/ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `683a7d89ea1786c8bec94e623f8c35d233dc5b03` (short `683a7d8`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-31T05:42:22Z
```

The run's E2E evidence: passed; flaky (passed on retry) 0; accessibility 212 of 212 page checks clean; server errors 82 lines, 31 messages, 4 off the allowlist (section 13).

## 12. Limits

- Four advisories of one package, one override and one lockfile.
- gitleaks and actionlint did not run on this machine; CI runs them. The diff of `package.json` and `bun.lock` was read for secrets.
- The development server was not started, so its devtools event bus was not exercised on `ws` 8.23.4.
- The built bundles were not searched for `ws`; the first-download check passed with 0 NEAR.

## 13. Findings

One, older than this change and outside its scope. The server-error census still lists four `screening-start screening job … refused transport` messages off the allowlist (stages rules, first, second, apply: 9, 7, 3 and 1 lines), written at `src/server/screening/worker.ts:47`. The run that proved the base tree (52816387226, `lovable/next`) lists the same four with 7, 4, 4 and 2 lines. The record that names these lines, INC-1599 (`docs/tracking/incidental-findings.md:10771`), is marked FIXED for its lock order; the lines have not stopped.

Also read: the flake ledger's last seven days. The ids there with three or more lines each have an incident: OFF-1 (INC-1601), HM-2 and HM-3 (INC-1118).

## 14. Records

- `DEC — DEC-755`
- `INC — INC-1791 closed by this task`
- `INC — the server-error census still lists four "screening-start screening job … refused transport" messages (src/server/screening/worker.ts:47) after INC-1599 was marked FIXED; seen in runs 52816387226 and 52907635199`
- `changelog — ws 8.23.4 for the advisories GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr, GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525 (a development tool; the override's floor and the lockfile)`
- `register row — none`
- `roadmap — none`
- `slip — a bare "git push" was typed for the report commit; the hook refused it and the push was re-typed naming the branch`
