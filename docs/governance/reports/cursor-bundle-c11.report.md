# CURSOR BUNDLE C11 — the role editor reads only live permission rows; a read whose answer has the wrong shape is a failure the screen says, on every run; the last two browser specs remove their scratch rows in hooks; the staging key is never described in a log and the Feed bench proves its key first — report

Base: 8612180db · Final commit: e21075241 · Brief: docs/governance/briefs/cursor-bundle-c11.md (sha256 8130e7cfb9440c0a498cf3545517bf9fe053e780626948b7d52467b3fa96f080)
Review: Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on b5d8fe1

CI of the base, then of this pull request: section 11. `origin/dev` moved during the turn (section 10, departure 6); I did not merge or rebase.

## 1. Done / not done, by part and step

| Step | Item | State |
| --- | --- | --- |
| 0 | the lane, the brief saved bare (sha256 equal to the carrier's), roadmap line 3 | done, `8bd3f324a` |
| 1 | the census | done, section 4 |
| 2 | item 0, the migration and RLE-1; the MIGRATION stop | done, `8f8d2b299`; stop report `bf0220304`; the operator applied it on ethio-staging and sent `continue` |
| 3 | items 1 to 4 | done, `ad0233f4c` (item 1 HPW-1/2/3 red first; item 2 CRD-1; item 3 the census and four fixes; item 4 CF-BOOL-1/2/3 and its allowlist) |
| 4 | item 5, the two specs' hooks | done, `67be9e8f6` |
| 5 | items 6 to 8 | done, `ab0ee8c49` (GSK-1, FBK-1, STK-8; docs). `.github/workflows/feed-bench.yml` is **unchanged**: the bench proves its key in its own code, so the workflow's env (the service key and the address) already carries everything the proof needs |
| 6 | the gate, check-go, the self-review, FCR-34 | done, section 5 |
| 7 | one push; the pull request | pushed once at `b5d8fe1c8`; [#160](https://github.com/tesfayekb/ethio-marketplace/pull/160) marked ready |
| 7a | CI's first run on the pushed tree: RP-7 red | fixed, `564f67099` (Departure 9) |
| 8 | this report | written while CI ran |

Commits beyond the three titles the brief names (each is declared in section 10): `bb317cd89` (two test ids made unique), `3a29a13f6` (four ceilings raised, their cause named), `b5d8fe1c8` (a comment in `wired.test.ts` names CF-BOOL-1 to 3).

## 2. Files changed

`git diff --name-only 8612180db..b5d8fe1c8` (32 files; this report is the 33rd, added by the report commit):

```
docs/features/admin-roles.md
docs/features/ci-guards.md
docs/features/e2e-harness.md
docs/features/failure-crawl.md
docs/governance/briefs/cursor-bundle-c11.md
docs/governance/reports/cursor-bundle-c11.stop-1.md
e2e/admin-roles.spec.ts
e2e/admin-translations-governance.spec.ts
e2e/global-setup.ts
e2e/helpers/failure-crawl.ts
e2e/legal-admin.spec.ts
roadmap.md
scripts/conformance/answer-shapes-allowlist.txt
scripts/conformance/answer-shapes.test.ts
scripts/conformance/e2e-scratch-removal-allowlist.txt
scripts/conformance/shared-values-allowlist.txt
scripts/conformance/wired.test.ts
scripts/e2e-migration-preflight.test.ts
scripts/e2e-migration-preflight.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
scripts/public-surface-allowlist.txt
scripts/route-budgets.mjs
src/features/auth/auth-service.test.ts
src/features/auth/auth-service.ts
src/server/ad-share.test.ts
src/server/ad-share.ts
src/server/ad-view.test.ts
src/server/ad-view.ts
src/server/jobs/name-check-catchup.test.ts
src/server/jobs/name-check-catchup.ts
src/test/failure-crawl.test.ts
supabase/migrations/20261201234700_c8e80c57-da69-4c05-b098-f60fc6e02296.sql
```

New files, proven by `git ls-files --error-unmatch` (6 of 6 tracked): `docs/governance/briefs/cursor-bundle-c11.md`, `supabase/migrations/20261201234700_c8e80c57-da69-4c05-b098-f60fc6e02296.sql`, `src/features/auth/auth-service.test.ts`, `src/server/jobs/name-check-catchup.test.ts`, `scripts/conformance/answer-shapes.test.ts`, `scripts/conformance/answer-shapes-allowlist.txt`. Outside the scope list and not in the standing allowance: `scripts/public-surface-allowlist.txt` and `scripts/route-budgets.mjs` (both mechanical edits a standing guard demands, section 10).

## 3. Behaviour contract — answer tables before → after

| Function / door | Before (at 8612180db) | After |
| --- | --- | --- |
| `admin_get_role(uuid)` (`supabase/migrations/20261201234700_…`) | every `public.permissions` row of the role's resources, any status | only rows with `p.status = 'live'`; its gate (`door_context(staff-reader, roles, view)`), refusals, return shape and grants are unchanged (CENSUS-ITEM callee-codes) |
| `hasPassword()` (`auth-service.ts:511`) | `{ ok: true, hasPassword: Boolean(data) }` for any answer | a boolean answers `{ ok: true, hasPassword: data }` as before; any other answer, `{ ok: false, errorKey: "auth.errorGeneric" }` with one `[client-error]` log line; a failed read, `failure(error)` as before; no client, `CLIENT_FAILED` as before. The settings page draws `settings.passwordStateError` for any `ok: false` |
| `countAdShare` (`ad-share.ts`) | `ok({ counted: data === true })` for any answer | a boolean answers `ok({ counted: data })`; any other answer, `readFailure(...)`: HTTP 500 `{ "error": "server error" }` with an incident, class `malformed` (tests SH-5) |
| `countAdView` (`ad-view.ts`) | `ok({ counted: data === true })` | the same (tests VW-6) |
| `runNameCheckCatchup` (`name-check-catchup.ts:68, :136`) | a lease answer that is not `true` read as `busy`; a mark answer that is not `true` counted nothing | a non-boolean lease or mark answer throws `ReaderError` (class `malformed`); the run ends as the failure it is (NCC-1/2/3) |
| the crawl's malformed probe (`e2e/helpers/failure-crawl.ts`) | the first of a page's own reads in recorded order | the first read, in code-unit key order, that no allowlist line excuses (`malformedProbe`) |
| `globalSetup`'s key line | `… present = true (length N)` | `… present = true` or `false` (`serviceKeyLine`) |
| the Feed bench | read the service key and wrote at once | proves the key through `proveKeys(env, ask, [E2E_SUPABASE_SERVICE_ROLE_KEY])` before its first read (on `--clean` too); a refusal writes `FAILED (<the preflight's line>)` to `docs/tracking/feed-bench-status.md`, prints `::error::feed-bench: <line>` and exits 1 |
| `proveKeys` / `keysOnly` (`e2e-migration-preflight.ts`) | always both keys | `only` (default: both) names the variables a caller holds; an unknown name throws `no key proof for <name>` |

Nothing else differs. The two specs' bodies are the bases' bodies minus the `try`/`finally` wrappers (`git diff -w --stat` over `e2e/legal-admin.spec.ts`: 4 insertions, 51 deletions, the two role bindings and the wrappers; over the governance spec: 47 insertions, 53 deletions — the hook, the lists, the `push` lines and the removed wrappers, plus the line breaks Prettier re-flowed after the unwrap).

## 4. Censuses

CENSUS-ITEM consumers: `rg -n "admin_get_role" src e2e scripts supabase/migrations -l` → five migrations (the last, this turn's), `scripts/public-surface-allowlist.txt`, `scripts/doors/manifest.txt`, `scripts/doors/check-doors.test.ts`, `src/integrations/supabase/types.ts`, `src/lib/door-codes.generated.ts`, `src/features/permissions/door-permissions.generated.ts` and the one caller, `src/features/admin/roles/roles-service.ts`. `hasPassword()`: `src/routes/settings.tsx:276` (`loadPasswordState`), tests `src/routes/settings-states.test.tsx`, `src/features/auth/auth-service.test.ts` (new), crawl FCR-34 (`e2e/failure-crawl-member-account.spec.ts`). `countAdShare`/`countAdView`: `src/routes/api/listings/share.ts` and `view.ts`, tests `ad-share.test.ts`, `ad-view.test.ts`. `runNameCheckCatchup`: `src/server/jobs/route.ts`, tests `name-check-catchup.test.ts` (new), `e2e/name-check-queue.spec.ts` (affected: not run here, CI's lane runs it).

CENSUS-ITEM definition: the guard's own definition (header of `scripts/conformance/answer-shapes.test.ts`): an answer (`data` or any `<name>.data`) turned into a boolean or a number by `Boolean(…)`, `Number(…)`, `!!…` or a comparison with `true`/`false`, in a function with no `typeof` check of that expression. At the base, by that definition and by the brief's grep, `rg -n "Boolean\(data\)|!!data\b|data === true|Number\(data\)|data !== true|lease\.data|mark\.data|query\.data === true" src --glob '!*.test.*'` (run on a copy of the base) answered eight places, each marked:

- `src/features/auth/auth-service.ts:511` — coerced → fixed (item 1)
- `src/server/ad-share.ts:37` — coerced → fixed
- `src/server/ad-view.ts:64` — coerced → fixed
- `src/server/jobs/name-check-catchup.ts:68` — coerced (`lease.data !== true`) → fixed (the brief did not name it; the census found it)
- `src/server/jobs/name-check-catchup.ts:136` — coerced → fixed
- `src/features/admin/nav-alerts.ts:88` — shape-checked upstream (`query.data` is the query's own `select` output, and the legal-review query's function throws on a non-boolean) → allowlisted, permanent; a screen file, never edited
- `src/routes/api/listings/identity.ts:98` — coerced, but the comparison only chooses a log line → allowlisted, permanent (DECIDE-AND-NAME below)
- `src/server/jobs/storage-purge.ts:58` — coerced (`lease.data !== true` reads a wrong shape as `busy`) → allowlisted until 2027-02-28, its own turn gives it the typed failure (file outside this bundle's scope; K2 below)

At the head the same grep answers exactly the last three. The functions' answer types were read from `src/integrations/supabase/types.ts` (`Returns: boolean | number`, 31 functions; the scratch lists are under `/tmp/ethio-scratch/cursor-bundle-c11/`: `scalar2.txt` and its kin).

CENSUS-ITEM tests: affected: `src/features/auth/auth-service.test.ts` (new), `src/server/ad-share.test.ts`, `src/server/ad-view.test.ts`, `src/server/jobs/name-check-catchup.test.ts` (new), `src/test/failure-crawl.test.ts`, `e2e/failure-crawl-member-account.spec.ts` FCR-34, `scripts/conformance/answer-shapes.test.ts` (new), `scripts/conformance/wired.test.ts`, `scripts/conformance/lanes.test.ts`, `scripts/conformance/e2e-scratch-removal.test.ts`, `scripts/e2e-migration-preflight.test.ts`, `scripts/feed-bench.test.ts`, `e2e/admin-roles.spec.ts`. Not affected: `scripts/conformance/failure-crawl.test.ts` (its census reads the allowlist and pages, not the probe), `src/routes/settings-states.test.tsx` (it forces a failed read; the wrong shape reaches the same `ok: false` branch).

CENSUS-ITEM lists: `scripts/conformance/wired.test.ts` — one line added (CF-BOOL-2); `scripts/conformance/shared-values-allowlist.txt` — one line added (`::afterEach::languages`); `scripts/conformance/e2e-scratch-removal-allowlist.txt` — the two files' lines removed; `scripts/e2e-select.ts` — a new spec is not expected and none was added: not affected. Exact-list assertions that name a moved key: `rg -n "TR-31|afterEach::languages" scripts` answered only the allowlist and the census that reads it (`lanes.test.ts` CF-LANES-4, passing).

CENSUS-ITEM old-file-readers: `rg -n "SERVICE_ROLE_KEY present" src/ e2e/ scripts/ .github/ docs/` answers `e2e/global-setup.ts:447` (the new line), `scripts/e2e-migration-preflight.test.ts` (GSK-1), `scripts/fixtures/e2e-ssr-census/job.log.txt:376` (a captured log that still reads `(length 41)`: a fixture is captured output, never edited; its reader, the SSR census, reads `[ssr-error]` lines only: not affected), and two older reports (`housekeeping-2.report.md:477`, `cursor-bundle-c10.report.md:201`; records). No reader parses the old line: nothing reads the new line. The bench's first lines (`::error::feed-bench: …`, `staging gate: …`): read by nothing but the run's log and `feed-bench-status.md`.

CENSUS-ITEM second-readers: `rg -l "feed-bench-status|feed-bench" scripts .github` answers `.github/workflows/feed-bench.yml` (its "Publish the status to ci-evidence" step publishes `docs/tracking/feed-bench-status.md` as written, or writes a `FAILED (the script wrote no status file)` stand-in when there is none), `scripts/feed-bench-market.ts`, `scripts/conformance/ci-deadlines.test.ts`, `non-null-allowlist.txt` and `vendor-seams-allowlist.txt` (unchanged counts: this turn adds no `!`). A refused key now reaches `feed-bench-status.md` as written: `- Verdict: FAILED (STAGING KEY REFUSED: E2E_SUPABASE_SERVICE_ROLE_KEY — ethio-staging answered 401 (Invalid API key); replace the copy this run holds with a live key)` (`renderStatus` copies the first 200 characters of the error, and the line is 150); FBK-1 asserts it. The e2e failure reporter (`scripts/e2e-failure-report.ts`) reads the E2E job's logs, not the bench's: not affected.

CENSUS-ITEM chunk-graph: on the final tree, `scripts/check-bundle-size.mjs`'s own closure (a scratch script, `/tmp/ethio-scratch/cursor-bundle-c11/pages.mjs`, over `readRouteManifest`, `routePreloads` and `staticClosure`) lists the pages whose first download holds the `auth-service` chunk: `/auth`, `/auth_/reset` and `/settings`. No other page of the 54 carries it; `src/features/auth/auth-service.ts` is on the first paint of one public page family (the sign-in pages), as at the base, and on no other.

CENSUS-ITEM environments: the crawl runs on CI's lanes, locally and in the nightly through the same `crawlOne`, so the fixed order holds in each (FCR-34 passed locally on mobile-360: section 5). The bench runs on its schedule and by dispatch, both through `main()`; the proof reads `E2E_SUPABASE_URL` and the service key, both set by the workflow. The setup with the key set prints `present = true`; unset, `false` (GSK-1 asserts both, and `undefined`).

CENSUS-ITEM mechanisms: `ReaderError` (`class: "malformed"`) for the readers that throw (ad-share/ad-view through `readFailure`, the catch-up directly); the sign-in service's `{ ok: false, errorKey }` for `hasPassword`; the preflight's `proveKeys` (one more optional parameter, no second proof); `kit.ts`'s `readPlacedAllowlist`, `visitTs`, `walkFiles` for the guard.

CENSUS-ITEM first-download: see section 5, "First download".

CENSUS-ITEM premises: the brief's premises held (the body's md5 and the line numbers read at the base). One detail the census adds: item 3's list of "four functions" is five places in four files, plus the lease check at `name-check-catchup.ts:68` that the brief's grep does not match (`!== true`).

CENSUS-ITEM callee-codes: `admin_get_role` calls `door_context` only; its refusals and answers are unchanged — the migration adds one predicate (`AND p.status = 'live'`) inside the body and nothing else (its new md5 `cca0aacb9d5d945320205f80e8db63bf` is the fragment's).

CENSUS-ITEM whole-app-calls: none new.

CENSUS-ITEM gate-reach: the role editor's matrix for each viewer, before and after: the same rows minus the planned ones (RLE-1 proves a live row drawn and each planned row absent; the planned set read through the service client, asserted non-empty).

CENSUS-ITEM user-cases: the role editor's matrix: live row (RLE-1, `role-permission-listings:view` visible), reserved row (existing role-detail tests, unchanged; RP-7, which expected three registered permissions as rows, did not survive the migration: Departure 9), planned row (RLE-1, count 0 for both testids); the settings page's sign-in methods block: a password and no password (HPW-2), a failed read (HPW-3; FCR-34), a wrong-shaped read (HPW-1; FCR-34's malformed probe).

CENSUS-ITEM permission-owner: `admin_get_role` keeps `roles:view`; no door or table is added or regated.

CENSUS-ITEM findings: section 13.

CENSUS-ITEM queued: `rg "INC-1383|INC-1367|length N|feed-bench" docs/governance/briefs docs/governance/reports roadmap.md` — INC-1383 (items 1 to 4: built here), INC-1367 (item 5: built for the two files; the three attributes specs stay on the allowlist, K2), the C10 report's §13 findings 3 and 4 (items 6 and 7: built here), the degraded mode's causes (item 8: built here).

DECIDE-AND-NAME (each, with its reason):

1. The crawl's order (item 2): the keys' plain code-unit order (`<` / `>` on the strings), not `localeCompare`: no locale dependence, the same on every machine; `malformedProbe` sorts a copy and takes the first read no allowlist line excuses. On FCR-34 that is `api /api/feed`, and CRD-1 runs all 24 permutations of four reads to prove the pick does not move.
2. `nav-alerts.ts:88`: kept in the allowlist, permanent: its `query.data` is the output of a query's own `select`, read with a strict `=== true`; the file is a screen file and never edited here.
3. `identity.ts:98`: kept, permanent: the comparison only chooses a log line; the route's answer does not depend on it, and the unchecked name is marked by the catch-up. A wrong shape there is logged as the failure it is.
4. `storage-purge.ts:58`: kept, until 2027-02-28: a non-boolean lease answer reads as `busy`, so the run does nothing and the next run asks again; it is the catch-up's identical check, which this turn fixes, but the file is outside the bundle's scope.
5. `ad-share.ts` and `ad-view.ts` answer a failed shape as `readFailure` (500 with an incident), not as `ok({ counted: false })`: `false` is a real answer of the door ("not counted"), so a wrong shape must not look like it.
6. The bench's key proof (item 7): a parameter of the existing proof (`only`), not the publishable key added to the bench's environment: the bench would then fail on a copy it never uses and need a secret in its workflow. The bench imports `proveKeys` and calls it for its one variable; the preflight's CLI is unchanged (`--keys` proves both).
7. `main(statusPath, askKey)` of the bench is now exported, with the status path and the asker injectable, so FBK-1 can run the whole `main` against a temporary path and a captured answer; the defaults are the previous constants.
8. Item 5, the moved removals: the governance spec's hook holds five lists named by the shape of removal (`revisedKeys`, `companionKeys`, `ghostKeys`, `fenceSeeds`, `scratchLanguages`), each filled before the test's first write; TR-22's `publishFence(false)` (a restore) and TR-20's roster restore stay in their `finally`. The legal spec's removals were already registered in its `kinds`/`roles` sets and its existing hook; its `try`/`finally` wrappers (LGA-2, 3, 5, 6, 7, 8, 21) were the duplicate, and are gone. The hook sets its own 60 s timeout, as the legal spec's does.
9. `shared-values-allowlist.txt`: TR-31 still creates its scratch language inside the test, so `::TR-31::languages` stays; the deletion in the hook adds `::afterEach::languages` (reason and `INC-1136` as the form). The brief's `::TR-20m::` and `::LGA-22::` keys did not change: their writes are not removals and did not move.

## 5. Tests

Ids added: RLE-1 (`e2e/admin-roles.spec.ts`); HPW-1, HPW-2, HPW-3 (`src/features/auth/auth-service.test.ts`); SH-5, VW-6; NCC-1, NCC-2, NCC-3 (`src/server/jobs/name-check-catchup.test.ts`); CRD-1, CRD-2 (`src/test/failure-crawl.test.ts`); CF-BOOL-1, CF-BOOL-2, CF-BOOL-3 (`scripts/conformance/answer-shapes.test.ts`); GSK-1 and STK-8 (`scripts/e2e-migration-preflight.test.ts`); FBK-1 (`scripts/feed-bench.test.ts`). Each was grep-checked free; the repository's own law TI-1 caught two I had used twice (CRD-1, CF-BOOL-1) and they were renamed in `bb317cd89` — the brief's "CF-BOOL-1 … fails on a planted … passes the base once item 3 is done" is CF-BOOL-1 (the real tree) with the planted case as CF-BOOL-3. No id was changed or re-pointed; the two specs' ids are unchanged.

Red first:
- HPW-1 against the base `hasPassword`: 7 of its cases failed (`[]`, `[true]`, `null`, `undefined`, `"true"`, `1`, `{has_password:true}` each answered `{ ok: true, … }`); never committed red, shown on the base body before the fix.
- CF-BOOL-1's planted case (CF-BOOL-3) names each coercion planted and passes a shape check, a boolean read and a non-answer; CF-BOOL-2 fails on a planted stale, expired and no-match line (a temporary tree).
- FBK-1 fails if the bench reaches the network after a refused key: the global `fetch` is replaced by one that throws.

Unit totals (final tree, run in this turn): `bunx vitest run scripts/conformance src/features/auth --maxWorkers=2`: 149 files, 771 tests passed. `bunx vitest run scripts --maxWorkers=2` (run again after the last ceilings commit): 181 files, 1045 tests passed, 1 skipped. `bun run lint` clean; `bun run typecheck` clean.

`bun run checks` (final code tree minus the ceilings and the comment commits, which `scripts` and `check-bundle-size.mjs` were run over afterwards):

- fast line: `checks (fast): 27 PASS · 0 FAIL · 738s — laws-first, scope, build-and-check, component-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`
- last line: `checks: 39 PASS · 0 FAIL · 26 NOT RUN · 809s`
- NOT RUN, each with its reason in the output: `scope` (the Actions API's artifacts; CF-DOCS-1…10 are its local proof), `build-and-check › Workflow lint (actionlint, pinned)` and `secrets-scan` (pinned linux/x64 binaries, this machine is darwin/arm64), every `Install dependencies` (the sandbox's are installed), `dependency-audit` (the advisory service is not reachable), `e2e-preflight` (needs the staging credentials, which the script never holds), `e2e › …` (the browser lanes' artifacts), `promote` (only CI promotes), `semgrep › Upload SARIF` and its warning. Workflow lint is NOT RUN locally and the workflow is unchanged.
- an earlier run of this lane's gate, at the migration's stop, failed three jobs on deadlines only (4,226 s) because the `db:proof` stack was still up; stopped with `bun run db:proof --stop`, then 0 FAIL (stop report 1).

`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c11.md --at 8bd3f324a6d74e17df072200137da557192ff815`: `[check-go] no finding`.

`bun run db:proof --fresh` on the migration's tree: `db:proof PASS (production-shaped) — applied 589/589, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (125 write doors), CLI 2.120.0, cold, 61 s` (the migration is unchanged since).

E2E (local, ethio-staging after the operator's apply, 0 retries; both projects; `[ssr-error]` lines in each log: 0):
- `bun run e2e:local -- e2e/admin-translations-governance.spec.ts --retries=0` (whole, both projects): `Running 24 tests using 2 workers` … `4 skipped` · `20 passed (6.3m)` (the four skips are single-project tests, each by its own project-name skip: TR-20, TR-30 and TR-45 are skipped on mobile-360, TR-20m on desktop-1280; no failure)
- `bun run e2e:local -- e2e/legal-admin.spec.ts --retries=0` (whole, both projects): `48 passed (3.2m)`
- `bun run e2e:local -- e2e/admin-roles.spec.ts --grep "RLE-1" --retries=0`: `2 passed (16.8s)` (desktop-1280 and mobile-360), now that staging holds the mark
- `bun run e2e:local -- e2e/failure-crawl-member-account.spec.ts --grep "FCR-34" --retries=0`: `1 skipped` · `1 passed (27.2s)` (mobile-360 passed; the crawl runs once, in a phone's project: `e2e/helpers/failure-crawl-tests.ts:28` skips the desktop one)

Ruling 2 (`e21075241`): `bunx vitest run scripts/conformance/failure-crawl.test.ts src/test/failure-crawl.test.ts`: `Test Files  2 passed (2)`, `Tests  19 passed (19)`. The nine specs that import the crawl helper, run whole, both projects, 0 retries, one command (`bun run e2e:local -- e2e/failure-crawl-admin-catalog.spec.ts … e2e/failure-crawl-public.spec.ts`): `Running 124 tests using 2 workers` … `62 skipped` · `62 passed (21.2m)`, exit 0. The crawl runs once, in the phone project (`e2e/helpers/failure-crawl-tests.ts:28` skips the desktop one), so each spec's passed count is its mobile-360 count and its skipped count equals it; counted from the run's own lines, per spec (passed on mobile-360 / skipped on desktop-1280): `failure-crawl-admin-catalog` 9 / 9; `failure-crawl-admin-content` 4 / 4; `failure-crawl-admin-legal` 3 / 3; `failure-crawl-admin-people` 7 / 7; `failure-crawl-admin-system` 5 / 5; `failure-crawl-member-account` 8 / 8; `failure-crawl-member-listings` 5 / 5; `failure-crawl-member-public` 7 / 7; `failure-crawl-public` 14 / 14 (62 and 62). No failure; `[ssr-error]` lines in the log: 0. No further page failed on a silent wrong-shaped answer, so no line beyond the seven was added.

CI is the full proof for every other test and the repeat lane (DEC-283).

J-audit (the two specs and the helper changed): J3 is the law this turn serves (removal in a hook, which a body timeout does not skip); no `.first()`, no `waitForTimeout`, no `test.only`, no loosened assertion and no raised timeout was added: `git diff 8612180db..b5d8fe1c8 -- '*.ts' | rg "^\+" | rg "\.first\(\)|waitForTimeout|\.only\(|@ts-ignore|@ts-expect|as unknown as|: any"` answered nothing; the one `setTimeout` added is the hook's own 60 s, which the legal spec's hook already carries.

First download. Local builds, base copy at `/tmp/ethio-scratch/cursor-bundle-c11/base` (a `git archive` of 8612180db, built with `bun run build`) against the final tree; gzipped bytes by the check's own closure, all 54 pages:

- entry JS 210.1 KiB / 211, CSS 22.2 KiB / 24 at both; `index.js` 133,089 → 133,087 B (−2), `shared-shell.js` 32,440 → 32,441 B (+1).
- the named cause: `auth-service.js` 3,325 → 3,375 B (**+50 B**): `hasPassword`'s shape check and its log line (`src/features/auth/auth-service.ts`). Pages that hold that chunk: `/auth` +75 B, `/auth_/reset` +67 B, `/settings` +76 B.
- every other page grew by 8 to 42 B: renamed chunk addresses (the chunk's address changed, so the chunks that name it differ by a few bytes each; no other chunk changed in content). Largest: `/admin/listings_/$listingId_/edit` +42 B, `/my-listings_/$listingId` +42 B. None is over its ceiling.
- four pages the growth left inside DEC-296's 0.3 KiB NEAR band, raised in the ceilings commit `3a29a13f6` by `ceilingForLocal(size)`, the cause written on each line: `/admin/legal` 299 → 300 (298.612 KiB, +15 B), `/admin/roles_/$roleId` 289 → 290 (288.664, +18 B), `/admin/translations_/$lang` 326 → 327 (325.674, +18 B), `/admin/users_/$userId` 307 → 308 (306.621, +22 B). After them `node scripts/check-bundle-size.mjs` prints `Bundle budget OK.` (before them it failed the NEAR band on exactly these four; the base copy failed it on two of them, `/admin/roles_/$roleId` and `/admin/translations_/$lang`, so those two were already inside the band at the base).
- the per-page table of both trees: `/tmp/ethio-scratch/cursor-bundle-c11/pages-base.tsv`, `pages-head.tsv`.

## 6. K2 — siblings that bypass the mechanism

Greps run: the census greps of section 4; `rg -n "finally" e2e/*.spec.ts -l` against the scratch-removal census; `rg -n "SERVICE_ROLE_KEY" scripts .github e2e -l`; `rg -n "\.length" e2e/global-setup.ts`.

- `src/server/jobs/storage-purge.ts:58` — `lease.data !== true` reads a wrong shape as `busy`; allowlisted until 2027-02-28; its own turn (file outside scope).
- `src/routes/api/listings/identity.ts:98` — `data !== true` chooses a log line only; allowlisted, permanent.
- `src/features/admin/nav-alerts.ts:88` — a screen file, strict `=== true` over a query's own output; allowlisted, permanent.
- `e2e/admin-attributes-editor.spec.ts` (17 blocks), `e2e/admin-attributes-import.spec.ts` (18), `e2e/admin-attributes-library.spec.ts` (18) — scratch removal still in a test's `finally`; the allowlist's counts stand (INC-1367), left because they are not the two files this brief names.
- `scripts/fixtures/e2e-ssr-census/job.log.txt:376` — a captured log that still holds `present = true (length 41)`; a fixture is captured output.
- `scripts/feed-bench.ts` — `main`'s two other status writes (the gate's SKIPPED and the final status) still write `STATUS_PATH` directly; only the new write goes through the `statusPath` parameter (a MINOR of the review).

## 7. Allowlists and guards

| File | Before → after | Lines |
| --- | --- | --- |
| `scripts/conformance/answer-shapes-allowlist.txt` (new) | 0 → 3 | nav-alerts (permanent), identity.ts (permanent), storage-purge.ts (until 2027-02-28); each with its reason |
| `scripts/conformance/failure-crawl-allowlist.txt` (ruling 2) | 59 → 66 `read` lines | seven `(malformed)` lines, each `until INC-1436`, each beside its page's other `read` lines, each reason naming the reader's file and lines at this head: `read /my-listings/$listingId api /api/locations/:country (malformed)`, `read /my-listings/$listingId/edit api /api/locations/:country (malformed)`, `read /admin/listings/$listingId api /api/locations/:country (malformed)`, `read /admin/listings/$listingId/edit api /api/locations/:country (malformed)` (`location-data.ts:196-206`, `listing-detail.tsx:318-331`); `read /admin/ auth user (malformed)` (`session-level.ts:113-149`, `staff-factor.ts:22`); `read /admin/translations api /api/translate (malformed)` (`translations-service.ts:688-693`, `language-picker.tsx:30`); `read /admin/users/$userId rpc admin_get_translator_scope (malformed)` (`translator-card.tsx:49-58`) |
| `scripts/conformance/shared-values-allowlist.txt` | 7 → 8 | `e2e/admin-translations-governance.spec.ts::afterEach::languages \| removes the scratch language TR-31 made, in a hook; never public \| INC-1136` |
| `scripts/conformance/e2e-scratch-removal-allowlist.txt` | 5 → 3 | the governance spec's (`#6`) and legal-admin's (`#7`) lines removed |
| `scripts/public-surface-allowlist.txt` | 253 → 254 | `admin_get_role \| authenticated \| restated grant (not a new surface); …` (a departure, section 10) |
| `scripts/route-budgets.mjs` | four ceilings raised | section 5, First download |

Guard self-tests run: CF-BOOL-1/2/3 (the planted case, and the stale, expired and no-match allowlist lines on a temporary tree); `wired.test.ts` names `answer-shapes.test.ts`; `lanes.test.ts` CF-LANES-4 and `e2e-scratch-removal.test.ts` CF-E2E-FINALLY-1/2 pass on the final tree; the preflight's `--self-test` cases are unchanged and the preflight unit tests pass (9).

## 8. Strings

None. FLAG `no-new-string`: no `t(` key was added or changed; `hasPassword`'s failure key is the existing `auth.errorGeneric`, and the settings page draws its existing `settings.passwordStateError`. `bun run checks`' i18n-usage-map and string-scan jobs: PASS (the usage maps need no regeneration).

## 9. Migrations

`supabase/migrations/20261201234700_c8e80c57-da69-4c05-b098-f60fc6e02296.sql` — sha256 `a373a7dd2dc6d8645a95055013462d3e9347749ee08ed5781fb348b53bb9b0d1`, mark `20261202010000`; apply pairing line: `apply c8e80c57-da69-4c05-b098-f60fc6e02296 → expect mark 20261202010000` (applied by the operator on ethio-staging; RLE-1 then ran green against it). `bun run db:proof`'s last line from the final tree (`--fresh`): `db:proof PASS (production-shaped) — applied 589/589, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (125 write doors), CLI 2.120.0, cold, 61 s`.

## 10. Departures

1. `scripts/public-surface-allowlist.txt`, one line: the public-surface guard refused the new migration without it (a restated grant for `admin_get_role`); a mechanical edit a standing guard demands (named in the brief's SCOPE sentence).
2. `scripts/route-budgets.mjs`, four ceilings raised in the ceilings commit `3a29a13f6`, the cause written on each line (section 5): the brief's "no unexplained growth" is met by +50 B in `auth-service.js` and renamed chunk addresses; DEC-296's form raised the four pages the growth left inside the band.
3. `bb317cd89` (two test ids made unique): the STEP 3 commit `ad0233f4c` broke the repository's own law TI-1 (CRD-1 and CF-BOOL-1 used twice); I ran the whole `scripts` laws only after STEP 5, so `ad0233f4c` was red on that law. Fixed at its root by renaming the second uses (CRD-2, CF-BOOL-3) with the docs that name them. A commit is never red: this one was, until the next commit.
4. `b5d8fe1c8`: `wired.test.ts`'s comment named CF-BOOL-1…2; it now names 1…3.
5. `main(statusPath, askKey)` of `scripts/feed-bench.ts` is exported with two optional parameters (DECIDE-AND-NAME 7) so FBK-1 can run the whole `main`; the other two status writes were not moved to the parameter (a refactor outside the brief).
6. `origin/dev` moved during the turn: at the base 8612180db, now `6d28e0bc7` (pull request #161 from `lovable/next`, 36 files, none of them mine to edit except one): `git diff --name-only 8612180db..origin/dev` ∩ this branch's files = `scripts/route-budgets.mjs` — dev raised `/admin/roles_/$roleId` from 289 to 290 (Lovable PL2), and my ceilings commit raises the same page's line to 290 as well, with my cause. Both say 290; the lines' comments differ, so the merge will conflict on that one line. I did not merge or rebase (rule 00 §Git); the supervisor rules (the re-land form, or the operator resolves the line). The other 35 files are Lovable's screens and tests (admin pages, `use-name-checks.ts`, locales); none is in this brief's scope.
7. The brief names the commit titles of STEPs 3, 4 and 5; STEP 2's was `cursor-bundle-c11: the role editor reads only live permission rows` as the brief says. STEP 3's title is as named.
8. `.github/workflows/feed-bench.yml` and `actionlint`: unchanged and NOT RUN locally (a pinned linux binary).
9. `564f67099` (RP-7), a miss of my census: CI's first run on the pushed tree failed RP-7 (`e2e/admin-roles.spec.ts`, shard 7, both projects, and the repeat lane) because it expected `profiles:create`, `profiles:delete` and `impersonation:use` as rows, and two of the three are planned, so item 0 removes them. My census (section 4) had said the role editor's existing tests were unaffected and I had run RLE-1 only. The test now reads each of the three statuses through the service client (the helper `slugsByStatus`, shared with RLE-1) and expects a live one as a row and a planned one as no row; it asserts `impersonation:use` is live and keeps its `data-granted="false"`. Its title and `docs/features/admin-roles.md`'s line say so. Run by id before the push: `bun run e2e:local -- e2e/admin-roles.spec.ts --grep "RP-7|RLE-1" --retries=0`: `4 passed (27.5s)`; typecheck and lint clean; `bunx vitest run scripts --maxWorkers=2`: 181 files, 1045 tests passed, 1 skipped; `bunx vitest run src/features/admin/roles`: 35 passed. Every other `role-permission-*` reader in `e2e/` and `src/` (rg census) names a live or reserved permission and passed in CI's run.

10. Ruling 1: option (a); the operator kept dev's `/admin/roles_/$roleId` line (290, PL2's note) on GitHub; my note for that page is not in the merged file, because the supervisor's build of the merge measured 288.692 KiB, PL2's own value (`docs/governance/briefs/cursor-bundle-c11-ruling-1.md`, sha256 `078fab2da232447a848e26ca7de5de21aa89c0a10992ae80d7308d1f34c4c820`, equal to the carrier's).
11. Ruling 2: seven `(malformed)` lines until INC-1436 in `scripts/conformance/failure-crawl-allowlist.txt` (section 7); no spec file and no source file changed; no further line was needed.

Every STOP and ruling in the turn: one MIGRATION stop (stop report 1, `bf0220304`), answered by the operator's apply and `continue`; one stop for the merge conflict (stop report 2, `e9a05c4cf`: GitHub starts no run on a conflicting pull request), answered by ruling 1.

## 11. CI

Base: `ci-status.md` read at the start of the turn (before the base 8612180db was the newest completed run): commit `015a442`, FAILURE — the dependency audit alone ("High or critical vulnerabilities reported by 'bun audit'"), the class INC-1434 closed in the base's own commit `f87d4996b` (the `ws` patch). The base's own run was not yet the newest completed. A red that belongs to an earlier turn: none to fix here (the audit's class is closed in the base).

dev's newest completed run now (read with `git show origin/ci-evidence:docs/tracking/ci-status.md`, after `git fetch origin dev main ci-evidence`): commit `6d28e0bc7bc1b369696a3e72e95d9d6083bcff19`, **SUCCESS**, completed 2026-12-02T02:32:39Z, run 46794664233, lanes skipped (the code tree was proven by run 46791239191); `git rev-parse origin/dev` = `6d28e0bc7…`, so the two-step check agrees.

This pull request ([#160](https://github.com/tesfayekb/ethio-marketplace/pull/160)): the one run that completed (46797235223, the tree of `b5d8fe1c8`) had six gating failures, all `admin-roles.spec.ts › U2 roles console › RP-7`, fixed at `564f67099` (departure 9). The pull request conflicted with `dev` on one line, so GitHub started no run for `564f67099`; the operator merged `dev` into it (merge commit `b6f225e4d`, ruling 1) and run 46804438638 judged that commit: seven gating failures, all in the failure crawl (FCR-41, FCR-42, FCR-61, FCR-70, FCR-72, FCR-73, FCR-77), each a `(malformed)` read that failed and the screen said nothing, and the webkit lane died installing its system libraries (class INFRA, no code finding). Ruling 2 answers the seven with allowlist lines (`e21075241`). This landing's run has not completed. I did not comment on the pull request.

## 12. Limits

- `bun run checks`: 26 NOT RUN, each named in section 5 (the GitHub-only steps, the pinned linux binaries — so actionlint and gitleaks did not run locally —, the staging preflight, the advisory service, the browser lanes).
- No changed spec ran whole except the two this brief names (the governance and legal-admin specs, both projects) and the specs run by id (RLE-1, FCR-34); CI's lanes and its repeat lane prove the rest.
- The first-download numbers are from local builds (a local build reads about 0.1 KiB under CI): the four ceilings are `ceilingForLocal` values; CI's `bundle-budget` job judges them.
- The failure crawl's full run (every page) was not run locally; the brief's OPEN question — whether another page's read meets the same probe and fails once the order is fixed — is answered only by CI's first full crawl.
- FBK-1 proves the bench's order with an injected asker and a throwing `fetch`; the bench against a really refused key on ethio-staging was not run (no refused key exists to send, and the bench writes rows when it holds a good one).
- The `.cursor/rules` self-review is mine; the supervisor's fresh clone is the independent one.

## 13. Findings

1. `src/server/jobs/storage-purge.ts:58` and `src/routes/api/listings/identity.ts:98` — the class's two places that stay on the allowlist (K2); the first reads a wrong lease answer as `busy` without naming it. Raised for the owner of those files; its allowlist line expires 2027-02-28.
2. `scripts/fixtures/e2e-ssr-census/job.log.txt:376` still prints a key's length (`length 41`) — a captured log, never edited, but a public file; the next capture will not carry it. MINOR.
3. `e2e/admin-attributes-editor.spec.ts`, `admin-attributes-import.spec.ts`, `admin-attributes-library.spec.ts` — 53 blocks of scratch removal still in a test's `finally` (the allowlist's counts 17, 18, 18); INC-1367's remaining files.
4. The local bundle check judges the base itself as inside the NEAR band for `/admin/roles_/$roleId` and `/admin/translations_/$lang` (the base copy printed both). CI's verdict at the base was green, so the local allowance (+0.1 KiB) is more strict than CI's measure on those two pages; every lane that raises a ceiling meets this. Raised, not fixed (the rule moves only by a DEC).
5. `src/features/auth/auth-service.ts:511`: the wrong-shape failure answers a literal `"auth.errorGeneric"` key, the value of `AUTH_REFUSALS.generic` (`auth-error-key.ts:94`), not through `failure()`, which needs an error object; a typed constant exported by `auth-error-key.ts` would remove the literal. MINOR (the review's third).
6. Rule 00 says "the first push is a stop's or the final one" and "run the laws whenever a part touched a test": I ran the whole `scripts` laws only at STEP 5, which is why `ad0233f4c` was red on TI-1 (departure 3). A reminder, not a rule fault.

## 14. Records

DEC — the Feed bench proves the key it holds before its first read, through the preflight's one key proof (`proveKeys` with the variables it holds); the publishable key is not added to the bench's environment; a refused key ends the run on the preflight's line, written to `feed-bench-status.md` as `FAILED (<line>)`.

DEC — a database answer reaches a screen, a route or a job only through its shape check: a wrong shape is a typed failure (`ReaderError` class `malformed` for the readers that throw; the sign-in service's `{ ok: false }` for `hasPassword`); the guard is `scripts/conformance/answer-shapes.test.ts` with its allowlist; the crawl's malformed probe goes to the first read in code-unit key order that no allowlist line excuses.

INC — `hasPassword()` answered `Boolean(data)` for any answer, and the failure crawl sent its one malformed answer to the first read in the order a run recorded them: FCR-34 failed on some runs only; closed here (shape check and fixed order); the class's remaining places are on `answer-shapes-allowlist.txt` (`storage-purge.ts`, `identity.ts`, `nav-alerts.ts`).

INC — `admin_get_role` returned planned permission rows, drawn in the role editor as reserved ones; closed here by the migration (`AND p.status = 'live'`).

INC — the setup printed the service key's length; closed (`serviceKeyLine`); one captured log (`scripts/fixtures/e2e-ssr-census/job.log.txt:376`) still shows it.

register row — Answer shapes | a database answer coerced to a boolean or a number has a shape check or an allowlist line | `scripts/conformance/answer-shapes.test.ts`, `scripts/conformance/answer-shapes-allowlist.txt` | CF-BOOL-1 to 3 | docs/features/ci-guards.md

register row — Staging key proof, callers | `proveKeys(env, ask, only)`; the preflight, the nightly and the Feed bench | `scripts/e2e-migration-preflight.ts`, `scripts/feed-bench.ts` | STK-8, FBK-1 | docs/features/ci-guards.md

changelog — cursor bundle C11: `admin_get_role` answers only live permission rows; a wrong-shaped `has_password`, share-count, view-count, lease or name-mark answer is a failure the screen or the route says, never a value; the failure crawl's malformed probe is the same read on every run; the governance and legal-admin specs remove their scratch rows in hooks; the setup prints no key length; the Feed bench proves its key before its first read.

roadmap — tick the C11 line (wrong-shaped answers, the last two specs' hooks, the bench's key); the three attributes specs stay on INC-1367's list.

INC-1436 (the supervisor's record) — seven page reads say nothing when their answer has the wrong shape, found when the crawl's probe moved to a fixed order (C11 item 2): the market's place tree on four ad pages, the admin shell's user read on /admin/, the translations console's machine-translation read, the user page's translator scope; recorded as allowlist lines until fixed (read: e2e/helpers/failure-crawl.ts:370; e2e/helpers/failure-crawl-judge.ts:193).

slip — none.
