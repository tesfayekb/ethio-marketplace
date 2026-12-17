# Cursor's task vite-817: the build tool vite moves from 8.1.6 to 8.1.7, which a published advisory demands (INC-1656, DEC-701) — report

Base: 73ffefdde · Final commit: c27d8926122ea597eb545b59e823820d8561705b · Brief: docs/governance/briefs/cursor-vite-817.md (sha256 2964ef982852df76c72831275203c2e77d1644963108fda74b55488cebb3f8bf)
Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on c27d892 · tree eba281e7580cf3c780248d2ac58debeb771d2474

## 1. Done / not done, by part and step

- STEP 0 — done. `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/vite-817 origin/dev` (`origin/dev` = `73ffefdde`, the brief's Base; it had not moved at the last fetch). The brief was saved by `cp` from the attached folder and compared: `shasum -a 256 docs/governance/briefs/cursor-vite-817.md` printed `2964ef982852df76c72831275203c2e77d1644963108fda74b55488cebb3f8bf`, equal to `expected.txt`. Roadmap line 3 names the brief (one line changed, `bunx prettier --check roadmap.md` passes). Commit `68cfab8fa` `cursor-vite-817: task saved`.
- STEP 1 — done: §4.
- STEP 2 — done, in the one code commit `c27d89261` `cursor-vite-817: vite 8.1.6 to 8.1.7, one vite in the lock`: `package.json` (one line), `bun.lock`, the document's section (proved byte for byte, §4 "tests"/§5).
- STEP 3 — done up to the push: `bunx vitest run scripts/conformance/lockfile-hosts.test.ts` (3 passed); `bun run build` (exit 0); `node scripts/check-bundle-size.mjs` (exit 0, `Bundle budget OK.`); `bunx prettier --check` on `package.json`, `docs/features/dependency-audit.md`, `roadmap.md` (clean); `bun run checks` on the final tree (§5); `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-vite-817.md --at 73ffefdde` (below); the self-review (the `Review:` line above).
- The push, the pull request and CI — done: one push of `cursor/vite-817`, then `gh pr create` → [#230](https://github.com/tesfayekb/ethio-marketplace/pull/230); `gh pr checks 230 --watch --interval 60` ran to the end; every check is green on the pull request's head `c335a30dc` (§11). This report's last commit, `cursor-vite-817: report`, completes §1 and §11 and is pushed after the run above; it changes records only.

`check-go` output, pasted:

```
[check-go] at 73ffefdde0957ae0d2ab3e71939aa863aa991dc0 (--at 73ffefdde): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-P38c88; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

## 2. Files changed

`git diff --name-only 73ffefdde` (the report is the sixth path; it is committed after the code):

```
bun.lock
docs/features/dependency-audit.md
docs/governance/briefs/cursor-vite-817.md
docs/governance/reports/cursor-vite-817.report.md
package.json
roadmap.md
```

New files (`git ls-files`): `docs/governance/briefs/cursor-vite-817.md`, `docs/governance/reports/cursor-vite-817.report.md`. Every path is in the brief's item list or the standing allowance (briefs, reports, roadmap line 3, `docs/features/**`). `git diff --name-only 73ffefdde -- supabase src e2e scripts .github | wc -l` printed `0`.

## 3. Behaviour contract — answer tables before → after

No route, door, screen or function is touched (no source file changes). The one changed answer is the build's output under vite 8.1.7 (rolldown 1.1.5 → 1.1.8), read by `node scripts/check-bundle-size.mjs` on my own builds (before: the base's lockfile at `68cfab8fa`, whose code is the base's; after: `c27d89261`):

| Reading | Before | After |
| --- | --- | --- |
| Entry JS (ceiling 214 KiB) | 213.5 KiB | 213.4 KiB |
| Entry CSS (ceiling 24 KiB) | 22.3 KiB | 22.3 KiB |
| Pages in the per-page table | 67 | 67 |
| Pages smaller / larger / unchanged (the check prints 0.1 KiB steps) | — | 40 / 0 / 27 |
| Every page's ceiling (the number after the slash) | — | identical to before |
| Entry-closure chunks | `index-INI523J9.js` 133.8 KiB, `shared-shell-BqAvA5Hr.js` 31.5 KiB | `index-mHEmFtJ5.js` 133.8 KiB, `shared-shell-Be2F9on2.js` 31.5 KiB |

Every other chunk line of the closure listing is identical (name and size) in both outputs; only the two content hashes above differ (`diff` of the two outputs, 98 lines each). Build warnings: 41 before, 41 after, the same set (`diff` of the sorted `^Warning:` lines printed nothing).

## 4. Censuses

- CENSUS-ITEM consumers: `rg -n "8\.1\.6" package.json scripts .github src e2e` → one hit: `package.json:107:    "vite": "^8.1.6",`. `bun audit` before the change (full output kept at `/tmp/ethio-scratch/cursor-vite-817/audit-before.txt`), its lines for vite:

  ```
  vite  >=8.0.0 <8.1.7
    (direct dependency)
    @lovable.dev/vite-tanstack-config › vite
    @tailwindcss/vite › vite
    @tanstack/react-start › vite
    @tanstack/router-plugin › vite
    @vitejs/plugin-react › vite
    nitro › vite
    vite-tsconfig-paths › vite
    vitest › @vitest/mocker › vite
    critical: Vite: Network-exposed development server permits remote code execution - https://github.com/advisories/GHSA-p4f5-76q4-ffq7
  ```

  Its summary line: `12 vulnerabilities (1 critical, 9 moderate, 2 low)`. After the change: `10 vulnerabilities (9 moderate, 1 low)`; no critical or high line, no `vite` line, and no `tsx` line (the `vite › tsx › esbuild` low finding left with the nested copy's `tsx`).
- CENSUS-ITEM definition: the advisory's range is vite >=8.0.0 <8.1.7 (the audit line above); the fix is the lockfile's `vite@8.1.7`: `rg -o '"[^"]*vite": \["vite@[0-9.]+' bun.lock` prints one line, `"vite": ["vite@8.1.7`. `rolldown` entries: `"rolldown": ["rolldown@1.1.0` (the hoisted copy, unchanged) and `"vite/rolldown": ["rolldown@1.1.8` (vite's own; was 1.1.5). `node_modules/vite/package.json` reads `"version": "8.1.7"`; `node_modules/vitest/node_modules/*/package.json` matches nothing (no nested vite).
- CENSUS-ITEM tests: `scripts/conformance/lockfile-hosts.test.ts` — CF-LOCK-1 reads `bun.lock` and requires every URL to be on `registry.npmjs.org` (and no entry without its address); after this task it reads 696 addresses, all `https://registry.npmjs.org` (`rg -o '[a-z][a-z0-9+.-]*://[^/"[:space:]]+' bun.lock | sort | uniq -c` → `696 https://registry.npmjs.org`); CF-LOCK-2 (planted private URL) and CF-LOCK-3 (a Bun-written lock fails before the restore step and passes after) run on planted text, not on the lockfile. `bunx vitest run scripts/conformance/lockfile-hosts.test.ts` → `Test Files  1 passed (1)`, `Tests  3 passed (3)`. The document's new section is byte for byte the brief's block: the lines between the brief's fences and the doc's lines from its heading to the end of file are both 8 lines with sha256 `836988ba5f781c260da24b59c75bdda49a3c7f00dc271df5eedca49488eaff8e` (`cmp` printed nothing; scratch copies under `/tmp/ethio-scratch/cursor-vite-817/`).
- CENSUS-ITEM lists: `scripts/audit-exceptions.txt` read and not changed (one line: `GHSA-fc5q-39xc-vjpf … until 2027-01-31 | DEC-531 | build-only picomatch`); no other list moves (`git diff --name-only 73ffefdde` in §2).
- CENSUS-ITEM old-file-readers: not applicable — no file moves.
- CENSUS-ITEM second-readers: not applicable — no export moves between modules.
- CENSUS-ITEM chunk-graph: §3 (the two hashed chunks; the rest identical in name and size). `node scripts/check-bundle-size.mjs` before: `JS: 213.5 KiB / 214 KiB — ok`, `CSS: 22.3 KiB / 24 KiB — ok`, `Admin code in the entry's closure: 0 module(s), each allowlisted (BC-16) — ok`; after: `JS: 213.4 KiB / 214 KiB — ok`, `CSS: 22.3 KiB / 24 KiB — ok`, same admin line, `Bundle budget OK.`; it names no page. The gate's own `bundle-budget › the NEAR band (R4)` read `0 NEAR`.
- CENSUS-ITEM environments: no new secret and no new setting (`git diff --name-only 73ffefdde -- .github scripts` empty; `.env*` never opened).
- CENSUS-ITEM mechanisms: the dependency audit (`scripts/audit-gate.sh`, its list `scripts/audit-exceptions.txt`) and the lockfile's address mechanism (`scripts/restore-lock-addresses.ts`, CF-LOCK-3), both used as they are; nothing forked.
- CENSUS-ITEM callee-codes: not applicable — no door changes.
- CENSUS-ITEM cell-meaning: not applicable — no dial and no country cell changes.
- CENSUS-ITEM first-download: as §3 and the chunk-graph item: no page grew; no ceiling line (`scripts/route-budgets.mjs`, `scripts/check-bundle-size.mjs`) changes, the check passing. The brief's prototype reported movements of 1 B to 71 B; the check prints 0.1 KiB steps, so I read 40 pages 0.1 KiB smaller and none larger; I did not measure bytes.
- CENSUS-ITEM premises: (1) SOURCE: `bun audit` on the base names GHSA-p4f5-76q4-ffq7 for vite <8.1.7 (the paste above). (2) SOURCE: the lockfile's own `vite@8.1.7` entry carries the registry's declared dependencies, `"rolldown": "~1.1.7"` (read from `git diff bun.lock`); I did not query the registry any other way. (3) SOURCE: `.github/workflows/ci.yml` runs `bash scripts/ci/with-deadline.sh 300 2 -- bun install --frozen-lockfile` at lines 218, 276, 307, 406, 511, 614 (the `dependency-audit` job) and 655 (`rg -n 'bun install --frozen-lockfile' .github/workflows/ci.yml`); `bun install --frozen-lockfile` locally printed `Checked 553 installs across 621 packages (no changes)`.
- CENSUS-ITEM whole-app-calls: not applicable — no route or screen changes.
- CENSUS-ITEM findings: §13.
- CENSUS-ITEM gate-reach: no test's outcome is gated by a switch this task changes (the brief's statement; `git diff --name-only 73ffefdde -- src e2e scripts` is empty, so no test, spec or switch changed).
- CENSUS-ITEM seeded-gates: none; this task changes no dial or switch.
- CENSUS-ITEM user-cases: not applicable — nothing a person sees changes.
- CENSUS-ITEM permission-owner: not applicable — no new door and no new permission.
- CENSUS-ITEM queued: nothing earlier is queued for this task.
- Beyond the brief's items — who reads the packages the nested copy brought: `tsx`, `get-tsconfig`, `resolve-pkg-maps` and tsx's own `esbuild` left the lockfile. `rg` over `package.json` scripts, `.github`, `scripts`, `e2e` and the config files for the tool in a command position (`bunx tsx`, `npx tsx`, `--import tsx`, a `"tsx"` string) found only file-extension lists (`["ts", "tsx", …]` in `scripts/brief/go-laws.ts:77`, `scripts/conformance/fonts.test.ts:92`, `scripts/conformance/unused-deps.test.ts:35`, `scripts/conformance/lane-seed.test.ts:46`); no invocation of the tool.

## 5. Tests

- Ids added / changed / re-pointed: none (`git diff --name-only 73ffefdde -- src e2e scripts` is empty). Red-first: not applicable — no defect in the repository's code is fixed by a test; the advisory is fixed by the lockfile.
- `bunx vitest run scripts/conformance/lockfile-hosts.test.ts`: 1 file, 3 tests passed.
- `bun run typecheck`: `tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`, exit 0. `bun run lint`: `eslint . --max-warnings 0`, exit 0.
- `bun run checks` on the final tree (HEAD `c27d89261`, tree clean before and after): last line `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 966s`; its fast line `checks (fast): 27 PASS · 0 FAIL · 883s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard`. The gate prints one PASS/FAIL line per step and no unit-test totals, so I give none (the brief's CHECKED line quotes the supervisor's own run: 240 test files, 1351 tests; I did not reproduce those counts). The NOT RUNs, each with the gate's own reason:
  - `scope › Decide whether the lanes run`, `scope › Index the code tree the lanes prove`: Actions API artifacts, GitHub only.
  - `lovable-guard-ran › Judge the guard's run (INC-1460)`: reads the Actions API, GitHub only.
  - `build-and-check › Workflow lint (actionlint, pinned)` and `secrets-scan › Secrets scan (gitleaks, pinned)`: pinned linux/x64 binaries; this machine is darwin/arm64.
  - `Install dependencies` in `build-and-check`, `component-tests`, `changed-tests`, `i18n-usage-map`, `bundle-budget`: the sandbox's dependencies are already installed (the lockfile install was done by hand above).
  - `dependency-audit › Install dependencies`, `dependency-audit › Audit`: "the advisory service it asks is not reachable from the sandbox; CI's verdict is the judge" (`scripts/ci/turn-checks-allowlist.txt:10`). I ran the audit by hand regardless, see §12.
  - `e2e-preflight › *` (four steps): compares migrations with ethio-staging through credentials the script never holds.
  - `e2e › *` (six steps): merges the browser lanes' artifacts from GitHub.
  - `promote › *` (four steps): only CI promotes (DEC-020).
  - `semgrep › Upload SARIF`, `semgrep › Warn: the SARIF upload failed`: GitHub only.
- Browser tests: none owed locally (the brief's OWED RUN); none run. CI's lanes, with the whole browser suite on the build vite 8.1.7 makes, are the proof (§11).
- J-audit line: not applicable — `e2e/**` unchanged.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "8\.1\.6" package.json scripts .github src e2e` (one hit, the line this task changes); `rg -n 'vite@8|vite 8\.1\.|vite.*\^8\.1' --glob '!bun.lock' --glob '!docs/governance/**' --glob '!docs/tracking/**'` (the records of earlier turns that name 8.1.6, left as history: `roadmap.md:709`, `docs/_changelog.md:1010`, `docs/spec/spec-ledger.md:4308` and `:4374`, `docs/features/dependency-audit.md:146-147`; plus this task's own lines); the `tsx` census in §4. No place bypasses the audit's mechanism or the lockfile's address mechanism: none found.

## 7. Allowlists and guards

- `scripts/audit-exceptions.txt`: 1 line before → 1 line after, unchanged. No line added.
- `scripts/conformance/lockfile-hosts-allowlist.txt`: unchanged (`git diff --name-only` in §2).
- No allowlist or census was touched, so no new line has a reason or an `until`. Guards that ran with it: CF-LOCK-1…3 alone (§5) and every census in `laws-first › scripts/ tests first` (PASS, 220 s) and `component-tests` (PASS, 513 s) inside `bun run checks`; `scripts/audit-gate.sh` by hand (§12).

## 8. Strings

None — FLAG `no-new-string`; `i18n-usage-map › The build's map equals a fresh generation` PASS in `bun run checks`; no `src/i18n` file changed.

## 9. Migrations

None — FLAG `no-migration`; `git diff --name-only 73ffefdde -- supabase | wc -l` printed `0`.

## 10. Departures

1. **`bun scripts/restore-lock-addresses.ts` after the second `bun install`.** The brief's item 2 names `bun install` only. Bun 1.3.14 rewrote `bun.lock` with no address on any entry (the 696 package entries all had `""`, CF-LOCK-3's shape; the `bun.lock` diff was `697 insertions, 757 deletions` by `git diff --numstat`). I ran the repository's own step (INC-1410; the same flow is recorded for the ws remediation at `docs/features/dependency-audit.md:185`): `restore-lock-addresses: from the base 678, derived 18, base differs from the registry's spelling 0`. It changes no version and no integrity hash; every address is `https://registry.npmjs.org/…`; the lock's diff is then `19 insertions, 79 deletions` (`git diff --numstat 73ffefdde -- bun.lock`). Without it CF-LOCK-1 fails.
2. **Entries of the lockfile that `bun install` changed beyond vite's and its own rolldown's** (named with old → new, as DECIDE-AND-NAME asks):
   - removed, expected by the brief: `tsx@4.21.0`, `get-tsconfig@4.14.0`, `resolve-pkg-maps@1.0.0`, tsx's own `esbuild@0.27.7` and its 26 `@esbuild/<platform>@0.27.7` entries (nothing in `package.json` names them);
   - vite's own rolldown subtree: `rolldown@1.1.5` → `1.1.8` and its 15 `@rolldown/binding-<platform>@1.1.5` → `1.1.8` entries;
   - `@napi-rs/wasm-runtime` under rolldown's wasm binding (`vite/rolldown/@rolldown/binding-wasm32-wasi/@napi-rs/wasm-runtime`): `1.2.5` → `1.1.6` — a step down, because rolldown 1.1.5's binding asked `^1.1.6` (resolved to 1.2.5) and 1.1.8's binding pins `1.1.6` (read from the two lock lines). It is an optional wasm-only package under vite's rolldown; the hoisted copies (`@napi-rs/wasm-runtime@1.1.4`, `@tailwindcss/oxide-wasm32-wasi/@napi-rs/wasm-runtime@1.1.4`) are unchanged.
   - No direct dependency of `package.json` other than vite changed version (the lockfile's workspace section differs in the one `vite` line; `git diff package.json` is one line). No second vite entry remains.
3. **Roadmap line 3's wording.** The brief says `Previous: ` + the line as it stands after `The brief in force: `. Every earlier turn keeps the whole old line after `Previous: ` (for example `d3fd8cfca`, `cursor-stage3-a1b: task saved`), including its own `The brief in force: ` words; I did the same so the chain reads alike. The guards read only the first brief named on line 3.
4. **No draft pull request existed.** The task is `NO STOP`, so nothing had opened a draft; the brief's "mark the pull request ready FIRST, then ONE push" had nothing to mark. The branch was pushed once and the pull request opened with `gh pr create` as a regular (not draft) pull request, [#230](https://github.com/tesfayekb/ethio-marketplace/pull/230). (Rule 80's push judge also requires this report, with its READY line, committed alone before the push; it is.)
5. The temporary manifest constraints of item 2 were used as the brief writes them (the line `"vite": "8.1.7",` and the override `"vite": "8.1.7",` first in `overrides`; `bun install` printed `+ vite@8.1.7 (v8.4.4 available)` and `5 packages installed`; then the override removed and the line set to `^8.1.7`; the second `bun install` printed `Checked 553 installs across 621 packages (no changes)`); only the final state is committed (`git diff 73ffefdde -- package.json` is the one `vite` line).

STOPs and rulings in the turn: none.

## 11. CI

Base (dev `73ffefdde`), the first six lines of `ci-status.md` read from `origin/ci-evidence:docs/tracking/ci-status.md` after a fresh `git fetch origin ci-evidence dev`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `73ffefdde0957ae0d2ab3e71939aa863aa991dc0` (short `73ffefd`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-16T22:11:12Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49915360710
```

Two-step check: the conclusion is FAILURE; the reported commit equals the base (`git rev-parse origin/dev` = `73ffefdde0957ae0d2ab3e71939aa863aa991dc0`), so it is current, not stale. The job table lists one failure of its twenty: `Dependency vulnerability audit (enforcing on high/critical)`; `guards-last-failure.md` for the same run names that job's step Audit (`High or critical vulnerabilities reported by 'bun audit'.`). This is the red the task names as expected (rule 40 (c)) and is this task's subject; no other job is red. `e2e-last-failure.md`: the run ran no lanes (the code tree was proven by run 49834837662). Flake ledger read whole (1,580 lines): §13.

Reds of an earlier turn: the dependency audit's red is this task's subject; that it is gone is for this pull request's CI to show (below), not for my local runs.

This pull request's own runs — [#230](https://github.com/tesfayekb/ethio-marketplace/pull/230) (base `dev`, not a draft, `MERGEABLE`), one push, one run: [49967837861](https://github.com/tesfayekb/ethio-marketplace/actions/runs/49967837861), event `pull_request`, head `c335a30dc5481203cb7d25515e477e2fe4b994ba`. That head is the last code commit `c27d89261` plus this report's first commit; `git diff --name-only c27d89261 c335a30dc` prints one path, `docs/governance/reports/cursor-vite-817.report.md`. The first six lines of `branches/cursor/vite-817/ci-status.md` on `origin/ci-evidence`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `c335a30dc5481203cb7d25515e477e2fe4b994ba` (short `c335a30`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-17T03:47:37Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49967837861
```

Two-step check: SUCCESS, and the commit is the pull request's head, so current. `gh pr checks 230` (read once after `gh pr checks 230 --watch --interval 60` returned): 47 lines, 45 `pass`, 2 `skipping`, 0 `fail` — the skipped two are `Promote to main (fast-forward on green)` (it runs only on `dev`) and `Lovable branch guard (DEC-413)` (not for a `cursor/` branch). The 45 include `Dependency vulnerability audit (enforcing on high/critical)`, `Build, typecheck, lint`, `Component tests`, `Changed test files, each alone`, `First-paint bundle budget (gzipped ceiling)`, `Gitleaks secrets scan`, `Semgrep (enforcing on ERROR)`, `Marketplace weight guard`, `Browse-path guard`, `Hardcoded string scan`, `i18n used-on map is fresh`, `Migration linter`, `E2E preflight`, `E2E (Playwright, ethio-staging)` (the merged verdict), and every lane under `E2E lanes`: Backend images, Lanes 1 to 16, email, repeat, smoke, webkit, and the summary. `branches/cursor/vite-817/e2e-last-failure.md` reads `last E2E run 49967837861 passed`, `Lanes: ran — no proven code tree` (so every lane ran on this tree), `Repeat: nothing to repeat`; it names commit `2d0d03c425fa4e8fa9852a1499304503078d2498`, which `gh api repos/tesfayekb/ethio-marketplace/git/commits/<sha>` (a read) shows to be GitHub's merge of `c335a30dc…` into `73ffefdde…` in the same run (the lanes ran on my head merged into the unmoved base). `guards-last-failure.md` for the branch: `No failed build/guard jobs in this run.`

The clean-audit verdict (CI's): the `dependency-audit` job's Audit step printed `No high or critical advisories beyond the recorded exceptions.` (read from `gh run view 49967837861 --job 154018564622 --log`).

Reds of this pull request's own runs: none, so no class, cause or fixing commit; re-runs: none. DEC-701's frozen rule: KEEP — CI's run on the last code commit passes, and no failure exists whose body names vite, rolldown, nitro or the build.

The final "every check green" line goes on the pull request as a comment (rule 00 step 10), not here.

## 12. Limits

- The clean-audit verdict is CI's job `dependency-audit`. I also ran `bun audit` and `bash scripts/audit-gate.sh` on this computer, and both reached the advisory service: `bun audit` → `10 vulnerabilities (9 moderate, 1 low)`; the gate → exit 0, `No high or critical advisories beyond the recorded exceptions.` (the picomatch line only, as a warning). That is local evidence, not the verdict; `bun run checks` itself marks the audit NOT RUN (§5).
- No browser test ran locally (the brief owes none; CI's lanes are the proof). Gitleaks and actionlint did not run (pinned linux/x64 binaries; this machine is darwin/arm64): I read the staged diff by eye before the commit (versions, registry addresses and public integrity hashes in the lock; no key-, token- or password-shaped text), and CI's gitleaks job judges.
- The "before" numbers come from a build of this tree at the base's lockfile (commit `68cfab8fa`: the base's code plus the saved brief and line 3), in the same working directory, not from a second worktree; the byte-level size of each chunk was not measured (the check prints 0.1 KiB steps).
- A first start of `bun run checks` in the background died with its launcher shell after five seconds and produced one output line; it was discarded, and the run reported in §5 is the second, whole run.
- `e2e-last-failure.md` for the branch also reads `Post-test warnings: 57`; I read the count only, not the warnings, so I make no claim about what they are or whether they predate this change.
- Lane LS3A's page ceilings are measured after this task is on dev (the brief's limit).
- `bun run checks` prints no unit-test totals; none are claimed.

## 13. Findings

- `scripts/ci/turn-checks-allowlist.txt:10` says the advisory service "is not reachable from the sandbox"; on this computer `bun audit` and `scripts/audit-gate.sh` reached it and answered (§12), so the gate's NOT RUN reason may be stale here, or only true in the sandbox. MINOR; for the supervisor.
- The brief's item 2 omits `bun scripts/restore-lock-addresses.ts`, which every `bun install` that rewrites the lock needs (CF-LOCK-3; the ws entry of `docs/features/dependency-audit.md:185` names it). A future package-turn brief that names `bun install` alone sends the executor through the same discovery. MINOR.
- Flake ledger, last seven days (2026-12-09 → 2026-12-16, 41 lines; `ci-evidence:docs/tracking/flake-ledger.md`): three tests have three or more lines: `OFF-1` (5 lines; covered by INC-1601, open), `AG-1` (3 lines; INC-1382 exists), and `PR-23` (`e2e/posting-routes.spec.ts:1077`, 4 lines, all on 2026-12-13, ledger lines 1551, 1552, 1557, 1559, `desktop-1280` and `mobile-360`). For PR-23 my `rg -w 'PR-23' docs/tracking/incidental-findings.md` finds only INC-511 (2026-10-09, a different cause: a row count of a ledger the same call prunes) and no incident for these December lines; I could not read the traces. None of this is caused by this change (the lines predate it); the rule makes a test with three lines in seven days and no incident a finding.
- The brief's `Base: dev 73ffefdde` stands at the end of the first line, not on a line of its own; `grep -c '^Base: dev'` prints 0. `CF-BRIEF-1` and `check-go` read it correctly (both pass), so this is a form note only. MINOR.
- `branches/cursor/vite-817/e2e-last-failure.md` (run 49967837861) reads `Measured lane spread (DEC-375 b): mean 566 s, largest 727 s (lane 1, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights`. The run still passed; the weights are the supervisor's plan, not this task's. MINOR; for the supervisor.
- Security: none found beyond the advisory itself. The repository is public; this branch's text names only the published advisory (its id, its title, the range) and that the site runs no development server.

## 14. Records

- changelog — vite 8.1.6 to 8.1.7: the dependency audit's advisory GHSA-p4f5-76q4-ffq7 (INC-1656, DEC-701)
- DEC — DEC-701 (the supervisor, under G42 and G22, on DEC-213's precedent of 20 Oct; the operator's word "vite yes"): vite moves from `^8.1.6` to `^8.1.7`, the advisory's first fixed release on our 8.1 line, with the lockfile held at vite 8.1.7; one turn holding nothing else. FROZEN RULE, written before any run: KEEP when CI's run on the last code commit passes, apart from failures whose bodies name a cause other than this change (each named). REVERT (`git revert` of the turn's code commit) when the build, the typecheck, a unit test or a browser test fails with a body that names vite, rolldown, nitro or the build and one fix inside this task's files does not clear it; the advisory then goes to the operator as a dated exception line, his decision.
- INC — INC-1656's status: "fixed by this task".
- register row — none (the brief: no new row; the dependency audit's row stands).
- roadmap — none dictated beyond line 3, which this lane wrote.
- slip — none.
