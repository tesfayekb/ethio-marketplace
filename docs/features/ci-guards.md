# CI Guards

GitHub Actions workflow at `.github/workflows/ci.yml` runs on every push and
pull request targeting `main`. All jobs run in parallel.

## Jobs

DEC-133 (2026-10-05): every job runs on ubuntu-24.04, pinned — GitHub moves ubuntu-latest to Ubuntu 26 from 2026-10-19; the pin moves only by a later DEC after one fully green matrix run on the new image.

| Job             | Purpose                                                                                                                                                                    | Status   |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| build-and-check | `bun install` → `bun run typecheck` (two projects: `tsconfig.json`, then `tsconfig.scripts.json` — CF-TSC-1) → `bun run lint` → `bun run build`.                           | **FAIL** |
| bundle-report   | Prints total client JS output size after build (informational).                                                                                                            | log-only |
| secrets-scan    | pinned gitleaks 8.24.3 (SHA-256 checked) over every commit on dev that main does not hold yet, merges included (INC-975); exit code is the verdict, no artifact (INC-976). | **FAIL** |
| migration-lint  | Runs `scripts/check-migrations.sh` (see below).                                                                                                                            | **FAIL** |
| string-scan     | Runs `scripts/check-hardcoded-strings.sh`.                                                                                                                                 | **WARN** |

"FAIL" jobs block merge on failure; "WARN" jobs print findings but always
exit 0 for now.

## Migration linter

Foundations turn A2 (INC-975/976): replacing the gitleaks action with the pinned,
checksum-checked binary changes CI's closed surface (G22). The supervisor records
that decision as a DEC at the records turn; the scan remains a gating verdict.

`scripts/check-migrations.sh` scans every `.sql` file in
`supabase/migrations/`. Any file containing `CREATE TABLE` must also contain
`ENABLE ROW LEVEL SECURITY`, at least one `CREATE POLICY`, and at least one
`GRANT` (all case-insensitive). Violations exit 1 with the offending file
list.

### Self-test

Before scanning real migrations, the script runs itself against
`scripts/fixtures/bad-migration-example.sql` — a deliberately incomplete
migration (CREATE TABLE with no RLS, policy, or grant). If the guard fails
to flag that fixture, the script exits 1 with `GUARD SELF-TEST FAILED`. This
prevents a broken guard from silently passing every migration. The
`scripts/fixtures/` directory is excluded from the real scan.

## String scan (warn mode)

`scripts/check-hardcoded-strings.sh` scans `.tsx` files under `src/routes`
and `src/features` for JSX text content and common user-facing string props
(`title`, `label`, `placeholder`, `alt`, `aria-label`). Prints findings and
a final `findings: N` line. Always exits 0 until we flip to fail mode.

## dependency-audit (added 2026-08-03, P1-g)

Enforcing gate on high/critical npm advisories, with a separate red for an
unreachable advisory service. Details and accepted exceptions:
`docs/features/dependency-audit.md`.

## semgrep (added 2026-10-06, Bundle 6 B1, DEC-132 layer B)

"Semgrep (enforcing on ERROR)": pinned Semgrep 1.179.0 and semgrep-rules
commit `a84ff9cc2453ca91d581380de4b8b3f272f6f4be`; self-test on
`scripts/fixtures/semgrep/bad-example.js` first; ERROR findings fail,
WARNING is a count line only; counts only in the log, never a path or rule id; SARIF uploaded. A `promote` dependency.
Details: `docs/features/security-scanning.md`.

## Migration linter — dynamic grants and real-row proofs (Bundle 6 A3/A4)

- Public-surface guard (INC-443): also reads `FOREACH … IN ARRAY ARRAY[…]`
  loops that run `EXECUTE format('GRANT … TO anon|authenticated|PUBLIC', f)`
  and flags every listed function not in `scripts/public-surface-allowlist.txt`.
  Self-test fixture: `scripts/fixtures/bad-public-grant-format-example.sql`.
  A name the list repeats is refused by its parser (housekeeping turn 4, SLB-8).
- Real-row proof guard (INC-445, floor `REAL_ROW_FLOOR=20261007000000`): a DO
  block reading identity/reference tables without the `e2e-mig-` scratch
  namespace is refused. Self-test fixture:
  `scripts/fixtures/bad-real-row-proof-example.sql`.
- Its reference picks (INC-1040, floor `REAL_PICK_FLOOR=20261102000000`): a DO
  block statement that SELECTs FROM `public.countries`, `public.languages` or
  `public.currencies` with `ORDER BY … LIMIT 1` is refused unless it names an
  `e2e-mig-` / `e2e_mig_` key (categories and locations stay the rule above's);
  the same allowlist, where the nine picks that landed before the rule carry
  `INC-1040`. Self-test fixture: `scripts/fixtures/bad-real-pick-proof-example.sql`
  (refused), and an inline scratch-keyed pick (passes).
- Body fingerprints in proofs (INC-968, from M6b on): a proof that fingerprints a
  function body compares `md5(replace(prosrc, E'\r', ''))`, and its expected
  hashes are computed the same way — an `md5(prosrc)` proof is not portable
  across the hand-apply path (the SQL editor turns LF into CRLF). No guard
  lints this yet; landed files stay as they are.
- Computed insertion (D1 stop-16 ruling, from M6c on): a door body over about
  10 KB is redeclared by computed insertion with md5 guards, never retyped —
  the migration reads the live body, checks the CR-normalised old md5, inserts
  the gate with `replace()` on an anchor asserted unique, checks the new md5,
  applies with `EXECUTE CREATE OR REPLACE` built from the live header, and
  asserts the ACL, security flag, volatility, search_path and argument defaults
  unchanged. `CREATE OR REPLACE` preserves the live grants; the file carries a
  born-closed allowlist line naming that assert.
- The file side reads such a body as computed (INC-1083, P-2 (c) c3): the one
  reader (`scripts/conformance/migration-reader.ts`) marks a function whose last
  event is a `format()` template (`public.<fn>(` or `public.%I(` with a literal
  name) `computed`, with an empty body, and `COMPUTED_BY_HAND` names any it
  cannot detect, each with its reason (empty since F1-7b: `attr_import_plan`,
  once assembled from stored chunks, is now a `format()` template's last event);
  a hand-listed name the reader can read again fails MGR-6. A census of
  bodies skips a computed function by name with its reason; the seller-name law
  judges it live on the smoke lane (DEC-359, `docs/features/hidden-seller-name.md`).
- Random-text guard (INC-1202, DEC-406, INC-1414, floor `RANDOM_TEXT_FLOOR=20261115000000`):
  the reader's `randomTexts` (MGR-8), run as `migration-reader.ts --random-text`,
  refuses a proof line that sends a random draw's digits through a door as a
  title, a description or a name — a `jsonb_build_object` pair keyed `'title'`,
  `'description'` or `'name'`, or a named `p_title` / `p_description` / `p_name =>`,
  whose value holds `gen_random_uuid()`, `uuid_generate_v4()`, `md5(…)`,
  `random()`, `gen_random_bytes(…)`, `to_hex(…)` or a variable assigned by `:=`
  from one; `translate(…, '0123456789', '<no digit>')` maps the digits away.
  INC-1414 adds the value list of `INSERT INTO listings (…) VALUES (…)`: a
  `title` or `description` whose value holds a draw is refused by its column's
  place in the list (MGR-15) — a staff edit re-reads the stored text through
  `attr_contact_like`, so the insert is the draw's door. The landed proofs the
  judge found (39 files) were corrected in place under DEC-345, one `v_tag` line
  each.
  Not judged: positional arguments, `SELECT … INTO`, a bare `=`. Self-test
  fixtures: `scripts/fixtures/bad-random-text-proof-example.sql` (four lines
  refused) and `good-random-text-proof-example.sql` (passes); the law is
  `docs/governance/migrations.md` 15.
- Inline size ceiling (D1 stop-14 ruling): a migration the tool applies inline
  stays at or under about 25 KB; one over that is split by concern before it is
  written, never after a cut-off.

## Migration linter — proof scratch tables, real-row allowlist, drafts (DEC-151)

- Table rule: a `DO $tag$ … $tag$` block in which CREATE TABLE and DROP TABLE
  occur equally often (at least once) and the text `e2e_mig_` occurs is set
  aside before the rule looks for CREATE TABLE. A file left with none passes
  and the script prints `Scratch table in a proof block (created and dropped
there): <file>`. Any other CREATE TABLE is judged as before. Self-tests: one
  passing temporary file; three flagged (no DROP, no namespace, an extra
  top-level table without RLS); the bad fixture stays flagged.
- Real-row rule: `scripts/migration-real-row-allowlist.txt`, one line per
  statement, `<file name> | <statement head as the guard prints it> |
<reason>`. An allowlisted statement is skipped and printed under
  `Real-row proof guard: allowlisted statements (each cites its reason)`.
  Self-test: of two offending statements in one temporary file, the named one
  is skipped and printed, the other is refused; the bad fixture is refused.
- Since the tests and CI turn 2 (INC-1207), both rules and the allowlist's
  split run on the one migration reader (below, "One reader for the migration
  guard's proof rules"); their verdicts, heads and allowlist keys are unchanged.
- Drafts are checked before they are saved: the migration tool applies a file
  the moment it is saved, so write the draft into a temporary folder under its
  final name, run `MIGRATIONS_DIR=<that folder> bash scripts/check-migrations.sh`,
  and save the file only when the check passes.

## browse-path-guard (added 2026-08-09, Phase R3)

`scripts/check-browse-imports.sh` fails the build when anything outside the
allowlist imports `src/features/permissions` — the RBAC seam must not sit on
the marketplace browse path. Allowlist: the seam itself, `src/routes/admin.tsx`,
and `src/components/app-shell.tsx` (the Admin-tab gate; see
`docs/features/rbac-client-seam.md`). CI runs it in both directions: PASS on
`src/`, and it must FAIL on `scripts/fixtures/bad-permission-import-example.ts.txt`.
Every rule reads a file's path from `src/` on, so a relative run (CI's `src`) and
an absolute one judge a file alike; the admin folders and the admin route files
(`src/routes/admin.<…>`) may import the hook `use-may-call.ts` alone (INC-1309,
cursor bundle 8a ruling 2; BPG-1…7 run each case both ways).

**U1g-3 note (2026-08-17).** The purge root (`AUTH_DERIVED_ROOT` / `authKey`,
INC-078) briefly lived inside the seam, which made every legitimate consumer —
the shell and `src/features/admin/users/use-admin-users.ts` — an importer of
`features/permissions` and turned the guard red. Query keys are inert strings,
so they now live in the neutral `src/lib/query-keys.ts`, which imports nothing
from `features/*`. LAW: shared, behaviour-free constants never travel through a
guarded seam; put them in `src/lib`.

## Definer-restatement law (INC-074, 2026-08-16)

`scripts/check-migrations.sh` also fails any migration (timestamp >=
`20260810000000`) that declares a `SECURITY DEFINER` function without an
in-file `REVOKE` naming it. This includes **re-declarations**: re-declaring an
existing SECURITY DEFINER function requires restating its `REVOKE`/`GRANT`
lines in the same file. `CREATE OR REPLACE` preserves live grants, but the file
must be self-describing — a reader of one migration must be able to see the
privilege posture of every function it declares. Corrections are forward-only
riders (migrations are append-only), e.g. the grant restatement for
`submit_listing` / `transition_listing` re-declared in `20260816120338`.

## Born-closed law (bundle 8, Part A4, 2026-10-07)

`scripts/check-migrations.sh` also fails any migration (timestamp >=
`FUNCTION_REVOKE_FLOOR`, M13's own file stamp) that creates a function —
SECURITY DEFINER or caller's rights, trigger functions included — without an
in-file `REVOKE` that names that function AND names `PUBLIC` as a grantee. A
new function is executable through `PUBLIC` the moment it is created, so the
file that creates it closes it. Re-declarations count, as they do for the
definer law. The DEC-022-B allowlist serves this rule as it serves the definer
rule. Self-tests: a caller's-rights function with no `REVOKE` is flagged; a
`REVOKE` that names the function but not `PUBLIC` is flagged; a function whose
`REVOKE … FROM PUBLIC, anon, authenticated` names it passes.

## Migration parity preflight (INC-074, 2026-08-16)

`scripts/e2e-migration-preflight.ts` runs as its own CI step
("Migration parity preflight (staging)") before Playwright, and again from
`e2e/global-setup.ts` for local runs. It compares `supabase/migrations/*.sql`
against ethio-staging using the service-role client the harness already holds:

1. Ledger path (PRIMARY, U1f-2) — `supabase_migrations.schema_migrations` is
   NOT exposed to PostgREST, so the ledger is read through
   `public.e2e_migration_ledger()`: a `SECURITY DEFINER` SQL function returning
   `SETOF text` (the `version` column, ordered). `EXECUTE` is revoked from
   PUBLIC/anon/authenticated and granted to `service_role` ONLY — the harness
   holds that key; no client role can call it. This is the only path that sees
   seed-only migrations (they declare no function or table to probe).
2. Object probe (DEGRADED FALLBACK) — used only when the ledger RPC errors. It
   parses the newest local migration for `CREATE [OR REPLACE] FUNCTION` /
   `CREATE TABLE` names and checks them on staging (`PGRST202` without a
   name-matching hint = function absent; a hint naming the function means it
   exists with a different signature, i.e. PRESENT; `42P01` = table absent).

**No silent fallback (law).** Degraded mode always prints
`::warning::PREFLIGHT DEGRADED: object-probe only (seed-only migrations
invisible) — <error>` on stderr and appends the same line to
`$GITHUB_STEP_SUMMARY`. The preflight never reports a check it did not make; in
degraded mode a missing object still fails loudly with the filename.

When staging is behind it exits non-zero with:

```
STAGING BEHIND: apply <filename> to ethio-staging before E2E can pass
```

followed by every missing file. `bun scripts/e2e-migration-preflight.ts --dry`
prints applied-vs-local for the operator and always exits 0.

### The key proof (INC-1428)

Before anything is read from staging, the preflight proves every stored copy of
a staging key with one request each, 10 s at most, to the address in
`E2E_SUPABASE_URL` (the refusal of the production reference stays in front of
both). The publishable key is proven by the auth service's public settings read
(`/auth/v1/settings`, the key in the `apikey` header); the service key by the
ledger call below, whose answer the parity check then reads (no second call).
`bun scripts/e2e-migration-preflight.ts --keys` runs the proof alone: the
nightly's step "Staging keys (INC-1428)" runs it before its first test, so a
refused key ends the night there with its one line. One pure function
(`keyVerdict`) reads a status and a body; the proof is a list (`STAGING_KEYS`:
variable, request, which statuses prove the key), so another stored key joins
by one entry. A refused copy is named by its variable, on stderr and as a
`::error::` line, and the run exits 1; the three lines:

```
STAGING KEY REFUSED: <variable> — ethio-staging answered <status> (<the body's own message, at most 120 characters>); replace the copy this run holds with a live key
STAGING KEY REFUSED: <variable> — (unset); replace the copy this run holds with a live key
STAGING UNREACHABLE: the <request> (<variable>) <what failed>
```

- A run whose keys hold says so, by their names alone:
  `[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.`
- A refusal is a 401 or 403 whose body names the key or the token as
  unregistered, invalid or expired (a captured answer to a random key:
  `401 {"message":"Invalid API key", …}` on both requests, for the publishable
  key's shape and for a legacy token's; `scripts/fixtures/staging-key-answers/`).
- `STAGING UNREACHABLE` is a transport failure, a deadline, a 5xx or an answer
  that says nothing about the key: no verdict about a key.
- A refused service key never reaches the degraded notice: a refusal is the key proof's line,
  and the notice keeps the ledger answers that are not a refusal (its two causes: above).
- The proof's callers. `proveKeys(env, ask, only)` is the one mechanism; `only` names the
  variables a caller holds. The preflight and the nightly prove both keys; the Feed bench
  (`scripts/feed-bench.ts`) holds the service key alone and proves that entry before its first
  read, on `--clean` too: a refused key ends the run on the preflight's line, written to
  `feed-bench-status.md` as `FAILED (<line>)` and to the log as `::error::feed-bench: <line>`
  (FBK-1, `scripts/feed-bench.test.ts`; `STK-8` for `only`). The bench does not take the
  publishable key: it would fail on a copy it never uses.
- A refused key fails at once: the parity `preflight` job's wait loop waits only
  for `STAGING BEHIND` (`scripts/e2e-migration-preflight.test.ts` STK-6 runs the
  loop's own grep on a refusal log).
- No line carries a key, a part of one, or any part of a body but its message
  field (a value this run holds, or a key's shape, is masked if echoed).

**Where the staging keys live.** Three holders each keep a copy of each key:
(1) GitHub — the variable `E2E_SUPABASE_PUBLISHABLE_KEY` and the secret
`E2E_SUPABASE_SERVICE_ROLE_KEY`, which CI and the nightly read; (2) the
operator's own environment for local browser runs (`~/.ethio-e2e.env`); (3)
Lovable's secrets. A key replaced on ethio-staging is replaced in all three the
same day: the preflight proves the copy a run holds (1 on every push, 2 on a
local run's global setup), not the other two.

## E2E failure reporter (U1e, 2026-08-17)

Playwright's CI reporter list now includes `["json", { outputFile:
"test-results/results.json" }]` alongside `html` and `list`.
`scripts/e2e-failure-report.ts` reads that file and writes
`docs/tracking/e2e-last-failure.md`:

- run id/url, commit, write timestamp, passed/skipped/failed counts;
- per FAILED test: project · full title · innermost failed step ·
  ANSI-stripped error message truncated to 40 lines.

Redaction is unconditional (law F1): anything matching `sb-*-auth-token` or a
JWT-shaped triple is replaced before it reaches the file. `SELF_TEST=1 bun
scripts/e2e-failure-report.ts` renders `scripts/fixtures/e2e-results-sample.json`
(two failures) and exits non-zero unless both titles, both step names and the
redactions are present — a reporter that only ever prints "no failures" proves
nothing.

CI wiring (`.github/workflows/ci.yml`, job `e2e`): on `failure()` the self-test
runs, then the report; on `success()` the same file is rewritten with
`last E2E run <id> passed`, so the file ALWAYS reflects the latest run. Both
paths commit through the regenerate-after-fetch retry loop copied from
`ci-status-report.yml` (message `ci: e2e failure report [skip ci]`); a failed
push is a `::warning`, never a red. The supervisor now reads E2E evidence by
clone — the artifact courier model is retired.

## No-unexplained-deletions guard (INC-076, ratified 2026-08-17)

`scripts/check-deletions.sh` lists files deleted between the previous main SHA
(`github.event.before`, falling back to `HEAD^` when missing or all-zero) and
`HEAD`. If any file was deleted, some commit message in the range must contain
`[intentional-delete]`; otherwise the step fails and prints every removed path.
This is the CI half of INC-076's class rule: a stale-checkout push that erases
work can no longer be green.

`docs/tracking/*.md` reporters need no exemption: they REGENERATE their files
(modification), never delete them, so a deletion there is a genuine finding.

Self-test (`SELF_TEST=1 bash scripts/check-deletions.sh`) builds a synthetic
repo with git plumbing and proves all three directions: undeclared deletion
fails, declared deletion passes, addition-only range passes. CI runs the
self-test and then the guard in the step "No unexplained deletions (with
self-test)", first in `build-and-check` (which now checks out with
`fetch-depth: 0` so the previous SHA is present).

## Self-marking law + parity ledger (U1f-3, 2026-08-17)

`supabase_migrations.schema_migrations` only exists where the migration TOOL ran
(ethio-prod). ethio-staging is applied by hand through the SQL editor and has no
tool ledger, so the U1f-2 RPC could not even be created there. The ledger is now
`public.migration_marks` (version text PK, marked_at), created by
`20260817054246`, RLS-enabled with an explicit deny-all policy for
`anon`/`authenticated`, granted to `service_role` only, and read through the
unchanged definer `public.e2e_migration_ledger()`.

**Law:** every migration's LAST statement is
`INSERT INTO public.migration_marks(version) VALUES ('<own version>') ON CONFLICT
DO NOTHING;`. `scripts/check-migrations.sh` fails any migration with version >=
`20260817054246` that lacks a `INSERT INTO public.migration_marks` carrying its
OWN version string, and self-tests that rule against
`scripts/fixtures/bad-unmarked-migration-example.sql` (no mark) before scanning.
`20260817055252` back-fills a mark for every migration that existed when it was
written, so both environments start complete the moment it runs.

The preflight's degraded mode has two causes, as `appliedVersionsFromLedger` has them
(`ledger.error || !ledger.rows`): the ledger function is absent (its migration is not applied to
staging; the notice names that migration), and any other ledger answer that is not a key refusal
— an error the call answered for another reason, or an answer that is no list of versions. Both
print the `PREFLIGHT DEGRADED` line with the answer's own message (or "ledger RPC returned no
rows"); a refused key never reaches it (the key proof, above, answers first).

## E2E sharding, cancellation, and the smoke tier (2026-08-17)

The E2E stage is four jobs instead of one:

```text
e2e-preflight  →  e2e-smoke   ┐
               →  e2e-shard 1..4 (fail-fast: false)  ┘ → e2e ("E2E (Playwright, ethio-staging)")
```

- `e2e-preflight` runs the migration-parity probe ONCE (INC-074) so four
  runners cannot each pay for it.
- `e2e-smoke` runs the smoke, shell-gate and sign-out specs (a file list, not a
  title grep — tagging those specs would edit files outside the task that
  introduced this tier). It fails fast in ~1–2 min; the shards run regardless.
- `e2e-shard N/4` runs `playwright test --shard=N/4` and uploads its JSON
  reporter output as `e2e-results-N`, pass or fail.
- `e2e` downloads all shard artifacts and MERGES them by JSON concatenation
  (suites appended, `stats.expected`/`stats.skipped` summed) via
  `E2E_RESULTS_DIR` in `scripts/e2e-failure-report.ts`, so the published
  `docs/tracking/e2e-last-failure.md` lists EVERY shard's failures — not the
  first red shard's. It keeps the historical job name, so the status reporter's
  table row and every downstream read are unchanged. Its own conclusion is the
  E2E verdict: red if any shard or the smoke tier was not `success`.

### Every red source is quoted (INC-081, 2026-08-17)

Run 32013538511 was red on the smoke tier while the published report said
"0 failed": the smoke job uploaded no `results.json`, so the merged report
never saw it. Closed in both directions:

- The smoke job now uploads `test-results/results.json` as `e2e-results-smoke`
  (`if: always()`), exactly like the shards; the report job's existing
  `e2e-results-*` download pattern matches it.
- Every source (`smoke`, `1`..`4`) tees its Playwright output to a log file and
  uploads it as `e2e-log-<source>` on failure. The report job downloads
  `e2e-log-*` into `E2E_LOGS_DIR`.
- `scripts/e2e-failure-report.ts` walks `E2E_EXPECTED_SOURCES` (default
  `smoke,1,2,3,4`), labels every failure with `- Source: \`smoke\``/`\`shard 3\``, and for any expected source with no results file writes
  "<source>: no results file — the process failed outside test results
  (setup/teardown/preflight)" followed by the last 40 log lines (redacted).

LAW: the merged verdict quotes every red source; a red job with no test
failures shows its log tail. The reporter may never print "0 failed" while a
job is red without quoting WHY. The self-test proves both shapes (a labelled
shard failure and a results-less smoke source with its log tail).

### Zero-test results are NO results (INC-086, 2026-08-22)

Run 32564655998: six failed jobs, report read
"Passed 0 · Failed 0 · Sources without results: none", nothing quoted. Each job
HAD uploaded a `results.json` — one that parsed perfectly and contained
`"suites": []`, because the runner died in `webServer`/global setup before a
single test executed. "File exists" was mistaken for "source reported".

Classification per source is now three-way:

- (a) results with **>= 1 recorded test** — normal path (failures, contexts);
- (b) **no parseable results file** — existing "no results file" block;
- (c) **results parse, total tests == 0** — "SOURCE PRODUCED NO TESTS — the
  runner died before executing (webServer/setup)", followed by the last 40 log
  lines and any `[ssr-error]` lines from that source's log.

`Sources without results` in the header counts (b) **and** (c). The count is
structural — `countTests()` walks the suite tree, it does not trust `stats` —
so a reporter-shape change surfaces as a loud miscount, never a fake zero.

Fixture: `scripts/fixtures/e2e-results-empty.json`, captured by running
Playwright locally with an impossible `--grep` (CLASS RULE: reporter fixtures
are captured from real output, never authored from assumption). The self-test
adds the **wipeout case** — every source zero-test — asserting the log tails
are quoted and the header names both sources instead of "none".

### A lane without results is named by the step it died at (INC-1101, housekeeping turn 3)

Run 43036501908's report read "17 sources without results" and quoted nothing more, because a
lane that dies before "Run proof lane" writes no log: a reader could not tell the runner's mirror
from a code failure. Each lane's "Write lane evidence" now writes its INC-992 step lines (the
fragment's `- Step failure:` section, redacted by the same `redact`) to
`local-backend-step-failure.txt`, and "Upload lane log" carries it in `e2e-log-<lane>` beside
`local-backend-start-failure.txt`; the reporter reads it and redacts it again. For every silent
source it prints each failed step (`- Failed step: \`<id>\` (outcome <o>) — <error line>`) and
quotes the step lines. A source whose every failed step is in `INFRA_STEP_IDS`(the steps before
any test: checkout, bun, the dependencies, the CLI, the backend images, the certificate, the
browser's libraries and the browser, its cache;`backend`only with DEC-313's "start failed before
any migration ran" line) is marked`(INFRA: <step>)`on the "Sources without results" line, the
head block gains`- Infrastructure: <n> lane(s) died before any test at <step> — <error line>`,
and its section opens with `- Class: **infrastructure**`. The build, the migration apply and the
smoke guards stay code findings. A missing step file keeps today's words. The reporter writes
`e2e-verdict-class.txt` (`INFRA <n> <step>`when every red source died that way and no test
failed, else`TESTS`); the Verdict step reads it for its `::error` text only (`E2E: <n> lane(s)
died in infrastructure before any test (<step>) — re-run the failed jobs`), and its exit stays
the lanes' result (DEC-028). The self-test covers the install death (lane 1 of run 43033934604),
the proof lane's own death (lane 5 of run 42587592780), a backend start death made by the real
tools, the class, and that every id in `INFRA_STEP_IDS`is a step id of the lane job;`scripts/e2e-failure-report.test.ts`(EFR-1) runs that self-test inside`bunx vitest run scripts`,
and `scripts/ci/lane-failure-evidence.test.ts` LFE-3 runs the lane's own evidence program over the
captured step file.

Caches: the Playwright browser cache is keyed on `runner.os` + the resolved
`@playwright/test` version; bun's install cache is keyed on `bun.lock`. Both
jobs echo `cache-hit` so a silently-missing cache is visible in the log rather
than inferred from a slow run.

### G18 — cancel superseded runs

`concurrency: { group: ci-<ref>, cancel-in-progress: true }` at the top of
`ci.yml`. The platform pushes several commits per task; without it, an older
HEAD's run can finish after a newer one and overwrite the status file. With it,
the only surviving run is the newest push's, so `docs/tracking/ci-status.md`
and `e2e-last-failure.md` always describe HEAD.

**DEC-181 (2026-10-14) — runs queue; this section is the later word on the one above.** `cancel-in-progress: false`: a run that has started always finishes. GitHub keeps one run waiting in the group and replaces it with each newer push's, so the platform's commits still collapse into the newest; the replaced run never starts and is reported CANCELLED at once, so `ci-status.md` can name that commit for a while before the run in progress reports. Every run tests the whole suite, so the next completed run judges every commit before it. Runs in one group never overlap; each report names the commit its run tested (DEC-098), the reader compares it with the head, and every report is a commit on branch `ci-evidence`, so its history lists the runs in order. The promote job is unchanged: runs finish in order, so main only moves forward. Why (the operator, 2026-10-14): every turn waited for its whole run (30–60 minutes) before the next could start, because any push cancelled the run in flight and lost its verdict. Now the next turn starts at once; the supervisor reads each run as it lands, a red is fixed first in the next prompt, and Publish waits for a green run on the head. The rule frozen with it: over the next ten turns, keep it if no run is cancelled while it runs and no turn waits for CI; go back to cancelling if a run is cancelled while it runs, or a completed run publishes no report.

**cursor-ci-speed (ruling 1, decision 4 a) — a pull request's newer push cancels its run.**
`cancel-in-progress: ${{ github.event_name == 'pull_request' }}`: a pull request's group is its own
ref (`refs/pull/<n>/merge`), and an older head is never merged, so its run judges nothing; dev's runs
still queue as DEC-181 says. CF-PRRUN-1 (`scripts/ci/pr-runs.test.ts`).

### Fixture ownership under sharding (INC-080, 2026-08-17)

Every parallel test process derives
`PROCESS_ID = ${GITHUB_RUN_ID ?? local<rand>}-${E2E_SHARD ?? "solo"}`.
`ci.yml` no longer runs a staging shard matrix (since cc93140c2, 2026-10-21); the
temporary-backend lanes of `local-backend-proof.yml` set `E2E_SHARD: localproof` (smoke) or
`local-<lane>`, and `nightly-e2e.yml` sets `E2E_SHARD: nightly`. The maintenance pass's owner is
`E2E_MAINTENANCE=1`, set by lane 1's proof step and the nightly's first Playwright run (DEC-369,
CF-CID-7).

- Minted fixtures are
  `e2e+<PROCESS_ID>-<workerTag>-<n>-<rand6>@ethio-e2e.invalid`, where
  `workerTag` is `TEST_WORKER_INDEX` (Playwright sets it per worker) falling
  back to `process.pid`, and `rand6` is 6 random base36 chars. ONE job may run N
  workers (projects x parallelism) that share PROCESS_ID, so ids must be unique
  per worker, not per job; uniqueness is by construction and never depends on a
  counter shared across processes (INC-080 addendum).
- `global-teardown.ts` deletes ONLY emails containing `+${PROCESS_ID}-`, and
  still refuses, per user, to delete anything outside `@ethio-e2e.invalid`.
- The namespace-wide sweep (`sweepStaleUsers()`, users older than 24h) runs only
  in the single-process nightly job. Standing proof fixtures
  (`proof-base@staging.test`, `proof-third@staging.test`) are on another domain
  and are excluded by the namespace check.

**Law:** parallel test processes own their fixtures by process id; namespace-wide
sweeps run only in single-process jobs.

## Flake class: transient UI-open timing (2026-08-17)

Two isolated mobile reds (SO-2 smoke, SO-4 shard 1) failed at
`getByRole('dialog')` not visible while the same helper passed 245× in the same
run: the hamburger click landed before the drawer opened under parallel-runner
load. Flake class: transient UI-open timing under parallel runners → helpers own
a bounded retry; assertions never get looser timeouts as a substitute.

`openRailScope` (e2e/helpers/ui.ts) is the ONE drawer-open contract:
hydration + `toBeEnabled` gate, click, 3s visibility poll, then at most ONE
retry (only from a genuinely closed state, logging `[e2e] drawer open retried`
so retries are countable in the log tail), and it returns only once the drawer's
`panel-header-title` has settled. Callers that opened the drawer themselves
(`signOutViaUi`, `auth-signout.spec.ts` SO-4, `category-nav.spec.ts`) all route
through it.

## Email quota tier: `email-serial` (INC-082, 2026-08-17)

Supabase Auth enforces a **per-project, per-hour email/signup rate limit**. Every
sign-up and every resend in the suite spends from that one quota, so those specs
may never run in parallel processes.

- Playwright project `email-serial` (one viewport, `test.describe.configure({
mode: "serial" })`, `--workers=1`) owns `e2e/auth-signup.spec.ts`; the nightly
  resend-exhaustion spec already runs single-process in `nightly-e2e.yml`.
- `mobile-360` / `desktop-1280` `testIgnore` the file, and the smoke and shard
  jobs pass explicit `--project=mobile-360 --project=desktop-1280`, so the
  email tier can never be picked up twice.
- CI job **"E2E email (serial, quota-bound)"** runs it once per push, uploads
  `e2e-results-email` and (on red) `e2e-log-email`; `E2E_EXPECTED_SOURCES` is
  `smoke,email,1,2,3,4` and the merged `e2e` verdict includes it.

**Operational constants.** Staging Auth defaults: 4 emails/hour project-wide
(`Rate limit for sending emails`), 30 OTP/verification requests per hour, plus
the app's own 60s per-address resend cooldown (INC-017).

**OPERATOR NOTE — if the limit bites repeatedly:** raise it in the Supabase Dashboard for **ethio-staging** → Authentication → Rate Limits. The password grant (`/token?grant_type=password`, every E2E sign-in) is governed by `Rate limit for token refreshes` — shown in the dashboard as requests PER HOUR (default 1800, i.e. 150 per 5 minutes per IP) although its description says 5 minutes; `Rate limit for sign ups and sign ins` (per 5 minutes per IP, default 30) did not govern it in four Flake check runs on 2026-10-16/17 (INC-540, DEC-185). Staging holds `token refreshes` at 10000 per hour and `sign ups and sign ins` at 300 since DEC-185; ethio-prod keeps its defaults. `Rate limit for sending emails` (per hour) and `Rate limit for token verifications` govern the e-mail lane. Tests never retry past a limit — a red that names the quota is the correct outcome.

## Instrumentation law — timeouts must name themselves

**A test-level timeout with no failed step is an instrumentation gap: the
reporter prints the final step durations; helpers never exhaust silently.
Timeouts are never loosened as a substitute.**

Two mechanisms enforce it:

- **Reporter (`scripts/e2e-failure-report.ts`).** Every failure body carries the
  page snapshot Playwright wrote at the moment of death: each E2E job uploads
  `test-results/**/error-context.md` as `e2e-context-<source>`, the merged report
  job downloads `e2e-context-*`, and the reporter quotes the LAST 20 lines under
  `Context:` — or states `context file not found for <slug>`. Matching rule: the
  candidate directory ends with `-<sanitised project>` and its remainder either
  equals the sanitised `<spec-base>-<test title>` core or splits at a `-<5 hex>-`
  truncation marker into a prefix and a suffix of it. The bundled self-test runs
  on REAL captured fixtures (`scripts/fixtures/e2e-results-sample.json` +
  `scripts/fixtures/e2e-context-sample/`) and asserts both the quoted context and
  the missing-context branch.

- **Traces and screenshots (INC-1413).** Every lane (1 → 16, smoke, email, webkit, repeat) also
  uploads `test-results/**/trace.zip` and `test-results/**/test-failed-*.png` as `lane-traces-<lane>`
  (7 days; `if-no-files-found: ignore`, since a lane with no failed attempt keeps none). The name
  does not start with `e2e-`, which ci.yml's attempt check reads as a result. No job downloads it:
  a person does (`gh run download <run> -n lane-traces-<lane>`). LFE-5
  (`scripts/ci/lane-failure-evidence.test.ts`) reads the step, its `if: always()` and its globs
  against real names from `scripts/fixtures/e2e-results-sample.json`, and fails on a planted
  workflow whose glob misses a kept path.

  **RETIRED (INC-083 rule 2, 2026-08-22): the JSON-steps walker and the
  `Last steps before timeout:` block.** Playwright's JSON reporter emits no
  `steps` array — verified on real captured output (`steps: 0` on every result),
  so neither mechanism could ever fire. **CLASS RULE: reporter fixtures are
  captured from real output, never authored from assumption.**

- **Helper-wait law (`e2e/helpers/ui.ts`).** Every `catch` and manual polling
  loop throws a NAMED error on exhaustion, stating what it waited for and for
  how long: `fillUntilStable` rethrows its per-attempt assertion message,
  `openRailScope`'s mounted-but-waiting branch throws "drawer mounted but never
  became visible after 13s", and `expectAal2` names its 5s poll and last read.
  The one declared exception is `stepUpIfPrompted`, where exhaustion is a
  legitimate outcome (no gate opened because the session is already AAL2); the
  exception is commented in place.

- **Self-report law (INC-084e).** The failure reporter writes
  `docs/tracking/e2e-last-failure.md` on EVERY completed E2E run — green, red, or
  its own crash. `scripts/e2e-failure-report.ts` wraps `main` in a top-level
  catch that renders the run/commit header, `REPORTER ERROR: <message + first
stack line>` and a best-effort titles-only failure list, then exits non-zero;
  the workflow publishes that file first and re-raises the exit code afterwards,
  and all three artifact downloads are `continue-on-error` so a missing or
  partial artifact set can never kill the job before the reporter speaks. An
  unreadable `results.json` is a source without results (quoted verbatim), and a
  missing `E2E_CONTEXT_DIR` or unmatched slug is the ordinary
  `context file not found` branch — never a crash. **New CI plumbing rehearses
  the live runner layout in fixtures before first deploy:** both
  `actions/download-artifact@v4` shapes (per-artifact subdirectory with
  `merge-multiple:false`, merged flat) plus the zero-artifact directory are
  permanent self-test fixtures (`scripts/fixtures/e2e-context-layout-*`), as is
  the malformed-results case (`scripts/fixtures/e2e-results-malformed.json`).

- **Tracked-files law (INC-084f).** A fixture exists when `git ls-files` says so.
  Completion reports verify new files are TRACKED, not present; unanchored ignore
  patterns are anchored the moment they bite. `test-results/` in `.gitignore` is
  root-anchored (`/test-results/`) because Playwright's `outputDir` is the repo
  root and nothing else writes a nested `test-results/`; the reporter's layout
  fixtures deliberately mirror that inner path. When a context search finds zero
  files, the reporter prints the glob and every path it walked
  (`reportEmptySearch`), so the next environment gap names itself instead of
  reporting a bare "found 0".

- **Slug law (INC-084g).** Playwright names a failure's output directory from
  the whole `titlePath` — spec base, every enclosing `describe` title, then the
  test title — middle-truncated with a five-hex-digit hash when long. The
  reporter's matcher builds its core the same way (the file suite is skipped: it
  already supplies the spec base). Reporter fixtures must cover BOTH shapes:
  describe-less (`scripts/fixtures/e2e-context-sample`) and describe-nested
  (`scripts/fixtures/e2e-context-sample-describe`), both captured from real
  Playwright output. The self-test fails if a describe-nested failure cannot
  resolve its `error-context.md`.

- **SSR error page instrumentation (INC-085c).** The SSR error page is
  instrumented: the server logs `[ssr-error]` with the true exception (request
  path, message, first stack lines) so shard log tails carry the cause; DEV
  builds embed it in the page (`<!-- ssr-error: … -->` plus `data-ssr-error` on
  the card) so Playwright snapshots record it; `gotoReady` retries the error
  page once and then fails NAMED (`SSR error page twice for <url>: <cause>`).
  Durable candidate registered: CI serves a production build (requires an E2E
  build mode for the DEV hooks) — ACT when the named evidence justifies it.

- **Abandoned requests are not server errors (INC-871, Foundations turn 9).**
  When `request.signal.aborted` is true (the browser navigated away, closed the
  tab or cancelled the fetch), both last-resort paths in src/server.ts log one
  `[client-aborted] <METHOD> <path>` line and answer an empty 499 instead of
  `[ssr-error]` and the 500 page: the client is gone and reads nothing, and the
  E2E report's `[ssr-error]` grep must only see real failures. The check keys on
  the signal, never on an error's message. A live request that fails is
  unchanged (ABT-1…3, src/server.test.ts).

- **Built-app E2E (DEC-018, INC-085d).** CI no longer serves the Vite dev server.
  Every E2E job runs `bun run build:e2e` (a normal production build with
  `VITE_E2E=1`) and Playwright's `webServer` serves `dist/` through
  `bunx wrangler dev -c dist/server/wrangler.json` — the same Cloudflare worker
  runtime production uses. Locally the loop is unchanged (`vite dev`); the built
  path is selected by `E2E_SERVE_BUILT=1`, set in the workflows only. Each job
  builds its own `dist/` (seconds, and the build needs that job's `VITE_*` env);
  no build artifact is shared. Test-only instruments (`__ethioSupabase`,
  `__ethioQueryClient`, `__ethioSessionPolicy`, `__ethioStepUp`, the `/dev/*`
  fixture routes, the SSR error page's visible cause) are gated on
  `isE2E` from `src/lib/env-flags.ts` — `import.meta.env.DEV ||
import.meta.env.VITE_E2E === "1"` — so they exist in dev and in the E2E build
  and are compiled out of the production build (verified: a plain `bun run build`
  contains none of the window hooks).
  `src/lib/error-page.ts` stays dependency-free and inlines the same condition
  rather than importing the flag module.

- **Plain-Node collection guard (INC-270).** Playwright's TypeScript loader may
  evaluate app modules while collecting tests, outside Vite, where
  `import.meta.env` is absent. `src/lib/env-flags.ts` therefore treats an absent
  environment object as non-E2E instead of reading `.DEV` and terminating the
  runner before it discovers any tests. The Vite-built branches remain
  statically replaceable, so production instrumentation is unchanged.

- **Pinned build target + build-output verify (INC-085e).** The e2e build's
  server target is PINNED (never environment-detected); the verify step fails the
  job at build time with the emitted tree if the shape drifts — a serve step may
  never discover a missing build. Mechanism: `@lovable.dev/vite-tanstack-config`
  forces `preset: "cloudflare-module"`, the `dist/{server,client}` output layout
  and `cloudflare.deployConfig` ONLY when it detects a Lovable sandbox
  (`LOVABLE_SANDBOX`/`SANDBOX`); outside it, nitro receives just
  `defaultPreset: "cloudflare-module"` and emits its own default layout with no
  `dist/server/wrangler.json`. `vite.config.ts` now passes those same values
  through the wrapper's supported `nitro: { ... }` option, so CI and the sandbox
  resolve identically. Every job that builds for E2E runs, immediately after the
  build, `Verify e2e build output` — `test -f dist/server/wrangler.json` or an
  `::error::` plus `find dist .output -maxdepth 3 -type f | head -60`.

- **Document-response guard (DEC-018).** `e2e/fixtures.ts` exports the extended
  `test`/`expect` that every spec imports. An auto-fixture watches every document
  response: a 5xx or the SSR error page's marker triggers ONE automatic reload,
  and a second occurrence fails the test NAMED, quoting the cause the page
  carries. `gotoReady` delegates to that guard instead of keeping its own retry,
  so there is exactly one retry policy in the harness.

- **Server errors in the failure report.** `scripts/e2e-failure-report.ts` reads
  the full log of EVERY failed source (not only sources that produced no
  results) and quotes every `[ssr-error]` line under `## Server errors: <source>`;
  a source with none says so explicitly. The context matcher gained a
  CONTAINMENT fallback: when Playwright's truncation leaves no clean
  `-<5 hex>-` seam (apostrophes collapse into the hash), a candidate directory
  is accepted if its non-hash tokens are an order-preserving subsequence of the
  expected slug's tokens; the self-test proves it matches the switcher slug and
  refuses a foreign directory.

- **Hydration contract (INC-085f).** The app declares its own readiness:
  `RootComponent` sets `data-app-ready="1"` on `<html>` in a root effect, only
  after React has successfully hydrated. `waitForHydration` polls that
  attribute and, on a 15 s timeout, throws the NAMED error
  `app never declared ready — SSR marker <present/absent>, likely client crash;
see [client-error] lines`. Readiness is never inferred from framework
  internals (the old gate polled React's dev-era `__reactProps$` markers, which
  made "not yet hydrated" and "crashed during hydration" indistinguishable
  under the production build).

- **Client errors in the failure report (INC-085f).** The `e2e/fixtures.ts`
  auto-fixture buffers the last 20 `pageerror` throws and console errors per
  test; when the test fails it attaches them as `client-errors` AND prints each
  as a `[client-error]` line. The reporter greps both channels with ONE shared
  helper (`grepTag`) and renders `## Client errors: <source>` beside
  `## Server errors: <source>`; a source with none says so explicitly. Every
  runtime error channel — server log, browser console, page error — has a
  capture path into the evidence file.

## DEC-020 — CI on dev, fast-forward promote to main

CI's push trigger targets `dev` only. A final `promote` job
("Promote to main (fast-forward on green)") needs EVERY job in the workflow —
`build-and-check`, `component-tests`, `i18n-usage-map`, `import-gate`,
`secrets-scan`, `migration-lint`, `string-scan`, `listing-write-seam`,
`browse-path-guard`, `marketplace-weight`, `bundle-budget`, `dependency-audit`,
`semgrep`, `e2e-preflight`, `e2e-build`, `e2e-lanes`, `e2e-email`, `e2e` — and runs only when
`github.ref == 'refs/heads/dev' && success()`. It fetches `origin/main`,
refuses with a named `::error::` unless `origin/main` is an ancestor of the
tested HEAD (`git merge-base --is-ancestor`), and then pushes
`HEAD:main`. Fast-forward is the only allowed motion: never a merge, never a
rebase — a divergence is a manual reconcile, per the decision record.

DEC-210 (2026-10-20, INC-787): the workflow token cannot write a range that adds or changes a workflow file to main, so the promote job and sync-main check out with the repository secret `PROMOTE_TOKEN` — a fine-grained personal access token for this repository only, Contents and Workflows read/write, 90 days (renew before 2027-01-18; the operator holds a reminder). Both jobs fail by name when the secret is missing and never fall back to the workflow token; their own `permissions` are `contents: read`. No workflow runs on a push to main, so the token's writes to main start nothing.

Known mechanics:

- DEC-098: the reporters' `[skip ci]` evidence commits (`ci-status.md`,
  `guards-last-failure.md`, `e2e-last-failure.md`, `flake-ledger.md`, the two
  nightly files) land on branch `ci-evidence` through
  `scripts/publish-evidence.sh`, never on dev, so dev moves only when a turn
  pushes. The copies still on dev are frozen until stage 2.
- main hosts no push-triggered CI BY DESIGN: its greenness is certified by
  dev's run at the identical SHA. The `paths-ignore` list is irrelevant
  there; the promote push never triggers a run.
- Nightly follows the repository DEFAULT branch — the operator flips the
  default to dev after the first green promote, or nightly keeps testing
  stale main.
- No workflow pushes to dev. Evidence goes to `ci-evidence`; only `promote`
  (fast-forward) and the operator's `sync-main` write to main.

### sync-main — the only sanctioned non-fast-forward path

`ci-status-report.yml` carries a second job, `sync-main — DEC-020 divergence
repair`, gated to `workflow_dispatch` (the `report` job is gated to
`workflow_run`, so a dispatch never writes a status file). It checks out dev,
echoes both directions of the divergence — commits on main that will be
DISCARDED and commits on dev that will be ADOPTED — and then force-pushes dev
onto main with `--force-with-lease` pinned to the SHA it just read.

It is operator-triggered ONLY, and it is used in exactly one situation: the
promote guard failed with `MAIN DIVERGED`, whose message now appends "run the
sync-main dispatch after confirming main's extra commits are tracking-only".
The operator confirms from the guard output that main's extra commits are
tracking commits (`ci-status.md`, `e2e-last-failure.md`, `[skip ci]`) and
nothing else, then dispatches. Any other divergence — real work stranded on
main — is a manual reconcile, never this button.

## DEC-023-B — the changed-spec fast lane (signal only)

Historical wiring below: turn 16 (D228, DEC-211) retired this job. Today's
merged verdict needs `e2e-lanes` and `e2e-email`; every lane and email gate main.

`ci.yml`'s `e2e-changed` job ("E2E changed specs (fast lane)") runs after
`e2e-preflight`. It computes the spec files this branch touched with
`git diff --name-only <merge-base origin/main HEAD>...HEAD -- 'e2e/*.spec.ts'`,
caps the set at 5 files, and skips cleanly when the set is empty, over the cap,
or when no merge-base exists. When it has work it runs those files in ONE job,
both viewport projects, `--workers=2`, with the same staging env, built-app
serve and `E2E_FAKE_TRANSLATE=1` as the matrix, uploading `e2e-results-changed`
and `e2e-log-changed`.

WHY: it is a plan-gated substitute for the local authenticated runs required by
DEC-023 (A6/A7) that the executor cannot perform — its environment holds no
staging credentials. A spec edit therefore gets an authenticated verdict in
minutes instead of one full matrix cycle.

AUTHORITY: none. The merged verdict job ("E2E (Playwright, ethio-staging)")
`needs:` exactly `e2e-smoke`, `e2e-shard`, `e2e-email`, and its `E2E_GREEN`
expression reads those three results only. The fast lane cannot turn a red
matrix green or a green matrix red; it only adds a labelled source to the
merged report. The job is marked `continue-on-error: true` so a lane-only
red while the full matrix is green cannot block promotion.

REPORTER: `E2E_EXPECTED_SOURCES` gained an OPTIONAL-id suffix. `changed?` is
read and labelled exactly like any other source when the lane uploaded results,
and omitted silently when it skipped — a skipped signal lane must never render
as a missing-source alarm. Required ids are unchanged: their absence is still
reported with the log tail.

AUTO-RETIRE: if executor-side staging secrets ever arrive (DEC-023 proper),
delete this job — local runs then carry the same signal at zero CI cost.

## DEC-024 — shard capacity knob (2 workers)

The four `e2e-shard` matrix jobs export `E2E_WORKERS: "2"`;
`playwright.config.ts` honors `E2E_WORKERS` when set and otherwise stays at
`workers: 1`. This is safe by construction: mutable-fixture identity enumerates
every parallelism axis — run id × job (`E2E_SHARD`) × worker × project × test
(INC-096f-c) — so two workers in one shard process can never share a scratch
key, and the global-setup stale-scratch reaper (INC-096g) heals any mid-test
death.

Smoke (`e2e-smoke`) and the email-serial job are untouched and stay serial by
design: the smoke spec's pass bar is flake-measured at `retries: 0`, and the
Auth email/signup rate limit is per-project per-hour (INC-082).

REVERT RULE: if any cross-worker interference class appears, the knob returns
to `1` BEFORE the class is even diagnosed — capacity is a convenience, never a
thing to defend.

## INC-100 — the re-run artifact contract (2026-08-31)

`actions/upload-artifact@v4` REFUSES a same-named artifact that already exists,
so a re-run job's evidence was dropped and the merged reporter either read
attempt 1's artifacts or nothing at all. Run 33367384491 attempt 2 published
"Passed 0 · Skipped 0 · Failed 0" while shards 1/3 and the changed lane were
visibly red.

LAW, in two halves:

1. **Evidence artifacts are overwrite-on-rerun.** Every E2E upload in
   `ci.yml` and `nightly-e2e.yml` — results, log tails, error contexts, HTML
   reports, changed lane — carries `overwrite: true`.
2. **The report names its attempt.** `scripts/e2e-failure-report.ts` renders
   `- Attempt: N` (from `GITHUB_RUN_ATTEMPT`, default `1`) in the header of
   every report shape: sources, green and REPORTER ERROR. The merged job's
   "Verify the downloaded artifacts belong to this attempt" step prints the
   attempt, lists the downloaded `results.json` files, and annotates any e2e
   artifact whose `updated_at` predates the attempt's first job start — plus a
   zero-download on attempt >= 2 — as an `INC-100 BROKEN ARTIFACT CONTRACT`
   error. It is `continue-on-error` on purpose: the reporter must still publish.

READING RULE: a wipeout on attempt >= 2 with a green preflight now reads as
"artifact contract broken", never as "no tests ran".

## DEC-019-B — the worker compatibility date is pinned (2026-09-01)

Nitro resolves an unset `compatibilityDate` to `"latest"`, i.e. the BUILD DAY,
and the cloudflare preset writes it into `dist/server/wrangler.json` as
`compatibility_date`. The pinned `wrangler` in `serve:e2e:built:cloudflare`
runs a workerd binary whose newest supported date is never newer than its
release day, so the nightly cloudflare-parity smoke refused to boot on every
calendar boundary (nightly run 33516364647: "requires compatibility date
2026-09-01, newest supported 2026-08-27") and the parity signal was, in
practice, permanently absent.

PIN: `vite.config.ts` sets `nitro.compatibilityDate: "2026-08-27"` (option name
censused on the installed nitro 3.0.260603-beta: `compatibilityDate` on
`NitroConfig`, string or per-platform object). The Lovable sandbox branch of
the config wrapper re-applies the same constants for preset/output/cloudflare;
the pin passes through verbatim, so both environments resolve identically.

BUMP RULE: raise the pin ONLY when the pinned wrangler supports the newer date,
and land the pin and the wrangler version TOGETHER in one change. A parity
refusal is no longer an excused runtime class — it is a gating failure whose
remedy is exactly that bump.

## DEC-028 — global-state specs are serial-only and non-gating (2026-09-01)

> Superseded (INC-1135, then DEC-393 and INC-1148 in the tests and CI turn,
> 2026-11-16): the `@global-state` specs run, and gate, in the per-push serial
> lane (`local-backend-proof.yml`, `--workers=1`). The nightly's serial `full`
> run, the quarantine label, `isQuarantined` / `classifyFailures` and the
> verdict file's `quarantined=` field are gone. The report header now reads
> `- Gating failures: N · STAGING-SINK (INC-1175, still gating): M` and the
> verdict file `gating=` / `silent=` / `flaky=` (docs/features/nightly-e2e.md).
> What follows is the record of what was.

Tests that mutate shared global state (`@global-state`) never run in CI's
temporary-backend lanes; they run in the serial nightly only.
Quarantined failures are reported, labeled, and non-gating until DEC-026
component coverage lands; un-quarantining requires a green nightly streak of 7
and a DEC note.

MECHANICS:

- `.github/workflows/ci.yml` calls `local-backend-proof.yml` — its smoke lane
  and twelve slices all exclude `@global-state`, so a
  tagged spec cannot execute next to a sibling mutating the same surface.
- `.github/workflows/nightly-e2e.yml` — after the real-elapsed-time cases, one
  step runs the FULL suite (`--workers=1`, both projects) including the tagged
  specs. Its results are collected as the reporter source `full` alongside
  `nightly` (the first run's `results.json` is stashed before the second
  overwrites it).
- `scripts/e2e-failure-report.ts` — `isQuarantined()` / `classifyFailures()`
  split the failures; the report header carries
  `- Gating failures: N · Quarantined (@global-state, INC-117, non-gating): M`
  and each quarantined block keeps its `Class:` label. With
  `E2E_VERDICT_PATH` set, the reporter writes `gating=`/`quarantined=`/`silent=`
  for the workflow to read. A source that produced NO results is never
  quarantinable — the runner died, which gates on its own (law F4).
- The nightly heartbeat conclusion and the final "Report test outcome" step
  read `gating` only. A quarantined red therefore appears in
  `docs/tracking/nightly-last-failure.md` with its INC-117 label while
  `docs/tracking/nightly-status.md` stays SUCCESS; a MISSING verdict file is
  treated as gating, never as green.

## DEC-030 — flake ledger: retries are evidence, not concealment (2026-09-01)

The parallel matrix (smoke and twelve temporary-backend slices) and staging email
runs with `retries: 1` so ONE infrastructural blip does not red a whole push.
The serial nightly keeps `retries: 0` — acceptance measurement needs the
unretried truth. LAW: **a test flaky 3× in 7 days gets an INC and root-cause
work; retries are evidence, not concealment.**

MECHANICS:

- `playwright.config.ts` — `retries: E2E_RETRIES ?? (CI ? 1 : 0)`; the nightly
  workflow exports `E2E_RETRIES: "0"` for both of its runs.
- `scripts/e2e-failure-report.ts` — `collect()` splits Playwright's `flaky`
  status out of the failure list into its own `flaky[]`. The evidence file
  carries `- Flaky (passed on retry, DEC-030, non-gating): N` in the header and
  a `## Flake ledger (DEC-030)` section naming every one of them, and the
  verdict file gains a `flaky=` field. A flaky test NEVER gates.
- `docs/tracking/flake-ledger.md` — one appended line per flaky test
  (`ledgerLines()`): date, project, title, lane, run URL, commit, first error
  line. Append-only; CI commits it with `[skip ci]` on the same `dev` push as
  the evidence file, re-appending after the fetch/reset so a concurrent run's
  lines are never overwritten.
- LEDGER-ONLY PASS — a run whose only anomaly was a retry-recovered test is
  GREEN, so the green branch would hide it. CI runs the reporter a second time
  with `E2E_FLAKE_ONLY=1`: same sources, ledger appended, no evidence file and
  no verdict written.
- SELF-TEST — `SELF_TEST=1` proves the split in both directions on the REAL
  captured `results.json` with one test's status flipped to `flaky`: the flaky
  test leaves the failure list, the ledger section and header line render, one
  ledger line is produced, and an ordinary red renders NO ledger section.

## DEC-078 — flaky bodies: a retry-recovered test carries its first failure (2026-09-25)

Rule (pre-committed): for every FLAKY test the merged report carries the FIRST failed attempt's body in the same shape as a failure — the 40-line message and the matched error-context tail, or the "context file not found" line — in a `## Flaky bodies (DEC-078)` section right after the Flake ledger. At most 10 bodies per run (`FLAKY_BODY_CAP`); the rest are listed by title with `body omitted: cap`. The section renders before the green early return. `Flake.message` stays one line, so the flake-ledger.md line is byte-identical; flaky stays non-gating. The four "Upload error contexts" steps run `if: always()` (the changed lane keeps its `specs != ''` guard) with `if-no-files-found: ignore`, so a green job whose test passed on retry still ships its context. Self-test: the captured-fixture flip asserts the heading, placement, the flipped message's first line and the unchanged ledger line; a flip of 11 asserts the cap line. Kept if the next three runs carrying a flake show one body per FLAKY line and the report stays under 200 KB; otherwise reverted. INC-462 / DEC-143 (2026-10-06): after the first error's 40 lines, each body carries up to three further entries of the result's `errors` that differ from it, each headed `--- further error <n> ---` and cut at 20 lines through the same `redact()`, so a timed-out test names the action it was waiting on.

Part 2 (2026-09-25): green runs carry the sections. The reporter loads every source and the context index ABOVE the green branch, so `renderGreen` (E2E_GREEN=1) renders "- Flaky (passed on retry, DEC-030, non-gating): <n>" after the post-test warnings line, then the same Flake ledger and Flaky bodies sections the red path renders (one shared `flakeLedgerSection`, no second copy). The green verdict carries the real count, `flaky=<n>`. The ledger-only pass (E2E_FLAKE_ONLY=1) is unchanged. Self-test: the flipped capture renders "passed", the ledger, the bodies and the flipped first line in that order; a clean green renders "non-gating): 0" and no section heading.

## DEC-029 — E2E wall-clock: session injection, one build, six shards

Three levers, landed together; each is independently revertible.

1. **SESSION INJECTION** (`e2e/helpers/session.ts`). Specs whose subject is not
   the auth door no longer drive the sign-in form. `signIn()` / `switchUser()`
   keep their signatures; internally they do a node-side password grant against
   staging (cached per persona per WORKER process), inject the exact bytes
   supabase-js persists — `sb-<ref>-auth-token` in `localStorage`, plain JSON of
   the GoTrue token response — via `addInitScript` BEFORE the first navigation,
   then make the same signed-in assertion the UI path ended on.
   - **LAW: auth specs never inject.** `isAuthSpec()` matches
     `e2e/auth-*.spec.ts` by path, so sign-in, sign-up, sign-out, callback,
     reset, Google and step-up enrolment keep the real UI flows. Opting in is
     impossible; opting out is automatic.
   - `stepUpIfPrompted` and the TOTP helpers are untouched everywhere.
   - **REVERT KNOB (pre-committed): `E2E_UI_LOGIN=1`** restores the UI path
     globally; the old code path is kept intact, not deleted. Any auth-derived
     flake class after this landing FLIPS THE KNOB FIRST and diagnoses second.
2. **ONE SHARED BUILD** — job `e2e-build` (after `e2e-preflight`) runs
   `bun run build:e2e` once and uploads `dist` as artifact `e2e-dist`
   (`overwrite: true`, INC-100's re-run contract). `e2e-smoke`, `e2e-changed`,
   `e2e-shard` and `e2e-email` download it instead of building; each keeps its
   `Verify e2e build output` step. The build was invoked as an explicit CI step
   in those four jobs and nowhere else — `scripts/serve-e2e-node.ts` only
   executes `dist/server/index.mjs`, so serving a downloaded dist needs no
   change. `VITE_E2E=1` and the staging `VITE_SUPABASE_*` pair are identical for
   every consumer, which is what makes one artifact legitimate; runtime env
   (`E2E_FAKE_TRANSLATE`, `E2E_SHARD`, …) stays per-job.
3. **SIX SHARDS** — the matrix is `[1..6]` and the split flag is
   `--shard=${{ matrix.shard }}/6` (Playwright's flag; `E2E_SHARD` remains the
   fixture-ownership axis and still carries the same id). The reporter's
   expected sources are `smoke,email,1,2,3,4,5,6,changed?` (default
   `smoke,1,2,3,4,5,6`), so a missing shard 5/6 is reported as a dead source
   rather than silently dropped. Smoke, email and the nightly are untouched.

### DEC-029-B — the knob is ENGAGED (INC-120)

Run 33560575803 produced 16 failures that all share one shape: a P0009
`step-up required` 500 on a step-up-gated RPC, with no client prompt beforehand.
Injection was therefore taken **off in CI** for that landing — every E2E job set
`E2E_UI_LOGIN: "1"`. Levers 2 and 3 (the `e2e-build` artifact and the six
shards) STAYED: they are unrelated to the seam and are the measured win.

**MEASURED (this run vs the last pre-DEC-029 green).** Build-once and six shards
are already live: smoke 1.1m, shards ~2m each, plus a one-off `e2e-build` of
~1.5m shared by all eight consumers — against the pre-029 shape where each of
four shards paid its own ~1.5m build on top of a ~4m spec run. Exact per-job
wall-clocks for THIS push are only readable from the Actions run it triggers;
the numbers above are the observed shape, not a projection.

### DEC-029-E — injection is PARKED; the knob remains the standing rollback

Historical implementation below: turn 16 (D228, DEC-211) replaced the staging
smoke, shard and changed-spec jobs with thirteen temporary-backend lanes.
The staging `e2e-build` now serves email only; the injection rollback stays parked.

`E2E_UI_LOGIN: "1"` is set in all four E2E jobs (`e2e-smoke`, `e2e-changed`,
`e2e-shard`, `e2e-email`) per the pre-committed DEC-029 rule: two successive
injection-seam fixes (INC-120, INC-120b) each cured one persona shape and
exposed another, so the lever is parked rather than chased. Levers 2 and 3 stay
LIVE: the shared `e2e-build` artifact and the six-shard matrix are the measured
win and are unchanged.

The variable itself is NOT removed from the harness: removing `E2E_UI_LOGIN`
from a job env (or unsetting it locally) would re-engage injection, and setting
`E2E_UI_LOGIN=1` anywhere still short-circuits every caller back to the UI path.
That remains the first move for any auth-derived flake class, diagnosis second.

**The law, unchanged.** `e2e/auth-*.spec.ts` never inject (`isAuthSpec()`
enforces it by file path). Credential-lifecycle tests — password rotation,
signed-out assertions, factor enrolment — pass `{ uiLogin: true }` explicitly,
because their subject IS the credential: S-3 (`e2e/settings.spec.ts`) carries it
on both of its sign-in calls.

**The verdict is CI, not this document.** The step-up families are the proof
surface: TR-11 / 13 / 16 / 23 / 26, RP-1 / 4 / 5 / 11, IMP-1 / 2, AU-10, S-3.
A P0009 `step-up required` 500 with no preceding modal is the INC-120 shape
returning — flip the knob, then diagnose.

**When injection returns.** Re-engaging lever 1 requires a green CI run with
`E2E_UI_LOGIN` removed from a feature branch, plus a DEC note naming the
component-layer change (DEC-026) that makes the client step-up gate safe under
injected sessions. Until that note exists, the knob stays engaged in `dev`.

## DEC-025 — typed Supabase clients (2026-09-02)

**Rule.** Every `createClient` in `src/**` passes the generated schema:
`createClient<Database>(url, key, …)`. An ESLint rule
(`no-restricted-syntax`, selector
`CallExpression[callee.name='createClient']:not([typeArguments])`, censused
against the installed `@typescript-eslint` — v6+ hangs the generic list off
`typeArguments`) errors on any call without one; the message cites DEC-025.

**Rationale.** An untyped client types every table, column and RPC argument as
`any`, so the compiler cannot see a misspelled argument name.

**The INC it would have prevented.** INC-096d — `_user_id` compiled and shipped
against a function declaring `p_user_id`; PostgREST answered
function-not-found at runtime instead of the build failing.

**Scope note (honest).** The rule covers `src/**` only, as specified. The
`e2e/` service client and the `scripts/` clients are left untyped and
un-linted: they read tables the generated `Database` type also covers, but
typing them is not in this landing's scope. `src/routes/api/translate.ts`
(both caller-context clients) and `src/features/auth/auth-service.ts` (the
password verifier) are the two call sites this landing typed.

## DEC-026 — component tests (2026-09-02)

**Rule.** `bun run test:unit` (vitest + Testing Library + jsdom, setup in
`src/test/setup.ts`) runs as the gating CI job **Component tests**. Data seams
are mocked at their `*-service.ts` boundary — a component test never reaches
Supabase, the network, or the build pipeline.

**Changed test files, each alone (INC-1306, cursor bundle 8a).** After the
whole suite, the job's step "Changed test files, each alone" runs every test
file the push changes in its own process (`scripts/conformance/changed-tests.ts`):
the changed files are read against dev's previous head on a push
(`CHANGED_BASE`) or, on a pull request, against the commit its merge is built
on — the merge commit's first parent, read from the commit itself, whose second
parent must be the pull request's head (`PR_HEAD`) — and never against the
event's recorded base, which does not move when dev does (INC-1476: read from
it, a lane that changed six test files ran 254); the base is fetched through
`with-deadline.sh`; a base that cannot be read (a new branch's zeros, a checkout
that is not the merge) fails the step loudly, never skips it; a file that fails
alone fails the job, and the step prints each file's time and its whole time.
CF-ALONE-1 proves the selection on a planted list, CF-ALONE-2 the loud base,
CF-ALONE-3 the step's place and order in the job, CF-ALONE-4 the pull request's
base, CF-ALONE-5 the same in a planted repository where dev moved
(`scripts/conformance/changed-tests.test.ts`, through the workflow reader);
CF-EVB-1…2 (`scripts/conformance/event-base.test.ts`) keep
`pull_request.base.sha` out of every workflow but a `pull_request_target` one.

**LAW.** Every NEW component ships a states test (loading / empty / error /
populated) in the SAME landing. A6 gains "test:unit ✓" for any
component-touching work.

**Rationale.** The presentation defects this project paid the most for were all
observable in a single render; they were caught instead by a 20-minute
Playwright shard, or by an operator's walk.

**The seed suite, one test per past expensive class.**

| File                                                      | Class                                                                                  | The INC it would have prevented |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------- |
| `src/features/admin/translations/approve-bar.test.tsx`    | zero-state renders the caption BESIDE the control, never instead of it                 | INC-095l                        |
| `src/components/language-switcher.test.tsx`               | options come from the gate's own list (incl. a DB-only language), ordered (sort, code) | INC-098 / INC-107 / INC-099b    |
| `src/features/admin/translations/ai-bulk-bar.test.tsx`    | a pending/errored count never renders as "(0)"                                         | INC-119                         |
| `src/features/admin/translations/history-drawer.test.tsx` | all four C4 states render and are translated                                           | C4                              |

## DEC-027 — spec lint (2026-09-02)

**Rule.** An `e2e/**` ESLint override errors on three constructs:

```js
{
  files: ["e2e/**/*.ts"],
  rules: {
    "no-restricted-syntax": [
      "error",
      { selector: "CallExpression[callee.property.name='first']", message: "twin helpers per J5" },
      {
        selector: "MemberExpression[object.name='test'][property.name='only']",
        message: "test.only never lands: it silently green-washes the whole file",
      },
      {
        selector: "CallExpression[callee.property.name='waitForTimeout']",
        message: "poll on truth, never sleep",
      },
    ],
  },
}
```

**Rationale.** `.first()` picks whichever twin the responsive layout happened
to render, `test.only` green-washes a whole file, and a sleep asserts the
clock instead of the truth.

**The INC each would have prevented.** INC-095/INC-119c (bare-prefix `.first()`
resolving to the hidden twin) and the timeout-shaped flakes behind DEC-030.

**Grandfathering census (38 lines, all carrying a per-line disable that says
why).** `.first()` — `shell.spec.ts` ×15, `helpers/ui.ts` ×2,
`admin-audit.spec.ts` ×2, `fixtures.ts` ×1, `admin-roles.spec.ts` ×1,
`admin-users.spec.ts` ×1, `auth-signup.spec.ts` ×1, `category-nav.spec.ts` ×1,
`settings.spec.ts` ×1, `nightly/auth-resend-exhaustion.spec.ts` ×1.
`waitForTimeout` — `shell.spec.ts` ×2, `helpers/ui.ts` ×3,
`auth-signout.spec.ts` ×2, `nightly/auth-resend-exhaustion.spec.ts` ×3,
`fixtures.ts` ×1, `mfa-stepup.spec.ts` ×1. `test.only` — zero occurrences. The
disables are grandfathering, not absolution: each is a tracked sweep candidate,
and NEW code cannot add one without saying why on the line.

## A6 addendum (U4i-5) — the usage map is generated, never hand-kept

**LAW (INC-1295, cursor bundle 8b).** The usage maps are generated by the build
and never committed: the client build emits `/i18n-usage.json` and writes
`docs/generated/i18n-usage.json` (both paths git-ignored), and the dev server
answers `/i18n-usage.json` from the tree (`usageMapPlugin`,
`scripts/i18n-usage-map.ts`, wired in `vite.config.ts`). A landing that adds a
key regenerates nothing by hand. The `i18n-usage-map` job builds and runs
`scripts/i18n-map-guard.ts dist/client/i18n-usage.json docs/generated/i18n-usage.json`:
each copy must equal a fresh generation byte for byte, and an empty map fails
the build. Before INC-1295 the maps were committed and two lanes that added
keys conflicted on them at every merge.

## Promote needs every job (added 2026-10-06, Bundle 6 F, INC-453, DEC-137)

`scripts/check-promote-needs.sh [workflow]` (default `.github/workflows/ci.yml`)
lists the job ids under `jobs:` and fails, naming the job, when a job other than
`promote` and the script's SIGNAL_ONLY list is missing from `promote.needs`, or
when `promote.needs` names a job that does not exist. SIGNAL_ONLY names one job,
`red-law` (DEC-712, INC-1681): it judges a pull request and never runs on a push to dev, so
`promote` cannot need it; every other CI job gates main (turn 16, D228, retired DEC-023-B's fast
lane). Self-test fixture
`scripts/fixtures/ci-promote-needs-bad.yml` (its promote omits one job) must make
the script exit non-zero. Wired as "Promote needs every job (with self-test)" in
`build-and-check`. Rule (DEC-137): a job gates promotion unless SIGNAL_ONLY names
it with its decision number.

**The explicit condition (DEC-365, housekeeping turn 3).** `promote`'s `if:` reads
every needed job's result by name (`needs.<job>.result == 'success'`) and never calls
`success()`; it holds `!cancelled()`, so a skipped job does not skip `promote` before
the condition is read. `scope` is in `needs` and must succeed. `e2e-lanes` and
`bundle-budget` (DOCS_SKIPPABLE) appear only as `(needs.<job>.result == 'success' ||
(needs.<job>.result == 'skipped' && needs.scope.outputs.docs_only == 'true'))`, and
their own `if:` is exactly `${{ !cancelled() && needs.scope.outputs.docs_only != 'true' }}`:
a failed `scope` runs them and blocks promotion. The planted fixture breaks every
clause; the self-test step requires each clause's message.

## Workflow lint (added 2026-10-06, Bundle 6 X, INC-457, DEC-140)

"Workflow lint (actionlint, pinned)" in `build-and-check`, right after the
promote-needs step, downloads actionlint 1.7.7 from its release page, checks the
tarball's sha256 against the value pinned in the step (the download retries
five times, five seconds apart: INC-468, DEC-147), proves itself on
`scripts/fixtures/workflow-bad-step.yml` (a `run` step that carries `with`, which
must fail), then lints `.github/workflows/*.yml`. Rule (DEC-140): a workflow file
is linted before it is pushed; every turn that edits a file under
`.github/workflows/` runs the same pinned lint and pastes its output.
INC-460 / DEC-141: both calls carry `-shellcheck= -pyflakes=` — those checks run
whatever shellcheck or pyflakes the machine happens to carry, so one commit was
judged two ways. Each self-test captures the fixture's output and requires it to
fail for its own reason. The lint a turn runs before pushing is this same command:
`actionlint -shellcheck= -pyflakes= .github/workflows/*.yml`.

## Bundle 7 note

The listing-writes guard's second table (`listing_locations`) is covered by the coverage-write fixture of Part C.

- Nightly database lints (DEC-148): see docs/features/nightly-e2e.md; the comparison is unit-tested in scripts/security-lints.test.ts.

## The failure reporter's table cells (DEC-154)

`scripts/e2e-failure-report.ts` writes every table cell through one `mdCell` helper that escapes the backslash first, then the pipe, at both table sites; the reporter's self-test carries the needle.

## DEC-171 — faster runs (2026-10-11, the operator: "its difficult to move faster with ci runs taking so long")

Measured over the last 40 green runs on dev: a run lasts as long as its slowest shard plus about a minute; the median grew from about 26 minutes (2026-10-08) to 31–33 (2026-10-11) as the suite grew (1,582 browser tests on 232bfc02, the slowest shard 32 minutes, the quickest 23).

- **Eight shards** (was six): `--shard=N/8`; `E2E_EXPECTED_SOURCES` names 1–8. REVERT RULE, frozen before the numbers: over the next five green runs on dev, a median wall time above 29 minutes, or two reds from staging load (statement timeouts, transport), returns the matrix to six; a median of 26 minutes or less keeps it.
- **The preflight waits for a staging apply.** On "STAGING BEHIND" the preflight retries every 30 seconds for up to 14 minutes (28 attempts, sized under the job's 15-minute deadline — INC-1053: 50 attempts outran it, and a behind staging ended as a cancelled job, never as the named failure), so a migration turn's run continues once the operator has applied the file on ethio-staging instead of failing at once and needing "Re-run failed jobs". Any other preflight failure fails at once; still behind after 14 minutes fails as before.
- **The nightly and the feed bench leave the operator's working hours.** The nightly E2E (about three hours, serial, with the @global-state specs) moves from 06:00 to 18:00 UTC; the Sunday feed bench from 05:10 to 16:10 UTC, before it. The nightly of 2026-10-10 failed SC-4 on a statement timeout while CI runs shared ethio-staging (INC-545 class).

## DEC-172 — shards balanced by time (2026-10-11)

The first eight-shard run (38131355354 on cf7187ab) lasted 34 minutes: six shards finished in 21–27 minutes, shards 3 and 7 in 31–32. Playwright cuts the ordered test list into slices of equal test count, and those two slices held the posting-wizard specs (the heaviest tests; a spec file runs whole on one worker), so eight equal slices sped up the light shards and not the slowest.

- **Weighted slices.** The shard step sets `PWTEST_SHARD_WEIGHTS`, a setting the pinned Playwright 1.58.1 reads (one weight per shard; the slices' sizes follow the weights; unset, they are equal). It is not in Playwright's public documentation: if a later version drops it, the slices fall back to equal sizes and nothing else changes. The sizes equalise run 38131355354's timing over the test list as of turn L2: `160:202:145:236:160:185:145:232`. Modelled slowest shard about 28 minutes against 31.6 for equal slices (ESTIMATE; the same model put the equal slices within a minute of what ran).
- **Re-tuning.** When a green run's slowest shard runs 4 minutes or more longer than its quickest, the supervisor recomputes the sizes from that run's timing table (docs/tracking/e2e-last-failure.md, "Timing") and `playwright test --list`; they land in the next turn's carrier.
- **Re-tuned in turn L4a** (2026-10-11): the two green runs so far each ran their slowest shard more than 4 minutes longer than their quickest (f7638ec8: 24.7–30.1 minutes; 88c6ed8c: 23.6–30.5). From run 38140549121's timing and the test list as of turn L4a: `148:174:195:235:148:157:195:231` — the cut points that make the slowest modelled shard the shortest (about 29.5 minutes modelled against 32.3 for the sizes before, ESTIMATE; the model runs high against what ran).
- **DEC-171's count restarts with this change** (the operator, 2026-10-11). RULE, frozen before the numbers: over the five green runs on dev after it lands, a median wall time (run created → CI Status Report done) of 30 minutes or less keeps eight weighted shards; above 30 minutes, or two reds from staging load (statement timeouts, transport), removes the weights and returns the matrix to six shards, which ran 31–33 minutes.
- The setting only moves tests between shards: every test still runs on every commit, and no test moves to the nightly.

## Guards that ran nowhere (INC-563, bundle 11 turn C5, 2026-10-12)

A census of every script under scripts/ against the CI workflows and the unit tests found two enforcing guards that nothing ran: `scripts/check-identity-tags.sh` (a test that changes its own sign-in factors or starts an impersonation declares `@private-identity`; L4b part C) and `scripts/check-datatable-minwidth.sh` (a table column takes a tier and a width, not a min-width; C3-UX-1d). Their comments called them guards; no job called them. (`scripts/publish-evidence.selftest.sh` is a self-test of the evidence publisher, run by hand when that script changes — DEC-098.)

- **Run by the unit tests now** (scripts/shell-guards.test.ts): GW-1 — the identity-tag guard's self-test, then the tree; GW-2 — the min-width guard on its planted file (`scripts/fixtures/bad-datatable-minwidth-example.tsx.txt`, one finding), then the tree (none). No workflow changes: the unit tests already run on every commit.
- **What the identity-tag guard found:** LT-6 (e2e/admin-locations.spec.ts) enrols a factor on its own leased account without the tag; it now carries `@private-identity`. The tag changes only what `signInJobSuperAdmin` hands out, which LT-6 does not call.
- **The same reading gap twice:** the guard, like the test-id check (TI-5, docs/features/test-ids.md), read a title only on the line that opens `test(`, so a title the formatter wrapped onto the next line was not read. Both read it now; the guard's self-test plants a wrapped title (X-3) and fails if it is not flagged. These are the two readers of test titles in source text.

## DEC-172's verdict — six shards again, unweighted (bundle 11 turn C11, 2026-10-12)

Historical verdict below: turn 16 (D228, DEC-211) retired the hosted six-shard
matrix. Current CI gates on thirteen independent temporary-backend lanes and
staging email, with required report sources smoke, email and 1–12.

DEC-172's rule, frozen before the numbers: over the five green runs on dev after it landed, a median wall time of 30 minutes or less keeps eight weighted shards; above 30 minutes returns the matrix to six shards and removes the weights. The five green runs (each run's own start to its end; for 88c6ed8c its second attempt, after the staging apply): f7638ec8 31.9, 88c6ed8c 31.8, ea8c54d9 33.4, 3c94ec65 34.9, 4913e366 32.8 minutes — median 32.8. The verdict was due at the fifth (4913e366, 2026-10-12 03:38 UTC) and was read late (S180). Every green run since also passed 30 minutes (30.1 to 37.9).

- **Six shards, equal slices:** `--shard=N/6`, the job named "E2E shard N/6", `E2E_EXPECTED_SOURCES` names 1–6, and `PWTEST_SHARD_WEIGHTS` is gone. Every test still runs on every commit.
- **What eight shards cost besides time:** the share of tests that failed once and passed on retry rose (runs of 2026-10-11 and 2026-10-12: 10, 7, 7, 11, 12 and 17 flaky tests, mostly "Test timeout of 60000ms exceeded" across the admin and posting areas) while sixteen workers shared ethio-staging instead of twelve. A HYPOTHESIS, read again over the next runs, not a measured cause.
- **INC-573 (found while building this turn):** e2e/shell.spec.ts places each location-guess fixture on a grid with one row per job — smoke, shards 1–6, the fast lane, the email lane, and row 9 for anything else. Under eight shards, shards 7 and 8 both took row 9 and could share a fixture's place (LS-9 failed twice on shard 8 on 2026-10-12). Six shards remove the overlap, and `jobIndex` now fails loudly for a shard number the grid has no row for.

## DEC-179 — the CI evidence files' gaps (the tidy-up round turn T1, 2026-10-13; INC-419, INC-429, INC-495)

Under G22, with its judge frozen first.

- **INC-429 — Playwright's own directory name.** A failure body said "context file not found" whenever a test's title ended in punctuation: Playwright's sanitiser keeps runs of "-", letters outside ASCII and a trailing "-" (a title ending in ")"), which the report's slug drops — AT-7 "… (DB truth)" and PW-74 "… (INC-329, big model list)" in run 38245598293. `playwrightOutputDir()` computes the name as Playwright 1.58.1 does (`sanitizeForFilePath`, then `trimLongString` to 60 characters with the first five hex digits of its sha1, then the project); the matcher tries it first, then the older rules. The self-test checks it against two real captured directories (hashes included) and the two names above. A body still without a context now says why: Playwright's name for the directory, how many context files the run carried, and those of the same spec.
- **INC-495 — one ledger line per test, source and run.** A re-run of failed jobs, and the publish step's retries, wrote a flaky test of the same run into `flake-ledger.md` again. `newLedgerLines()` keys a line by its project, title, source, run and commit (never its date or message) and writes no line whose key the ledger holds.
- **INC-419 — ESLint's errors in the guards file.** `.github/workflows/ci-status-report.yml` takes every ESLint error line (` N:N  error  …`) as evidence, with the file line ESLint prints above it. Proven on a real ESLint capture of four planted errors: before, the evidence held only "✖ 4 problems"; after, the file and the four errors. The workflow runs from main, so it takes effect once this turn is promoted.
- **JUDGE (frozen first):** kept unless, over the next five completed runs, the reporter crashes, a file passes its publish limit, the ledger misses a flaky test the report's own flake section names for that run, or a "context file not found" line lists Playwright's own name among the same spec's files (the matcher's defect: INC-429 reopens).

## DEC-180 — errors outside any test, and warning steps (the tidy-up round turn T5, 2026-10-13; INC-589, INC-492)

Under G22, with its judge frozen first.

- **INC-589 — errors outside any test.** Playwright fails a run whose every test passed when an error happens outside any test: global setup or teardown, or a worker's own fixture. Its JSON reporter lists those errors under the top-level `errors`, and its list reporter ends with "1 error was not a part of any test, see above for details". The fast lane of run 38339977292 exited 1 with every test green, and e2e-last-failure.md named no cause, because the reporter read neither channel. Now both forms carry a headline `- Errors outside any test (INC-589): none` (or each source with its count) and a section `## Errors outside any test (INC-589)`. That section names each source with the count from each channel and quotes each listed error (its stack, redacted, at most five errors of twelve lines). When the results file lists none but the log's summary names some, it quotes the log's own error lines and final lines. With none anywhere it says how many results files and logs were read. The verdict file is unchanged: a job's own exit still decides its colour. The self-test runs on a real capture (scripts/fixtures/e2e-outside-error/: Playwright 1.58.1, two projects, both tests passed, the global teardown threw, the run exited 1) and checks both forms, either channel alone and the "None" line. Mutation-checked: with the green form's section and the log's count both removed, six of its ten checks fail.
- **INC-492 — a failed evidence upload is a warning.** The Semgrep job's "Upload SARIF" step has `continue-on-error`, and a step "Warn: the SARIF upload failed" runs only when it failed. The scan's own steps (the self-test and the scan) still decide the job. The CI status reporter lists, in guards-last-failure.md, every step whose name starts with `Warn: ` and that ran. Proven on run 38339977292's real job list: nothing listed; with a planted `Warn:` step that ran and one that was skipped, only the first.
- **JUDGE (frozen first):** kept unless, over the next five completed runs, the reporter crashes, the outside-errors section names a source whose results file and log both have none, a source job that is red with every test passed goes unnamed in it, the guards file's Warnings section is missing or names a step that did not run, or the Semgrep job is green while its self-test or scan step failed.

## Window instruments are E2E only — HOOK-1 (INC-621, bundle 14 turn 2)

- DEC-018 says every test-only window instrument is gated on `isE2E` and leaves a production build. A production build at `e84f2a01` still held two: `__ethioStepUp` (read, mfa-service.ts) and `__ethioPublicLanguages` (written, src/i18n/provider.tsx). Both are now gated; in a production build no code reads or writes any of the five (`__ethioQueryClient`, `__ethioSupabase`, `__ethioSessionPolicy`, `__ethioStepUp`, `__ethioPublicLanguages`) — checked by the supervisor's own build and grep of `dist/`: the client bundle names none, and the server bundle names `__ethioStepUp` only inside a source comment it keeps (`stepUpWindowMs` compiles to `return STEP_UP_WINDOW_MS`).
- **HOOK-1** (src/lib/env-flags.test.ts, unit): the census of the files that name a window instrument, and each takes `isE2E` from src/lib/env-flags.ts. A new instrument fails it until it is listed and gated. At a third occurrence of the class the production-build grep becomes a CI step (under G22, with its judge).

## DEC-231 — the first-paint ceiling at 305 KiB; the weight guard walks from the root and refuses the catalogue joins

The admin strings left the first paint (bundle 22 turn 22); the ceiling dropped from 320 to 305 KiB. The weight guard (scripts/check-marketplace-imports.mjs) walks from src/routes/\_\_root.tsx too, follows export-from lines, skips type-only imports, and fails when the walk reaches src/i18n/locales/en.ts, am.ts, en-admin.ts, am-admin.ts or am-base.ts — proven red on db01a7fd (provider.tsx reached en.ts) and green after the split.

## INC-815 — lint refuses `instanceof Error` on a caught error

A Supabase door's refusal reaches the app as a plain { message, code, details, hint } object, not an Error, so `error instanceof Error && error.message …` never sees it (INC-625, INC-813, INC-815 — three occurrences). eslint.config.js refuses `instanceof Error` in src; a caught error is read with errorText (src/lib/error-text.ts). The error machinery that needs an Error instance (error-text, error-capture, error-page, the server's error line, the root error report) carries an eslint-disable-next-line comment with its reason; tests and the platform's lovable-error-reporting.ts are outside the rule.

INC-891 (Foundations turn 21) — one list per lint concern: flat config replaces a rule's options per file, so the route-boundary block had dropped INC-815's (and DEC-025's) selector for every route and server file since Foundations turn 2 (121 files); `RESTRICTED_SYNTAX` in eslint.config.js holds each concern's one list (typedClient, caughtError, routeBoundary, specLint), every block composes the lists its files owe, and scripts/conformance/lint-rules.test.ts CF-LINT-1…3 checks every file's computed config against the owed table and lints a planted breach at a screen, a route and a server path.

## DEC-370 — a data-derived link reaches the page only through safe-href.ts (housekeeping turn 4)

Two layers. `RESTRICTED_SYNTAX.safeHref` (eslint.config.js; every non-test file under src/) refuses a link built at its sink: a JSX `href` or a `.href =` whose value is a template with expressions, a concatenation or a call of anything but `safeHref`, `siteHref` or `appObjectUrl`; CF-LINT-5 lints the planted cases. `scripts/conformance/safe-href.test.ts` reads every sink with the type checker (the program of tsconfig.json), so a value is followed through state, props and builders: a JSX `href`, a `.href =` or `.location =`, `location.assign/replace(…)`, `window.open(…)` and the `href` of a `links` entry in a route's head() carry the module's `SafeHref` brand, a string-literal type, or null/undefined (CF-HREF-1, floor 20 sinks of the 29 at birth); the router's `href` option (`redirect`, `navigate`) is a `safeReturnPath(…)` call or a string literal (D20, the navigation half); `safeHref`'s `{ app: true }` is the maps builders' alone and `as SafeHref` is written only inside the module (CF-HREF-2); a planted file holds one bypass of each kind and each is found (CF-HREF-3). Exceptions: `scripts/conformance/safe-href-allowlist.txt` (`<file> <sink> <value> | reason | until`) — the build's stylesheet address and the photo origin's preconnect, the site's own addresses.

## A value in inline script text is embedded by scriptLiteral (housekeeping turn 4)

`src/lib/script-literal.ts` `scriptLiteral(value)` is the one builder (CF-SCRIPT-1, CF-SCRIPT-2: the escapes, `undefined` → `null`, a value with no JSON form throws). `scripts/conformance/script-text.test.ts` reads, under src/, every text that becomes script or style — a `children` of a head's `scripts` entry, the `__html` of `dangerouslySetInnerHTML`, the expression children of `<script>` and `<style>`, an interpolation inside an open `<script>`/`<style>` of a template string — and follows each name or function with the type checker: it must be a literal, a `scriptLiteral(…)` call or a template whose every interpolation is one (CF-SCRIPT-3, at least the four sinks at birth); a planted `JSON.stringify`, a raw interpolation and an unbuilt style are each found (CF-SCRIPT-4). No allowlist. The two censuses share the kit's `typedProgram` and `entryOfList`.

## Turn 30 (2026-10-23) — three guards: the caller gates, the shell pipes, the lints on every commit

- **Caller gates (DEC-241, INC-833)** — `scripts/check-caller-gates.ts`, run in the smoke lane of `local-backend-proof.yml` over the temporary backend's live catalogue (the same SELECT the acceptance-doors guard uses, with `gated` = the definition names `assert_caller_active(`, `rate_gate(`, `has_permission(` or `is_super_admin(`): every VOLATILE function the role `authenticated` may EXECUTE is gated or has one line in `scripts/caller-gates-allowlist.txt` (`<fn with argument types> | <reason> | <until: YYYY-MM-DD or INC-###/DEC-###>`); a malformed line, a missing reason, a stale line (the function absent, not VOLATILE, or now gated), an expired date or an unknown marker fails. Self-test in the guards job of `ci.yml` (`SELF_TEST=1`) on `scripts/fixtures/caller-gates-bad.tsv` (an unchecked door, a stale line, an expired line — all three refused). After M20 the live catalogue requires no line (115 doors gated, 0 allowlisted); any later line names `until INC-837` or a date. **Retired in F1-1 (DEC-334):** `scripts/doors/check-doors.ts` replaces it — the self-test (`SELF_TEST=1`, planted fixtures in code for all seven finding kinds) and the static check in the guards job of `ci.yml`, `--live` over the temporary backend's catalogue in the smoke lane of `local-backend-proof.yml`; a legacy body (no `door_context`) is still judged by the old gate names, a shell body by its manifest line. See docs/features/doors.md.
- **Shell pipes (INC-832)** — `scripts/check-shell-pipes.sh`: no line of `scripts/*.sh` pipes a producer into `grep -q` (under `set -o pipefail` the producer dies of SIGPIPE once grep has matched, and the pipeline's status is read as "no match"); the guards capture the producer's output first, then grep a here-string. Self-test on a planted sample; wired in the guards job beside the deletions guard. The class was found when `check-migrations.sh`'s scratch-table test skipped every large file (six at HEAD; two tables shipped without their deny-all policies, closed by M20); its large-file self-test (a 4,000-line padded file with a table, a grant and no RLS) must be flagged.
- **Database security lints on every commit (DEC-240, INC-831)** — the smoke lane runs `bun scripts/security-lints.ts --tsv` over `select … from jsonb_array_elements(public.security_lints())` through psql on the temporary backend, against the one baseline `scripts/security-lints-baseline.json` (function_executable_by_anon 19 since turn 30 — the 13 of INC-521 plus public_listing, seller_feed_page, sold_visible_days, sold_cutoff, legal_in_force, legal_scheduled, each named in `scripts/public-surface-allowlist.txt`). The nightly runs its lint step BEFORE the heartbeat (`id: lints`, `continue-on-error`), writes `- Database lints (DEC-148): <outcome>` and a Conclusion of FAILURE when either the suites or the lints failed. DEC-240's frozen rule: the smoke-lane step gates from its first run; if within its first ten runs it reds on a count that differs from the nightly's staging count for the same commit (a backend difference, not a migration), it becomes a ::warning step and an INC is filed; a second baseline is never written. **Applied in turn 31:** the step's first run (39942129628) read function_executable_by_anon 28 on the temporary backend against staging's 19 — INC-846; the step warns (`continue-on-error: true`, a ::warning naming INC-846) until the nine are named and the fixture or the baseline is set right.

## The conformance kit (Foundations turn 1, DEC-244)

One kit for every census guard: `scripts/conformance/kit.ts` — `walkFiles` (the one tree walk), `codeOf` (comment blanking in one pass: a string literal is never a comment, a `/*` inside a `//` comment opens no block), `visitTs` (the TypeScript AST walk), `readAllowlist` (the one allowlist grammar) and `report` (the one finding line); housekeeping turn 4 adds `typedProgram` (the type-checked program of tsconfig.json, or of one planted file served from memory) and `entryOfList` (an entry of a head's `links` or `scripts` list), read by the safe-href and script-text censuses. `TREE_SCAN_MS` (30s) is every census test's timeout.

The allowlist grammar is `key | reason | until`, where `until` is a date (YYYY-MM-DD, expired fails), an INC-### or a DEC-###. A stale line (its key no longer found) fails. There is no fourth shape.

A key that names a place in a file never carries a line number (INC-1293, cursor bundle 8b): a line number moved whenever code above it moved, so two lanes that both touched a file conflicted on its allowlist. The kit's `placeOf(key)` resolves the two place forms — `<file>#<text>`, the one line of the file that holds the text (a statement or a declaration), and `<file>#<scope>::<text>`, the one line inside the scope that holds it (a function, method, class or variable by its name, or a test by its id: the `it`/`test`/`describe` whose title is the id or begins with `<id> `). A key that matches no line, more than one line, a file not in the tree, or no known form throws, so an allowlist never widens. `readPlacedAllowlist(path, findings)` judges such an allowlist: each finding is `<file>:<line>`, a line allows the finding its key resolves to, the lines are judged as `readAllowlist` judges them (three cells, until, duplicate, stale), and two keys that name one place fail (CF-KIT-10). The allowlists keyed this way: provider-errors, refusal-readers, mailbox, listing-seed, door-args, door-answers, sql-writes, proof-readers, listing-designation, live-regions, locale-imports, planted-proofs and e2e-waits; the staff rules' reader cell (`scripts/doors/staff-rules.txt`) takes the same key. The briefs census keeps its `<file>:<line> <phrase>` keys: a brief is saved byte for byte and never changes, so its lines never move.

`kit-adoption.test.ts` is the adoption census: every import of a tree enumerator (`readdirSync`, `readdir`, `opendirSync`, `glob`, `globSync` — static or dynamic `await import`) and every `createSourceFile(` call under src/, scripts/ and e2e/ is a finding; a finding is either on `kit-adoption-allowlist.txt` or a breach. The allowlist holds the five guard walkers not yet moved (until INC-858, the door turn) and the six enumerators that are not guards (until DEC-244); INC-856 moved four walkers (Foundations turn 2) and INC-857 six (Foundations turn 22). Detection is import/call-based, never a bare word.

`wired.test.ts` (INC-563's class) censuses the domain — every `scripts/check-*.{sh,ts,mjs}`, every `scripts/*.sh`, every `scripts/*.ts` exporting `check(`/`inspect(`, every `scripts/conformance/*.ts` census (not a test, not the kit) — and requires each to be NAMED, by basename, in a workflow step, a package.json script or a test under scripts/ or src/. No allowlist: a script nothing runs is retired or wired, never excused. Since housekeeping turn 3b it also holds every `.mjs` a scripts/ TypeScript file imports to a `.d.mts` beside it that exports each imported name (CF-WIRED-3 over the tree, CF-WIRED-4 on a planted importer; no allowlist): the declarations are judged there, and by `tsc` through the scripts project.

Since housekeeping turn 3c every script is typechecked. `bun run typecheck` runs two projects: `tsconfig.json` (`src/`, `e2e/`, the root configs) and `tsconfig.scripts.json`, which extends it and includes `scripts/**/*.ts`, `playwright.nightly.config.ts` and `vitest.config.ts` (`allowJs` with `checkJs` off, so `eslint.config.js` types its one importer and no JavaScript is judged). The dormant kit (`.claude/hooks/**`) is outside both until rules turn 4 (INC-1110), and so are the three scripts that import it (`scripts/conformance/executor-hooks.test.ts`, `scripts/brief/apply-blocks.ts`, `scripts/brief/apply-blocks.test.ts`): the project's `exclude` lists them, because `tsc` checks every file an import reaches, whatever `include` says. CF-TSC-1 (`wired.test.ts`) holds the `typecheck` script to both projects, the `include` to those three lines, and the `exclude` to exactly the import census — every file under `scripts/` whose imports reach `.claude/`, directly or through another such file (TypeScript's own `preProcessFile` lists the specifiers) — with planted bypasses (no `scripts/` include, one project, a fourth or a missing exclude). The checks runner runs the same `bun run typecheck` (TCK-12).

A new census is one file: census → breaches → allowlist → CF-X-1 (the domain's rule) / CF-X-2 (a planted breach is caught) / CF-X-3 where the grammar needs it, all under `TREE_SCAN_MS`, on the kit.

`routes.test.ts` (Foundations turn 2, CF-RT-1…5) is the route-boundary census: every server route handler and every `createServerFn` that is not declared through `defineRoute` is a finding; a finding is either on `routes-allowlist.txt` (the waves INC-859…INC-863, the helper set) or a breach. CF-RT-4 plants `scripts/fixtures/bad-route-example.ts.txt` (a hand-rolled route) and requires the census to refuse it. The ESLint `no-restricted-syntax` block is the second jaw: no `request.json(`, `new Response(`, `createClient(` or bare `fetch(` outside `src/server/route.ts`, `src/server/upstream.ts` and the allowlisted paths — its ignore list is the allowlist, and CF-RT-5 asserts the two name the same paths both ways (the lint entries are minimatch globs; a literal `[`/`]` in a filename is escaped `[[]`/`[]]` and the test normalizes before comparing).

## D234 — every page's first download (Foundations turn 24)

The bundle-budget job's script (`scripts/check-bundle-size.mjs`) now also judges every page of the build's route manifest against `scripts/route-budgets.mjs`, printing one line per page. Five failure kinds: a page with no ceiling, a ceiling for a page the build lacks, a page over its ceiling, a page 8 KiB or more under it (the ratchet), and a public page holding a `PUBLIC_MUST_STAY_LAZY` chunk — proven on planted manifests by BC-6…BC-12 (`scripts/bundle-closure.test.ts`).

The on-demand import census (`scripts/conformance/on-demand-imports.test.ts`, OD-1…OD-3) reads every dynamic `import(` in the browser's code under `src/` (server-only specifiers and files excepted): one inside a `loadOnce(` call passes, any other needs a line in `scripts/conformance/on-demand-imports-allowlist.txt` (`key | reason | until`). OD-2 catches a planted React.lazy bypass; OD-3 holds the INC-897 lines to four or fewer.

## D234 — one signer for photo links (Foundations turn 25)

The photo-signing census (`scripts/conformance/photo-signing.test.ts`, SIGN-1/SIGN-2) reads every call of `signPhotoRows` or `readLinks` under `src/` outside `src/server/media/links.ts` and `storage.ts`: each needs a line in `scripts/conformance/photo-signing-allowlist.txt` (`key | reason | until`) naming its caller-scoped proof. SIGN-2 catches a planted direct signing and passes a `signPublicPhotos` call. The allowlist's two lines: `src/routes/api/listings/assist.ts` (its photo rows read as the caller first) and `src/routes/api/listings/background.ts` (ownership asserted as the caller first), both DEC-195.

## DEC-258 — the strings-layers census; the first-paint ceiling at 284 KiB

`scripts/conformance/strings-layers.test.ts` replaces `admin-layer.test.ts`: CF-SL-1 checks each key's assigned file, proven red by C7's planted `settings.title`; CF-SL-4/5 exercise planted import trees, including type-only imports and public readers; CF-SL-2 proves English/Amharic parity and the joined catalogue.

`FORBIDDEN_FILES` gains the member files; `PUBLIC_MUST_STAY_LAZY` gains all admin and member chunks. No strings layer may enter a public page's first download. The entry ceiling falls 291 → 284 KiB against the supervisor's 280.2 KiB measurement. Every route ceiling is re-measured; the three admin pages importing the whole catalogue rise for the separately chunked member part (INC-902), not a general relaxation.

## DEC-259 — the overlay census; the first-paint ceiling at 263 KiB

`scripts/conformance/overlays.test.ts`: CF-OV-1 reads every file under src/, e2e/ and scripts/ — only `src/components/ui/tooltip-impl.tsx` and `dropdown-menu-impl.tsx` reach `@radix-ui/react-tooltip` and `@radix-ui/react-dropdown-menu` by value, only `overlays-impl.ts` reaches the impl files, only `overlay-loader.ts` reaches `overlays-impl.ts` (a type-only import passes); CF-OV-2 proves it on a planted tree (a direct Radix import, a static impl import and a re-export each fail); CF-OV-3 pins each facade's exports to its impl's.

The weight guard (`scripts/check-marketplace-imports.mjs`) gains the two Radix packages in FORBIDDEN and now follows side-effect imports (`import "x"`), which it skipped before (a planted `import "@/components/ui/tooltip-impl"` passed it). MUST_STAY_LAZY and PUBLIC_MUST_STAY_LAZY gain `overlays-impl`. The entry's ceiling falls 284 → 263 KiB (260.0 measured); every page's line is re-measured, none rising.

## DEC-260 — the modal facades in the overlay census; the first-paint ceiling at 257 KiB

`scripts/conformance/overlays.test.ts` now watches the dialog and the alert dialog too: CF-OV-1 lets only `src/components/ui/dialog-impl.ts` reach `@radix-ui/react-dialog` and only `alert-dialog-impl.ts` reach `@radix-ui/react-alert-dialog` by value (a type-only import passes — `command.tsx`'s `DialogProps`), and only `overlays-impl.ts` reach the two impl files; CF-OV-3 pins the modal facades' exports to Radix's part names (`dialog-primitive.tsx`: Close, Content, Description, Overlay, Portal, Root, Title, Trigger; `alert-dialog-primitive.tsx`: Action, Cancel, Content, Description, Overlay, Portal, Root, Title, Trigger), and each part name in those files `satisfies` the impl's keys, so a misspelt part fails the typecheck.

The weight guard's FORBIDDEN gains `@radix-ui/react-dialog` and `@radix-ui/react-alert-dialog` (proven on a planted import in the phone rail). The entry's ceiling falls 263 → 257 KiB (254.1 measured); every page's line is re-measured and none rises — the twelve staff and dev pages 0.3–0.4 KiB heavier keep their ceilings.

## DEC-262 — the font census

`scripts/conformance/fonts.test.ts`: CF-FT-1 reads every source and stylesheet under src/ and public/ (tests aside) and every font file there — a web-font host (Google Fonts, Typekit, Bunny), an `@font-face`, a font file (`.woff`, `.woff2`, `.ttf`, `.otf`, `.eot`), a family set by name (`fontFamily:`, a `font-[…]` class, a `font-family:` that is not `var(--font-sans)` or `var(--font-display)`, or — since Foundations turn C3 — a `font:` shorthand, read in code alone, that is neither a global keyword such as `inherit` nor a value whose one family is one of those tokens) or a font token defined outside src/styles.css each fail, unless the file has a recorded exception in `scripts/conformance/fonts-allowlist.txt` (`<file> (<findings>) | reason | until`; today src/lib/error-page.ts, the SSR error page that cannot load the tokens); CF-FT-2 pins the two tokens (the device's stack; `--font-display` = `var(--font-sans)`) and the base rules that use them; CF-FT-3 proves the census on a planted tree. Shown red against turn 32's tree (the four Google Fonts lines in `src/routes/__root.tsx`). The browser's side is `e2e/fonts.spec.ts` FTE-1, in the selector's house-style area.

## INC-908 — a failed overlay download on a modal its owner controls

`src/components/ui/overlay-facade-failure.test.tsx` gains OVF-17 (a controlled dialog: the trigger's opening, a failed download, the owner hears `false`, the next click asks again and opens it) and OVF-18 (a dialog its owner opens: a failed download, the owner hears `false`, its next opening asks again); both were shown red against turn 32's facade. The weight guard's FORBIDDEN gains `vaul` and `cmdk`, which carry Radix's dialog inside them (proven on a planted `import "vaul"`).

## DEC-261 — the Supabase client off the first download

`scripts/bundle-closure.mjs` gains `MUST_NOT_CARRY` (`GoTrueClient`, the client's auth class, whose name survives minification) and `carriedViolation`: `scripts/check-bundle-size.mjs` refuses an entry closure, and `judgeRouteBudgets` a public page, whose chunk text carries a marker — the bundler names a shared chunk after any module grouped into it, so a name prefix cannot find the client (BC-13 on planted chunks; proven on the turn-33 build, where `client-*.js` rode the entry). The weight guard (`scripts/check-marketplace-imports.mjs`) walks from `src/start.ts` too, forbids `@supabase/supabase-js` by value, and stops at `src/integrations/supabase/client.ts` and `auth-attacher.ts` with a DEC-261 finding (proven on a planted import of each). The vendor-seams census names the door, `src/lib/supabase-door.ts`, the fifth seam; the seventeen files that moved onto it left the freeze (49 entries). The entry's ceiling falls 257 → 207 KiB (203.6 measured); every page is re-measured — the 29 signed-in and staff pages that still import the client rise 4–5 KiB (it is now a chunk of its own).

## INC-959, INC-929 — the browser client in tests, the live regions (Foundations turn C3)

`scripts/conformance/browser-client.test.ts`: CF-BC-1 reads the code (comments blanked) of every file under e2e/ and every non-test file under src/ for `__ethioSupabase`; outside e2e/helpers/browser-client.ts (the one way a test reaches the page's client: `awaitBrowserClient`, `inBrowserClient`, the `BrowserClient` type) and src/components/app-shell.tsx (the app's E2E hook that sets it), a file that names it needs a line `<file> (<count>) | reason | until` in `scripts/conformance/browser-client-allowlist.txt` — a count only falls, a stale line fails; the files moved onto the helper stay off it. CF-BC-2 proves the census on a planted tree. Shown red at BASE with the 24 files.

`scripts/conformance/live-regions.test.ts`: LR-C1 reads every element in src/ (tests aside) that carries `aria-live`; one drawn always (no condition between it and the function that returns it, not handed to another component as a prop) that draws its words under a condition is INC-929's always-drawn live region and carries no `role` while it is quiet — a role given only with its words, under the very condition that draws them (`role={shown ? liveRole : undefined}` beside `{shown ? text : null}`, ActionMessage, AMSG-2), arrives with them; words behind `?:`, `&&`, `||` or `??` all count as waiting — unless it has a recorded exception `<file>#<text> | reason | until` (a place key, INC-1293) in `scripts/conformance/live-regions-allowlist.txt` (none today). The three known regions — FadingNotice, the shell's on-demand notice and a persistent ActionMessage (FN-1, ODN-2, AMSG-2) — are read and pass. LR-C2 proves the census on a planted tree; shown red with FadingNotice's old `role="status"` put back.

## G55 — the supervisor's brief checks as conformance tests (Foundations turn C3)

`scripts/conformance/planted-proofs.test.ts` (S431): PPF-1 traces the path of every write (`writeFileSync`, `appendFileSync`, `mkdirSync`, `copyFileSync`'s target) in scripts/conformance/\*.test.ts back through the file — constants, `join`, template literals, a local helper's parameter to its callers, a local function's return, an object's property — to the OS temp dir (`tmpdir()`, `mkdtempSync`) or `node_modules/.cache/`; anything else, or a path it cannot trace, fails, and so does a write its test does not remove (`rmSync` in the test, or in an `afterEach`/`afterAll`). Shown red at BASE: CF-LANG-2 (scripts/conformance/language-records.test.ts) planted its writer under scripts/conformance/.lang-planted — it now plants under node_modules/.cache/lang-planted. PPF-2 proves the census on a planted tree; recorded exceptions `<file>#<text> | reason | until` (a place key, INC-1293) in `scripts/conformance/planted-proofs-allowlist.txt` (none).

`scripts/test-ids.ts` (INC-536, TI-1…5) already refused a test id used twice across src/, e2e/ and scripts/; TI-6 extends it to the census ids of several parts (`CF-BC-1`, `CF-KIT-7`), which its title pattern skipped — shown red against BASE's pattern.

`scripts/conformance/agents-lines.test.ts`: AGL-1 reads every path (under src/, e2e/, scripts/, docs/, supabase/, public/, .claude/, .github/; globs and placeholders aside) and every bare file name AGENTS.md names and fails on one that does not exist; AGL-2 holds AGENTS.md after its LOVABLE block to the 5,120-byte budget (S326, INC-735), or to a recorded exception `AGENTS.md (<bytes>) | reason | until` in `scripts/conformance/agents-lines-allowlist.txt` that names today's count (9,409 bytes, held for a ruling); AGL-3 proves both on planted text.

## DEC-363 — one install everywhere: the lockfile's addresses (the lockfile turn)

`bun.lock`'s tarball addresses are the public registry's (`https://registry.npmjs.org/<name>/-/<file>`), so every `bun install --frozen-lockfile` — CI's (`ci.yml`'s five install steps, `local-backend-proof.yml`'s one in each lane, and the nightly, flake-check, guard-proof and feed-bench workflows), the executor's and the supervisor's — fetches from the same place, and bun's `sha512-` integrity check proves the same bytes. The 775 entries that pointed at a platform's private npm cache were rewritten by script, host only, every version and integrity value byte-identical. `scripts/conformance/lockfile-hosts.test.ts`: CF-LOCK-1 reads every URL in `bun.lock` and fails on one whose host is not `registry.npmjs.org` (or that is not `https://`), unless its host has a line `<host> | reason | until` in `scripts/conformance/lockfile-hosts-allowlist.txt` (none); CF-LOCK-2 proves it on a planted lockfile with one private-cache URL. A platform install that rewrites the addresses to its cache fails CI here on its first run.

### A proven code tree runs no browser lane (DEC-365, housekeeping turn 3; DEC-375 a, the speed turn)

ci.yml's first job `scope` runs `scripts/ci/docs-only.ts`. A push's CODE TREE is its commit's tree
with every record set aside — a record is `docs/**` but never `docs/generated/**`, `.cursor/**`, or
a `*.md` at the root (`roadmap.md`, `README.md`, `AGENTS.md`), or a `SET_ASIDE` path: the brief
allowlist `scripts/conformance/briefs-allowlist.txt` (the CI turn, DEC-378 b — no lane and no
first-download step reads it, and its one CI reader, `briefs.test.ts`, runs in Component tests,
which a proven tree still runs; CF-DOCS-11) — and `codeTreeId` names it: the
sha256 of the commit's `git ls-tree -r -z` entries (mode, type, object, path) that are not records.
A pull request's run computes it for the merge commit it tests (`GITHUB_SHA`), a push for its head.

When the lanes RUN, the job uploads the artifact `code-tree-<id>` (`code-tree.txt`: the commit, the
event, the ref, the id; `overwrite: true`, kept 30 days). It carries no claim about the run's
results. Before that, the job looks its own id up: one read of `actions/artifacts?name=code-tree-<id>`
(`actions: read`, the workflow's token, through `scripts/ci/with-deadline.sh`, 30 s, two tries);
the indexed runs newest first, at most five, never the run itself and never a fork's
(`head_repository_id` ≠ `repository_id`). A run counts only when its workflow is
`.github/workflows/ci.yml`, it completed with conclusion success, a lane job succeeded and the E2E
verdict succeeded (the standard `promote` uses; a test that passed on retry is ledgered by the run
that saw it). The first that counts is reused. A failed read, an answer of another shape, or no run
that counts runs the lanes. So the merge commit of a pull request proven green, and a docs-only
push on a proven tree, run no lanes again. DEC-365's first-parent walk is retired into this rule.
The job's outputs are `docs_only` ("the code tree is proven"; the name stays for its readers),
`lanes` (one line) and `tree`, and its log carries `DEC-365 lanes: <line>`:

- `skipped — the code tree was proven by run <id> (<event>, <ref>, head <sha7>)`
- `ran — no proven code tree: <reason>` (the tree could not be read, a named read failed, or no
  green ci.yml run of this repository holds the index, with the count read and, since
  cursor-ci-speed (INC-1314), each run read and what it was: `<id> not green`, `<id> still
running` or `<id> not ci.yml`). A run still running at the lookup proves nothing; the line names
  it (CF-DOCS-12, and CF-DOCS-13 on the 8a stop-1 case's captured reads).
- `skipped: draft pull request` (cursor-ci-speed, ruling 1, decision 4 b): a `pull_request` event
  whose pull request is a draft (`DOCS_ONLY_DRAFT`, from `github.event.pull_request.draft`) answers
  `docs_only` with this line before any lookup and uploads no index, so its lanes and the bundle
  budget skip and its run proves no tree; a push never takes it. The workflow's `pull_request`
  types add `ready_for_review`, so marking the pull request ready starts the run that judges it.
  CF-PRRUN-2 → 5.

When proven: `e2e-lanes` and `bundle-budget` do not run; the verdict job writes
`docs/tracking/e2e-last-failure.md` in its skipped form (`last E2E run <id> ran no lanes — the code
tree was proven by run <id>` and `- Lanes: skipped — …`), reads no source, appends no ledger line,
and passes; the status reporter lists the two jobs as `skipped (proven tree)` with the `- Lanes:`
line under the run's URL; `promote` reads the explicit condition above. Otherwise every report
carries the `- Lanes: ran — …` line. Guards: CF-DOCS-1…13 (`scripts/ci/docs-only.test.ts`, on the
Actions API's real answers under `scripts/fixtures/docs-only/` and real `git ls-tree` output of a
scratch repository; CF-DOCS-10 proves the skipped line meets both readers), `check-promote-needs.sh`
with its planted fixture, and the reporter's DEC-365 self-test.
`bun run checks` does not run `scope` (`scope › *` in turn-checks-allowlist.txt).

## No compiler directive — CF-NN-3 (housekeeping turn 4)

No file under `src/`, `scripts/` or `e2e/` carries a comment that silences the type checker (its
expect-error, ignore or nocheck forms), but the router's generated `src/routeTree.gen.ts`; a
type-level proof is an `expectTypeOf` assertion (the AI gateway's unknown task id:
`expectTypeOf<"unknown">().not.toExtend<Parameters<typeof aiCall>[0]>()`, in
`src/server/ai/gateway.test.ts`). Guard: CF-NN-3 in `scripts/conformance/non-null.test.ts`, with a
planted file of the three forms.

## Every browser a job's projects use is installed — CF-CID-8 (the pictures turn, DEC-371)

The Playwright projects run on two engines: Chromium (`mobile-360`, `desktop-1280`,
`email-serial`) and WebKit (`webkit-1280`, `webkit-390`, the `@webkit`-tagged tests). CF-CID-8
(`scripts/conformance/ci-deadlines.test.ts`) reads, per job of every workflow, the projects its
`playwright test` runs name (every `--project=`, a variable's assignment included; a run that names
none runs every project; a run on another config file is that config's) and requires, for each
engine among them, `playwright install <that engine>` and `install-browser-deps.sh <that engine>`
in the same job (the script installs chromium when it names none). A `$NAME` argument counts every
value the job assigns it. Each project's engine comes from the browser guard's `enginesOf`
(`scripts/e2e-browser-guard.ts`), which also stops `e2e:local` on a project of any other engine and
names a WebKit this computer lacks (EBG-1…5). On the temporary backend (`E2E_LOCAL_BACKEND=1`) the
two WebKit projects take `ignoreHTTPSErrors`: its certificate comes from an authority made for the
run, which Chromium trusts through the NSS database and WebKit cannot (INC-1125, ruling 2). EBG-6
loads playwright.config.ts with and without the variable and holds the option to the WebKit
projects on that backend alone; a planted Chromium project with it, a WebKit project with it off
that backend and a config-wide one are named, and the guard refuses them before `e2e:local`
builds. CF-CID-9 plants a job running `webkit-390` on a
Chromium install, its kept twin, a run on the nightly's own config and a run naming no project.

## A Lovable branch's pull request changes only screen files — CF-LVB (the tests and CI turn, DEC-394; the third exception, DEC-396; a patchless exception file, DEC-398; judged from the base, DEC-413; the fourth exception, DEC-425)

`scripts/ci/lovable-branch-guard.sh` runs in its own workflow, `.github/workflows/lovable-branch-guard.yml`,
judged from the base (DEC-413, the tests and CI turn 2): on `pull_request_target` into dev, for a
`lovable/*` head only (`if: startsWith(github.head_ref, 'lovable/')`), the workflow, the checkout
and the script are the base branch's. Its one checkout is the base commit
(`ref: ${{ github.event.pull_request.base.sha }}`, `persist-credentials: false`), its token holds
`contents: read` and `pull-requests: read` and no secret, and no step runs the head's code: the
head is read as data only. The step pipes `gh api --paginate
repos/<owner>/<repo>/pulls/<number>/files` — the files GitHub computes against the merge base, one
JSON array per page — into the script with `GH_TOKEN: ${{ github.token }}`, and names the pull
request's two commits in `PR_BASE_SHA` and `PR_HEAD_SHA` (`github.event.pull_request.base.sha` /
`.head.sha`). The verdict is the JSON's, except for one reading of git (DEC-398, below), which
fetches the commits without blobs and reads them with `git diff`; the checkout stays shallow.
`ci.yml`'s `scope` job no longer runs the guard, so one place judges. A `pull_request_target`
workflow runs as the base branch holds it, so a change to the workflow or the script takes effect
once it is on dev; the check's name is `Lovable branch guard (DEC-413)`.

- **The list** is Knowledge v3.14's ROLE paragraph (DEC-386), quoted word for word in the script's
  comment: `supabase/**` and every `*.sql`; `src/features/auth/**`, `src/lib/supabase-door.ts`,
  `src/server/**`, `src/routes/api/**`; `.github/**`; `scripts/**`; `e2e/helpers/**`,
  `e2e/global-setup.ts`, `e2e/global-teardown.ts`, `e2e/fixtures.ts`; `package.json`, `bun.lock`;
  `roadmap.md`; `docs/tracking/**`, `docs/governance/mechanisms.md`, `docs/_changelog.md`,
  `docs/spec/**`; and the platform's own paths (INC-1168) `src/integrations/supabase/**` and
  `.lovable/**`. One path rule per line, each with its DEC; a rename is judged by the path it
  leaves too.
- **The four exceptions, by content (the fourth, DEC-425, is the next bullet):** `docs/tracking/intentional-deletions.txt` takes
  added lines only; every changed line of `scripts/route-budgets.mjs` must be a ceiling line (the
  shape of its route lines: a quoted route key, `{ ceiling: <n>, public: <true|false> },` and a
  `//` comment) (DEC-390), or — cursor-stage2-b12 A2, the entry's closure — a line inside the base
  file's `export const ENTRY_CLOSURE = {` … `};` block that is one of four shapes (a chunk's key
  line, a whole one-line entry, one reason, an entry's close; a string holds no quote or backslash,
  a comment line is not one) and whose place, read from the base's own file, is inside the block
  (an added line after the opening line and not past the closing `};`, a removed line between them;
  CF-LVB-35, CF-LVB-36): a hunk that touches the block must agree with the base's file on every
  line it holds, and every other line of the file stays a ceiling line or a refusal; and a
  conformance allowlist, `scripts/conformance/<name>-allowlist.txt`
  directly under that folder (a glob in `is_allowlist`, a nested path ruled out beside it), takes
  removed lines only (DEC-396, which amends DEC-390): the form kit's wave 3 retires the CF-FORM-1
  lines its own change makes stale, as pull request #48 did, and removing an allowance narrows,
  never widens. An added or changed line, a rename, a new or a deleted allowlist file refuses —
  unless the supervisor's records list proves the file's content (DEC-515 (c), INC-1479, the records
  exception below), and a rename or a deleted file refuses even then;
  `scripts/doors/manifest.txt` and every other file under `scripts/` outside `scripts/conformance/`
  stay refused under `scripts/**` (DEC-529, below, opens that folder).
- **The stylesheet's limit line (DEC-425, cursor-bundle-3):** `scripts/check-bundle-size.mjs` is
  admitted as `scripts/route-budgets.mjs` is: its `css:` number (the `BUDGET_KIB` block) may move,
  with ONE added comment line in DEC-296's form in the block above the two limits. The changed
  lines must be exactly one removed and one added `  css: <n>,` line and at most one added comment
  that names CSS (`CSS (local|CI) <size> KiB`, exactly one `<old> → <new> = ceilingFor(Local)?(<size>);
was <old>.`), agreeing with the two css lines. The comment's line must fall after
  `const BUDGET_KIB = {` and up to the `js:` line, and the `css:` line must stay directly under
  `js:`; both are read from the base checkout's own file, which is where the script runs (DEC-413).
  Any other changed line, the same line in another form (a trailing comment, a quoted key), a
  removed, a second or a two-limit comment, a comment that disagrees with the lines, a rename, a
  new or a deleted file, a patch it cannot read, or a base file with no block to place the change
  in refuses with DEC-425 named. A patchless file is read from git as DEC-398 reads the ceilings
  file. The `scripts/*` rule's refusal text and the tests that pin it say "the exceptions" and
  name DEC-529, DEC-425 (and DEC-468, below).
- **The entry's limit line (DEC-468, cursor-bundle-6):** the same exception takes the `js:` number
  of the same block on the same terms: exactly one removed and one added `  js: <n>,` line and at
  most one added DEC-296 comment naming JS (`JS (local|CI) <size> KiB`, one `<old> → <new> =
ceilingFor(Local)?(<size>); was <old>.`), agreeing with the js lines, above the base's `js:` line;
  the `js:` and `css:` lines keep their places. A patch that changes both limits is judged line by
  line by the same rule, each limit with its own comment; a comment that names both, a second
  comment for one limit, a second or an unpaired limit line and every other changed line refuse,
  with DEC-425 and DEC-468 named together. CF-LVB-21 and CF-LVB-22 pin it; the `scripts/*` rule's
  refusal text names the entry's limit line beside the stylesheet's.
- **The checks and lists (DEC-529, Lovable L5):** the operator's decision of 2026-11-29 moves the
  checks a screen change must satisfy to the branch that makes the change. Every file under
  `scripts/conformance/**` passes in any status (a census, its test, a manifest such as
  `user-facing-manifest.txt`), and so does the crawl's page table, `e2e/helpers/crawl-pages.ts`.
  A conformance allowlist keeps DEC-396's rule, removed lines only (a changed or added line only
  through the records list, DEC-515 (c)), and
  each file of `scripts/doors/allowances/` takes the same rule: a Lovable caller retires its
  door's `grant-without-caller` line, which goes stale the moment the caller exists (INC-1403,
  INC-1754).
  Everything else under `scripts/` stays refused (this script and `scripts/ci/**`,
  `scripts/brief/**`, the door manifest, the migration tools), and so does every other e2e
  helper. CF-LVB-25 pins it; CF-LVB-12 keeps the refusals that stand.
- **A patchless exception file (DEC-398, INC-1185):** GitHub's files API leaves `patch` out of an
  entry whose diff is too large to carry — pull request #55's nine changed ceiling lines of about
  4 KB each — and out of a binary one (the REST page "List pull requests files" documents the
  3000-file ceiling and shows `patch` in its example, but does not state the omission: it is
  observed, in run 43861627088's log). For a file under one of the three exceptions the script
  then fetches the two commits once (`git fetch --no-tags --depth=1 --filter=blob:none origin
  <base> <head>`: the commits alone, about a second; git fetches the two blobs of the one file it
  diffs) and judges the changed lines of `git diff --unified=0 <base> <head> -- <path>` by the
  very rule it applies to an API patch. A side it cannot read — no shas or shas that are not forty
  hex digits, a refused fetch, a failed diff, a binary file (no text hunk) — refuses, naming the
  reason and the DEC; it is never a pass. A patchless file under no exception keeps its path rule
  and git is not read for it. The two commits are the base branch's tip and the head, while the API
  diffs against the merge base: a branch behind its base can be refused over the base's own lines
  in the file (never passed over them), and "Update branch" clears it.
- **Plain server modules (DEC-637, cursor-stage2-s2s):** `src/server/**` is opened to a file that is
  a plain server module, judged by `server_judge` in the script. Closed by name whatever the file
  holds: `src/server/route.ts`, `door.ts`, `request-scope.ts`, `security-headers.ts`, `upstream.ts`,
  `stand-in.ts`, `src/server/ai/gateway.ts`, everything under `src/server/ai/providers/` and
  `src/server/supabase/`, every file named `route.ts`, and a path that is not plainly a repository
  path. Closed by content: a line of the file at the base, or an added line of its patch, holding an
  import of `@supabase/` or `@/server/supabase`, `process.env`, `import.meta.env`, `fetch(`,
  `getRequest`, `setCookie`, `createServerFn`, `supabaseAdmin`, `aiCall(` or an import of a server
  mechanism (the alias forms, and the same files by a relative specifier). Each line is judged on
  its own; the review of the pull request stays the other half. A rename or copy passes only when both names
  pass, the file's unchanged lines read from the base at its old name; a patchless entry is read
  from git as DEC-398 reads it, and a removal needs no patch. A refusal names DEC-386's rule, the
  closed-list entry or the pattern's name, and the line (the base's, or the head's for an added
  line). `src/routes/api/**`, `src/server.ts` and every other path rule are unchanged.
- **The verdict:** every offending change listed with its rule, exit 1; a pass names the file
  count. Input that is not the API's JSON arrays (an empty answer, an error object) is exit 2,
  never a pass.
- **Tests:** `scripts/ci/lovable-branch-guard.test.ts`, CF-LVB-1…14 and 17…20 on planted API answers —
  every rule, a `.sql` outside `supabase/`, an added versus a removed or changed deletions line, a
  real ceiling line grown versus any other edit of the ceilings file, `.lovable/**`, screen files
  across two pages, a missing patch, a rename away from a forbidden path, input that is not the
  API's, the workflow's shape (CF-LVB-10, DEC-413: the one event, the base checkout without a kept
  credential, the two permissions, no secret, exactly the checkout and the guard as steps, the
  head's sha only as `PR_HEAD_SHA`, and `ci.yml` free of the guard; seven planted breaches — the
  `pull_request` event, a head checkout, a kept credential, a write permission, an install step,
  a secret, every head — each found), (CF-LVB-27…34) the allowlists beside the records list — a changed
  line, an added line and a new file passing when the list proves the head; one byte off, an
  unnamed file, an unreadable list, a deleted and a renamed allowlist, a doors manifest and a nested
  path refusing with DEC-396's words and the list's reason; no records line and a removal-only patch
  as before — and (CF-LVB-11, CF-LVB-12) an allowlist's removed lines passing
  — every allowlist file of the tree, beside a screen file and the deletions line — against an
  added line, a changed line, a missing patch, a new, renamed or deleted allowlist, a nested path
  and `kit.ts` and `scripts/doors/manifest.txt` refusing, each case asserting the exit code and the
  reason; and (CF-LVB-13, CF-LVB-14) a patchless ceilings file — nine long ceiling lines grown —
  read from a planted remote and passing, and refused with DEC-390 named for one non-ceiling or
  widened line, the ledger's and an allowlist's rules applied to git's lines, no or malformed
  shas, a commit the remote lacks, a binary file refused, and a patchless file under no exception
  keeping its path rule; (CF-LVB-17) the stylesheet's number alone, with one comment at the
  block's first line and directly above `js:`, in the `CI` and `ceilingFor(` forms, and read from a
  planted remote, passing; (CF-LVB-18, which holds the path's former CF-LVB-1 row) the `js:` line, a
  line elsewhere, the other `css`, a trailing comment, a quoted key, a removed comment, a comment
  in another form, a two-limit comment, a second comment, disagreeing numbers, a comment below the
  limits or above the block, no `css:` change, a `css:` line moved, a new, renamed or deleted file,
  no patch, a garbled patch and a base with no block refusing. Every patch of CF-LVB-17 and
  CF-LVB-18 is `git diff`'s own output over two fixture texts, and each case runs in a scratch
  directory holding a fixture of the base's file. These tests plant git repositories, so they run
  where git may write `.git` (CI; locally outside a write-restricted sandbox).
  `scripts/conformance/wired.test.ts` finds the script in `lovable-branch-guard.yml` and not in
  `ci.yml`.
- **The records exception (cursor-bundle-5, DEC-432; CF-LVB-19, CF-LVB-20):** the weekly records turn
  runs in Lovable and lands only what the supervisor's package holds. A ledger path (`roadmap.md`,
  `docs/tracking/**`, `docs/governance/mechanisms.md`, `docs/_changelog.md`, `docs/spec/**`) is admitted
  when the pull request's body holds the one line `Records list: docs/governance/briefs/<stem>.records.sha256
sha256 <64 hex>` and the head's content of the path hashes to the list's line for it. The script
  reads the body at run time (`gh api repos/$REPO/pulls/$PR_NUMBER`, the token the step already holds),
  parses it by one anchored pattern (a path with `..`, a space, another folder or another suffix never
  matches; neither group reaches a shell unquoted; nothing in the body is evaluated), reads the list
  from the head by `git cat-file blob` (the commits `fetch_sides` fetches), requires it to hash to the
  body's value and to hold only `<sha256>  <path>` lines, and compares each ledger file's head content
  with its one line. No line in the body, two lines, an unreadable body or list, a list whose hash
  differs, a path with no line or two, one byte off and a deleted file each leave the old refusal
  (with the reason added when a list was stated); no other path rule (`scripts/**`, the rest of
  `supabase/**` beside a new migration file, below, …) ever reads the list. The trust basis is in the script's header: the body is written only by the
  supervisor when it opens the pull request (G76) and Lovable has no path to it. CF-LVB-19 / 20 run
  the script against a planted remote and a fake `gh` on `PATH`.
- **The records exception reaches the allowlists (DEC-515 (c), INC-1479; CF-LVB-27…34):** a Lovable
  turn that must change an allowance line (INC-1474's count line is the first) cannot under DEC-396,
  which passes removed lines only. The main loop's allowlist branch now asks the same list about an
  allowlist (`is_allowlist`: a `scripts/conformance/<name>-allowlist.txt` directly under that folder, and
  a file of `scripts/doors/allowances/`) whose `exception_refusal` gave a reason. When the path's
  head content hashes to the list's one line for it (`records_admits`, the reading above, unchanged:
  the body line is the same `RECORDS_LINE`, and the list names an allowlist as it names a ledger
  path), the reason is dropped, so a changed line, an added line and a new allowlist file the list
  names pass. When a list was stated and does not admit it, the reason gains `; the records list
(DEC-432) does not admit it: <why>` after DEC-396's words (a head one byte off the list's line, a
  path the list does not name, an unreadable body, a deleted allowlist — `a deleted allowlist has
no content to prove`); with no records line the rule is DEC-396's exactly (removed lines only), and
  a removal-only patch never reads the list. A renamed allowlist is never asked: its old path is read
  under the `scripts/**` rule as before. No other path under `scripts/` reads the list — the ceiling
  line (DEC-390), the bundle limits (DEC-425, DEC-468), the deletions file and a file such as
  `scripts/doors/manifest.txt` keep their own rules even when the list names them. The `scripts/**`
  refusal text names the exception beside the removed allowlist line. The guard runs from the base
  checkout (DEC-413), so the rule judges a Lovable pull request only once dev holds it.
- **The migrations exception (DEC-698, DEC-699; CF-LVB-43, CF-LVB-44):** by the operator's word of
  14 Dec 2026 a low-complexity database change goes to Lovable, which writes no SQL of its own: a
  migration file reaches its branch only as the supervisor's text, copied by the ruling's script. The
  main loop asks the same list about a path `is_new_migration` admits: a file the pull request adds
  (status `added`), directly under `supabase/migrations/`, named as every migration is named
  (`MIGRATION_PATH`: a 14-digit stamp, `_`, a name of a-z, 0-9 and `-`, `.sql`). When its head content
  hashes to the list's one line for it the `supabase/**` refusal is dropped; when a list was stated and
  does not admit it the refusal gains `; the records list (DEC-432) does not admit it: <why>`; with no
  records line DEC-386's refusal stands exactly. A migration file that is modified, removed, renamed
  or copied is never asked, and neither is any other path under `supabase/**` nor a `.sql` file
  anywhere else, even when the list names it. The trust basis is DEC-432's. The file itself is proven
  as before: the migration linter and CI's temporary databases run it on the pull request; the
  shared databases see it only after the supervisor has read it (ethio-staging) and after the merge
  (ethio-prod, the Apply migrations workflow). Lovable's own database tool stays forbidden (its
  Knowledge): it writes to ethio-prod on save.
- **Its fixtures are its own (INC-1201):** the four `CF-FORM-1` lines and the ceiling line the
  tests remove, keep and grow are written in the test (invented paths in
  `scripts/conformance/forms-allowlist.txt`'s line form; a `/fixture-page` line in DEC-296's form
  that matches the guard's ceiling pattern), so no test depends on how many lines a live allowlist
  or the ceilings file holds — the form-kit turns that shrink `forms-allowlist.txt` never redden it.
- **Left:** INC-1168 (c), a "carry" step that rebuilds the pull request from dev plus the approved
  files, is not built (DEC-413). The guard's token holds `pull-requests: read`, so the files
  endpoint answers when the repository goes private; DEC-398's fetch of the two commits keeps no
  credential (`persist-credentials: false`), so on a private repository a patchless exception file
  refuses (never passes) until that fetch is given one.

## The standing Lovable branch — `lovable-next.yml`, CF-LVB-15…16 (cursor-bundle-1, DEC-416)

Lovable works on one branch, `lovable/next`, and the operator never creates or switches a branch
again. `.github/workflows/lovable-next.yml` runs on a push to dev and nothing else (never
`pull_request`, never `pull_request_target`, no dispatch). Its one job holds `contents: write` and
no other permission, one concurrency group (`lovable-next`, queued, never cancelled) so two pushes do
not race, and a deadline on the job and on each step. It checks out dev's commit with its history
(`actions/checkout`, `fetch-depth: 0`) and runs git plumbing only: no script, no install, and no code
of any branch. Each of three cases ends by its own words in the job summary:

- **`lovable/next` does not exist:** the summary says so and the job ends green; the operator creates
  the branch once.
- **`lovable/next` is an ancestor of dev's head** (or equal to it): dev's head is pushed to
  `refs/heads/lovable/next` — `git push origin "${head_sha}:refs/heads/lovable/next"`, a
  fast-forward, never forced (no force flag, no `+` refspec), inside the branch of the ancestor
  test that answered 0. An equal branch moves nothing and says so.
- **`lovable/next` holds a commit dev lacks** (a bundle in flight): nothing moves, the summary says
  so and the job ends green. Any other answer of the ancestor test, and a push the remote refuses,
  is a red job, never a silent pass.

The Lovable branch guard (`lovable-branch-guard.yml`, above) and CI judge `lovable/next` as any
`lovable/*` branch: the branch is not special to either.

- **Tests:** `scripts/conformance/lovable-next.test.ts`. CF-LVB-15 judges the workflow's shape through
  `scripts/conformance/workflow-reader.ts` — the one event, the one permission, the one push line and
  its place behind the ancestor test, git only, no secret, every deadline — and plants each breach (a
  `pull_request` or `pull_request_target` event, a dispatch, a second branch, a second or a
  workflow-wide permission, a secret, a forced, `+`-refspec, lease or other-ref push, a push outside
  the ancestor test or before it, a script step, a missing job or step deadline, a checkout of another
  ref or without its history). CF-LVB-16 runs the step's own shell over planted git histories: the
  branch absent, behind dev (fast-forwarded), holding a commit dev lacks and equal (both left), and a
  remote that refuses the push (a failing exit). These tests plant git repositories, so they run where
  git may write `.git` (CI; locally outside a write-restricted sandbox).
- **Not proven here:** whether GitHub accepts a push by this job's token when the commits it carries
  change a file under `.github/workflows/` (GitHub guards workflow files against tokens without its
  `workflows` permission, which the job's token cannot hold). If it refuses, the job is red on that
  push and the summary says nothing moved; the first push to dev that carries a workflow change shows
  which.

## No real person's mailbox in a tracked file — CF-MAIL (the tests and CI turn, INC-1165)

The repository is public until launch (DEC-116). `scripts/conformance/mailbox.test.ts` reads every
file `git ls-files` names for a mailbox at a public provider's domain (`gmail`, `yahoo`,
`outlook`, `hotmail`, `icloud`, `proton`): a local part of two or more characters, not preceded by
`/` or by another local-part character. So the hook tests' one-letter literal and the alias
example (`ethio.com/` followed by the provider's domain) are left out by shape, with no
allowlist line; the e2e sink's domain is no public provider. A hit fails by file and line, never
by the address, unless `scripts/conformance/mailbox-allowlist.txt` holds it
(`<file>#<text> | reason | until`, the kit's grammar with a place key, INC-1293; a stale or expired
line fails). The two lines today are the landed first-admin migration of 2026-08-09 (append-only),
each keyed by the statement text before the address, until DEC-116. A file the scan cannot decode is named by path unless its extension is one of the
tracked binaries (`.ico`, `.jpg`, `.png`, `.webp`).

CF-MAIL-1 scans the tree; CF-MAIL-2 plants a mailbox among the shapes left out; CF-MAIL-3 holds an
allowlisted line and fails a stale one; CF-MAIL-4 names an undecodable file and passes a
declared binary; CF-MAIL-5 holds the test's own text clean (its planted mailboxes are built from
parts at run time). The identity script `scripts/deny-tests/p1f-identity-unlink.ts` reads
`OPERATOR_EMAIL` from its environment alone, prints "the operator account" instead of it and
stops with its usage line (exit 2) before any network call when it is unset
(`scripts/deny-tests/p1f-identity-unlink.test.ts`, P1F-1…3). The address stays in git history
until the repository is private (DEC-116).

## The first-download sentence — CF-BRIEF-21 (the tests and CI turn, G68's addendum)

`scripts/brief/go-laws.ts`'s `firstDownloadFindings` reads DEC-355's sentence from its entry in
`docs/spec/spec-ledger.md` ("a page's first download grows only by a named cause the report lists
chunk by chunk; an unexplained growth is a STOP; no bare number"). A brief's TOLERANCES paragraph
(its head line to the next blank line) that names a page's first download carries that sentence
verbatim, and no sentence of the brief puts a KiB figure or a percentage beside "first download";
a TOLERANCES paragraph that names no first download is not read for the first half. It runs as a
tree law through `scripts/brief/check-go.ts` and on the brief in force in
`scripts/conformance/briefs.test.ts`, whose planted brief (a TOLERANCES paragraph with a bare
2 KiB) fails it by name and whose clean brief passes.

## One reader for the migration guard's proof rules (the tests and CI turn 2, INC-1207, INC-1205)

`scripts/check-migrations.sh` judged three proof rules with perl of its own: the scratch table
(DEC-151), the real row (INC-445) and the real pick (INC-1040), with the real-row allowlist's split.
They now run on the one migration reader (register row 125): `scripts/conformance/migration-guards.ts`
holds the rules (`tableCreatesOutsideProofs`, `realRowHeads`, `realPickHeads`, `splitByAllowlist`)
over the reader's `doBlocksOf` (each `DO $tag$ … $tag$;` block, comments blanked), and the
reader's CLI runs them (`--table-creates`, `--real-rows`, `--real-picks`, `--real-row-split`),
loading them by dynamic import so the two files do not import each other. A rule judges a
statement's code with its comments blanked. It names the statement by its raw text,
comments kept, cut at 120 bytes with only ASCII whitespace folded, because the allowlist's
keys were written by that reading. A scratch key named anywhere in a statement, a comment
included, still sets it aside. On every migration of the tree the guard's verdicts, heads
and allowlisted lines are byte-equal to the perl's (the census of this turn); only the order
of the printed lines changed (rows, then picks).

Every guard calls the reader once over its files and checks its exit: the shell's
`MIGRATION_READER` names it, and a reader that does not finish fails the guard (`… FAILED: the
migration reader did not finish`). The spanning-literal guard, whose scan read its reader's
answer without its exit (INC-1205), has the checked form now, as the random-text guard had. Each
guard's self-test points `MIGRATION_READER` at a reader that cannot run, and the real-row scan
at a planted reader that fails one named mode (`FAIL_MODE`), so the rows, the picks and the
split are each proven; the planted rules are MGR-9…13 (`scripts/conformance/migration-guards.test.ts`).
`wired.test.ts` holds the modes' calls (now seven, with `--raw-md5`) and the absence of perl from the guard.

The raw-md5 guard (`stage2-t2` ruling 1, INC-1089's carrier law): in a migration at or after `RAW_MD5_FLOOR` (`20261205090000`), an `md5(…)` compared with a 32-hex-digit literal reads `md5(replace(<the body>, chr(13), ''))`, because the paste path carries a file with CRLF line ends and a body read raw is not the body the file wrote. The reader's `rawBodyMd5s` finds the comparison in a direct call, in the closing `)` of a sub-select the call opens, and in the reversed form; its planted cases are MGR-20 and MGR-20b (`scripts/conformance/migration-reader.test.ts`, fixtures `bad-raw-md5-example.sql` and `good-raw-md5-example.sql`). Files below the floor are judged by their result and are not read again.

## No import cycle through the strings — CF-CYCLE (the tests and CI turn 2, INC-1193)

`scripts/conformance/import-cycles.ts` builds `src/`'s static import graph (`import` and
`export … from`, the `@/` alias and relative paths resolved; a type-only import and a dynamic
`import()` are no edge) and finds its strongly connected components (Tarjan). CF-CYCLE-1 refuses
any cycle that holds a module under `src/i18n/` or a module that imports one directly, naming the
shortest cycle through it (`a:line → b; …`); `scripts/conformance/import-cycles-allowlist.txt`
(`key | reason | until`) is empty. CF-CYCLE-2 plants a cycle through the catalogue, one through
an importer by re-export, and a self-import, and shows an unrelated cycle, an `import type` and a
dynamic import pass. `src/` has no cycle at the base; INC-1193's cause (the preview's throw) stays
open, for the preview's stack.

## A column's minWidth is one min-w class (the tests and CI turn 2, ACT-023)

Any `minWidth` switches the DataTable off its fixed layout, so a value that is not a min-width
(`w-fit`, `max-w-40`, two classes) buys the switch and leaves the width unhonoured — a table
cell's max-width is not honoured by table layout (INC-1211's class). The min-width guard
(`scripts/check-datatable-minwidth.sh`, C3-UX-1d) keeps its same-line `// C7-dense:` rule and
now also reads every `minWidth:` value through `scripts/datatable-minwidth.ts` (TypeScript's
parser): a string, or a choice whose every arm is one, holding exactly one `min-w-*` class; a
name, a call or a sum is refused because its value cannot be read. The showcase
(`src/routes/dev.primitives.tsx`) is judged too; only `data-table.tsx`, which declares the prop,
is not. A reader that does not finish fails the guard. Planted:
`scripts/fixtures/bad-datatable-minwidth-class-example.tsx.txt` (GW-2) and GW-4's two-class,
`w-fit`, one-arm, name and sum cases (refused) beside a `min-w-40`, a `min-w-[12rem]` and a
choice of two (passing), in `scripts/shell-guards.test.ts`.

## The double cast is judged — CF-CAST (cursor-bundle-2, INC-1239)

Rule 10 (TypeScript) bans `as unknown as`; until now it was read, not judged. The census is
`scripts/conformance/type-casts.ts` (`typeCastCensus`, `doubleCastLines`, `castFiles`): it parses
every `.ts`, `.tsx` and `.mts` file under `src/`, `e2e/` and `scripts/` (tests included) and finds
the cast in the syntax tree — a `<x> as unknown as <T>` wrapped in parentheses or split over lines
is a finding; the same words in a string, a comment or a single cast are not. Generated files are
left out as a class: `src/integrations/supabase/**` and `routeTree.gen.ts`. The ratchet is
`scripts/conformance/type-casts-allowlist.txt`, one line per file keyed `<file> (<count>)`, `key |
reason | until` (INC-1239): a file that sheds a cast lowers its line (the old one goes stale and
fails), a file that gains one is named, a new file starts at zero. CF-CAST-1 holds the tree to the
list and names the files this bundle moved off it (the four specs and `use-screening.ts`); CF-CAST-2
plants a wrapped, a split and a plain double cast beside a string, a comment, a single cast and a
guard; CF-CAST-3 shows a stale, expired, malformed and duplicate line fail. It joined the allowlist
reader's census (CF-KIT-7: it hands its census's keys). The census counts casts in the syntax tree,
so its numbers can differ from `rg -n "as unknown as"` where the words sit in a comment or a string.
`e2e/helpers/browser-client.ts` gained what the moved specs needed: `BrowserClient.from(table)
.select(columns)` and `window.__ethioQueryClient` (`BrowserQuery`).

## The dialog anatomy's laws — CF-OV-7, CF-OV-8, DG-8 → DG-11 (cursor-bundle-3, Part 1)

Six laws over the one anatomy (`dialog-parts.tsx`, `dialog-parts-look.ts`, `dialog-parts-facade.tsx`,
`overlays-impl.ts`). Each is proven on a planted bypass. A permanent exception is written in the
law's own table with its reason (DEC-426); an allowlist line is only for a finding that must go away.

- **CF-OV-7** (`overlays.test.ts`, `overlayClosure`): the value-import closure of
  `src/components/ui/overlays-impl.ts` — `import`, a re-export and `import()`, never a type-only
  reach, aliased and relative paths resolved, packages left outside. No module in it imports the
  language provider (`@/i18n`), a door (`src/lib/supabase-door.ts`, `src/lib/route-client.ts`,
  `src/integrations/supabase/**`, `src/server/**`, a `*-service` module) or a query module
  (`@tanstack/react-query`, `@tanstack/query-core`): the words arrive as props. `src/test/setup.ts`
  loads this module before every test file, which is why one import of the provider reddened six
  files that never touched it.
- **CF-OV-8** (`overlays.test.ts`, `partsReaches`): the real parts are reached by value only by the
  two readers of `PARTS_READERS`, each with its reason — `overlays-impl.ts` (the one module loaded on
  demand) and `dialog-parts.test.tsx` (the parts' own unit test). A page or a primitive takes the
  thin parts from `dialog-parts-facade.tsx`; a type-only reach passes.
- **DG-8** (`dialogs.test.ts`): the body's one form. `BANDS_BODY` holds `relative`, `grow`, `min-h-0`
  and `overflow-y-auto` and never `flex-1`; only `PanelBody` reads it, once, by the element it
  returns — never behind a wrapper. A zero basis or a wrapper gives WebKit no height.
- **DG-9**: a `PanelBody` with no footer part after it (`PanelFooter`, `DialogFooter`,
  `AlertDialogFooter`, `SheetFooter`) carries `end` (`BANDS_END`, the phone's bottom inset). A `fill`
  body is exempt (`END_EXEMPT`): it runs to the frame's edge by design.
- **DG-10**: inside a panel, and the same file's components it draws, no element keeps a vertical
  scroller of its own in its className (`overflow-auto`, `overflow-scroll`, `overflow-y-auto`,
  `overflow-y-scroll`, after variants); a sideways strip passes (`SCROLLER_EXEMPT`); the pickers' one
  list popup is a constant (`LIST_SCROLLER`). Its limit, stated in the law's header: a scroller in a
  child component's own file is not seen.
- **DG-11**: a panel has a description — a Description part (or a same-file component's), a
  wrapper's `description=`, an `aria-describedby` naming an `id` the file draws — or is one of the
  four `DESCRIPTION_EXCEPTIONS` the design-foundation doc names, each under a
  `// Description exception: <why>` line in its own file. A table entry with no marked panel fails.
  Non-modal content (`modal={false}`) is skipped, as DG-1 skips it.

Findings at the base (`9d9748da3`), by the census: DG-8, DG-9, DG-10, CF-OV-7 and CF-OV-8 none; DG-11
four — `src/components/shell/toolbar-panel.tsx` (its popover form draws the description as a
paragraph the panel does not name) and the three specimens of `src/routes/dev.style.tsx`. Both are
files of Lovable's lane and sit on `dialogs-allowlist.txt` until INC-1249.

## A read that takes `data` takes its `error` — CF-HELPERS-10 (cursor-bundle-3, Part 4; INC-1245)

- **Concern:** a test's read of an answer drops its failure. A destructure `const { data } = …`, a
  callback's `({ data }) =>`, `(await …).data`, and an awaited Supabase chain held in a name whose
  `.data` is read and whose `.error` (or the whole answer, passed on) never is, each read a failed
  call as an empty one.
- **Mechanism:** `droppedErrorFindings` in `scripts/conformance/e2e-helpers.test.ts`, over every file
  under `e2e/`. A held answer is a Supabase chain by the verbs in its own call chain
  (`from`, `rpc`, `select`, `eq`, …), never by its arguments' code: `Array.from` inside a callback
  handed to `.evaluate(` is a page read. Planted by a test that writes each form, a read that takes
  its error, an answer passed on whole, and a destructure that never takes `data`.
- **Allowlist:** `scripts/conformance/e2e-helpers-allowlist.txt` holds one line a file, key
  `<file> drops-error (<n>)`, until INC-1245. A file that gains or loses a read changes its key, so
  its old line is stale and the new site is a finding: the count only falls.
- **Fixed at the cause here:** the console spec's three reads and the thirteen reads of
  `e2e/helpers/` (the helpers every test calls) take their error: a helper throws with its name and
  the error's text; `rosterDump` and `lifecycleDump` build a failure's own text and name the failed
  read inside it. At the base of this change 142 reads in 25 specs stay on the allowlist.

### Cursor bundle 5: the credential census and the session store (DEC-435, DEC-439, INC-1247)

- **CF-AUTH-1** (scripts/conformance/auth-credentials.test.ts, allowlist `auth-credentials-allowlist.txt`): every call in the browser tree that sets a `password` also sends `current_password`, unless its allowlist line (`<file> <function> | reason | until`) says why (the recovery path's one); no call of `linkIdentity` or `unlinkIdentity` is allowed, and there is no allowlist for them. **CF-AUTH-2** plants a bypass and proves the census sees it.
- **CF-SESSION-5** (scripts/conformance/session-reads.test.ts): the callers of `useAuth()` are the shell's one (`SESSION_STORE_CALLERS`); every other screen reads `useShell()`. **CF-SESSION-6** plants a second caller. The Settings page's `getUser()` is a line of `session-reads-allowlist.txt` (DEC-439).
- **CF-BCFG-1** lists the six notice sections the images variant carries (docs/features/auth-email-door.md).

### Cursor bundle 6: the raw re-throw and the invented zero (CF-REFUSAL-5, CF-NUM-1)

- **CF-REFUSAL-5** (scripts/conformance/refusal-readers.ts, CFRR-9 plants it): a reader that answers `if (error) throw error;` hands its caller the raw door error instead of `readFailed(error)`; the census lists every such line, the 80 standing ones sit in `refusal-readers-allowlist.txt` under INC-1256 (two under INC-1266).
- **CF-NUM-1** (scripts/conformance/read-numbers.ts, CFN-2 plants it, no allowlist): a count, total or number read from a failed or missing answer is never replaced by `0` (`count ?? 0`, `|| 0`); a missing value is a typed absence.
- **CF-BOOL-1 to CF-BOOL-3** (scripts/conformance/answer-shapes.test.ts, cursor bundle C11, INC-1383; CF-BOOL-3 plants it, CF-BOOL-2 judges the allowlist): a database answer (`data`, or any `<name>.data`) turned into a boolean or a number by `Boolean(…)`, `Number(…)`, `!!…` or a comparison with `true` / `false`, in a function that holds no `typeof` check of that same expression, is a finding; a wrong-shaped answer is a typed failure the screen, the route or the job says, never `hasPassword: true` or `counted: false`. The places right by design sit in `answer-shapes-allowlist.txt` (`<file>#<text> | <reason> | <until>`, keyed by `placeOf`). The census follows the name `data` and its members only: an answer destructured under another name is not seen.
- `scripts/e2e-failure-report.ts` writes the gating failures first (EFR-6); `scripts/ci/install-browser-deps.sh` leaves a slow package mirror after a throughput probe and bounded apt timeouts (IBD-1).

### Cursor bundle 7b: a deadline on every browser call (DEC-477, INC-1285)

- **CF-DEADLINE-1…4** (scripts/conformance/call-deadline.test.ts; CF-DEADLINE-3 plants a bare `fetch(` and a bare `createClient(`; CF-DEADLINE-4 pins the classes): a `fetch(` or `createClient(` in browser `src/` code passes through `src/lib/call-deadline.ts` or has a live line in `call-deadline-allowlist.txt` (`key | reason | until`; stale and expired lines fail); the generated database client's `global.fetch` is `fetchWithDeadline(fetch, …)`. Named in wired.test.ts.
- **CF-RETRY-1…3** (scripts/conformance/query-retry.test.ts, INC-1288; CF-RETRY-3 plants a retry function, `retry: true` and a second client; no allowlist): no query option `retry` under browser `src/` is a function or `true` (the rule is the query client's), and no second `new QueryClient(` exists. Named in wired.test.ts.
- **RCG-5, RCG-6** (scripts/conformance/route-client.test.ts, INC-1296; RCG-6 plants `throw new Error(`tree ${answer.status}`)` and an `Object.assign(new Error(code), { status })`): in a file that imports the route client, an `Error` or `TypeError` built from a `.status`, or `Object.assign(new Error(…), { status })`, is a hand-made failure; the route client's `routeFailure` is the one (allowlist: the translations service, INC-1304).
- **CF-ROUTE-STATUS-0…2** (scripts/conformance/route-status.test.ts, INC-1296; CF-ROUTE-STATUS-2 plants a `photoGone` at 409 and a `notYourListing` at 403): a call under `src/routes/api` or `src/server` that hands an answer one numeric status and names a code the `REFUSAL_STATUS` table (read from `src/lib/reader-failure.ts`) holds, answers that code at the table's status. Codes the table does not hold are not judged. Allowlist: `route-status-allowlist.txt` (`key | reason | until`, empty). Named in wired.test.ts.
- **BC-17** (scripts/bundle-closure.test.ts, INC-1289; plants a must-stay-lazy module in the entry chunk): `scripts/check-bundle-size.mjs` judges the must-stay-lazy rule by module as well as by chunk name — a module of `MUST_STAY_LAZY_MODULES` (`scripts/bundle-closure.mjs`) held by a chunk of the entry's closure fails by its path and chunk, whatever the chunk is called (the bundler names a chunk after the module it began with, so a module folded into `index-*.js` passed the name rule unseen).
- **CF-AUTHLOG-4** (scripts/ci/auth-log-capture.test.ts, INC-1303): the lane's auth capture also counts the server's own error entries (level error or fatal) with their message and cut error, beside the request lines whose message says only "request completed".
- **FNC-1** (src/components/shell/failure-notice.census.test.ts, INC-1302): the raw rule is `{errorText(` in a JSX expression (a template's `${errorText(` is not one); two planted cases prove it; seven allowance lines were removed as their screens moved onto the notice.
- **Ceilings (DEC-296, cursor bundle 7b):** the entry's JS ceiling is 209 (208.4 local; the call deadline, the offline line and two query modules, +1.5), 46 pages rose with the cause on each line and four admin pages fell (INC-1291).

### Cursor bundle 7c: a door's codes reach its callers' lines, every code has words, and a control shows what its door allows (INC-1301, INC-1280, INC-1281)

- **DOORS-22** (scripts/doors/check-doors.test.ts, INC-1301; the self-test plants a door, a core and a leaf that refuses `calleeCode`): a manifest line's `codes` cell holds every code its door's callees and the triggers on the tables it writes can answer (`calleeReach`, `judge.ts`); a missing one is `callee-code-missing`, a chain the judge cannot read is `callee-unread` (docs/features/doors.md).
- **DW-1…7** (scripts/conformance/door-words.test.ts over `door-words.ts`, INC-1280; DW-6 and DW-7 plant a file): the generated door types match the manifest (DW-1); every door a string under `src/` names is listed by a `DoorFamily`, answers only gate codes, or has a line of `door-words-allowlist.txt` (DW-2); a family's words, read by the type checker so a spread is read too, are its doors' codes, the gate codes and its `also`, and its excuses are its doors' codes (DW-3); each owed code by door is `| words owed | INC-1307` (DW-4); each family no `DoorFamily` types has a line, the provider families `| provider family, no door | permanent` (DW-5). Allowlist `key | reason | until`, `permanent` allowed (the kit's `readAllowlist(…, { permanent: true })`, CF-KIT-9). Named in wired.test.ts.
- **ERCE-1…5** (scripts/conformance/error-reports.test.ts over `error-reports.ts`, DEC-474 Part F; ERCE-3, ERCE-4 and ERCE-5 plant files): every failure that is ours is reported once, by the one browser trigger (`reportBrowserFailure`, `src/lib/error-report.ts`) or the server's one error answer (`serverError`); never a refusal, never an offline reading, never a notice with no error (INC-1319). Five rules: a module that builds a failure reading of kind `server` by hand reaches the reporter; a module that holds a crash boundary (`errorComponent`, `componentDidCatch`) reaches it; a notice report is made only in `src/components/shell/failure-reason.ts`, in a function that compares the kind with `"server"` and with no refusal kind; no answer of status 500 is built under `src/server/`, `src/routes/api/` or `src/server.ts` outside `src/server/answer.ts` (the type checker says what a call returns); every notice drawn without its failure (`error={null}` or `error={undefined}`, or a given reading that is neither `goneReading()` / `rateReading()` nor an object the file builds) is named, because the reporter never sees it (`unseen`). Keys survive a move: `<rule> <file>#<enclosing declaration>`, and for `unseen` `::<the element's testid>`. Allowlist `error-reports-allowlist.txt` (`key | reason | until`): two translations-console readings and the four legal pages' boundaries until 2027-02-26, four 500s built outside `serverError` (`src/server.ts` twice, the ad photo answer, the user client's refusal) until INC-1278, each of whose move would change the answer a client reads, and five unseen notices (the feed's category failure, the legal document page, the photo tile's carried reading, the seller page twice) until INC-1319. It misses a reading built through a helper elsewhere, a boundary a library defines, a 500 whose status arrives as a variable, and a notice whose error is a variable holding null. Named in wired.test.ts.
- **CF-PRICE-1** reads no `*.generated.ts` file: the door types generated from the manifest name every door and read no price.
- **DPM-1…5** (scripts/conformance/door-permissions.test.ts over `door-permissions.ts`, INC-1281; DPM-2 and DPM-3 plant a file): every permission comparison of browser code that is not `useMayCall` has a line of `door-permissions-allowlist.txt`, a control's or a read's `until INC-1281`, a page, section or link gate's `permanent` (DPM-1); a planted `permissions.includes("x:y")` is found and unlisted (DPM-2); a hook call naming a door the manifest lacks, a door with no permission, an unknown route or a method the route lacks does not compile (DPM-3); every API path browser code writes names a route of the generated `ROUTE_PERMISSIONS`, and admin code names no OPEN route (DPM-4); the floor (`COMPARISON_FLOOR`, 70) reads the copies and the hook's `mayCall(` calls together (`floorProblem`, `hookCalls`), so a copy moved onto the hook — the work the `until INC-1281` lines plan — keeps the count, while a reader that finds nothing still fails it; DPM-5 plants both (INC-1308, cursor bundle 8a). The census's sibling floors were read for the same fault: `safe-href` and `door-words` count their sinks and named doors whether a line retires or not, and `script-text` and `lint-rules` have no planned allowlist work. Named in wired.test.ts.
- **SWD-1…5** (scripts/conformance/switch-doors.test.ts over `switch-doors.ts`, INC-1310, DEC-507; SWD-3 and SWD-4 plant a file): each `mayCall({ door | route })` switch of browser code names the door its control calls. The reading, by the type checker: the switches; each region one gates (the branch of `s ? A : B`, the right of `s && <A/>`, the rest of a function after `if (!s) return`, a call that takes it as an option or argument, a child that receives it as a prop — followed into the child with its negation, and an alias followed as the switch); and the writing calls each region reaches (a door of class `staff` in the manifest by `.rpc("<door>")`, a route method other than GET by `callRoute` / `downloadRoute` / `uploadRoute`), followed through functions, hooks (`const { revoke } = useX()` reaches only `revoke`'s door) and components. A region that reaches a write and never the switch's own door or route (a route compared without its query) is a finding at the switch's use; a region that reaches no write is quiet. SWD-1 judges the tree against `switch-doors-allowlist.txt` (`<file>#<text>` keys, `key | reason | until`; a stale line fails); SWD-2 is the floor (90 switches, 170 regions; the tree has 102 and 195); SWD-3 plants a wrong switch through a prop, an alias, a negation, a rest-of-function return, a hook's property and a route and finds each; SWD-4 plants the paired and the read-only forms and finds none; SWD-5 plants a stale line. THE BLIND SPOT, named: a control that only sets state (a button that opens a dialog) and a dialog drawn elsewhere that makes the call are not followed to the call, and a door or path that is not a literal the checker can read is not seen; an `||` of two switches is read operand by operand, so a union gate takes a line (the screening preview's, INC-1310). Named in wired.test.ts.
- **PRD-1…3** (scripts/conformance/permission-readers.test.ts, INC-1345, DEC-506; PRD-3 plants a file): every call of `usePermissions` in `src/` takes the hook's `error` (destructured, or `<name>.error` read), so a failed permission read is never taken for an empty one; the floor is the readers the tree has (PRD-2); PRD-3 plants the base admin gate's line (`const { permissions, loading } = usePermissions({ enabled: user !== null })`), a bound result never read for `error` and a dropped call, each failing, and the two forms that take `error`, passing. `scripts/` is not read. Named in wired.test.ts.
- **CF-AUTHLOG-5** (scripts/ci/auth-log-capture.test.ts, INC-1303, ruling 2): a 500 request line's `error` field, where the auth server writes the cause, is kept beside its code and message — ids masked, redacted, then cut at 200 characters.
- **Browse-path guard** (`scripts/check-browse-imports.sh`, ruling 2): a module of `src/features/admin/` or `src/features/admin-<name>/` may import `src/features/permissions/use-may-call.ts` and nothing else of the permission seam; every other importer is refused as before. BPG-1…4 (`scripts/check-browse-imports.test.ts`) run it on planted trees under `scripts/fixtures/browse-imports/`: the admin hook imports pass, a browse-path hook import and an admin seam import fail, `src/` passes and `scripts/fixtures` still fails.
- **BC-17** names `src/features/permissions/door-permissions.generated.ts` in `MUST_STAY_LAZY_MODULES`: the generated permissions ride admin chunks only (docs/features/rbac-client-seam.md).

### Cursor bundle 8c-1: three text laws, a new page's blank line, the user-facing list, the entry guard on every admin folder (S817, S820/S821, S822, INC-1332, INC-1278, INC-1330)

- **CF-BRIEF-25** (scripts/conformance/briefs.test.ts over `premiseSourceFindings`, `scripts/brief/go-laws.ts`, S822; planted on a bare premise, a bullet with neither word and a premise marked `not applicable`): every indented bullet of a GO's premises item carries `SOURCE:` (the repository record read) or `OPEN:` (the question the census answers); an item with no bullet carries one of them, or `not applicable`. Run by `scripts/brief/check-go.ts`.
- **CF-BRIEF-26** (the same file over `redFirstFindings`, S817): every INC on a `COVERED HERE` line of a THE SYSTEM block, or on its indented continuation bullets, appears in the premises item on a bullet that carries `RED-FIRST:` (the test shown failing against the base) or `CONTROL:` (the positive control of a test that cannot be shown red).
- **`whole-app-calls`** (docs/governance/go-template.md, S820/S821; read by CF-BRIEF-15): the census item every GO answers — every caller of a shared hook, component or helper the turn gives a side effect, and what each passes; and every whole-app test that enumerates calls.
- **CF-LVB-23, CF-LVB-24** (scripts/ci/lovable-branch-guard.test.ts, INC-1332; CF-LVB-23 judges pull request #119's own patch of `scripts/route-budgets.mjs`, captured as `git diff` output under `scripts/fixtures/`, and is red against the base script): the ceiling exception admits an added empty line of `scripts/route-budgets.mjs` when the same patch adds a route line whose key the base file lacks — at most one empty line for each such route line — and a removed empty line beside a removed route line the same way; every other empty line still refuses.
- **CF-LVB-37…42** (scripts/ci/lovable-branch-guard.test.ts, cursor-stage2-s2s, DEC-637; all six red against the base script, then green): a plain server module's change passes (modified, added, removed, nested); each closed pattern in an added line refuses with its rule's name and the line, and a table of neighbouring lines passes; the base's own closed line refuses a patch that never touches it; every closed-by-name file refuses whatever it holds, planted and across the real tree; a rename passes only when both names pass (the old file's lines read from the base wherever it sat); a patchless entry is read from a planted git, an unreadable side or an unreadable path refuses, and `*.sql` under `src/server/`, `src/server.ts` and `src/routes/api/**` keep their own rules. CF-LVB-8's planted old name is now a closed file (`src/server/route.ts`), as a plain old name passes.
- **CF-LVB-26** (scripts/ci/lovable-branch-guard.test.ts, cursor bundle C4, INC-1398 and INC-1372; red against the base script): a Lovable branch's pull request also refuses the executors' rulebooks (`AGENTS.md`, `CLAUDE.md`, `.cursor/**`, `.claude/**`), the server's entry `src/server.ts`, the staff gate `src/routes/admin.tsx` and a server route outside `src/routes/api/` — recognised by path, a `.ts` file directly under `src/routes/` that is not a `.test.ts` (today the three sitemaps and the ad's photo and QR); one planted path per refusal, a screen, a nested admin screen and a route's test stay open, and the test reads `src/routes/` and fails on any file that declares server handlers that the rule does not refuse (a `.tsx` one would slip the path rule). Caller: `wired.test.ts`.
- **CF-UF-1…5, CF-UF-5b** (scripts/conformance/user-facing.test.ts over `user-facing.ts`, INC-1278, DEC-493; docs/features/user-facing-list.md): the user-facing list's census — the census copy's sha256, row grammar and ids, the tests each row names, the allowlist (`key | reason | until`, `permanent` only for a row the census gives nothing to do or a development page), every page route named by a screen or a `page` line, and the planted cases, a reader that finds no test among them. Named in wired.test.ts.
- **CF-UF-6** (scripts/conformance/user-facing.test.ts over `user-facing.ts` and `user-facing-browser.txt`, DEC-948): in the ranges of rows the browser rule binds, every row is answered by a test under `e2e/`, or has a `shown` line and is not; a `shown` line of no range, a range whose end is no row, a line of no grammar and an empty scope each fail; each case planted.
- **BC-18** (scripts/bundle-closure.test.ts, INC-1330; red against the base pattern, then green): `ADMIN_MODULE` takes `src/features/admin/` and every sibling folder whose name begins `admin-`, so BC-16 sees the next `src/features/admin-<name>/` folder at its birth; the Errors address reader (`src/lib/errors-search.ts`) moved out of `src/features/admin-errors/` because it rides the entry. The real allowlist (`entry-admin-allowlist.txt`) stays empty.
- **Ceilings (DEC-296, INC-1329):** `DEVICES` and `Device` moved to `src/lib/error-clean.ts`, so the staff readers' chunk no longer carries zod: `/admin/errors` 267.196 → 245.092 KiB and `/admin/errors/$group` 265.847 → 243.740 KiB (local builds), their ceilings 246 and 245. Every other page fell 0.025 to 0.079 KiB (the address reader left the entry).

### Cursor bundle 8c-2a: one enrolment body, the repeat plan in seconds, one legal scratch helper (INC-1326, INC-1333, INC-1311, INC-1334)

- **CF-HELPERS-13** (scripts/conformance/e2e-helpers.test.ts over `enrolmentFindings`; planted on staff-factor.ts at 3c9086dc0): no e2e file but `e2e/global-setup.ts` names the TOTP factor enrolment's path `"/factors"`; the pool's mint and the staff helper enrol through `enrolTotpFactor`. Allowlist: none.
- **CF-LANES-8** (scripts/conformance/lanes.test.ts over `literalSecondsFindings`; planted on the workflow at 3c9086dc0, whose select step held `REPEAT_SECONDS_PER_TEST=4.7`): the repeat lane's select step holds no literal seconds a test and plans through `scripts/e2e-select.ts --repeat-plan`. CF-LANES-5 and CF-LANES-7 read the new select and run steps.
- **RPL-4** (scripts/conformance/repeat-lane.test.ts over `planRepeat`; the list, ranks, changed lines and weights are captured files under `scripts/fixtures/repeat-lane/`): the plan on the captured list and on the weights of run 46081846257 fits its tests within the budget at each repetitions; a spec too large for what is left repeats the ids the push changed and names the rest; the crawl case holds. Red against the base planner (4.7 s a test chooses every selected test). RPL-3 is re-pointed to the same planner. Companion tests: RPS-8 and RPS-9 (scripts/e2e-select.test.ts), TI-7 (scripts/test-ids.test.ts), LWM-10 (scripts/ci/lane-weights.test.ts).
- **CF-HELPERS-14** (the same file as CF-HELPERS-13, over `legalChainFindings`; planted on legal-accept.spec.ts at 3c9086dc0): outside `e2e/helpers/legal-chain.ts` (the pure home, taking its caller's client; `e2e/helpers/legal-scratch.ts` binds the service client to it and writes nothing itself), no e2e file inserts into, upserts into or deletes from `legal_documents` or `legal_versions`, nor deletes `legal_acceptances` or `legal_notices` by version (the scratch market's remover reaches the chain by `removeMarketLegalChain`; its deletes by the market's code are not the chain). A second planted case: the binding writing the chain fails by its line, and the remover's call of the home passes. Allowlist: none. A second test holds the two error-report tags the setup's sweep reads (`SCRATCH_PREFIXES.errorReportStaff`, `errorReportSender`) to the tags ERB-1/ERB-2 and ER-1/ER-2 build; CF-HELPERS-6 reads both as swept kinds.

### Cursor bundle 8c-2b: a refusal as the screen reads it, the harness's small debts (INC-1340, INC-1313, INC-1338, INC-1339, INC-1336, INC-1320, S830)

- **KAU-13** (src/routes/auth-forms.test.tsx, INC-1227; red against the base `Field`): a submit dispatched before the Fields' passive effects ran is held, because a Field reports its blank from a layout effect and the gate has the report when the submit arrives.
- **RCL-26** (src/lib/route-client.test.ts, INC-1340): a route's own answer below 500 that carries a body code is a refusal (`refused` class, status kept), never `malformed`; RFR-13 and RFR-14 (src/lib/refusal.test.ts) prove the one accessor `refusalCode` / `failureSqlstate`; UFP-5 and UFP-5b (src/components/marketplace/feed-states.test.tsx) prove the feed clears a gone saved place and shows no Retry for its own 400 codes.
- **RCL-27** (src/lib/route-client.test.ts, INC-1352): a route's 400 `{ error: "badShape" }` reads as a refusal with its code, and the notice offers it no Retry; the sentence it answered before reads as malformed, with a Retry (the pin's positive control). **RT-23** (src/server/route.test.ts, INC-1352; planted on the boundary's line 173 at f61239565): no `clientError(` call under src/ has a first argument that is a sentence, read by syntax tree (a call split over lines, a ternary of two words) and, for a name, by its TYPE through the checker (cursor-bundle-8c-3b, INC-1354): a name typed by a union of literals is judged literal by literal (planted on `modeSentence` as it stood at 3dc448dc3), and a name typed plain `string` is a relay that needs its `file::name` line in `SENTENCE_ALLOW` (a relay `permanent` with the place its shape is judged; a sentence passed by name, a dated line). The fifteen sentence lines of INC-1354 are gone: those refusals answer codes. RT-23b judges each line's until (`permanent`, a live date up to 2026-12-31, or an INC its reason names).
- **CF-MOCK-1** (scripts/conformance/route-client.test.ts, INC-1313; planted on use-feed.test.ts at b355cbe00): a `vi.mock` or `vi.doMock` of the route client keeps the module's own exports (a factory that spreads `importOriginal`); eight mocks were rewritten.
- **FNC-4, FNC-4b, FNC-4c** (src/components/shell/failure-notice.census.test.ts, INC-1338): the census judges each failure BRANCH, not the file: a branch that draws an element and no notice is a hit, keyed by its own line's text; the hits that need more than the drop-in sit in the test's `BRANCH_ALLOW`, each dated no later than 2026-12-31, or `permanent` with the DEC or INC that makes it right. **FNC-5, FNC-6** (INC-1349, INC-1347's guard; planted on role-detail, user-detail and job-line at f61239565, and on roles-list at b355cbe00): a branch is also seen by its bare flag (`if (error)`, `error ?`, `failed &&`), and by a failure word (a catalogue key ending `error`, `Error`, `Failed` or `failed`) it draws through `t(` whatever its condition is called; a span that opens only controls, a refusal drawn through its family's words, and a failed download offering `refreshPage` (INC-911) are not hits; a literal boolean handed to an outlet's `error` (`error={true}`, `x ? true : …`, `!!x`, `Boolean(x)`) is refused. **FNC-6b** (Cursor 8c-3a ruling 1; planted on the board's failed tile at f21739278): a `<StatCard failed>` handed no `error` is a hit, and no allowed file carries one. The five permanent `BRANCH_ALLOW` lines name DEC-464, INC-1280, DEC-333 and DEC-503 (DEC-503: an action's failure is drawn by what it kept; a device's failure keeps its own words); the tier dialog's levels read, the photos-soon tick, the place step's shop tick and the identity save are off the list, drawn through the notice or the posting family's words (`draftRefusalText`).
- **DOORS-23** (scripts/conformance/door-words.test.ts over `goneLeftToGeneric`, INC-1339): a code whose status is 404 in `refusalStatus` is worded by the notice's own `failure.gone`, never excused as `generic` or `owed`; the remaining family lines are dated in door-words-allowlist.txt.
- **CF-HELPERS-15** (scripts/conformance/e2e-helpers.test.ts over `cardTwinFindings`; planted on admin-guides.spec.ts at b355cbe00): outside `e2e/helpers/layout.ts`, no e2e file defines `isCardTwin`.
- **PEF-5, PEF-6** (src/test/provider-errors.test.ts, INC-1320): our own code's entry in the provider-errors fixture names its source by symbol (`src/server/supabase/user-client.ts#upstreamUnavailable`); PEF-5 reads the symbol's body for the message, PEF-6 shows the check passing with forty lines added above it and failing on a renamed or reworded symbol.
- **CF-BRIEF-27** (scripts/conformance/briefs.test.ts over `premiseSourceFindings`, S830): CF-BRIEF-25 also reads the `user-cases` item's case bullets, each of which carries `SOURCE:` or `OPEN:`; planted on a case bullet with neither, a bullet marked not applicable and an item with no bullet; the template (docs/governance/go-template.md) says so.
- **CF-BRIEF-28** (scripts/conformance/briefs.test.ts over `permissionOwnerFindings`, cursor bundle C10 Part C): a brief whose text names `door_context(` with a staff class, a resource and an action, or puts `scripts/doors/manifest.txt` in its SCOPE, answers the census item `permission-owner` (the shared half `answeredItemFindings`, with CF-BRIEF-22 and CF-BRIEF-23), never marked not applicable; planted on a brief that names a door's permission and on one that scopes the manifest, each passing once the item is named or a ruling answers it; the template (docs/governance/go-template.md) carries the item.
- **CF-BRIEF-29** (scripts/conformance/briefs.test.ts over `seededGatesFindings`, run through `textFindings` for a brief and each ruling; cursor stage 2 B4 Part G, S1072): a GO or ruling that asks a browser test (an id of two to four capitals and a number, or a spec path) to assert, expect or show an outcome carries a line that starts `SEEDED GATES:` (each dial and feature switch the branch reads with its shipped value, or `SEEDED GATES: none — <why>`); lines that start `CHECKED`, `OWED RUN` or `CALLERS`, quoted diff lines and the ids of records (`DEC`, `INC`, …) are not read; planted on a GO that asks SJA-9 to assert an overturn without the line (named), with it (passes) and naming the test only on an `OWED RUN` line (passes); the template carries the census item `seeded-gates`.

### Cursor bundle 8c-3c: a notice's reason after its reader, one title reader, the twin rule inline (INC-1360, INC-1335, INC-1337, INC-1336)

- **CF-FRR-1…4** (scripts/conformance/failure-reason-reads.test.ts over `failure-reason-reads.ts`, INC-1360; red first on TD-8's line 208 at 3dc448dc3): a component test reads a failure notice's reason only through `failureReasonOf(notice)` (src/test/failure-reason.ts), which waits for the failure reader, then for the notice's reason, and answers it as a failure kind. Outside the helper, no `*.test.ts` or `*.test.tsx` under src/ names `data-failure-reason` or calls `useFailureKind(` in code; comments are not read. Allowlist `failure-reason-reads-allowlist.txt` (`key | reason | until`): the notice's own test (failure-notice.test.tsx) and the reader's own test (failure-reason.test.ts), both `permanent`. CF-FRR-2 plants TD-8's line, a `waitFor` form and a `useFailureKind(` call; CF-FRR-3 plants a file on disk; CF-FRR-4 proves a clean census makes the real allowlist's lines stale. Twenty-five test files moved onto the helper. Named in wired.test.ts.
- **CF-UF-1, the header's copy** (scripts/conformance/user-facing.test.ts, INC-1335; planted on the manifest's header as it stood at 6493ccfff): the manifest's header names the census copy's path (`copy: …`), and the census fails when it names none or another than the reader's constant `CENSUS`.
- **TI-8** (scripts/test-ids.test.ts, INC-1337): one reader of test titles, `titlesIn` (scripts/test-ids.ts), answers each title with its call's line and its own line; `idsIn` reads a title's ids at its start by `ONE_ID` (its anywhere form is unchanged), and `leadingIdOf` is the user-facing list's id; a record id (`DEC-…`, `INC-…`) is not a test id. Before the switch every manifest id read the same under both grammars (613 ids); after it, the test-id census reads two titles it missed before (scripts/conformance/briefs.test.ts, CF-BRIEF-2 and CF-BRIEF-3), with no id used twice.
- **CF-HELPERS-15, widened** (scripts/conformance/e2e-helpers.test.ts over `cardTwinFindings`, INC-1336's remainder; planted on admin-services.spec.ts at 6493ccfff): no e2e file writes the card-twin rule inline either — a comparison of `<page>.viewportSize()?.width` (with or without a `??` fallback) against a number or a `*_BOUNDARY` name that picks a twin: the condition of a conditional whose branch draws `data-table-cards` or a `-card` id, or a name such a conditional of the same block reads. A layout check that picks no twin is not a hit. It does not see a width read into a name first and compared later.
- **SAP-4** (e2e/sage-ad-page.spec.ts, INC-1328; red on the base helper): `settled(page)` waits out a transition that begins in the frame after its call.

### Cursor bundle C1: the response headers, the server log line, the edit page's acts (INC-1361, INC-1363)

- **CF-SHD-1…2** (scripts/conformance/security-headers.test.ts, planted on a return of `fetch` with no wrapper): every `return` of `src/server.ts`'s `fetch` hands its answer to `withSecurityHeaders`; the browser spec `e2e/security-headers.spec.ts` (CSP-1…3, the built server, both Chromium projects) reads the headers, every inline script of the pages and the policy's refusals.
- **CF-LOG-1…3** (scripts/conformance/server-log.test.ts): no `console.` call in `src/server/`, `src/routes/api/` or `src/server.ts` outside `src/server/log.ts`; no allowlist. From cursor bundle C4 (INC-1376) the root route `src/routes/__root.tsx` joins: its server functions' handlers write through `log` (imported inside the handler, so the logger never enters a browser chunk), and the one function that also runs in the browser, `ErrorComponent`, is named in the census (`BROWSER_RUN`) and keeps its `console.error`; CF-LOG-3 plants both.
- **CF-SITEMAP-CACHE-1…2** (scripts/conformance/sitemap-cache.test.ts, cursor bundle C4, INC-1392; allowlist `sitemap-cache-allowlist.txt`): every `src/routes/sitemap*.ts` route that reads the database (`.rpc(` or `.from(`) names `versionCache`; the sitemap index's one count read stands on an allowlist line until 2027-01-31. CF-SITEMAP-CACHE-2 plants a read without the cache and one through it. Caller: `wired.test.ts`.
- **CF-RAC-1…2** (scripts/conformance/route-acts.test.ts, planted on the listing editor route's text without its declaration): every `src/routes/admin.*.edit.tsx` declares `staticData.acts`, or has a line in `route-acts-allowlist.txt` (the legal editor, INC-1370).
- **RT-23** (src/server/route.test.ts): the three allowance lines for a sentence answer are gone; the allowlist for it holds none of these routes.
- `scripts/ci/lane-weights.json` has an estimated entry for `security-headers.spec.ts` (local run; CI's first run replaces it).

### Cursor bundle C2a: the jobs, the pauses, the hosts, the real-row allowances

- **CF-JOBS-1…4** (scripts/conformance/scheduled-jobs.test.ts, planted on a cron line with no registry row, a differing interval, the wrong runner and a literal list): every cron line is a `scheduled_jobs` row's, runs its runner, and no body or CHECK names a job by a literal list. Caller: `wired.test.ts`.
- **CF-PAUSE-1…5** (scripts/conformance/pause-switches.test.ts, planted on a door without its check, a check before the gate, a hook open to the browser and a config without the hook): every switch is checked in every governed door and the sign-up hook; the hook's grants and `local-backend-config.toml` are judged. Caller: `wired.test.ts`.
- **CF-HOSTS-1…4** (scripts/conformance/browser-hosts.test.ts, planted on a new tile host in a browser file, a policy host nothing names, a host listed for images alone and a comment): every `http(s)` literal of a browser-side file is a host the policy lists or has a line in `browser-hosts-allowlist.txt`; every policy host is named; images and fetches agree. Caller: `wired.test.ts`.
- **MGR-14** and `check-migrations.sh`'s Part G self-test (scripts/conformance/migration-guards.test.ts): the tree's own run of the real-row allowlist refuses a line with no reason, an end other than `permanent (landed file)`, a file stamped after `20261129081400` and a stale line; the file's 51 lines each end `permanent (landed file)`.
- **MGR-21** (scripts/conformance/migration-guards.test.ts, `explainPlanBlocks` in `migration-guards.ts`, INC-1524): from the stamp `FLOOR_STAMP` (`scripts/ci/migration-time.ts`; a file's own mark, else its name's) the guard's `--real-rows` mode refuses a proof block that reads an EXPLAIN and compares its text (LIKE, position, a regexp) with no `SET LOCAL` of a planner setting (`enable_*`, a page or cpu cost) in the same block: a proof asserts what can serve the query under settings that leave it one path, never the planner's cost choice among paths that all serve it. Proven on a planted file of each kind (refused: no setting, a regexp; not: a setting, no comparison, a setting in another block, a file under the floor, a file named before the floor and marked before it) and on the tree's own files.
- **DOORS-24** (scripts/doors/check-doors.test.ts) and the door judge's `permission-join-off-core` kind (twenty-four kinds in the self-test). **DOORS-25** and **DOORS-26** (cursor bundle C4, INC-1387): the rule tells a permission decision from a role editor's read — a body that names both role tables only for one role's own rows (`role_id` matched to the role, no caller, no hierarchy walk) does not fire (DOORS-25); a body that walks `get_role_hierarchy`, names a person on the role table or ties one table's `role_id` to the other's fires (DOORS-26, a positive control that holds on the old rule too).
- **CF-ENVHOOK-1…7** (scripts/conformance/env-print-hook.test.ts): the `beforeShellExecution` hook refuses a command that prints an environment (INC-1377) and, from C3a, every family of rule 50's never-run list (DEC-527); CF-ENVHOOK-7: each family has refused rows, and its message names rule 50 and repeats no command text. CF-ENVHOOK-10 to CF-ENVHOOK-12 (cursor-stage2-b14, INC-1513): a push of the lane's own branch is refused unless its report names the tree by rule 80's line (see docs/features/executor.md).

### Cursor stage 5, lane C-2: a caller's JSON read through its helpers, the anon classes, the site origin (INC-447, INC-846, INC-1439, INC-1440, INC-1442, INC-1451, INC-1452)

- **CF-SQLC-1** (`migration-reader.ts` `rawJsonCasts`, run by `scripts/check-migrations.sh` after its self-test on `scripts/fixtures/bad-sql-cast-example.sql`; MGR-35, planted by the fixture's seven lines; floor `20261221061500`): in a file at or above the floor, no function body casts a `->>` read of a `p_` argument to `numeric`, `integer`, `boolean` or `char(3)`; the reader is one of `json_numeric`, `json_integer`, `json_boolean`, `json_currency`, `json_uuid` or `json_uuid_array` (`SQL_HELPERS`, exempt in their own bodies). The uuid forms (`(p_x->>'k')::uuid`, and `x::uuid` over `jsonb_array_elements_text(p_x->…) x`) are judged from `UUID_CAST_FLOOR` (`20261221062100`, the file that adds the two uuid readers) through `judgesUuid(file)`, so the landed files 5 and 6 are judged by their result and no allowlist line is made. A text cast and an element cast over a source that is not a `p_` argument pass. The element form is found by a pattern over `jsonb_array_elements_text(p_…)`: a cast of its element far from its source in a body that names no `p_` argument in between is a limit of the reader, named here.
- **CF-SQLC-2** (`rawSearches`; MGR-36; same floor; fixture `bad-raw-search-example.sql`): no function body puts a typed argument (bare or inside `lower(…)`) between two percent signs in a `LIKE` or `ILIKE`; the search is `ILIKE public.like_contains(p_x)`, so a typed `%` or `_` is text.
- **MGR-34** (`migration-guards.ts`, `PROOF_HYGIENE_TABLES`; after `20261221020000`): a proof of a migration never reads or writes the real rows of `pause_switches`, `role_permissions`, `market_settings`, `listing_packages`, `level_overrides`, `package_prices` or `level_ranks`; a scratch key (`e2e-mig-`) or a scratch market is the form. A proof may move a real switch or dial row only by one UPDATE or through the row's own door inside the rolled-back block, asserted back after it (DEC-927).
- **CF-PAUSE-7b** (`pause-switches.ts`, `doorProblems`): the posting switch's refusal of a governed door is `PERFORM door_refuse('paused', '<switch>')` or the door's own returned refusal `RETURN door_refused('<door>', '<dial>', 'paused:<switch>')` (the second keeps the dial the gate spent).
- **SLB-11, SLB-12** (`scripts/public-surface.test.ts` over `scripts/public-surface.ts` `classProblems`): every allowlist line that grants a function to `anon` carries a class in its reason: `class: pure` (reads no table), `class: metered` (its newest declaration calls `door_context` or `rate_gate`) or `class: bounded <n>` (one call answers at most n rows or one value). SLB-11 refuses an anon function line without a class; SLB-12 refuses a `metered` line whose newest declaration calls neither. A retired reader's line stays as `RETIRED` with its INC (the sitemap's two readers, INC-1439), since the guard refuses the removal of a line whose function is still granted by an older file.
- **SIO-5, SIO-6** (`scripts/conformance/site-origin.test.ts` over a kit census; allowlist `site-origin-allowlist.txt`, grammar `key | reason | until`, stale or expired lines fail): no file under `src/routes/` or `src/server/` but `src/server/site-origin.ts` reads `.origin` of a request URL (`getRequestUrl(…)` or `new URL(request.url)` followed by `.origin`, comments blanked) — an address a route writes is `siteOrigin(request)`. Two lines: `src/routes/__root.tsx` (Lovable's next lane; its `until` is the date the supervisor sets) and `src/server/first-screen.ts` (in-process calls that write no address; permanent). SIO-5 reads the real tree and proves a stale line fails; SIO-6 plants a route that builds an address on the request's origin.
- **SEL-10** (`scripts/e2e-select.test.ts`): the `public-readers` area of `scripts/e2e-select.ts` — the three sitemap routes, the QR route and `src/server/site-origin.ts` — selects `e2e/public-readers.spec.ts`; a change to the spec selects itself.

### Cursor bundle C2b: markets, the schema template, one deleter for photo files, the visible-ad rule

Every census below reads the migrations' last state (`scripts/conformance/schema-state.ts` replays tables, columns, keys, indexes, policies and triggers; `migration-reader.ts` gives the last declaration of each function) and is called from `wired.test.ts`.

- **CF-MARKETS-1…5** (markets.test.ts): `public.markets` has its columns and is born closed; `market_partition`, `admin_markets` and `admin_set_market` are granted as designed with their manifest and public-surface lines; no function body or source file outside `src/server/media/` names a storage partition by literal (`markets-allowlist.txt`).
- **CF-MARKET-COLUMNS-1…4** (market-columns.test.ts): every public column named `…country_code`, and `scope_country`, has its line in `market-columns.txt`; a `market` column references `markets` and carries the `market_row_check` trigger.
- **CF-SCHEMA-TEMPLATE-1…3** (schema-template.test.ts): every table created from the floor (this lane's first migration) has row-level security, its grant lines, `created_at`, `updated_at` with the trigger, its country columns classed and, with a person column, its pool-reset-map line.
- **CF-SQL-LOCALE-1…2** (sql-locale.test.ts): no function body outside `is_country_code` and `language_code` holds `[A-Z]{2}` or a quoted language, country or currency code (`sql-locale-allowlist.txt`).
- **CF-FK-INDEX-1…5** (fk-index.test.ts): every public foreign key has an index; no role has two permissive policies for an action; no policy or body outside `listing_is_public` writes the visible-ad rule (`fk-index-allowlist.txt`); every caller passes `(SELECT public.sold_cutoff())` as the third argument; the rule's body calls no function.
- **CF-STORAGE-DELETE-1…3** (storage-delete.test.ts): no file outside the storage-purge job and the adapter calls `deleteObject` or the storage API's remove; the AFTER DELETE trigger on `listing_photos` exists (`storage-delete-allowlist.txt`).
- **CF-PAUSE-6…9** (pause-switches.test.ts, widening CF-PAUSE-1…5): the posting switch governs every function whose last declaration writes `'screening'` into a listing's status (found by the census), asked after the gate and before the first write, in the plain form or conditioned on the body's review flag; `door_refused`'s gate codes hold `paused`; `transition_listing_core`'s move into screening holds its staff refusal.

## Cursor bundle C4, Part D — CI and tool fixes

- **CF-LOCK-3** (lockfile-hosts.test.ts, INC-1410): an entry of `bun.lock` with no address is a finding of CF-LOCK-1 (`emptyAddressEntries`, `scripts/restore-lock-addresses.ts`); the planted Bun-written lock fails by its entries and passes after `restoreAddresses`; a new version takes the registry's spelling; the step is idempotent. How a package turn runs it: `docs/features/executor.md`.
- **CF-DBP-10…12** (db-proof.test.ts, D3 and D2): CF-DBP-10 refuses a backend lane's start step that plants the reference rows (a lane's database serves browser tests: the planted published legal versions hold every user at `/legal/accept`), planted by one `plant_reference_rows` line; CF-DBP-11 holds `scripts/ci/turn-migrations.sh` (files added or changed against a base, not the deleted; an unreadable base refuses; no argument exits 2) on a scratch git repository; CF-DBP-12 holds the acceptance check's one library function (`acceptance_doors_check`), called by the smoke lane's step and by `db:proof` before its PASS line.
- **CF-EXPIRY-1…3** (scripts/ci/allowance-expiry.test.ts, DEC-512): ci.yml's build job runs `scripts/ci/allowance-expiry.ts` (its `--self-test` first): every `scripts/conformance/*-allowlist.txt` line whose `until` is a date today or within 14 days prints `::warning file=…,line=…::` naming the file, key and date; a past date, a record number and `permanent` do not; two lists of their own grammar (`migration-proof-keys`, `outbound-calls`) are named in the script. The lines are read through the kit's one parser (`allowanceLines`, which `readAllowlist` also uses). The warning never fails a run.
- **CF-SLOW-1…7** (scripts/ci/slow-tests.test.ts, INC-1394): ci.yml's component-test job writes vitest's own JSON report (`--reporter=default --reporter=json --outputFile.json="${RUNNER_TEMP:-/tmp}/vitest-report.json"`) and its next step runs `scripts/ci/slow-tests.ts` on it. Two limits (DEC-535, set by two CI runs of one code tree: 46524254177 named no test past half of its timeout, 46526045270 named twelve, vitest taking 13 min 9 s against 8 min 11 s — a wall-clock gate at half follows the runner): a test whose measured `duration` is MORE than 0.8 of the timeout it runs under (`FAIL_FRACTION`) fails the step, naming file, test and milliseconds (exit 1); one past 0.5 (`WARN_FRACTION`) and not past 0.8 prints one `::warning file=…,title=slow component test::` line and counts in the summary, and does not fail. More than ten tests past the FAIL limit is a stop, never a warning. The timeout is read per test, from the `it` / `test` call whose title literal equals the report's last title segment: its third argument or `{ timeout }` (a number with `_` separators, a const of the file, `TREE_SCAN_MS` imported from `scripts/conformance/kit.ts`, a product or sum of these), else the nearest enclosing `describe(…, { timeout })`, `vi.setConfig({ testTimeout })`, `vitest.config.ts`'s `testTimeout`, vitest's 5000 ms default. A title that is built or used by two calls takes the file's largest declaration; a `timeout:` of a process call or a Testing Library query is not a test's. A declaration it cannot evaluate, an unreadable test file or report, and a report with no timed test are exit 2, never a pass. A test past the FAIL limit may be named in `scripts/conformance/slow-tests-allowlist.txt` (`<file> > <name> | <ms and limit> | <until>`, through the kit's reader: a line is stale only when its test left the report; a warning needs no line); the list is empty. The tests that read the whole tree declare `TREE_SCAN_MS` as their timeout (`migration-reader.test.ts` MGR-6/7, `refusal-readers.test.ts` CFRR-3/7/10, `lanes.test.ts` CF-LANES-4, `error-reports.test.ts` ERCE-4, `void-reader-calls.census.test.ts` VDC-1; `check-doors.test.ts` DOORS-6 `TREE_SCAN_MS * 2`), each with its cause on a comment line. `scripts/ci/turn-checks.ts`'s `localUnitTests` puts the local worker bound after the step's own arguments when it carries a `--` (a second `--` ends vitest's options and dropped the bound). The two process tests that ran under the 5000 ms default (`lovable-next.test.ts` CF-LVB-16, `install-browser-deps.test.ts` IBD-1) declare their own timeout, named by its cause. Named by `wired.test.ts`.
- **EFR-8** (e2e-failure-report.test.ts, INC-1371): `normaliseSsr` drops the server logger's `[req <id>]` prefix wherever it stands (before the tag or right after it) before it removes the path prefix and compares, so two requests' copies of one line are one message and the census counts stay right.

### Cursor bundle C7: the flake ledger's repeated tests, the style page opened the steady way (INC-1420, INC-1421, INC-1411's siblings)

- **CF-HELPERS-16** (scripts/conformance/e2e-helpers.test.ts over `styleOpenFindings`, INC-1411's siblings; planted on dark-cards.spec.ts at 0efc30475, lines 20 and 21): outside `gotoStyle` (e2e/helpers/ui.ts), no e2e file opens `/dev/style` by `gotoReady(page, "/dev/style")` or `page.goto("/dev/style")` — a query or hash after the path and a template's literal head are opens too; the theme grid mounts late and moves what is under it, so a test acts only after `gotoStyle` has seen the grid drawn and the page still. Read by syntax tree: a comment is not read. It does not see a route held in a name or a list (the crawl's `FCR-12` row, phone-frame's route list): those read a width or a load and act on no control. No allowlist line. Caller: `wired.test.ts`.
- **CF-HELPERS-17** (scripts/conformance/e2e-helpers.test.ts over `axeBuilderFindings`, INC-1463; planted on house-style.spec.ts at 0866d9756, lines 1 and 22): outside `e2e/helpers/a11y.ts`, no e2e file imports `@axe-core/playwright` (a static or a dynamic import) or constructs `AxeBuilder` — every audit goes through the one audit, `auditPage`, so one rule judges every page and the reporter reads one line form. Read by syntax tree: a comment or a string is not read. No allowlist line. Caller: `wired.test.ts`.

### Cursor stage 2 B6: the one server read of a stored object, and a route's doors under its own permission (DEC-611, INC-1561)

- **CF-STORAGE-READ-1..3** (scripts/conformance/storage-reads.test.ts over `readerFindings`, DEC-611; planted on `src/server/jobs/planted.ts`, line 2): no file of `src/` or `scripts/` but the storage mechanism (`src/server/media/storage.ts`, which holds `readObject` with its ceiling, its deadline and its typed failures) calls the storage API's `download` (`<…>.storage.from(…).download(`, read by syntax tree: a comment or a string is not read, and a `download` that is not storage's passes). A second reader would skip the ceiling or the deadline. The tree test also requires the mechanism's own call to be found, so the census is not blind. No allowlist line.
- **CF-RDP-1..3** (scripts/conformance/route-door-permissions.test.ts over `routeFindings`, INC-1561; planted on `src/routes/api/planted.ts`, line 3): in every file that defines a route (`defineRoute(`), each `.rpc("<door>"` whose door `scripts/doors/manifest.txt` gives a permission names one of the permissions the file's own `auth` blocks name, so a holder of the route's permission never meets a refusal the route made for itself (the translate route's read-back asked `translations:view` behind a `translations:machine` gate). A door with no permission cell and a function the manifest does not list (service-only) are not judged here. No allowlist line.

## The red law's CI job and the rulebook's laws (cursor-rules-4 and lane LCRULES; DEC-712, INC-1681, INC-1607, INC-1624)

- **`red-law`** (ci.yml, "Red law: no third push after two reds (INC-1681)"; `scripts/ci/check-red-law.ts`, guard `scripts/ci/check-red-law.test.ts`, CF-REDLAW-1…6): the script, and all it imports, run from a worktree of the BASE the pull request is judged against, never from its head (INC-1697); on a pull request whose head is a `cursor/…` branch it reads ci.yml's completed runs on that branch from the Actions API, as data, and counts the commits after the reset point whose newest decisive run (`success` or `failure`) ended `failure`; FIX_PUSHES + 1 such commits (two) fail the job (rule 00, THE RED LAW (2)). The reset point is the newest commit of the head's first-parent history that adds the lane's brief, a ruling or a stop report (the stems are the push judge's `reportStems`), else the branch's first commit of its own, so a push that carries a stop report always passes. Any other event or branch prefix passes without reading git or the API; an answer, a request or a git read that fails fails the job with its reason. It runs on pull requests only, so `scripts/check-promote-needs.sh` names it in SIGNAL_ONLY (above).
- **CF-RULES-2** (scripts/conformance/rules.test.ts over `redLawFindings`; planted: part (2) weakened to two fix pushes, the law moved before step 10, rule 40's job entry without its `cursor/…`): rule 00 holds THE RED LAW's heading and five parts between step 10 and "## Stopping before the end", the CI job's sentence and the STOP list's entry; rule 40 binds class (e) to the law and lists the job. The texts are compared with white space folded, so a re-wrapped line still matches.
- **CF-RULES-3** (`reviewFormFindings`; planted: a form line without `tree <`, a rule 60 that shows no form, a rule 80 without its two sentences): every `Review:` form line in the rule files under .cursor/rules names its tree; rules 00, 60 and 80 each show the form; rule 00 step 8 and rule 80 say the report is committed alone before the push, which is what the push judge reads (INC-1513, INC-1607).
- **CF-RULES-4** (`gitSectionFindings` and `ruleCommandFindings`, judged by the hook's own `judgeCommand`; planted: an allowed `pull`, a span no table knows, a stale table line, a `--force` push written as allowed): each backticked span of rule 00 §Git's "Allowed:" sentence stands for a command the push judge passes, and each of its "Never:" sentence, with the forms that sentence names in words, for one it refuses; every backticked `git …` command in the rule files, its placeholders filled, is judged as `RULE_COMMANDS` says. A span the tables do not know fails (add it with the verdict its rule gives it), and so does a table line no rule holds any more.
- **AGL-4** (scripts/conformance/agents-lines.test.ts over `agentsLineFindings`; planted: the retired `scripts/check-caller-gates.ts`, INC-1624): every path and file name a `.cursor/rules/*.mdc` file points to exists. The path pattern reads `.cursor/…` paths too, in AGENTS.md (AGL-1) as in the rules.
- **CF-SCAN-1, CF-SCAN-2** (scripts/conformance/scan-limits.test.ts, INC-1394; planted: a walk in a test's body and one through the file's own function): a test that walks the whole tree through the kit runs under the scan's own limit, in its own call or by `vi.setConfig({ testTimeout: TREE_SCAN_MS })` in its file, never under vitest's five seconds.
- **CF-UNCALLED-1, CF-UNCALLED-2** (scripts/conformance/uncalled-writers.test.ts, INC-2006, INC-2032; planted: a writer that a test alone names): every database function that inserts, updates or deletes is named by the application, by another function or by a statement that runs it (a trigger, a policy, a schedule, a job's row), or has its line in `uncalled-writers-allowlist.txt`.
