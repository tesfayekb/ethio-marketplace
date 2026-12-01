# CURSOR BUNDLE C10 — a staging key that was replaced on the server is named on the next push and at the nightly's start, by the key's own name, never by a wall of failed tests — report

Base: e2fe414e3 · Final commit: f87d4996b (ruling 5's, the lane's last code commit; Part A's was 15f8206e6 and Part C's 05a5c1ff9; the commit after it records this report only) · Brief: docs/governance/briefs/cursor-bundle-c10.md (sha256 c59505ee88db1f648b6af9af12faa34bc482c8cd9cbdf115284cb269506d1fbe, equal to the carrier's `expected.txt`)
Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on f87d499
Earlier reviews, unchanged: Part A `READY · 0 BLOCKER · 1 MAJOR · 3 MINOR · on 15f8206`; Part B `READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 4f4cbce` (stop-2 §3); Part C `READY · 0 BLOCKER · 1 MAJOR · 5 MINOR · on 05a5c1f` (below).

Pull request: https://github.com/tesfayekb/ethio-marketplace/pull/156

## 1. Done / not done, by part and step

- Step 0: done. The brief is saved by scripted copy (`cp`), `sha256sum` equal to the carrier's; roadmap line 3 written (`bunx prettier --check roadmap.md` clean); commit `e4cf5d745` `cursor-bundle-c10: task saved`. `origin/dev` was `e2fe414e3` = the brief's base; the tree was clean on the new branch `cursor/bundle-c10`.
- Step 1 (census): done, §4. No stop. Two things the census met that the brief did not name are in §10 and §13.
- Step 2: done, commit `e0c2d1a34` `cursor-bundle-c10: the preflight proves both staging keys`: the captures (`scripts/fixtures/staging-key-answers/`), the verdict function (`keyVerdict`), the proof inside the preflight and under `--keys`, the self-test's eight key cases, `scripts/e2e-migration-preflight.test.ts` STK-1…STK-7.
- Step 3: done, commit `952b9d854` `cursor-bundle-c10: the nightly proves its keys first`: the nightly's step `Staging keys (INC-1428)` before `Staging gate (DEC-168)`, and the doc (`docs/features/ci-guards.md`, the key proof and WHERE THE STAGING KEYS LIVE). `actionlint` could not run here (§12).
- Step 4: done, §5. Two review fixes followed: `3c3d85379` (a body that is no JSON object gives no message, so no line can quote a page or plain text) and `15f8206e6` (a run whose keys hold says so by their names, so CI's log shows the proof ran).
- Step 5: the push and the pull request are above; CI is §11.
- Step 6: this report.
- Ruling 5 (the dependency audit's new advisory GHSA-37g9-w4hg-h9qr, `ws` below 8.23.0, high; reached only through `@lovable.dev/vite-tanstack-config › @tanstack/devtools-vite › @tanstack/devtools-event-bus › ws`, a development tool): done. The ruling and its patch saved by `cp` (sha256 `9f6a0f4fde291c00ead9fe4a1a7d60a0178cb32a81c05d952492265d7c25c1f0` and `4d36b41b36bc94b5e699c997a9ddec99b93b5e8f6f4cb1194e9e866d9100b1a2`, equal to `expected.txt`), named on roadmap line 3 after ruling 4 (ruling 4 had not been named there; it is now) in commit `65c43f832`; `git merge --ff-only origin/cursor/bundle-c10` answered "Already up to date". The change, commit `f87d4996b` `cursor-bundle-c10: ws to its patched release (INC-1434)`, three files alone: `package.json` gains `"ws": "^8.23.0"` in `overrides` after `"launch-editor"`, `bun.lock` resolves `ws@8.23.1` (was 8.21.0), `docs/features/dependency-audit.md` gains the 2026-12-01 entry. `bun install` (2 packages installed), then `bun scripts/restore-lock-addresses.ts` (`from the base 725, derived 1, base differs from the registry's spelling 0`); the changed lines of `git diff -- package.json bun.lock` equal the supervisor's patch line for line (compared by script: `SAME_CHANGED_LINES`). `bunx vitest run scripts/conformance/lockfile-hosts.test.ts`: `Tests  3 passed (3)`. `bun audit --audit-level=high` printed only its banner and exit 0 on this machine (the advisory service is not reachable here; the ruling's own run read `No vulnerabilities found`; CI's dependency job is the judge). E2E census `rg -n -w 'ws|devtools-event-bus|devtools-vite' e2e/`: no line. Self-review (rule 80) of the commit: SCOPE three files, all named by the ruling (the doc entry is standing allowance `docs/features/**`); BEHAVIOUR no code; BANNED PATTERNS none (no secret in the diff: a package line, a lock address and checksum, a doc entry); ONE MECHANISM the override is the lane's existing form (`overrides`, as for nanoid and launch-editor); TESTS the lockfile-hosts census; MIGRATIONS none; DOCS the dated entry in the 2026-08-04 form; SECURITY the advisory closed by the patched release. `bun run checks`: `checks: 39 PASS · 0 FAIL · 26 NOT RUN · 954s`, `exit 0` (the dependency audit's two steps are among the NOT RUN: the advisory service is not reachable here). One push follows; nothing was running to cancel.

## 2. Files changed

`git diff --name-only e2fe414e3`:

```
.github/workflows/nightly-e2e.yml
bun.lock
docs/features/ci-guards.md
docs/features/dependency-audit.md
docs/governance/briefs/cursor-bundle-c10.md
package.json
roadmap.md
scripts/conformance/provider-errors-allowlist.txt
scripts/e2e-migration-preflight.test.ts
scripts/e2e-migration-preflight.ts
scripts/fixtures/staging-key-answers/answers.json
scripts/fixtures/staging-key-answers/capture.ts.txt
```

New files, proven by `git diff --name-status e2fe414e3` (`A`): the brief, `scripts/e2e-migration-preflight.test.ts`, `scripts/fixtures/staging-key-answers/answers.json`, `scripts/fixtures/staging-key-answers/capture.ts.txt`. Every path is in the brief's SCOPE or the standing allowance (`docs/governance/briefs/**`, line 3 of `roadmap.md`, `docs/features/**`, `scripts/conformance/*-allowlist.txt`); the one allowlist line is a Departure (§10, item 9). `.github/workflows/ci.yml`, `e2e/**` and `src/**` are untouched.

## 3. Behaviour contract — answer tables before → after

`scripts/e2e-migration-preflight.ts` (default run, `--dry`, new `--keys`), as read at `e2fe414e3` against the tree:

| Case | Before | After |
| --- | --- | --- |
| Both keys live, ledger present | `[e2e:preflight] migration parity OK via public.e2e_migration_ledger() …`, exit 0 | the same line, preceded by `[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.`; exit 0 (run in this tree against ethio-staging) |
| Service key refused | the ledger error went to `degraded` (`PREFLIGHT DEGRADED … Invalid API key — apply 20260817054246 …`), then the object probe | `STAGING KEY REFUSED: E2E_SUPABASE_SERVICE_ROLE_KEY — ethio-staging answered 401 (Invalid API key); replace the copy this run holds with a live key` (plain, then `::error::`); exit 1; no degraded notice |
| Publishable key refused or unset | never read; the preflight ran | the same line for `E2E_SUPABASE_PUBLISHABLE_KEY` (`— (unset);` when empty); exit 1. A run with no publishable key used to pass the preflight (§13 item 5) |
| Service key unset | `[e2e:preflight] E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY must be set (staging only).`, exit 1 | `STAGING KEY REFUSED: E2E_SUPABASE_SERVICE_ROLE_KEY — (unset); …`, exit 1 |
| `E2E_SUPABASE_URL` unset | the message above | `[e2e:preflight] E2E_SUPABASE_URL must be set (staging only).`, exit 1 |
| Production reference in the address | `Refusing to probe ethio-prod…` before any request | the same text, still before either request (`stagingUrl`) |
| Ledger answers 5xx or the request fails or runs past 10 s | `degraded`, then the object probe | `STAGING UNREACHABLE: the ledger call (E2E_SUPABASE_SERVICE_ROLE_KEY) …`, exit 1 (brief behaviour 2) |
| Ledger function absent (PGRST202) | `degraded`, then the object probe | unchanged: the key holds, the degraded notice names the ledger migration |
| Ledger answers any other non-5xx error that names no key (e.g. a 403 `permission denied`) | `degraded` | unchanged (§13 item 2) |
| Staging behind | `STAGING BEHIND: apply <file> …`, exit 1, the parity job's loop waits | unchanged |
| `--keys` | did not exist | the proof alone; exit 0 and the "hold" line, or the refusal lines (plain and `::error::`) and exit 1 |

`e2e/global-setup.ts:445` calls the same default export, so every Playwright run (the lanes, the nightly, a local run) now proves both keys first (§10 item 6). The ledger client of the proof carries a 10 s deadline on each request; the fallback probe's client (`serviceClient`) is as before.

## 4. Censuses

- **consumers** — `rg -n "e2e-migration-preflight" .github scripts e2e package.json docs/features`: `.github/workflows/ci.yml:331` (the build job's `--self-test`), `.github/workflows/ci.yml:612` (the parity job's loop, the default run), `e2e/global-setup.ts:12` (import) and `:445` (the call), `docs/features/ci-guards.md:196` and `:226`, `scripts/check-migrations.sh:537` (a comment), and three allowlists naming the file: `scripts/conformance/non-null-allowlist.txt:70` (10 → unchanged: a count of `!`, 9 by `rg` before and after), `scripts/conformance/kit-adoption-allowlist.txt:8`, `scripts/conformance/vendor-seams-allowlist.txt:4`. `package.json` and `e2e/**` otherwise: none. The test that reads it: the new `scripts/e2e-migration-preflight.test.ts`.
- **definition** — `rg -n "E2E_SUPABASE_(PUBLISHABLE|SERVICE_ROLE)_KEY" .github scripts e2e package.json`, each place that hands a staging key to a step:
  - `.github/workflows/ci.yml:576-577` (job `e2e-preflight`): proven by the preflight before use.
  - `.github/workflows/nightly-e2e.yml:78-79` (the nightly job): proven by the new step `Staging keys (INC-1428)`, then again by `globalSetup` of its Playwright run; its later `bun scripts/security-lints.ts` (line 238 at the base) holds the service key after that proof.
  - `.github/workflows/nightly-e2e.yml:285-286` (job `cloudflare-parity-smoke`, outside the one step the brief adds): proven by the default preflight in `globalSetup` of its smoke run, before the first test; not proven by a step of its own.
  - `.github/workflows/flake-check.yml:45-46` and `.github/workflows/guard-proof.yml:21-22`: proven by `globalSetup` (both run Playwright).
  - `.github/workflows/local-backend-proof.yml:471-472, 553-554, 705`: the lanes' own backend keys, written by the run itself; proven by `globalSetup` (§10 item 6); not stored copies.
  - `.github/workflows/feed-bench.yml:49` → `scripts/feed-bench.ts:442`: service key only, **not proven** (the bench never calls the preflight); it uses the key at its first read. A sibling that bypasses (§6, §13 item 3).
  - `scripts/security-lints.ts:195`: reads the service key; **not proven** on its own, but it runs after the nightly's proof (above).
  - `scripts/e2e-local.ts:55, 102`: hands both keys to its children by environment (C9); proven by their `globalSetup`.
  - `e2e/global-setup.ts:168, 230, 449`: the setup's own reads; after the preflight at `:445`, except `:168` (the service-role read of the first block, after it too). `e2e/helpers/session.ts:57-60` and the specs' `process.env["E2E_SUPABASE_PUBLISHABLE_KEY"]` reads: after the global setup, so proven first.
- **tests** — `scripts/conformance/e2e-helpers.test.ts:1181` names the import in a planted fixture string only (a scratch-literal census input): not affected. `scripts/conformance/secret-args.test.ts`, `env-print-hook.test.ts`, `executor-hooks.test.ts`, `scripts/e2e-local.test.ts`, `scripts/ci/redact.test.ts` name the variables: not affected. All of `scripts/conformance` (130 files, 656 tests) is green on the final tree except as §5 says.
- **lists** — `scripts/conformance/wired.test.ts` read by itself: its domain is `check-*`, `*.sh`, `scripts/*.ts` exporting `check(`/`inspect(`, and non-test conformance files; `scripts/e2e-migration-preflight.test.ts` is a `.test.ts` and the preflight exports neither, so **no line** is needed (the test ran green). No allowlist moved but `scripts/conformance/provider-errors-allowlist.txt` (+1, §7) and the test-id census (STK-1…7 grep-checked free: `rg -n "STK-" src e2e scripts` found none at the base; `scripts/test-ids.test.ts` TI-1 green).
- **old-file-readers** — `rg -n "STAGING BEHIND|PREFLIGHT DEGRADED" src e2e scripts .github`: `.github/workflows/ci.yml:602, 606, 615` (the loop; reads only `STAGING BEHIND`, not affected — STK-6), `scripts/e2e-migration-preflight.ts` (the writer). `src`, `e2e`: none. None reads the new lines.
- **second-readers** — the CI status reporter (`.github/workflows/ci-status-report.yml`): the table row for the job `E2E preflight (migration parity, staging)` carries only its conclusion. The guards' evidence file: `ci-status-report.yml:113-` (`EVIDENCE = /error TS\d+|\[warn\]|✖|##\[error\]|\bERROR\b|Error:|FAIL\b|failed\b|exit code [1-9]/`) copies a failed job's lines matching that regex plus a 60-line tail. The plain `STAGING KEY REFUSED: …` line matches none of those words (no `ERROR`, `FAIL` or `failed`), but its `::error::` twin, rendered by Actions as `##[error]STAGING KEY REFUSED: …`, matches `##\[error\]` and so reaches `guards-last-failure.md` as written, and the line is also in the 60-line tail. No second reader rewrites it; the nightly's reporter reads the nightly's own artifacts (not read for this).
- **chunk-graph**, **first-download** — not applicable: no app code, no page changes.
- **environments** — CI's preflight job: proven by CI (§11). The nightly: the new step; its first real run is tonight's (not run here). A local run with the variables set: `bun scripts/e2e-migration-preflight.ts --keys` in this chat's environment printed (exit 0):
  ```
  [e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
  ```
  and the default run in the same environment printed that line, then `[e2e:preflight] migration parity OK via public.e2e_migration_ledger() definer RPC (public.migration_marks) (newest: 20261130162100_c4197d5c-0eaf-4279-a5cc-ee9b358b39d7.sql).` A local run with none (`env -i … --keys`): `[e2e:preflight] E2E_SUPABASE_URL must be set (staging only).`, exit 1. With RANDOM keys (a scratch script in `/tmp/ethio-scratch/cursor-bundle-c10/`, never a real key), `--keys` and the default run printed, for each of: both random, the publishable random, the publishable empty:
  ```
  STAGING KEY REFUSED: E2E_SUPABASE_PUBLISHABLE_KEY — ethio-staging answered 401 (Invalid API key); replace the copy this run holds with a live key
  STAGING KEY REFUSED: E2E_SUPABASE_SERVICE_ROLE_KEY — ethio-staging answered 401 (Invalid API key); replace the copy this run holds with a live key
  STAGING KEY REFUSED: E2E_SUPABASE_PUBLISHABLE_KEY — (unset); replace the copy this run holds with a live key
  ```
  (each run exit 1, 0 occurrences of a key value in the output, counted by the script). **The operator's own run (C9 §12):** the comparison with the live publishable key could not be made: `[ "$E2E_SUPABASE_PUBLISHABLE_KEY" = "<value>" ] && echo equal || echo differs` was refused by the hook (rule 50, `secret-expansion`, INC-1377: "a command that prints an environment, a secret variable or an .env file never runs"; the form it names is `[ -n "$NAME" ] && echo set`). With that form: all three names are `set`. I did not look for another way. What the new proof says instead is more direct: this process's publishable key is **accepted** by ethio-staging (the settings read answered 200, line above). It does not say whether `~/.ethio-e2e.env` holds the same value or whether a carriage return or a space is in it; that stays the operator's to check, and the first run from an environment whose copy is stale now names `E2E_SUPABASE_PUBLISHABLE_KEY`.
- **mechanisms** — the preflight (ledger-first, degraded mode, `--self-test`, `--dry`) — it now also proves the keys; `scripts/ci/with-deadline.sh` (a deadline and retries around a command; the nightly's new step uses it with one try, so a refused key is never retried, plus `timeout-minutes: 3`); `scripts/ci/redact.py` and `redaction-rules.json` (mask the two variables' values and any `sb_publishable_`/`sb_secret_`/JWT shape in published evidence; they do not name a key *variable* and are not needed to say one, and the new lines carry no value); `src/lib/error-text.ts` (`errorText`, the CLI's catch).
- **premises** — (a) "`appliedVersionsFromLedger` calls `degraded` for any error" — true at the base (`scripts/e2e-migration-preflight.ts:190-198` at `e2fe414e3`). (b) "the settings read with the key in the `apikey` header" refuses an unregistered key — **true on the captures**: HTTP 401 `{"message":"Invalid API key","hint":…}` for both key shapes (§5), so no other request was needed. (c) The brief's example for C9 says `401 Unregistered API key`; the captures with a random key say `Invalid API key`; both are matched by the refusal rule (a body naming the key or token as unregistered, invalid or expired). (d) "the wait loop waits only for `STAGING BEHIND`, so it needs no change" — true (`.github/workflows/ci.yml:615`; STK-6). (e) "the job's environment already holds both variables (its lines 78 and 79)" — true. No premise found wrong.
- **findings** — §13.
- **queued** — `rg -l "INC-1428|STAGING KEY" docs/governance/briefs docs/governance/reports roadmap.md` before the report: only `docs/governance/briefs/cursor-bundle-c10.md`; every item of it built here except what §12 names.
- **callee-codes**, **whole-app-calls**, **permission-owner**, **gate-reach**, **user-cases** — not applicable, as the brief says (no door, gate, app call or screen changes); the one new request is the settings read.

## 5. Tests

- Test ids added: STK-1 … STK-7 in `scripts/e2e-migration-preflight.test.ts` (7 tests; `bunx vitest run scripts/e2e-migration-preflight.test.ts`: 1 file, 7 passed). None changed or re-pointed.
  - STK-1 each captured publishable-key refusal gives exactly the plain line and its `::error::` line and `keysOnly` returns 1.
  - STK-2 each captured service-key refusal gives its own line, `ledger` is null, and no line says `PREFLIGHT DEGRADED`.
  - STK-3 unset and empty variables, each of the two and both.
  - STK-4 a real loopback server answering 503 to both real requests (`settings read`, supabase-js's ledger call), then the same address after the server is closed (a real transport failure), then a deadline (`failedAnswer({ name: "TimeoutError" })`), then every 5xx through `keyVerdict`: all `STAGING UNREACHABLE`, never `STAGING KEY REFUSED`. The 10 s deadline itself is not waited out here (§12).
  - STK-5 a body that echoes the random publishable key, a JWT-shaped token, the service key, a 300-character tail, a hint and details: no 8-character window of any key or of the token appears in any output line, neither the hint nor the details do, the quoted message is at most 120 characters with `[masked]`; a plain-text body gives `no message`.
  - STK-6 the parity step's own `grep -q "STAGING BEHIND" preflight.log` (read out of `.github/workflows/ci.yml` by the test, run by `grep`): no match on the refusal log and on a 5xx log, a match on a behind log.
  - STK-7 a ledger answered 404 with PostgREST's `PGRST202` is no refusal, and `appliedVersionsFromLedger` prints exactly one `PREFLIGHT DEGRADED` notice naming `20260817054246`. The 404 body is NOT captured (§12, §10 item 9).
- Self-test (`bun run scripts/e2e-migration-preflight.ts --self-test`): `[e2e:preflight] --self-test OK: 18 case(s) passed.` — the ten old cases plus eight key cases: both captured shapes on both requests, a 200, a 503, an absent ledger (404), `(unset)`.
- The captures. Command (from the repository root, `E2E_SUPABASE_URL` set; the script is kept as `scripts/fixtures/staging-key-answers/capture.ts.txt`): `bun /tmp/ethio-scratch/cursor-bundle-c10/capture-keys.ts scripts/fixtures/staging-key-answers/answers.json`. It sends, for a key made at run time by `randomBytes` — once as `sb_publishable_` + 22 + `_` + 8 characters, once as a three-part token with the project's reference and a random signature — `GET <E2E_SUPABASE_URL>/auth/v1/settings` with `apikey`, `POST <E2E_SUPABASE_URL>/rest/v1/rpc/e2e_migration_ledger` with `apikey` and `Authorization: Bearer`, and supabase-js's `client.rpc("e2e_migration_ledger")`. It refuses to write if any answer holds the key. The answers: publishable shape — settings read `401 {"message":"Invalid API key","hint":"Double check the provided API key for typos. This API key might also be owned by another Supabase project."}`, the ledger call the same; legacy token shape — `401 {"message":"Invalid API key","hint":"Double check your Supabase \`anon\` or \`service_role\` API key."}` on both. No real key was sent, read or printed for this.
- Red-first: no defect fixed; none asked.
- `bun run typecheck`: clean (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`, final tree). `bun run lint`: clean (`eslint . --max-warnings 0`, before the last two commits; the touched files' `eslint --max-warnings 0` after each). `bunx vitest run scripts/e2e-migration-preflight.test.ts scripts/conformance --maxWorkers=2`: 130 files, 656 tests passed. `bunx vitest run scripts --maxWorkers=2` at the step-2 tree: 1 failure (CF-PROVERR-1 on STK-7's absent-ledger message), fixed by the allowlist line (§7), file re-run green; the whole directory was then run again by `bun run checks`.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c10.md --at e4cf5d745`: `[check-go] no finding`.
- `bun run checks` on the tree of `3c3d85379` (the code before the last commit, which only adds a log line and its doc line): `checks (fast): 27 PASS · 0 FAIL · 689s — laws-first, scope, build-and-check, component-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)` and last line `checks: 39 PASS · 0 FAIL · 26 NOT RUN · 765s`. The run was started before the review fixes; after each fix I re-ran typecheck, eslint, the preflight's tests and (for the last) `scripts/conformance/wired.test.ts`, not `bun run checks` again (rule 00 step 8).
  NOT RUN, with their reasons as the script printed them: `scope › Decide whether the lanes run`, `scope › Index the code tree the lanes prove` (the Actions API's artifacts); `build-and-check › Workflow lint (actionlint, pinned)` (the pinned binary is linux/x64 and this machine is darwin/arm64 — so the brief's `actionlint -shellcheck= -pyflakes=` did not run here, §12); `Install dependencies` of `build-and-check`, `component-tests`, `i18n-usage-map`, `dependency-audit`, `bundle-budget` (already installed; a package change is its own turn); `dependency-audit › Audit` (the advisory service is unreachable from the sandbox); `secrets-scan › Secrets scan (gitleaks, pinned)` (linux/x64 binary; CI's job ran: §11); `e2e-preflight › …` (four steps; the job compares with staging through credentials the script never holds — I ran the preflight myself, §4); six `e2e › …` steps (merge of the lanes' artifacts); four `promote › …` steps; `semgrep › Upload SARIF` and `semgrep › Warn: the SARIF upload failed`.
- Browser check by test id: none owed — the brief adds no browser test (STK-1…7 are unit tests). The one browser-adjacent change is `e2e/global-setup.ts`'s call, which CI's lanes run on every test; locally I did not run a browser (§12).
- J-audit line: not applicable (`e2e/**` unchanged).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "E2E_SUPABASE_(PUBLISHABLE|SERVICE_ROLE)_KEY" .github scripts e2e package.json`, `rg -n "createClient\(" scripts`, `rg -n "auth/v1/settings" .github scripts e2e src`.
- `scripts/feed-bench.ts:442` (with `.github/workflows/feed-bench.yml:49`): reads the service key and uses it without the proof (the bench is not a Playwright run and does not call the preflight). Not in scope; left.
- `scripts/security-lints.ts:195`: the same read; its only caller is the nightly job (`.github/workflows/nightly-e2e.yml:238` in this tree), after the nightly's proof; left.
- `.github/workflows/local-backend-proof.yml:705` (`curl … -H "apikey: $E2E_SUPABASE_PUBLISHABLE_KEY"`): the lanes' own backend key, not a stored copy; left.
- `e2e/global-setup.ts:449-452`: prints the service key's LENGTH (`present = … (length N)`) — see §13 item 4. Outside scope (`e2e/**` is NOT YOURS).
- Other copies of the settings read or of the key-refusal reading: none found (`rg -n "auth/v1/settings"` finds no other).

## 7. Allowlists and guards

- `scripts/conformance/provider-errors-allowlist.txt`: 1 line added (the file had its existing lines; grammar `<file>#<text> | reason | until`): `scripts/e2e-migration-preflight.test.ts#message: "Could not find the function public.e2e_migration_ledger without parameters", | the ledger-absent answer of STK-7: PostgREST schema-cache text that could not be captured (a real answer needs a real key, which no test sends); … | INC-1428`. Reason: CF-PROVERR-1 (an invented message in a mocked error object) caught STK-7's stand-in. `until` is `INC-1428`, the brief's own incident number. Standing allowance (`scripts/conformance/*-allowlist.txt`); Departure, §10 item 9.
- `scripts/conformance/non-null-allowlist.txt` (`scripts/e2e-migration-preflight.ts (10)`): not moved; the count of `!` is not raised (CF-NN-1 green).
- `kit-adoption-allowlist.txt:8`, `vendor-seams-allowlist.txt:4`: not moved; the preflight still names `createClient` directly (`vendor-seams.test.ts` green).
- Guard self-tests: the preflight's `--self-test` (18 cases) and the laws above. No new mechanism, so no new census (K3): the key proof is the one preflight's own function and list (§10 item 2).

## 8. Strings

None: no new or changed string key. The lines are build-tool output (a log, not a user-visible string), as the brief's FLAG `no-new-string` says. `scripts/check-hardcoded-strings.sh` is green in `bun run checks`.

## 9. Migrations

None. The diff holds no file under `supabase/migrations/`; the FLAG `no-migration` holds.

## 10. Departures

Decided and named (the brief's DECIDE-AND-NAME), then the differences:
1. **The request the publishable key is proven by:** the settings read refuses an unregistered key on the captures (401 `Invalid API key`, §5), so it is the request; no other was needed.
2. **The shape of the list a later key joins:** `STAGING_KEYS: readonly KeyProof[]` in `scripts/e2e-migration-preflight.ts`; an entry is `{ variable, request, accepts, ask }` — the variable's name, the request's name (for the `UNREACHABLE` line), `accepts(status)` (which statuses prove the key: `=== 200` for the settings read, `< 500` for the ledger call, whose own absence is a 404) and `ask(url, key, kept)`. The brief names "what a refusal looks like" as the third part of an entry; the captures show one shape for both keys, so the refusal rule (`refusesKey`: a 401 or 403 whose message names a key, token or JWT as unregistered, invalid or expired) is shared and an entry says instead what *holding* looks like. A key that is refused in another shape would add a field. The law: one verdict function, one line form, one exit code.
3. **The unset line:** `STAGING KEY REFUSED: <variable> — (unset); replace the copy this run holds with a live key` — the brief's "the same line with `(unset)`"; there is no answer to quote, so the `ethio-staging answered …` clause is replaced by `(unset)`.
4. **An answer that is neither a refusal, a 5xx nor an accepting one** (the settings read answering 404, or a 401 that names no key) gives `STAGING UNREACHABLE: the settings read (<variable>) answered <status>, which says nothing about the key` and exit 1 — the brief gives no verdict for it; no key verdict is made, as it says for a failure that is not a refusal.
5. **Every key is proven in one run, side by side,** and every failing line is printed (the brief says "one bounded request for each key"); the operator learns about both stale copies at once. The two requests share one 10 s window each (`Promise.all`).
6. **The proof runs in `globalSetup` too, hence in every lane and in a local run.** The brief puts the proof "first thing the preflight does", and `e2e/global-setup.ts:445` calls the preflight's default export; so the browser lanes' own backend keys are proven too (their `E2E_SUPABASE_URL` is the lane's loopback address, the per-run CA is already trusted by `NODE_EXTRA_CA_CERTS` for the preflight's own supabase-js calls). Its first CI proof is this pull request's lanes. The words `ethio-staging` and `STAGING` in a line are then wrong for a lane's backend; it can only appear if a lane's own key is refused, which is a harness defect.
7. **A body that is no JSON object gives no message** (`messageOf` returns empty): a plain-text or HTML refusal prints `(no message)`; the refusal is still detected from the body's words. Review fix; the brief says "the body's own message".
8. **Masking in the message:** a held value (≥ 8 characters) or an `sb_publishable_`/`sb_secret_`/JWT shape inside the message is replaced by `[masked]` before the 120-character cut — behaviour 5 made safe against an echoing server.
9. **STK-7's absent-ledger answer is not captured**: capturing it needs a real key, and the brief says never to send one. It is written in the test with its reason, and CF-PROVERR-1 refused it as an invented message, so an allowlist line was added (§7), `scripts/conformance/provider-errors-allowlist.txt` being in the standing allowance. The refused-key answers, which the brief asks to be captured, are captured.
10. **`capture.ts.txt` is kept in the fixtures' folder** so the command that captured is in the repository, not only in this report (new, under the brief's "its fixtures under `scripts/`").
11. **A "keys hold" log line** (the default run and `--keys`): not in the brief; added so the CI log shows the proof ran (`15f8206e6`).
12. **The operator-environment comparison** of the census was refused by the hook (rule 50) and not run in the form that would make it; named in §4.
13. **`actionlint`** could not run on this machine (§12).
No STOP and no ruling in this turn.
Later in the lane: ruling 5 lifted `no-package-change` for one override line (`ws` to its patched release, INC-1434), and nothing else in `package.json` or `bun.lock` changed (§1).

## 11. CI

Base (read with `git show origin/ci-evidence:docs/tracking/ci-status.md | head -6`; the commit equals the base `e2fe414e3`, so the read is current):
```
# CI Status (auto-generated — do not edit by hand)
- Commit: `e2fe414e399974bc9e9a2c44ef77888239659a98` (short `e2fe414`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-01T09:29:50Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46615462417
```
No red of an earlier turn. This pull request's run is below.

This pull request, on the last code commit `15f8206e6` (run https://github.com/tesfayekb/ethio-marketplace/actions/runs/46624617189, `gh pr checks 156 --watch`): every check passed — 43 `pass`, 2 `skipping` (Lovable branch guard and Promote to main: not run for a pull request by design), 0 fail. Among them: `Build, typecheck, lint` (which carries the workflow lint, so `actionlint` ran in CI), `Component tests`, `Gitleaks secrets scan`, `E2E preflight (migration parity, staging)`, `E2E (Playwright, ethio-staging)`, all 16 numbered lanes, `smoke`, `email`, `repeat` and `webkit`. The first six lines of `docs/tracking/branches/cursor/bundle-c10/ci-status.md` on `ci-evidence` (the commit equals the last code commit, so the read is current):
```
# CI Status (auto-generated — do not edit by hand)
- Commit: `15f8206e6d6ab1ae11907a2b250ef29068980a8d` (short `15f8206`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-01T10:35:05Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46624617189
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e32f0dfe5cde… (0 read)
```
The preflight job's log carries, in this order, `[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.` and `[e2e:preflight] migration parity OK via public.e2e_migration_ledger() definer RPC …`: GitHub's copy of both keys holds, proven by the new proof. The 16 lanes ran `globalSetup` with the proof against their own backends (§10 item 6) and passed. Reds of this pull request's own runs: none. Re-runs: none. The first push (head `3c3d85379`) started run 46624114832, which the push of `15f8206e6` cancelled (class (d), no verdict; nothing re-run); its `E2E preflight` job had already passed.

Ruling 5's landing (`f87d4996b`): this landing's run has not completed.

## 12. Limits

- `actionlint -shellcheck= -pyflakes=` did not run on this machine: the pinned binary is linux/x64 (`bun run checks`: `NOT RUN build-and-check › Workflow lint`); CI's `Build, typecheck, lint` job ran it and passed. The nightly's step is a plain `bash scripts/ci/with-deadline.sh 60 1 -- bun …` with `timeout-minutes: 3`; `scripts/conformance/ci-deadlines.test.ts` and `secret-args.test.ts` pass; CI's workflow lint judges.
- `gitleaks` (linux/x64) did not run here; I read my own `git diff --cached` before each commit: no key, no token, no value (the fixtures hold error messages only; `capture.ts.txt` holds the production reference the preflight already names, and the shape of a key, not a key).
- The nightly's step has not run: its first proof is tonight's schedule (or a manual dispatch, which I did not make: `gh workflow` is closed to me).
- The 10 s deadline itself was not waited out (STK-4 tests the line and `failedAnswer`'s reading of `TimeoutError`; the real 503 and the real closed port are real requests). No test sends a request that hangs for ten seconds.
- No browser ran locally (no browser test is added; CI's lanes run `globalSetup` with the proof for the first time on this pull request).
- STK-7's absent-ledger answer is not captured (§10 item 9).
- The operator's `~/.ethio-e2e.env` and Lovable's secrets were not read (rule 50); only this chat's own environment was proven.
- The brief's census comparison of the publishable key with the live value was refused by the hook and not made (§4).
- `e2e-last-failure.md` and `guards-last-failure.md` were not read as evidence (the base is SUCCESS and the pull request's run is read through `gh`).

## 13. Findings

1. `scripts/e2e-migration-preflight.ts` is now 882 lines (rule 10: split a file over ~300 lines); it was 453 at the base. The brief says "no second script", so it was not split. MINOR.
2. `docs/features/ci-guards.md` (the section at its former line 293, "the degraded mode now has exactly one cause") overstates: `appliedVersionsFromLedger` also reaches the degraded notice for a ledger answer that is neither the function's absence nor a key refusal (a 403 `permission denied`, a 400), as before. I did not change it (behaviour beyond the brief's numbered changes); the ledger's `accepts` is `status < 500`. `scripts/e2e-migration-preflight.ts` (`STAGING_KEYS`, the ledger entry) is where a narrower rule would go. MINOR.
3. `scripts/feed-bench.ts:442` and `.github/workflows/feed-bench.yml:49`: the Feed bench holds the service key and proves nothing about it (§6). A key replaced on ethio-staging and not in GitHub would fail the bench with its own text. MINOR; for planning.
4. `e2e/global-setup.ts:449-452` prints `E2E_SUPABASE_SERVICE_ROLE_KEY present = … (length N)`; the run log of `scripts/fixtures/e2e-ssr-census/job.log.txt:376` shows `length 41`. A length is not a key, but rule 50 says nothing about a key is printed. Outside this brief (`e2e/**`). MINOR.
5. Before this turn a Playwright run that had no `E2E_SUPABASE_PUBLISHABLE_KEY` passed the preflight and failed later in the specs (`e2e/helpers/session.ts:57-60`); it now fails first, named. This is the brief's intent; recorded as a behaviour change (§3).
6. The proof names `ethio-staging` and `STAGING` in lines that a lane's temporary backend could in principle produce (§10 item 6): a lane whose own key is refused would say "ethio-staging". Cosmetic; it cannot happen with keys the run makes itself.
7. `.github/workflows/nightly-e2e.yml`: a step that fails before `Run nightly E2E` ends the job before the report-rendering step has the Playwright artifacts; the steps after are `if: always()` (the overlaps notice, the evidence render) — not read in full this turn; whether a key refusal there leaves a readable `nightly-last-failure.md` should be seen on the first refused night. For planning.

## 14. Records

- INC — INC-1428 (part): the preflight proves both staging keys on every push (the publishable key by the auth service's public settings read, the service key by the ledger call; one request each, a 10 s deadline) and the nightly proves them before its first test; a refused copy is named by its variable (`STAGING KEY REFUSED: <variable> — …`); an unset one `(unset)`; an unanswered request is `STAGING UNREACHABLE`, never a key verdict. The operator's own copy (`~/.ethio-e2e.env`) and Lovable's are his to replace; `docs/features/ci-guards.md` names all three holders and the rule that a replaced key is replaced in all three the same day.
- INC — a finding, from §13: the Feed bench (`scripts/feed-bench.ts:442`) and `e2e/global-setup.ts:449-452` (the key's length in the log) sit outside this proof and this brief.
- register row — `scripts/e2e-migration-preflight.ts` (the key proof): concern: every stored copy of a staging key is proven before a suite uses it, and a refused copy is named by its variable; mechanism: `STAGING_KEYS` (variable, request, accepted statuses, ask) and `keyVerdict`, one verdict function and one line form, run by the parity preflight, by `e2e/global-setup.ts` and by `--keys` in the nightly; guard: `scripts/e2e-migration-preflight.test.ts` STK-1…STK-7 and the preflight's `--self-test` over `scripts/fixtures/staging-key-answers/`.
- changelog — The preflight proves both staging keys (publishable and service) before it reads the migration ledger; a refused key is named by its variable and exits 1 at once; the nightly runs the same proof before its first test.
- roadmap — none beyond line 3, which names `docs/governance/briefs/cursor-bundle-c10.md`.
- slip — none.

---

# PART C — every staff door asks its own resource's permission (rulings 3 and 4)

Base: `155ba020b` · Final code commit: `05a5c1ff9` (the commits after it record this report and the stop report only) · Briefs: `docs/governance/briefs/cursor-bundle-c10-ruling-3.md` (sha256 `ac9057b6…e234`, equal to the message's) and `docs/governance/briefs/cursor-bundle-c10-ruling-4.md` (sha256 `3bb7ccaad72c580fe4fc1a841839ddb2d60482e97330e81ca2af039c3731142c`, equal to the carrier's `expected.txt`)
Review: READY · 0 BLOCKER · 1 MAJOR · 5 MINOR · on 05a5c1f (the MAJOR, file G, was accepted by ruling 4, departure 1; it stands as the review found it)

Part B's records are in `docs/governance/reports/cursor-bundle-c10.stop-1.md` §4 and its departures in `stop-2.md` §4; Part C's stop report is `docs/governance/reports/cursor-bundle-c10.stop-3.md` (the files' sha256, the pairing lines, the guard lines, the census and the self-review in full).

## C1. Done / not done

- Ruling 3 saved (commit `765635baa`), 18 package files compared by sha256.
- C1 to C8 built: commits `66221be2e` (six migration files A to F), `ceb2096fc` (file G), `05a5c1ff9` (the manifest cell and judge, the register and allowances, the export route and import family, the seven words, the specs, CF-BRIEF-28, the docs).
- The gate (`bun run checks`) and the self-review ran once on `05a5c1ff9`; MIGRATION stop `6733097a0`; the operator applied the seven files on ethio-staging; ruling 4 read, saved by `cp` (sha256 equal), `git merge --ff-only origin/cursor/bundle-c10` answered "Already up to date"; the browser runs below. No code changed after the gate.
- Not done: nothing the rulings ordered.

## C2. Files changed

`git diff --name-only 155ba020b..HEAD` before this section: 62 files, listed in `stop-3.md` FILES (migrations A to G, `scripts/doors/**`, the two allowlists, `scripts/e2e-select.ts`, `scripts/brief/**` with `briefs.test.ts`, `go-template.md`, the permission-map files, the export route, the import registry, `en-admin.ts`/`am-admin.ts`, the six specs, four feature docs, the ruling and its folder, `roadmap.md` line 3). This section adds `docs/governance/briefs/cursor-bundle-c10-ruling-4.md` and this report.

## C3. Behaviour contract

Each moved door answers as before except for the permission it asks (old → new): the doors of `doors.tsv` (29) and `admin_upsert_location` (`locations:create+update`), `admin_delete_category_core` (`categories:restructure` → `categories:delete`), the attributes export route (`categories:view` → `attributes:view`), the attributes import family and `import_gate_audit`'s attributes row (`categories:import` → `attributes:import`), `catalog_find_rebuild()` (a staff door → not executable by browser roles). Add-or-edit doors ask `create` for a new row and `update` for an existing one. File F's 67 cases prove each line: the old permission alone is refused with `permissionDenied`, the new one alone passes the gate, and the step of the new row is at least the old row's for a staff door. Read on ethio-staging by the supervisor after the apply (ruling 4): the seven marks, every redeclared function at the declared md5, the five resources with fifteen live rows, the copies and their audit rows (34 each).

## C4. Censuses

STEP 1's census is `stop-3.md` §4 (the new slugs by file; the old slugs: no code names one, five comments in `src/` do; the specs granting a scratch role for a moved door; the lists a new name joins). The six Lovable files left unread at the stop were read by the supervisor at dev `4a37c9372` (ruling 4): none grants an old permission of a moved door.

## C5. Tests

- Browser, by id, both projects, no retries (`bun run e2e:local -- e2e/permissions-move.spec.ts e2e/legal-admin.spec.ts e2e/admin-screening.spec.ts e2e/admin-attributes-library.spec.ts e2e/admin-attributes-import.spec.ts e2e/admin-attributes-editor.spec.ts --grep "PM-|LGA-22|SC-15|AT-14|AT-16|AT-23|AT-34" --retries=0`, against ethio-staging after the apply): `18 passed (3.2m)`, exit 0: PM-1 (`permissions-move.spec.ts:34`), PM-2 (:74), PM-3 (:103), LGA-22 (`legal-admin.spec.ts:1153`), SC-15 (`admin-screening.spec.ts:729`), AT-14 (`admin-attributes-library.spec.ts:790`), AT-16 (:1015), AT-23 (`admin-attributes-import.spec.ts:1192`), AT-34 (`admin-attributes-editor.spec.ts:382`), each in `mobile-360` and `desktop-1280`. Teardown line: `deleted 3 user(s) owned by process local66921d-local`.
- Red-first: none was ordered (the new tests PM-1 to PM-3 open and refuse on the moved permissions; their refusal halves fail on the base's map, where `services:view` opened Operations — not run on a base tree).
- Unit and laws: DOORS-27 (`scripts/doors/check-doors.test.ts`), MAYC-6 (`use-may-call.test.ts`), the CF-BRIEF-28 test (`briefs.test.ts`); EXR-1 and IMD-7 follow the registry. `bunx vitest run scripts --maxWorkers=2` green after the two fixes (the new spec's area line; file G for IMD-7); `bunx vitest run src --maxWorkers=2`: 651 files, 4068 tests passed; `bun run typecheck` exit 0; `bun run lint` exit 0.
- `bun run checks` on `05a5c1ff9`: `checks: 39 PASS · 0 FAIL · 26 NOT RUN · 993s`; the NOT RUN are the browser lanes' merge, the installs, the pinned linux binaries (actionlint, gitleaks), the dependency audit, the staging preflight, GitHub-only uploads and the promotion.
- J-audit of `e2e/permissions-move.spec.ts`: J1 scratch roles by `grantScratchRole` (`e2e_scratch_role_` + letters), two leased accounts per test; J3 reaped in `afterEach` (a destroy that throws); J5 anchors by test id, no `.first()`; J6 no global list mutated; J7 seeded before navigating; J8 no `@global-state`; J9 pool accounts only. The five edited specs changed grants and titles only.

## C6. K2 — siblings

Greps: the new and the old permission slugs across `src/`, `e2e/`, `scripts/`, `supabase/migrations/` (the census). Siblings left: the comments in `src/routes/admin.operations.tsx:8`, `src/features/admin-operations/operations-page.tsx:12-13`, `jobs-query.ts:8,24`, `pauses-service.ts:14` still say `services:view`/`services:manage` for Operations (outside scope; wording follows in Lovable's lane or a later one). `scripts/doors/check-doors.ts` still reads a body rebuilt by a later file as its file declares it (INC-1430).

## C7. Allowlists and guards

- `scripts/doors/check-doors-allowlist.txt`: 12 limit lines replaced by the ruling's text, 80 stale lines removed, none added.
- `scripts/acceptance-doors-allowlist.txt`: one line removed (`catalog_find_rebuild`).
- `scripts/public-surface-allowlist.txt`: one line removed, five added with reasons (ruling 4 departure 4).
- `scripts/doors/permission-register.txt`: one line removed, 27 `also` lines appended.
- Guards: DOORS-27 plants each refusal of the new cell; CF-BRIEF-28 plants a failing brief and the same brief passing; both are named in `wired.test.ts`' callers by their files (`check-doors.test.ts`, `briefs.test.ts`).

## C8. Strings

Seven keys in `en-admin.ts` and `am-admin.ts`, copied by script from `words.json`; Amharic read from the app's own catalogue by the ruling's script:

| key | EN | AM |
| --- | --- | --- |
| `admin.roles.perm.action.pause` | Pause | ማቆም |
| `admin.roles.perm.action.resume` | Resume | መቀጠል |
| `admin.roles.perm.resource.attributes` | Attributes | ባህርያት |
| `admin.roles.perm.resource.languages` | Languages | ቋንቋዎች |
| `admin.roles.perm.resource.markets` | Markets | ገበያዎች |
| `admin.roles.perm.resource.name_checks` | Seller-name checks | የሻጭ ስም ፍተሻ |
| `admin.roles.perm.resource.operations` | Operations | የጣቢያ አሠራር |

`bun run i18n:usage` ran (1957 keys); the two usage maps are git-ignored, so none is committed (ruling 4 departure 5).

## C9. Migrations

Seven files, applied by the operator on ethio-staging in this order (ruling 4 read the marks back):

```
apply 401f8781 → expect mark 20261201160000   fd3e8b2a26204177992edebf9a2d541397abd29451fcb6ae89a2b6a5734fc512
apply cc6d5176 → expect mark 20261201160100   3509ab759208596b6e090cb03119148352bdcf9816246981470b4b7adf9c61fe
apply 44bfbb59 → expect mark 20261201160200   2cea5a927f40f0509fad0aa48c2fef08e20eff3e5b724fc5fc279970de286dd3
apply 314bed3b → expect mark 20261201160300   f5631a673eb8835f9a99b18fe6e0696aaa0b243af7f6e7419ceaefb3161326dd
apply d7e02c17 → expect mark 20261201160400   8a99876d38970fdc2fce0847b3812d5eeedc040f564ca536a091a9555ae83689
apply 6db91e8e → expect mark 20261201160500   41ca06d481d8cbecb34fc9d4a454bd4fc386dc1648f97fc35e4d86d8e9221c44
apply 754cd574 → expect mark 20261201160600   4dbc58d830a25b0b3865bd6f202444b9251be667c30702aaed9c4355d4f116d4
```

`bun run db:proof --fresh` on the final code tree, last line of each pass: `db:proof PASS — applied 588/588, acceptance check OK (125 write doors), CLI 2.120.0, cold, 63 s` and `db:proof PASS (production-shaped) — applied 588/588, the turn's 8 file(s) applied after the reference rows were planted, acceptance check OK (125 write doors), CLI 2.120.0, cold, 59 s`. `bash scripts/check-migrations.sh`: `Migration guard OK.`

## C10. Departures

All accepted by ruling 4 (its words in brackets):
1. File G, a seventh, hand-written file for `import_gate_audit` ("accepted as written"; the census found it, it is not a slip).
2. The step comparison over staff doors only, `base_languages()` named in a comment ("accepted").
3. CF-BRIEF-28 in place of 27, taken ("accepted; the records say CF-BRIEF-28").
4. `scripts/public-surface-allowlist.txt`: one line removed and five added, each with its reason ("accepted").
5. The thirtieth cell (`admin_upsert_location`), AT-16's title and comment, `doorContextCall` comment-blind, `scripts/e2e-select.ts`'s area line, three files over 25 KB (B 28.9, D 25.2, F 39.5), the usage maps not committed ("accepted as named").
Stops and rulings in Part C: the MIGRATION stop (`stop-3.md`) and ruling 4.

## C11. CI

Base: `155ba020b` (Part B's end, every check green). The first push's run on `6733097a0` (https://github.com/tesfayekb/ethio-marketplace/actions/runs/46681923919, started 15:40 UTC): every check passed or was skipped except `E2E preflight (migration parity, staging)`, which failed on "staging is behind" in the 28 waits before the operator's apply (class (a) of rule 40: expected after a MIGRATION stop, not a code finding; not re-run; the E2E lanes show skipped in that run). The final push below starts a new run on the staging that now holds the marks; its result is not part of this report.

## C12. Limits

- The browser tests ran on ethio-staging after the apply, on the local build; no webkit project (no `@webkit` test here). CI's lanes run every test in its lane.
- No red-first run on a base tree for PM-1 to PM-3 (none ordered).
- `actionlint` and `gitleaks` (linux/x64) did not run on this machine; CI runs them. My own `git diff --cached` was read before each commit.
- The census over the old slugs reads `src/`, `e2e/`, `scripts/`, `supabase/migrations/`; the records of other lanes (Lovable's L10a, PL2) are not read here beyond ruling 4's read of six files.

## C13. Findings

1. Stale permission words in comments (C6) — MINOR, for Lovable's lane or a later one.
2. `import_gate_audit` kept its own copy of the family-to-permission map (`20261028231519_fd0c7d09…`), which `IMD-7` reads against the registry: a second place the registry's permission lives, found by the census, closed by file G. A single reader of the registry's map by the function would be the mechanism's next step (planning).
3. `scripts/e2e-select.ts` needs a hand-added line for every new spec; the self-test catches a missing one but only after the spec exists (as it did here).
4. The migration size line (25 KB) is crossed by three files whose fragments the ruling fixed; the line's place for proofs that belong to a file is not stated in rule 30 (planning).
5. The i18n usage maps the ruling asks to commit are git-ignored (`.gitignore:59-60`); the wording of rule 10's "commit both maps" is out of date (planning).

## C14. Records (no numbers)

- INC — INC-1418 FIXED (every staff door asks the permission of the resource that owns what it writes or answers; the Operations and Attributes pages and their doors no longer ride on Services and Categories).
- INC — INC-1431 FIXED (the category delete core asks `categories:delete`, so the category imports' delete no longer leans on `categories:restructure`).
- INC — INC-1430 (later tooling lane): the static reader of `scripts/doors/check-doors.ts` reads a body a later file rebuilds as its file declares it; its twelve allowance lines stay with the ruling's reason and `until`.
- DEC — DEC-538 C1 to C4 and C7 to C9 built: five resources (`operations`, `markets`, `languages`, `attributes`, `name_checks`), fifteen new permissions live, `categories:delete`, `locations:delete` and `countries:create` made live, every role's copy of each source with the role editor's audit row, the add-or-edit cell `create+update`, the register's further asks, the attributes export and import on `attributes`, `import_gate_audit` following the registry (found by the census), the census item `permission-owner` and its law CF-BRIEF-28.
- register row — the add-or-edit cell (`<resource>:create+update`): concern, a door that adds a row and changes a row asks two permissions of one resource; mechanism, `scripts/doors/manifest.ts` grammar, `judge.ts` (`doorContextCalls`, comment-blind), `door-types.ts` (`update`), `mayCall({ door, act: "update" })`; guard, DOORS-27 and MAYC-6; docs `docs/features/doors.md`. And: the census item `permission-owner` and CF-BRIEF-28 (`scripts/brief/go-laws.ts`, `permissionOwnerFindings`, `briefs.test.ts`), docs `docs/features/ci-guards.md`, `docs/governance/go-template.md`.
- changelog — cursor bundle C10 part C: every staff door asks its own resource's permission (five new resources, fifteen new permissions, three planned permissions made live, every role keeps what it held); the add-or-edit doors ask create for a new row and update for an existing one; the attributes export, import and import audit ask `attributes`; `catalog_find_rebuild()` runs as the service role only; a brief that names a door's permission answers `permission-owner`.
- roadmap — the line for PC1b: built, applied on ethio-staging, browser proof green (18 of 18).
- slip — none (file G was found by the census, ruled accepted).
- INC — INC-1434 (the supervisor's record) — every CI run failed the dependency audit on a newly published high advisory in `ws`, a development tool's library; FIXED by an override to its patched release, 8.23.1 (read: bun.lock:1187; the ruling named line 1186, the line is 1187 on this tree).
