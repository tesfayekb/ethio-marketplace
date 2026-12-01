CURSOR BUNDLE C10 — a staging key that was replaced on the server is named on the next push and at the nightly's start, by the key's own name, never by a wall of failed tests. Base: dev e2fe414e3

Stem: `cursor-bundle-c10` (brief `docs/governance/briefs/cursor-bundle-c10.md` (new); report `docs/governance/reports/cursor-bundle-c10.report.md` (new)). Tier A (the E2E harness's preflight holds the service key). FLAGS: no-migration, no-new-string, no-package-change, no-agents-change. NO PLANNING STOP (card A5). NO MIGRATION STOP.

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.**

WHY NOW (INC-1428): on 1 Dec the operator replaced ethio-staging's keys and deleted the old ones. Three other places hold a copy of each key: GitHub (the variable `E2E_SUPABASE_PUBLISHABLE_KEY` and the secret `E2E_SUPABASE_SERVICE_ROLE_KEY`), the operator's own environment for local browser runs (`~/.ethio-e2e.env`), and Lovable's secrets. Nothing proves a copy before a suite uses it: C9's local browser run answered `401 Unregistered API key` with no line saying which copy was refused, and a stale copy in GitHub would show in the nightly as a wall of red tests. Read at the base: the job `e2e-preflight` (`.github/workflows/ci.yml:570`) is handed both keys but reads through `serviceClient` (`scripts/e2e-migration-preflight.ts:145`), with the service key only, and a refused service key is reported as a missing ledger (`scripts/e2e-migration-preflight.ts:190`, `appliedVersionsFromLedger` calls `degraded` for any error), which tells the reader to apply a migration that is not missing.

THE SYSTEM (G0)
CONCERN: every stored copy of a staging key is proven before a suite uses it, and a refused copy is named by its variable.
MECHANISM: `scripts/e2e-migration-preflight.ts` (the one preflight; the parity `preflight` (`.github/workflows/ci.yml:608`) runs it on every push, and a build job runs its `--self-test` (`.github/workflows/ci.yml:331`)). It gains the key proof; no second script.
THE BEHAVIOUR.
1. THE KEY PROOF, first thing the preflight does, and alone under a new flag `--keys`: one bounded request for each key to the address in `E2E_SUPABASE_URL` (the existing refusal of the production reference stays in front of both). The publishable key: the auth service's public settings read with the key in the `apikey` header. The service key: the ledger call the preflight already makes. Each request carries a deadline of 10 s.
2. THE VERDICTS, by one pure function over a status and a body (exported, unit-tested): an answer that refuses the key (401 or 403 whose body names the key or the token as unregistered, invalid or expired) → `STAGING KEY REFUSED: <variable name> — ethio-staging answered <status> (<the body's own message, at most 120 characters>); replace the copy this run holds with a live key` on stderr, as a `::error::` line too, and exit 1. An unset or empty variable → the same line with `(unset)`. A transport failure, a deadline or a 5xx → `STAGING UNREACHABLE: <what failed>` and exit 1: no verdict about a key. Any other answer of the settings read with status 200 → the key holds. The ledger's own absence (the function is not there) stays the one cause of the degraded mode, as `docs/features/ci-guards.md` says at its line 293; a refused service key never reaches `degraded`.
3. A refused key fails at once: the wait loop of the parity `preflight` (`.github/workflows/ci.yml:608`) waits only for `STAGING BEHIND`, so it needs no change. Prove that with the loop's own grep on a captured refusal log, in a test.
4. THE NIGHTLY: `.github/workflows/nightly-e2e.yml` gains one step, `bun scripts/e2e-migration-preflight.ts --keys`, before its step `Staging gate (DEC-168)` (line 141), with a deadline; the job's environment already holds both variables (its lines 78 and 79). A refused key ends the nightly there with the one line.
5. Nothing prints a key, a part of a key or a response body beyond the message field named above. The publishable key is public by the repository's law; it is still not echoed.
6. THE DOC: `docs/features/ci-guards.md`, in the preflight's section (`## Migration parity preflight`, line 194): the key proof, its three lines, and WHERE THE STAGING KEYS LIVE — the three holders named above, and the rule that a key replaced on ethio-staging is replaced in all three the same day.
CONFORMANCE GUARD: the preflight's `--self-test` (`.github/workflows/ci.yml:331`) gains the key cases, and a new unit test file `scripts/e2e-migration-preflight.test.ts` (new) proves the verdict function on CAPTURED answers (below) and the loop's grep. No allowlist.
EXCEPTIONS: none.
FIVE LENSES — security: no key or body printed; requests go only to the staging address, the production reference refused first; the test makes its fake key at run time (INC-983: no secret-shaped literal). Performance: two requests, 10 s each at most, once a run. Failure modes: a transport failure is never read as a refused key, and a refused key is never read as a missing ledger. Consistency: CI's preflight and the nightly use one function and one line. Future growth: another stored key joins the same proof by one entry of a list (variable name, request, what a refusal looks like).

THE FIXTURES ARE CAPTURED, NEVER AUTHORED (rule 20, I1): send the settings read and the ledger call to ethio-staging's address with a random key made at run time (`randomBytes`), once in the publishable key's shape and once in a legacy token's shape, and save each status and body as the test's fixtures with the command that captured it. Never send, read or print a real key for this; if the address is not in your environment, STOP and name the variable (name only).

SCOPE, by area (each source file's own tests included): `scripts/e2e-migration-preflight.ts` and `scripts/e2e-migration-preflight.test.ts` (new) with its fixtures under `scripts/` (new); `.github/workflows/nightly-e2e.yml` (the one step); `docs/features/ci-guards.md`. `.github/workflows/ci.yml` is read only. Mechanical edits a standing guard demands of this turn's own change are in scope wherever they fall, byte for byte, named under Departures. NOT YOURS: `e2e/**`; `src/**`.

THE TURN, IN THIS ORDER
STEP 0 — on the lane: fetch, `git switch -c cursor/bundle-c10 origin/dev`, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/cursor-bundle-c10.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-bundle-c10.md (a replaced staging key is named by the preflight). Previous: ` + the line as it stands. Commit `cursor-bundle-c10: task saved`.
STEP 1 — THE CENSUS (no stop; it goes in the report). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — every caller of the preflight (`rg -n "e2e-migration-preflight" .github scripts e2e package.json docs/features`), with the tests that read it.
<!-- CENSUS-ITEM: definition -->
- definition — every place a workflow or a script hands a staging key to a step (`rg -n "E2E_SUPABASE_(PUBLISHABLE|SERVICE_ROLE)_KEY" .github scripts e2e package.json`), each marked: proven by the preflight before use | not proven (say which run uses it first).
<!-- CENSUS-ITEM: tests -->
- tests — the tests that read the preflight (`scripts/conformance/e2e-helpers.test.ts` names it), each marked affected | not affected.
<!-- CENSUS-ITEM: lists -->
- lists — `scripts/conformance/wired.test.ts` (read by itself; say whether the new test file needs a line there); no allowlist is expected to move.
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — every reader of the lines the preflight prints, across src/, e2e/ and scripts/ (`rg -n "STAGING BEHIND|PREFLIGHT DEGRADED" src e2e scripts .github`), each marked reads the new lines | not affected.
<!-- CENSUS-ITEM: second-readers -->
- second-readers — the CI status reporter and the guards' evidence file: which of the preflight's lines each one copies, and whether `STAGING KEY REFUSED` reaches the evidence file as written.
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — not applicable: no app code changes.
<!-- CENSUS-ITEM: environments -->
- environments — CI's preflight job, the nightly, a local run with the variables set, a local run with none. AND THE OPERATOR'S OWN RUN (C9's §12: the service key held, the publishable key was refused, while the operator's file holds the live publishable key): in your own process, compare `E2E_SUPABASE_PUBLISHABLE_KEY` with the live value `sb_publishable_Cgs9AOJojBB7ndGJ7i1r8w_Ot4OKWGb` (a publishable key is public: `.cursor/rules/50-security.mdc:12`) and print only `equal` or `differs`, and whether the value holds a carriage return or a space; never the value or its length. Use a form your hook allows; if it refuses one, name its rule and use the form it names. After STEP 2, run `bun scripts/e2e-migration-preflight.ts --keys` in your own environment and paste its lines: they name a variable, never a value.
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — the preflight, its self-test, `scripts/ci/with-deadline.sh`, the redaction of CI evidence (`scripts/ci/redact.py`): what each already does for this concern.
<!-- CENSUS-ITEM: first-download -->
- first-download — not applicable: no page changes; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.
<!-- CENSUS-ITEM: premises -->
- premises — every premise above you find wrong.
  - SOURCE: `scripts/e2e-migration-preflight.ts` and the two workflows at the base, read by the supervisor.
  - SOURCE: the preflight's log on run 46596228501 (parity proven through the ledger at 07:10 UTC, after the keys were replaced).
  - OPEN: the exact status and body ethio-staging gives a refused key on each of the two requests; the captures answer it.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — not applicable: no door changes.
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — none new in the app; the preflight's one new request is named above.
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line.
<!-- CENSUS-ITEM: permission-owner -->
- permission-owner — not applicable: no door or table is added or regated.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — not applicable: no gate of the app changes.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — not applicable: no screen changes.
<!-- CENSUS-ITEM: queued -->
- queued — `rg "INC-1428|STAGING KEY" docs/governance/briefs docs/governance/reports roadmap.md`; each item built here | left.
STEP 2 — the captures, the verdict function with its tests, the proof inside the preflight and under `--keys`, the self-test's cases; one commit `cursor-bundle-c10: the preflight proves both staging keys`.
STEP 3 — the nightly's step and the doc; one commit `cursor-bundle-c10: the nightly proves its keys first`. Lint the workflow with `actionlint -shellcheck= -pyflakes=`.
STEP 4 — `bun run scripts/e2e-migration-preflight.ts --self-test`; `bunx vitest run scripts/e2e-migration-preflight.test.ts scripts/conformance --maxWorkers=2`; `bun run lint`; `bun run typecheck`; `bun run checks`; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c10.md --at <STEP 0's commit>`. Then the self-review (rule 80).
STEP 5 — ONE push after the checks and the self-review; `gh pr checks <number> --watch --interval 60`; no comment or other write on GitHub beyond rule 00's own.
STEP 6 — the report while CI runs: rule 60's headings; §14 Records word for word.

TESTS (new ids, each grep-checked free before you assign it): STK-1 a refused publishable key gives the one line with its variable's name and exit 1; STK-2 a refused service key gives its own line and never the degraded notice; STK-3 an unset variable; STK-4 a transport failure, a deadline and a 5xx give `STAGING UNREACHABLE` and no key verdict; STK-5 no line the preflight prints holds the key or more than the body's message; STK-6 the CI loop's own grep reads a refusal log as fail-at-once; STK-7 a missing ledger function is still the degraded mode.

DECIDE-AND-NAME: the request the publishable key is proven by, if the settings read does not refuse an unregistered key on the captures (name the one that does); the shape of the list a later key joins — each under §10 with its law.

RECORDS: INC-1428 PART — the preflight proves both staging keys on every push and the nightly proves them before its first test; a refused copy is named by its variable. The operator's own copy and Lovable's are his to replace; the doc names all three holders.

TOLERANCES (G60), by defect: a line that prints a key, a part of one or a whole response body is a STOP; a red whose failure names a path this turn changed is a STOP; another red is named under Limits and CI judges; a page's first download grows only by a named cause the report lists chunk by chunk; an unexplained growth is a STOP; no bare number.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

CHECKED (cursor task, base dev e2fe414e3): `bun scripts/brief/check-go.ts` on this text at e2fe414e3 — [check-go] no finding; routing: `.github/workflows/nightly-e2e.yml` and `scripts/e2e-migration-preflight.ts` force Cursor (CI and the E2E harness, card A1); read at e2fe414e3: `scripts/e2e-migration-preflight.ts:145` (`serviceClient`, the service key only) and :190 (`appliedVersionsFromLedger`, any error to `degraded`), the job `e2e-preflight` (`.github/workflows/ci.yml:570`), both keys in its environment, :608 (the wait loop greps `STAGING BEHIND` only), :331 (the self-test), the nightly's `E2E_SUPABASE_PUBLISHABLE_KEY` (`.github/workflows/nightly-e2e.yml:78`) and `E2E_SUPABASE_SERVICE_ROLE_KEY` (`.github/workflows/nightly-e2e.yml:79`), and its step `Staging gate (DEC-168)` (`.github/workflows/nightly-e2e.yml:141`), `docs/features/ci-guards.md:194` and :293; the preflight's log on run 46596228501 (parity through the ledger at 07:10 UTC); ethio-staging's publishable keys read by the connector (one `sb_publishable_` key, enabled); C9's §12 (the setup's service-role steps held, the password grant answered 401); the test ids STK-1 to STK-7 grep-checked free across src, e2e and scripts at e2fe414e3.`
