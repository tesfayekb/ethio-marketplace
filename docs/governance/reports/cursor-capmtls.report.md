# Cursor lane CAPMTLS: the operator's apply verifies the database server before it sends anything and prints no IP address — report

Base: 08981ac5a · Final commit: 5bdcbfd29 · Brief: docs/governance/briefs/cursor-capmtls.md (sha256 ca64475df4f7ff35d9c45e9773c8dce68bfd6a8d4b8b84adee198b77532976d4)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 5bdcbfd

CI at the base: `08981ac5a` SUCCESS (§11). Pull request: https://github.com/tesfayekb/ethio-marketplace/pull/196

## 1. Done / not done, by part and step

- STEP 0 — done. `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/capmtls origin/dev`; `git rev-parse --short=9 HEAD` answered `08981ac5a`. The brief saved by `cp` from the package folder; its `sha256sum` equals the carrier's (`ca64475d…2976d4`). Roadmap line 3 names it (the previous line follows as "Previous:"; `bunx prettier --check roadmap.md` clean). `scripts/conformance/briefs-allowlist.txt` holds comment lines only, so no line is keyed to another brief and none was removed (the file is unchanged). `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-capmtls.md` on the tree as saved: `[check-go] no finding`. Commit `27caec2b4 cursor-capmtls: task saved`, not pushed alone.
- STEP 1 — done (§4).
- STEP 2, Part A — done in three commits: `b270e1489` (the four prototype files, copied by script, hashes equal to `expected.txt` before and after the copy, with the pin's `ownValue` fix, §10 item 1), `2ff623ea9` and `5bdcbfd29` (§10 items 2 and 3, found by reading the prototype against the laws and the brief). Red first and the five-file run: §5.
- STEP 3 — done on the final tree `5bdcbfd29`: `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2`, `bun run checks`, `check-go --at 08981ac5a`, the self-review. Results in §5. gitleaks: NOT RUN (§12).
- STEP 4 — done. One push of `cursor/capmtls` (no force), pull request #196 opened ready for review, never a draft.
- STEP 5 — this report.
- LEFT: nothing.

## 2. Files changed

`git diff --name-only 08981ac5a`:

```
docs/governance/briefs/cursor-capmtls.md
docs/governance/migrations.md
roadmap.md
scripts/ci/apply-migrations.test.ts
scripts/ci/apply-migrations.ts
scripts/ci/supabase-ca/prod-ca-2021.crt
```

`git diff --stat 08981ac5a`: 6 files changed, 287 insertions(+), 18 deletions(-). New files, proven by `git ls-files`: `docs/governance/briefs/cursor-capmtls.md`, `scripts/ci/supabase-ca/prod-ca-2021.crt` (both listed). No deletion (`--diff-filter=D`: 0). No path under `supabase/`, `src/`, `e2e/`, `.github/`, `.cursor/`, `.claude/`, no `CLAUDE.md`, `AGENTS.md`, `package.json` or lockfile (a grep of the list: 0). Every path is in SCOPE or the standing allowance (the brief, roadmap line 3). `.github/workflows/apply-migrations.yml` was not touched: `shasum -a 256` = `8fbcdd9772ac8e825a1c9650d7a59efe399aff5d06c2f4b37e49f29461754cf1`.

Hashes of the tree against the package's `expected.txt`:

| path                                      | sha256 in the tree | equal to `expected.txt`      |
| ----------------------------------------- | ------------------ | ---------------------------- |
| `docs/governance/migrations.md`           | `ec424e53…aa18`    | yes                          |
| `scripts/ci/supabase-ca/prod-ca-2021.crt` | `70072358…c2f3b7`  | yes                          |
| `scripts/ci/apply-migrations.ts`          | `151330fb…08d2`    | no — three departures (§10)  |
| `scripts/ci/apply-migrations.test.ts`     | `ae204adf…baefc`   | no — three departures (§10)  |

(`expected.txt`: script `979942e3…`, test `8da90e36…`. At the copy, `shasum -a 256` of each of the four paths equalled its line.)

## 3. Behaviour contract — answer tables before → after

`connectionOf` (`scripts/ci/apply-migrations.ts`, one caller `apply`):

| item                                               | at 08981ac5a                  | now                                                |
| -------------------------------------------------- | ----------------------------- | -------------------------------------------------- |
| signature                                          | `connectionOf(url)`           | `connectionOf(url, rootCert)`                      |
| `PGSSLMODE`                                        | `require`                     | `verify-full`                                      |
| `PGSSLROOTCERT`                                    | not set                       | the pinned certificate's path                      |
| `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGCONNECT_TIMEOUT`, `PGAPPNAME` | from the address / 15 / `apply-migrations` | unchanged |
| refusals of a bad address (scheme; host, user or password) | as before              | unchanged (the test asserts both)                  |

`redact` (the one reader every printed line passes: `say`, the mark-read failure, the failed-file reason):

| input                         | at 08981ac5a            | now                                  |
| ----------------------------- | ----------------------- | ------------------------------------ |
| a secret of the connection    | `<withheld>`            | `<withheld>`                         |
| an IPv4 literal               | printed                 | `<address>`                          |
| an IPv6 literal, any shape    | printed                 | `<address>`                          |
| a version, a mark, a time, a hash, a cast | printed     | printed as it is                     |

`apply` (order of effects; exit and answer shape are as every refusal of the tool: `::error::REFUSED: <reason>`, exit 1):

| step | at 08981ac5a                                   | now                                                                                          |
| ---- | ---------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 1    | read `plan.json`                               | same                                                                                         |
| 2    | refuse when `DATABASE_URL` is empty            | same                                                                                         |
| 3    | —                                              | new: the target's pinned certificate is read and hashed; a target with no pin, a missing file and a changed file each refuse, before any psql call and before any mask line |
| 4    | `connectionOf`, mask lines, psql calls         | same, with the two libpq values above                                                        |

Also new and exported: `ROOT_CERTS`, `rootCertOf`. The workflow file, `plan`, the entry parser and every other function are unchanged. `docs/governance/migrations.md` rule 16: one sentence and the guard ids, as the brief says.

## 4. Censuses

**consumers** — `rg -n "PGSSLMODE|sslmode|sslrootcert|connectionOf\(|redact\(" scripts src e2e .github` at the base, each hit marked:

- `scripts/ci/apply-migrations.ts:18` (header), `:117` (`connectionOf`), `:137` (`PGSSLMODE: "require"`), `:145` (`redact`), `:190`, `:206`, `:233` (its readers), `:203` (`connectionOf`'s one caller) — changed here.
- `scripts/ci/apply-migrations.test.ts:302` (the fake psql's `PGSSLMODE`), `:433`–`:435` (`connectionOf` and `redact` calls) — changed here.
- `scripts/e2e-failure-report.ts:251` (its definition) and its 20 other hit lines (`:506` … `:3583`; 21 lines in the file by `rg -c`) — not this concern: its own `redact` over browser-test failure text; no hosted database's address reaches a client program.
- `.github/workflows/local-backend-proof.yml:435` … `:1263` (15 hit lines by `rg -c`) and `scripts/ci/redact.py:65`, `scripts/ci/auth-log-capture.py:74`/`:87`, `scripts/ci/redact.test.ts` (8 lines), `scripts/ci/lane-failure-evidence.test.ts:98` — not this concern: the python `redact` of the local backend's CI evidence; that backend is on the same machine.

**definition** — every code that hands a hosted database's address to a client program or prints that program's output: `rg -n -i "PGHOST|PGPASSWORD|PGUSER|PGDATABASE|PGPORT|DATABASE_URL|pooler\.supabase|pg_dump|pg_isready|\bpsql\b" scripts .github e2e src/server` (migration `.sql` and the apply tool's own files excluded). Result: `scripts/ci/apply-migrations.ts` and its test (changed here); `.github/workflows/apply-migrations.yml:5`, `:9`, `:71`, `:76` (comments, and the steps that name `DATABASE_URL` and run `psql --version` and the script; read only, its sha256 is unchanged); every other hit is `docker exec "$DATABASE_CONTAINER" psql …` into the throwaway local stack (`scripts/ci/local-backend-db.sh`, `.github/workflows/local-backend-proof.yml`) or a comment (for example `scripts/security-lints.ts:170`, `scripts/doors/check-doors.ts:730`–`:740`, `scripts/conformance/seller-names.ts:25`) or `scripts/db-proof.sh:33` (it clears `PG*` and `DATABASE_URL`) — not this concern, the same machine. The `.supabase.co` hits (`.github/workflows/{ci,feed-bench,flake-check,guard-proof,nightly-e2e}.yml`, `e2e/helpers/session.ts:23`, `src/server/security-headers.ts:64`, two tests) are REST addresses of the browser tests, handed to no client program.

**tests** — `scripts/ci/apply-migrations.test.ts` (CF-APM-1 to CF-APM-4, CF-APM-6) and `scripts/lib/migration-mark.test.ts` (CF-APM-5), `scripts/conformance/secret-args.test.ts`, `non-null.test.ts`, `wired.test.ts` all ran green (§5).

**lists** — none joined. `scripts/conformance/wired.test.ts:22` (`wiredDomain`) admits `check-*`, `*.sh`, `scripts/conformance/*` and a top-level `scripts/*.ts` that exports `check`/`inspect`: `scripts/ci/apply-migrations.ts` (depth three) and the `.crt` (not `sh`/`ts`/`mjs`) are in none of those forms. `rg -n "apply-migrations" scripts/conformance/non-null-allowlist.txt`: no line. Test ids: `rg -n "CF-APM-" scripts src e2e docs` at the base answered CF-APM-1 … CF-APM-5 only; CF-APM-6 was free; `scripts/test-ids.test.ts` passes with the three new titles.

**old-file-readers** — `rg -n "connectionOf" scripts src e2e` at the base: `scripts/ci/apply-migrations.test.ts:7` (import), `:433`, `:434` (calls); `scripts/ci/apply-migrations.ts:117` (definition), `:203` (the one call). All four call sites carry the second argument now (the test passes the staging certificate's path).

**mechanisms** — `connectionOf` and `redact` only; no other code makes a hosted connection.

**premises** — (1) the pooler's certificate verifies under the committed root: OPEN, §12. (2) the certificate is the one Supabase serves for both projects: `openssl x509 -in scripts/ci/supabase-ca/prod-ca-2021.crt -noout -subject -issuer -startdate -enddate -ext basicConstraints` answered `subject=C=US, ST=Delware, L=New Castle, O=Supabase Inc, CN=Supabase Root 2021 CA`, the same issuer, `notBefore=Apr 28 10:56:53 2021 GMT`, `notAfter=Apr 26 10:56:53 2031 GMT`, `CA:TRUE`; one `BEGIN CERTIFICATE` block, no `PRIVATE KEY` line; `shasum -a 256` = `700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7`, equal to `expected.txt`'s. (3) the runner's psql honours `PGSSLROOTCERT`: OPEN, §12.

**not applicable** (the brief's own words hold): second-readers (no export moves), chunk-graph, first-download and environments (nothing under `src/` changed: `git diff --name-only 08981ac5a` has no such path), callee-codes, whole-app-calls, gate-reach, user-cases, permission-owner. seeded-gates: none, no browser test runs.

**queued** — lane CAPMTLS's two items from lane CTOOLS's report, not built here: `scripts/ci/migration-time.ts:29` (its own mark reader) and the JSON cast in `apply` (`scripts/ci/apply-migrations.ts:262`).

## 5. Tests

- Ids: CF-APM-4 changed (the fake psql records `PGSSLROOTCERT`; every call carries `verify-full` and the certificate's path; a planted connection failure holding an IPv4 and an IPv6 address prints neither). CF-APM-6 new, three tests: (a) "pins each target's committed root certificate and refuses a missing or changed one"; (b) "refuses a target with no pinned certificate before any psql call, with no secret in a line"; (c) "masks every IPv4 and IPv6 address in a printed line, and nothing that is not one". Assertions that changed shape in CF-APM-4: the `ENV …` line now ends `verify-full <certificate path>` where it ended `require`; `connectionOf` takes a second argument; the planted failure's output asserts `<address>` and the two addresses absent. `apply-migrations.test.ts`: 9 tests (the base's 6, the prototype's 2, one more of mine).
- Red first, shown and not committed:
  1. the new test file with the old script: `TypeError: Cannot read properties of undefined (reading 'ethio-staging')` at `scripts/ci/apply-migrations.test.ts:294:56`; `Test Files 1 failed (1)`, `Tests no tests` (the import of `ROOT_CERTS`).
  2. the pin read by `map[key]`: `AssertionError: constructor: expected [Function] to throw error matching /no root certificate is pinned/ but got 'the root certificate for constructor …'` (the message read `…is missing: scripts/ci/undefined`); `Tests 1 failed | 7 passed (8)`.
  3. a planted bypass of the order (`apply` handed `connectionOf` a fixed path instead of `rootCertOf`'s answer): `× never puts the password, user or host in an argument or a printed line` and `× refuses a target with no pinned certificate before any psql call, with no secret in a line` (`expected +0 to be 1`); `Tests 2 failed | 7 passed (9)`. The script was written back from `git show HEAD:scripts/ci/apply-migrations.ts`; `git status --short` then showed only the test file modified.
  4. the short IPv6 forms with the three-group pattern: `AssertionError: ::1: expected 'to ::1 failed' to be 'to <address> failed'`; `Tests 1 failed | 8 passed (9)`.
- The brief's five-file run (all four copied): `Test Files 5 passed (5)`, `Tests 26 passed (26)`. After the fixes, with `pattern-sites.test.ts` and `test-ids.test.ts` added: `Test Files 7 passed (7)`, `Tests 36 passed (36)`.
- The laws on the final tree `5bdcbfd`: `bunx vitest run scripts --maxWorkers=2` → `Test Files 197 passed (197)`, `Tests 1170 passed | 1 skipped (1171)`. The apply file alone: `Test Files 1 passed (1)`, `Tests 9 passed (9)`.
- `bun run typecheck` (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`): exit 0. `bun run lint` (`eslint . --max-warnings 0`): exit 0. `bunx prettier --check` on the three changed files and `roadmap.md`: clean.
- `bun run checks` on the final tree `5bdcbfd29` — fast line: `checks (fast): 27 PASS · 0 FAIL · 830s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`; last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 920s`. Its Semgrep step on the changed files, the bundle-budget step (0 NEAR) and the laws step passed. The 28 NOT RUN are named in §12. The same command on the tree before the two review fixes (`b270e1489`) answered `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 894s` with the same 28 NOT RUN.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-capmtls.md --at 08981ac5a`: `[check-go] no finding` (before the first commit, on the tree as saved, and again after the final gate).
- Browser tests: none added or changed (`git diff --name-only 08981ac5a` has no `e2e/` path), so no `--grep` run is owed; no J-audit line (no `e2e/**` change). The `[ssr-error]` count by path: not applicable, no browser run. CI on the pull request runs every test in its lanes.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "PGSSLMODE|sslmode|sslrootcert|connectionOf\(|redact\(" scripts src e2e .github`; `rg -n -i "PGHOST|PGPASSWORD|PGUSER|PGDATABASE|PGPORT|DATABASE_URL|pooler\.supabase|pg_dump|pg_isready|\bpsql\b" scripts .github e2e src/server`; `rg -n -i "IPV4|IPV6|<address>|ipv4|ipv6" scripts .github --glob '!scripts/ci/apply-migrations*' --glob '!scripts/fixtures/**'`; `rg -n "new RegExp\(" scripts` (to place the pattern builder). Result: no other code makes a connection to a hosted database; no other code masks an IP literal (the five hits are the sysctl lines `.github/workflows/local-backend-proof.yml:34` and `:214` and the constant `scripts/conformance/ci-deadlines.test.ts:68`, a comment in `scripts/db-proof-docker.sh:6`, and `scripts/restore-lock-addresses.ts:20`, which is about package locks). The other two readers called `redact` (`scripts/e2e-failure-report.ts`, `scripts/ci/redact.py`) are a different tool's text and do not carry an address of a hosted database. The two queued items (§4) are siblings of the apply's mark and JSON reads, left by the brief.

## 7. Allowlists and guards

- `scripts/conformance/briefs-allowlist.txt`: 0 lines before, 0 after (comments only; nothing keyed to another brief). `scripts/conformance/non-null-allowlist.txt`: no line for the script, none added. No allowlist gained a line; no guard was added, changed or loosened.
- CF-APM-6 is the new guard of the existing mechanism, in the same commit as it; it reads `scripts/ci/supabase-ca/prod-ca-2021.crt` by name. No new `scripts/conformance` census, so nothing to wire in `wired.test.ts`.
- Planted proofs run: the bypass of §5 item 3 (two tests red, then restored); the pin test's own plants (missing file, changed file, unpinned target, four keys).
- `scripts/conformance/pattern-sites.test.ts` (CF-PATTERN-4): passes; the new regexes are built only through `scripts/lib/pattern.ts` (`pattern`, `flaggedPattern`), no `new RegExp(` was added.

## 8. Strings

None. The brief carries `no-new-string`; the tool prints English log lines for the operator, as before. Proof: `git diff --name-only 08981ac5a` has no `src/i18n/` path and no key moved.

## 9. Migrations

None. The brief carries `no-migration`: `git diff --name-only 08981ac5a -- supabase` answers nothing. No migration stop, no `bun run db:proof`.

## 10. Departures

The brief's rule: a defect the build finds in the prototype is fixed at its cause and named here. Three were found, each by reading the prototype against the laws or by running it on forms the brief says it covers. The package's script and test therefore differ from `expected.txt` by exactly these (against the package: script 20 lines added, 3 removed; test 68 added, 4 removed, `git diff --no-index --numstat`):

1. **The pin is read through `ownValue`** (rule 10 and `AGENTS.md`: a map indexed by an outside key is read through `ownValue`, never `map[key]`). The prototype read `(ROOT_CERTS as Record<string, …>)[target]`, and `target` comes from `plan.json` at run time. For a key every object inherits (`constructor`, `__proto__`, `toString`) the answer was a refusal for the wrong reason ("is missing: scripts/ci/undefined"). Now: `ownValue(ROOT_CERTS, target)` (`apply-migrations.ts`, one import line and one changed line); CF-APM-6 (a) asserts the four unpinned keys refuse with "no root certificate is pinned". Red first: §5 item 2. Commit `b270e1489`.
2. **CF-APM-6 (b), the refusal proved at `apply`** (rule 20: a refusal test proves the refused side effect did not happen). The prototype proved that `rootCertOf` throws; the brief says the run is refused before any psql call. The new test plants a target with no pin in `plan.json`, runs the real script against the fake psql and asserts exit 1, the reason, no `calls.log` (psql never ran), no `::add-mask::` line and none of the password, user or host in any line; then, as the control, the same run with the pinned target reaches psql (`calls.log` exists), so the absence can fail. Red first: the planted bypass, §5 item 3. Commit `2ff623ea9`. Only the unpinned case can be driven through `apply` (the real certificate is not touched by a test); the missing and changed cases are proved at `rootCertOf`, which `apply` calls once, before `connectionOf`.
3. **`redact` masks every written shape of an IPv6 literal** (the brief: "masks every IPv4 and IPv6 literal"). The prototype's pattern needed three colon groups after the first, so the short forms (`::1`, `fe80::1`, `2600::1`, a trailing `2001:db8::`, a bracketed one) were printed. Now the nine shapes of RFC 4291 §2.2, built through `scripts/lib/pattern.ts` (a bare `new RegExp(` is refused by CF-PATTERN-4), with lookarounds so that a match neither starts nor ends inside a longer word nor stops before a dotted tail. CF-APM-6 (c) gains seven forms (`::1`, `fe80::1`, `2600::1`, `2001:db8::`, a full upper-case one, `[2001:db8::7]:5432`, `::ffff:203.0.113.7` → `::ffff:<address>`) and three not-an-address controls (a version, a mark, a time, a hash; `x::int` and `id::text`; a bun version, a date, `3:2`). Red first: §5 item 4. Commit `5bdcbfd29`. The probe of 27 samples (kept under `/tmp/ethio-scratch/cursor-capmtls/probe.ts`, §12) masked all 15 address forms and left all 12 other samples as they were, including `cast id::text and col::date and n::numeric and b::boolean` and `10:20:30:40:50:60:70`.

DECIDE-AND-NAME: the wording of every refusal line is the prototype's (unchanged); the order of the test's cases in CF-APM-6 is (a) the pin and its three refusals, (b) the refusal at `apply`, (c) the masking — the new case sits second so that the two refusal proofs stand together (rule 20's refusal law).

No STOP, no ruling, no question was raised. The standing allowance covered the brief and roadmap line 3 (the previous line kept as "Previous:"). A mechanical edit demanded by a standing guard: none.

## 11. CI

Base (dev `08981ac5a`), `git show origin/ci-evidence:docs/tracking/ci-status.md | head -6`, read at the start of the turn:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `08981ac5a29acbf71a16d1364a717aa5a15bca71` (short `08981ac`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-10T22:05:31Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48656189476
```

Two-step check: (1) conclusion SUCCESS; (2) the reported commit equals `git rev-parse origin/dev` at the turn's start (`08981ac5a`). `guards-last-failure.md`: "No failed build/guard jobs in this run."; `e2e-last-failure.md`: the run ran no lanes, its code tree was proven by run 48651188762; `local-backend-proof.md`: commit `cd08e1968`, smoke applied 659/659, 0 failed. No red of an earlier turn to fix.

This pull request (#196), run 48673642938 (`pull_request`, branch `cursor/capmtls`, attempt 1), judged on my last code commit `5bdcbfd296c53dd7854733552a4d1b8108a5877e`; `gh run view 48673642938 --json headSha,status,conclusion` answered that head, `completed`, `success`. `git show origin/ci-evidence:docs/tracking/branches/cursor/capmtls/ci-status.md | head -6`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `5bdcbfd296c53dd7854733552a4d1b8108a5877e` (short `5bdcbfd`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-10T23:52:40Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48673642938
```

Two-step check: (1) SUCCESS; (2) the reported commit equals the commit judged. Its next line reads "Lanes: ran — no proven code tree", so every browser lane ran on this pull request. The lane's `e2e-last-failure.md` reads "last E2E run 48673642938 passed" and names commit `be0bace5f…`: that is `refs/pull/196/merge` (`git ls-remote origin refs/pull/196/merge refs/pull/196/head` answers `be0bace5f…` and `5bdcbfd2…`), GitHub's test merge of the same run; `guards-last-failure.md` for the lane: "No failed build/guard jobs in this run." `gh pr checks 196`: 45 pass, 2 skipping, 0 fail, 0 pending. Passing: Build, typecheck, lint; Component tests; Changed test files, each alone; Semgrep (enforcing on ERROR) and Semgrep OSS; Gitleaks secrets scan; Dependency vulnerability audit; i18n used-on map; Hardcoded string scan; Migration linter; Import gate guard; Listing-write seam guard; Browse-path guard; Marketplace weight guard; First-paint bundle budget; E2E preflight; the Backend images job, all twenty E2E lanes (lanes 1 to 16, email, repeat, smoke, webkit) and their summary job; E2E (Playwright, ethio-staging); Scope; Lovable branch guard ran; CodeQL and its three analyses. Skipping by design: "Promote to main (fast-forward on green)" (it runs on `dev` only) and "Lovable branch guard (DEC-413)" (a Lovable branch's guard). No red in this pull request's runs, so no class, no cause, no fix commit and no re-run to report. Nothing of an earlier turn was red at the base.

## 12. Limits

- No test here reaches Supabase. That the session pooler presents a certificate that verifies under the committed root for its host name (`verify-full`, host name included) is proven only by the supervisor's staging run after the merge; a failure there is psql's own connection failure, a red job that applies nothing. That the runner's psql honours `PGSSLROOTCERT` rests on the staging run of 10 Dec (psql 16.16 from the PostgreSQL apt repository, as the brief states); not run here.
- gitleaks: NOT RUN on this computer (`which gitleaks`: not found; the pinned build is `gitleaks_8.24.3_linux_x64`, this machine is darwin/arm64). The one new file that could look like a key is the committed certificate, which is public: `shasum -a 256 scripts/ci/supabase-ca/prod-ca-2021.crt` = `700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7`, equal to `expected.txt`'s; it holds one `BEGIN CERTIFICATE` block and no `PRIVATE KEY` line. CI's pinned gitleaks judges.
- The 28 NOT RUN of `bun run checks`, each with its reason as the tool printed it: `scope › Decide whether the lanes run` and `› Index the code tree the lanes prove` (the Actions API's artifacts, only in a GitHub run); `lovable-guard-ran › Judge the guard's run` (the Actions API); `build-and-check › Workflow lint (actionlint, pinned)` (linux/x64 binary); six `Install dependencies` steps (already installed; a package change is its own turn); `secrets-scan › Secrets scan (gitleaks, pinned)` (linux/x64 binary); `dependency-audit › Install dependencies` and `› Audit` (the advisory service is not reachable from the sandbox); `e2e-preflight` ×4 (compares migrations with ethio-staging through credentials the script never holds); `e2e` ×6 (merges the browser lanes' artifacts from GitHub); `promote` ×4 (only CI promotes, DEC-020); `semgrep › Upload SARIF` and `› Warn: the SARIF upload failed` (GitHub's upload). The workflow file is untouched, so actionlint's verdict is unchanged (sha256 above); CI's pinned actionlint lints it on the pull request.
- No browser test ran: none was added or changed, and no `E2E_*` value was used. No secret was held, read or asked for; starting the workflow is the operator's alone (rule 30), and nothing here started it. No migration, no database, no `bun run db:proof`.
- Files made outside the tree for the work, the operator's to remove: `/tmp/ethio-scratch/cursor-capmtls/` (`probe.ts`, `checks.log`, `checks-final.log`, `pr-checks.log`). The package folder `/Users/tesfayemackbookpro/Downloads/cursor-capmtls` was read, never written.

## 13. Findings

- MINOR, left: `scripts/ci/apply-migrations.ts:148`–`:149` — `rootCertOf` reports "is missing" for any read error of the certificate file (an unreadable file reads the same); the refusal is still before any psql call. The wording is the prototype's and the brief names it a decide-and-name item.
- MINOR, left: `scripts/ci/apply-migrations.test.ts:480` — the "changed file" case plants `real.replace("A", "B")`, whose first `A` is in the PEM header's `CERTIFICATE` (line 1), not in the certificate body; the proof holds (the pin is a hash of every byte) but a body edit would show the intent better.
- Queued by the brief, not built: `scripts/ci/migration-time.ts:29` (its own mark reader) and `scripts/ci/apply-migrations.ts:262` (the JSON cast of `plan.json`).
- Anything else major beyond the task: none found in the files read (the apply tool, its test, the workflow, `scripts/lib/pattern.ts`, `src/lib/own-key.ts`, `scripts/conformance/wired.test.ts`, the rules and the register text of rule 16).

## 14. Records

- DEC — The apply verifies its server (10 Dec 2026, the operator's A of 17:06 New York): the workflow Apply migrations connects with libpq's verify-full against Supabase's root certificate, committed at scripts/ci/supabase-ca/ and pinned by its sha256, and prints no IP address; a missing or changed certificate refuses the run. Production takes the workflow only after a staging run on the merged tool has passed. (The task names this record DEC-624.)
- INC — INC-1579 and INC-1580: fixed in this pull request (CF-APM-4, CF-APM-6); their text is the supervisor's and lands at the records turn after the fix is on dev.
- register row — the row "a migration reaching a hosted database" gains CF-APM-6 in its guard cell.
- changelog — The operator's apply verifies its server: libpq's verify-full against Supabase's root certificate, committed at scripts/ci/supabase-ca/ and pinned by its sha256 in the script, and no line it prints carries an IP address (CF-APM-4, CF-APM-6; lane CAPMTLS).
- roadmap — Lane CAPMTLS: done in this pull request.
