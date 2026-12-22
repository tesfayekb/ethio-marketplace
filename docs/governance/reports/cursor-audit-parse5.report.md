# Package turn: parse5 8.0.1 to 8.1.1 in the lockfile, the patched release for advisory GHSA-wp8c-jm64-5g84 (DEC-717) — report

Base: 4d521258a · Final commit: e8ffe32de · Brief: docs/governance/briefs/cursor-audit-parse5.md (sha256 228792f9729bc2508e82c45b1a59a094dadd365a4b2995d7fbd2faeeb1d9d87b)

Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on e8ffe32 · tree 685e9462e7ec2c679a4a0557d012f3c688015945

## 1. Done / not done, by part and step

- STEP 0 (lane, brief saved, roadmap line 3): done.
- STEP 1 (census, change): done. The change was made by ruling 1's patch.
- STEP 2 (proofs): done, as ruling 1 rewrote the first proof.
- STEP 3 (self-review, ready, push, report): done; the CI result is in section
  11.

## 2. Files changed

`git diff --name-only 4d521258a`:

```
bun.lock
docs/governance/briefs/cursor-audit-parse5-ruling-1.md
docs/governance/briefs/cursor-audit-parse5.md
docs/governance/reports/cursor-audit-parse5.report.md
docs/governance/reports/cursor-audit-parse5.stop-1.md
roadmap.md
```

`package.json` is unchanged.

## 3. Behaviour contract

No route, door, screen or function is touched.

| `bun.lock` entry                  | before   | after    |
| --------------------------------- | -------- | -------- |
| `parse5`                          | 8.0.1    | 8.1.1    |
| `parse5`'s dependency `entities`  | `^8.0.0` | `^9.0.0` |
| `entities`                        | 8.0.0    | 9.0.0    |

`bun.lock`'s sha256 is
aa4a26e32eca172710891ddcfca399d04f9beac4f4dfbdba6f8feb2415eb2b77, the value the
brief and the ruling name.

## 4. Censuses

- Consumers, `rg -n '"parse5"|"entities"' bun.lock` at the base: line 785
  (`entities@8.0.0`), line 901 (`jsdom@30.0.1`, asks `parse5` `^8.0.1`), line 995
  (`parse5@8.0.1`, asks `entities` `^8.0.0`). Both premises hold.
- Imports of `parse5` or `entities` in `src`, `scripts`, `e2e`, `supabase`: none.
- `package.json` names neither; line 102 is `jsdom` `^30.0.1`.
- definition: `bash scripts/audit-gate.sh` on the base failed on one high
  advisory, GHSA-wp8c-jm64-5g84 (`jsdom › parse5`).
- mechanisms: `scripts/audit-gate.sh`; `scripts/restore-lock-addresses.ts` (not
  run, section 10).
- tests, lists, old-file-readers, second-readers, chunk-graph, environments,
  first-download, callee-codes, whole-app-calls, gate-reach, seeded-gates,
  user-cases, permission-owner: not applicable, for the brief's reasons.
- queued: nothing.

## 5. Tests

No test id added, changed or re-pointed. No `e2e/**` change, so no J-audit line.

Red first: `bash scripts/audit-gate.sh` failed on the base ("High or critical
vulnerabilities reported by 'bun audit'"). After the patch it exits 0: "No high
or critical advisories beyond the recorded exceptions.", with the recorded
`picomatch` warning (DEC-531).

`bun install --frozen-lockfile` exits 0 ("2 packages installed"); the installed
versions are `parse5` 8.1.1 and `entities` 9.0.0. No `rm -rf`.

The pre-push gate on the final code tree:

- `bun run typecheck`: exit 0.
- `bun run lint`: exit 0.
- `bunx vitest run scripts --maxWorkers=2`: 210 files passed; 1274 tests passed,
  1 skipped.
- The whole unit suite under jsdom, from the JSON report `bun run checks` wrote:
  1038 test files; 7673 tests, 7672 passed, 0 failed, 1 skipped.
- `bun run checks`:

```
checks (fast): 27 PASS · 0 FAIL · 992s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 39 PASS · 0 FAIL · 29 NOT RUN · 1075s
```

The 29 NOT RUN:

- `Install dependencies` of build-and-check, component-tests, changed-tests,
  i18n-usage-map and bundle-budget: already installed.
- dependency-audit `Install dependencies` and `Audit`: the script does not reach
  the advisory service (the gate was run directly, above).
- scope (2), lovable-guard-ran, red-law: need GitHub's Actions API.
- Workflow lint and the gitleaks scan: pinned linux/x64 binaries, this machine
  is darwin/arm64.
- e2e-preflight (4): needs staging credentials the script never holds.
- e2e (6): merges the browser lanes' artifacts.
- promote (4): only CI promotes.
- semgrep's two SARIF upload steps: GitHub only.

No browser test was run locally: none is added or changed. CI's lanes prove it.
No `[ssr-error]` count: no browser run.

## 6. K2 — siblings that bypass the mechanism

None found. The searches are section 4's: `bun.lock` for `parse5` and
`entities`, and the import search over `src`, `scripts`, `e2e`, `supabase`.

## 7. Allowlists and guards

`scripts/audit-exceptions.txt`: 1 line before, 1 after (`picomatch`). No line
written. No new guard. The conformance tests, which include the guard
self-tests, pass.

## 8. Strings

None.

## 9. Migrations

None.

## 10. Departures

- STOP 1: the repository's hook refused `bun update parse5`
  (`cursor-audit-parse5.stop-1.md`).
- Ruling 1 (`docs/governance/briefs/cursor-audit-parse5-ruling-1.md`, sha256
  1122a6d6f865e3998fd27d04d7c3518263cb9fa957705634a231faefcf4b1a70) replaced
  STEP 1's change and STEP 2's first proof: "`git apply
  cursor-audit-parse5-lock.patch`" (the patch's sha256
  c41d4f79507445378f37ae7e40c7c1a5841e0b322bcb93919b11146077538fd0), then
  "`bun install --frozen-lockfile` … no `rm -rf`".
- So `bun update parse5` and `bun scripts/restore-lock-addresses.ts` did not run;
  the patch carries the registry addresses.
- The brief and the ruling name Claude Sonnet 5.5; this chat runs Claude Sonnet
  5.6.

## 11. CI

The base, `ci-evidence`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `4d521258a8d8b8ef6639057f12e8859ce9a05fc7` (short `4d52125`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-21T16:46:52Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50845924759
```

The commit reported equals the base. No red of an earlier turn to fix.

This pull request's run on bb345931c (the stop): failed on "Dependency
vulnerability audit" only, run 50967318660. Class (e), expected: the advisory
was not yet patched. Fixed by e8ffe32de. No re-run.

Marking the pull request ready started run 50971734276 on bb345931c; the push
cancelled it.

The run on e977496f6, the pushed head (e8ffe32de's code tree with this report),
run 50971750523, from `ci-evidence`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `e977496f67aa6d40fb09bead7961fd64425ae5e4` (short `e977496`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T04:43:03Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50971750523
```

`gh pr checks 250`: 46 pass, 2 skipping, none failing.

- pass: Analyze (actions), Analyze (javascript-typescript), Analyze (python),
  CodeQL; Browse-path guard; Build, typecheck, lint; Changed test files, each
  alone; Component tests; Dependency vulnerability audit; E2E (Playwright,
  ethio-staging); E2E lanes 1–16, email, repeat, smoke, webkit, Backend images
  and the lanes' summary; E2E preflight; First-paint bundle budget; Gitleaks
  secrets scan; Hardcoded string scan; Import gate guard; Listing-write seam
  guard; Lovable branch guard ran; Marketplace weight guard; Migration linter;
  Red law; Scope; Semgrep (enforcing on ERROR); Semgrep OSS; i18n used-on map.
- skipping: Lovable branch guard (DEC-413); Promote to main.

## 12. Limits

- Gitleaks and actionlint did not run here; CI's run passed. A pattern search of
  the diff for keys and passwords found nothing.
- No browser test ran locally.

## 13. Findings

- The hook refuses `bun update` in every turn
  (`.cursor/hooks/judge-packages.ts:39` and `:51`), while rule 50's never-run
  list reads as allowing an update the brief names. A package brief that orders
  an update cannot be carried out.
- (The self-review's MINOR.) `git apply` is in neither the Allowed nor the Never
  list of `.cursor/rules/00-protocol.mdc:225-236`. It was run because ruling 1
  names it and the hook admits it. A ruling that carries patches would be
  clearer with the form listed there.

## 14. Records

DEC — DEC-717, as the brief's DESIGN paragraph writes it (the number is the
brief's).

changelog — parse5 8.1.1 for advisory GHSA-wp8c-jm64-5g84 (a development tool;
the lockfile only)

slip — the brief ordered `bun update parse5`, which the repository's hook refuses
in every turn (ruling 1, item 1).
