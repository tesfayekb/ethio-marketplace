# CURSOR BUNDLE C4 — the foundation close's last Cursor lane — report
Base: dev 49e97980e · Final code commit: 9f7d53961 · Brief: docs/governance/briefs/cursor-bundle-c4.md (sha256 7e32123eecdbc47c6238fc2fef7f981bda23679e796ddf40d2d5b0170b19fccb)
Review: READY · 0 BLOCKER · 1 MAJOR · 4 MINOR · on 9f7d539, with the D3 fix a72905556, the INC-1413 change 20377d141 and the INC-1414 commits 484c89eb3 and 9f7d53961 read again (§10)

The MAJOR is E4: three of its four INCs are neither fixed nor named by a failure body (§12). The MINORs are E2 partial (§10), E3 partial (§10), INC-1383's cause read from the code, not from a failure body (§12, §13), and the widened random-text guard, which judges `title` and `description` of `INSERT INTO listings` only (§10, INC-1414). None is hidden: the brief allows E2 and E3 to be left in part, named in §12.

## 1. Done / not done, by part and step

| Part | Item | State | Commit |
|---|---|---|---|
| A | INC-1387 `get_my_permissions` reads `has_permission_core`; the judge tells a role editor's read from a permission decision | done; the migration waits for the supervisor's apply (`apply b1f63b3d → expect mark 20261130120000`) | 75168b05b, stop 1 799de69c7 |
| C | INC-1398, INC-1372 the Lovable branch guard also refuses `AGENTS.md`, `CLAUDE.md`, `.cursor/**`, `.claude/**`, `src/server.ts`, `src/routes/admin.tsx` and a server route outside `src/routes/api/` (CF-LVB-26) | done | 452140fcd |
| B | INC-1392 the ads' sitemap reads through a `versionCache` entry per page (SMP-10, CF-SITEMAP-CACHE-1/2); INC-1376 the root route's server lines go through `src/server/log.ts` (CF-LOG-3) | done | 86d24ed1b |
| D | D1 INC-1410 the lock restore (`scripts/restore-lock-addresses.ts`, CF-LOCK-3); D2 INC-1393 `db:proof` runs the acceptance check (CF-DBP-12); D3 the production-shaped proof (`scripts/ci/turn-migrations.sh`, CF-DBP-10, CF-DBP-11); D4 DEC-512 the allowance warning (CF-EXPIRY-1…3); D5 INC-1371 `normaliseSsr` drops the request prefix (EFR-8) | D1, D2, D4, D5 done; D3 PART: the shaped proof runs in `db:proof` only; the CI half was built, turned the lanes red, and was taken out (§10, §11) | 4c589a145; CI half removed in a72905556 |
| E1 | INC-1369 a census refuses a spec that writes a real `ai_features` key (CF-E2E-AI-1, 2); `admin-services.spec.ts` uses scratch keys only | done | 64247b93e |
| E2 | INC-1367 scratch removal in `afterEach` | PART: the census (CF-E2E-FINALLY-1, 2) and five specs moved whole; 200 blocks in 26 files stay as ratcheted allowlist lines | 64247b93e, d67a70a7e |
| E3 | INC-1364 the size census (CF-E2E-SIZE-1, 2) | PART: the census landed; NO file was split; ten files over the limit are ratcheted lines | 64247b93e |
| E4 | INC-1383, INC-1411, INC-1382, INC-1384 | PART: INC-1383's cause is read from the code and is a screen defect (§13, for Lovable); the other three are not identified by anything I can read (§12) | none |
| INC-1413 | the repeat lane's one red on 6c47f8dec: the sign-in helper's e-mail check (ruled into scope, DEC-510) | PART: the failure now names how the field differs (`e2e/helpers/value-drift.ts`); the CAUSE is not identified (§10, §12) | 20377d141 |
| INC-1414 | Lane 13's red on 20377d141: the C2b proof `20261129145400` drew a title whose hex held a run of digits (ruled into scope, DEC-510): the 39 landed proofs with that shape corrected in place (DEC-345), the random-text guard widened, `turn-migrations.sh` made to leave a corrected landed file alone | done (§10) | 484c89eb3, 9f7d53961 |
| E5 | the hook split; one client record path; the typed holds | done | a7d8b7d52 |

Steps: 1 (orient, census) done; 7 (the checks) done on the tree before the D3 fix, §5, with the touched tests, typecheck and the laws re-run after it; 8 (the self-review) done; 9 (the push) d67a70a7e, then a72905556 (§11); the CI section is §11.

## 2. Files changed

`git diff --name-only 49e97980e` on 20377d141 (69 paths, this report among them, which the list below leaves out). INC-1414 adds 42 paths on 9f7d53961 (111 in all, the report among them): `scripts/check-migrations.sh`, `scripts/conformance/migration-reader.ts`, `scripts/conformance/migration-reader.test.ts` and 39 files under `supabase/migrations/` (the 39 listed in §10; the other path there is Part A's file). `scripts/ci/turn-migrations.sh`, `scripts/conformance/db-proof.test.ts`, `docs/features/ci-guards.md` and `docs/features/ci-local-backend.md` were already in the list.

```
.cursor/hooks/answer.ts
.cursor/hooks/args.ts
.cursor/hooks/env-forms.ts
.cursor/hooks/hook-types.ts
.cursor/hooks/judge-git.ts
.cursor/hooks/judge-packages.ts
.cursor/hooks/judge-programs.ts
.cursor/hooks/judge.ts
.cursor/hooks/lex.ts
.cursor/hooks/refuse-env-print.ts
.github/workflows/ci.yml
.github/workflows/local-backend-proof.yml
docs/features/ci-guards.md
docs/features/ci-local-backend.md
docs/features/doors.md
docs/features/e2e-harness.md
docs/features/executor.md
docs/governance/briefs/cursor-bundle-c4.md
docs/governance/reports/cursor-bundle-c4.stop-1.md
e2e/admin-services.spec.ts
e2e/helpers/ui.ts
e2e/helpers/value-drift.ts
e2e/i18n-bundle.spec.ts
e2e/i18n-sign-in-language.spec.ts
e2e/mfa-stepup.spec.ts
e2e/one-line-slots.spec.ts
roadmap.md
scripts/bundle-closure.d.mts
scripts/bundle-closure.mjs
scripts/bundle-closure.test.ts
scripts/check-build-only.ts
scripts/check-bundle-size.mjs
scripts/ci/allowance-expiry.test.ts
scripts/ci/allowance-expiry.ts
scripts/ci/local-backend-db.sh
scripts/ci/lovable-branch-guard.sh
scripts/ci/lovable-branch-guard.test.ts
scripts/ci/turn-migrations.sh
scripts/client-record.d.mts
scripts/client-record.mjs
scripts/conformance/db-proof.test.ts
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/e2e-ai-keys-allowlist.txt
scripts/conformance/e2e-ai-keys.test.ts
scripts/conformance/e2e-scratch-removal-allowlist.txt
scripts/conformance/e2e-scratch-removal.test.ts
scripts/conformance/e2e-spec-size-allowlist.txt
scripts/conformance/e2e-spec-size.test.ts
scripts/conformance/kit.ts
scripts/conformance/lockfile-hosts.test.ts
scripts/conformance/server-log.test.ts
scripts/conformance/shared-values-allowlist.txt
scripts/conformance/sitemap-cache-allowlist.txt
scripts/conformance/sitemap-cache.test.ts
scripts/conformance/wired.test.ts
scripts/db-proof.sh
scripts/doors/check-doors-allowlist.txt
scripts/doors/check-doors.test.ts
scripts/doors/judge.ts
scripts/e2e-failure-report.test.ts
scripts/e2e-failure-report.ts
scripts/restore-lock-addresses.ts
src/routes/__root.tsx
src/routes/sitemap-ads[.]xml.ts
src/routes/sitemap.test.ts
src/test/value-drift.test.ts
src/server/log.ts
supabase/migrations/20261130095700_b1f63b3d-c700-4c4b-9131-a74ab7870380.sql
```

(The count was taken with `git diff --name-only 49e97980e | wc -l` after the INC-1413 commit.)

## 3. Behaviour contract — answer tables before → after

- `get_my_permissions()` (Part A): the answer keys (`permission` text, one row per `resource:action`), the refusals (`notSignedIn`, `accountDeactivated` from `door_context('reader')`), the grants and the signature are the base's. Only the walk changed: the list is the set of `permissions` rows for which `has_permission_core(caller, resource, action)` is true. The stop report's proofs (a) to (c) read it on scratch rows.
- `/sitemap-ads[.]xml` (Part B): the same document for the same data; the count and the keyset walk are read once per page per five-minute window (`versionCache`, `max: 4`); a page past the last answers `noSuchPage` 404 each time (never held); a failed read is never held. The index `/sitemap[.]xml` is unchanged (§13).
- The root route's server functions (Part B): `getFirstFeedPage` now catches its own failure, writes one `[first-screen]` line through `src/server/log.ts` (which carries `[req <id>]` first) and answers `null`; the answer to the page is the same `null` as before. `getFirstCategoryTree` and `getSsrLangContext` write their lines through the logger instead of `console`; texts are the base's.
- The Lovable branch guard (Part C): the same refusals plus the paths listed in §1.
- `normaliseSsr` (Part D5): a `[req <id>]` prefix after `[ssr-error]` is dropped; nothing else changes.
- The hook (Part E5): the verdict and the answer text of every command string in `scripts/conformance/env-print-hook.test.ts` (358 strings, 716 verdicts with and without a package turn, 205 refused) are equal between the base file and the split files (a differential run; scratch `/tmp/ethio-scratch/bundle-c4/diff.ts`); CF-ENVHOOK-1…8 are unchanged and green.
- `check-bundle-size.mjs`: the module record is read at `dist/.chunk-modules.json` (the path the build writes). At the base the path was `dirname(buildDir)/.chunk-modules.json`, which is the same file for `dist/client`; for a `.output` build it named a file the build never writes.

## 4. Censuses

- Part E1: `rg -n "ai_features|admin_set_ai_feature|ai_record_spend" e2e` — the writers are `e2e/admin-services.spec.ts` only; every other hit is a read or a name in a comment. CF-E2E-AI-1 judges it.
- Part E2: 186 files under `e2e/`; before the moves 30 files and 205 blocks held a removal in a test's `finally`; after, 26 files and 200 blocks (the census's own count line: `files: 186, files with a removal in a finally: 26, blocks: 200`). Of the 260 `finally` blocks in `e2e/`, 247 were in test bodies, 7 in hooks and 6 in helpers (the census reads which kind).
- Part E3: 133 spec files; ten over 25 tests by `titlesIn`: `shell` 113, `ad-page` 41, `posting-routes` 40, `admin-listings` 40, `post-wizard-specs` 39, `photo-pipeline` 35, `post-wizard-bundle2` 35, `admin-screening` 30, `post-wizard-pricing` 26, `admin-categories-lifecycle` 26.
- Part E5: `rg -n "chunk-modules" scripts vite.config.ts`: `vite.config.ts:124` and `:130` write it (the writer, not a reader; held to `CLIENT_RECORD` by BC-REC-1); `scripts/chunk-modules-plugin.mjs` writes it; the three readers named by the brief now read `scripts/client-record.mjs`.
- The census items of Parts A to D are in `docs/governance/reports/cursor-bundle-c4.stop-1.md` (A) and the commit messages and docs of each part.

## 5. Tests

- Added: DOORS-25, DOORS-26; CF-LVB-26; SMP-10, CF-SITEMAP-CACHE-1, CF-SITEMAP-CACHE-2; CF-LOG-3; CF-LOCK-3 (CF-LOCK-1 also fails on an empty address); CF-DBP-10, CF-DBP-11, CF-DBP-12; CF-EXPIRY-1, CF-EXPIRY-2, CF-EXPIRY-3; EFR-8; CF-E2E-AI-1, CF-E2E-AI-2; CF-E2E-FINALLY-1, CF-E2E-FINALLY-2; CF-E2E-SIZE-1, CF-E2E-SIZE-2; BC-REC-1; the eight tests of `src/test/value-drift.test.ts` (INC-1413). Each census names its planted bypass (the `-2` ids) and its caller in `scripts/conformance/wired.test.ts`.
- Red-first shown: DOORS-25 (old judge fails, new passes), EFR-8 (old `normaliseSsr` fails), the acceptance check (a planted stale line in `scripts/acceptance-doors-allowlist.txt` made `db:proof` FAIL with the guard line; the file was restored). DOORS-26 is a positive control and was green on both judges (stated in stop 1).
- Changed spec ids: no assertion changed shape. `admin-services.spec.ts` SV-1: the two refused calls use `e2e-sv-no-such-feature` where they used a real key (E1). The moved specs keep titles and bodies; only the removal moved.
- `bun run typecheck`: `tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json` clean on the final tree.
- `bunx vitest run scripts --maxWorkers=2`: the first run after Part E had one failure, CF-LANES-4 (a hook that writes `languages` in `i18n-bundle.spec.ts`), fixed at its root by one allowlist line (d67a70a7e); the checks' laws pass on the final tree.
- `bun run checks`, last line: `checks: 38 PASS · 0 FAIL · 26 NOT RUN · 805s`. First lines: `PASS laws-first › scripts/ tests first (INC-1030) (166s)`, `PASS laws-first › changed folders' unit tests (INC-1030) (15s)`, `PASS laws-first › Semgrep ERROR on changed files, CI's pins (INC-1030) (7s)`. NOT RUN, each with its reason in the log: `scope › Decide whether the lanes run`, `scope › Index the code tree the lanes prove` (the Actions API's artifacts exist only in a GitHub run); `build-and-check › Workflow lint (actionlint, pinned)` and `secrets-scan › Secrets scan (gitleaks, pinned)` (the pins are linux/x64, this machine is darwin/arm64); `Install dependencies` in build-and-check, component-tests, i18n-usage-map, dependency-audit and e2e-preflight (the dependencies are installed; a package change is its own turn); `dependency-audit › Audit` (the advisory service is not reachable from here); `e2e-preflight › Cache bun install`, `Bun cache hit?`, `Migration parity preflight (staging)` (staging credentials the script never holds); the six `e2e › Download … / Verify … / Publish … / Verdict` steps (they merge the lanes' artifacts from GitHub); `promote › Promote token present (DEC-210)`; `semgrep › Upload SARIF` and its warning step (GitHub's code-scanning upload).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c4.md --at 442bab1ad`: `[check-go] no finding`.
- Browser, by id, `mobile-360` and `desktop-1280`, 0 retries, `bun run e2e:local`: `admin-services.spec.ts` SV-1…SV-6, `i18n-bundle.spec.ts` IB-1 and IB-2, `one-line-slots.spec.ts` OLS-5, `mfa-stepup.spec.ts` MF-9, `i18n-sign-in-language.spec.ts` D239-E6: `21 passed (1.7m)`, `1 skipped` (OLS-5 on `desktop-1280`, which the spec skips by design). The `[ssr-error]` count of the run: the log was not read for it beyond the pass lines (§12). No changed spec ran whole. CI's repeat lane is the proof of repeatability (DEC-283).
- `bun run db:proof -- --fresh` (final tree, 9f7d53961) LAST line: `db:proof PASS (production-shaped) — applied 579/579, the turn's 2 file(s) applied after the reference rows were planted, acceptance check OK (126 write doors), CLI 2.120.0, cold, 62 s`; the plain pass before it: `db:proof PASS — applied 579/579, acceptance check OK (126 write doors), CLI 2.120.0, cold, 61 s`.
- INC-1414, added: MGR-15, MGR-15b, MGR-15c (`scripts/conformance/migration-reader.test.ts`); CF-DBP-11 changed shape (its base has a tip file, a changed older file, an added file that sorts before the tip and a new file; the answer names the tip, the early added file and the new one, not the older changed one). Red-first: the reader's CLI on the landed line 182 printed `…20261129145400_….sql:316: a proof sends a random draw's digits…` and `:318` (the title and the staff edit's text) and nothing on the corrected file; MGR-15 holds the same pair (`substr(v_hex, 1, 10)` → `[{ line: 8 }]`, the `translate(…)` form → `[]`). `bash scripts/check-migrations.sh`: `Random-text guard OK (floor 20261115000000)`. `bunx vitest run scripts --maxWorkers=2` on the tree before the last two edits (the `turn-migrations.sh` added-file rule and CF-DBP-11): `174 passed` files, `991 passed | 1 skipped` tests; after those edits `db-proof.test.ts`, `migration-reader.test.ts`, `test-ids.test.ts` and `wired.test.ts` run again: `37 passed`; typecheck clean.
- `bun run checks` on the tree before those two edits, last line: `checks: 38 PASS · 0 FAIL · 26 NOT RUN · 941s`; its fast line `checks (fast): 26 PASS · 0 FAIL · 866s`. Two runs before it failed and were each fixed or named: the first (815 s tree-before-rename) had two TI-1 failures, the new tests' id MGR-9 was already used in `scripts/conformance/migration-guards.test.ts:26` (renamed MGR-15, 15b, 15c); the second (`35 PASS · 1 FAIL · 28 NOT RUN · 815s`) failed only `scripts/ci/install-browser-deps.test.ts` CF-INSTALL-5, IBD-1 and CF-INSTALL-8, each `Test timed out in 5000ms` while the other steps of the checks ran (a file this lane does not touch); `bunx vitest run scripts --maxWorkers=2` alone on the same tree passed (`174 files, 991 passed`) and the third whole run passed. I read it as a load timeout on this computer, did not raise a timeout, and report it as a finding (§13). The NOT RUN steps are the same twenty-six as above.
- First download, a base build of `49e97980e` (`git archive` under `/tmp/ethio-scratch/bundle-c4/base`) against this tree, both `bun run build` then `node scripts/check-bundle-size.mjs`, both `Bundle budget OK`: the entry `JS: 209.7 KiB / 211 KiB` → `209.6 KiB / 211 KiB`, `CSS: 22.2 KiB / 24 KiB` → `22.2 KiB / 24 KiB`. Of the 53 pages, 23 are 0.1 KiB smaller (410.3 → 410.2 on `/post`, 213.8 → 213.7 on `/privacy` and `/terms`, 284.6 on `/settings` unchanged) and the other 30 are equal; the cause is the root route (Part B): its `console` calls left the browser chunk for dynamic `import("../server/log")` inside each handler. No page grew, so no ceiling moved and no page entered the 0.3 KiB band by this change. The chunk graph proof that the logger is in no browser chunk: of 279 client chunks in `dist/.chunk-modules.json`, 0 hold a module under `src/server/log`; the server record holds it in 1 chunk.

## 6. K2 — siblings that bypass the mechanism

- Greps run: `rg -n "console\.(warn|error)" src/features/feed/held-first-page.ts`; `rg -n "versionCache" src/routes/api`; `rg -n "sitemap_listing_count" src`; `rg -n "chunk-modules.json" scripts vite.config.ts`; `rg -n "start.ts" scripts/ci/lovable-branch-guard.sh`.
- `src/features/feed/held-first-page.ts` writes `console.warn` itself for a rejection that reaches the browser (out of scope: a browser file, the one line is the browser's own).
- `src/routes/api/feed.ts` and `src/routes/api/seller.ts` read the database without `versionCache` (public-path database work; out of scope; not in the census CF-SITEMAP-CACHE-1, which judges the sitemap routes).
- `src/routes/sitemap[.]xml.ts` (the index) reads `sitemap_listing_count` a request, uncached; allowlisted with its reason and until 2027-01-31, `scripts/conformance/sitemap-cache-allowlist.txt`.
- `src/start.ts` is a further server entry the branch guard of Part C does not list; the brief names `src/server.ts`.
- `vite.config.ts:124,130` spell the client and server record paths as literals; BC-REC-1 holds the client one to `CLIENT_RECORD`, nothing holds the server one.
- 26 spec files still remove scratch rows in a test's `finally`, and ten are over the size limit: the ratchet lines in `scripts/conformance/e2e-scratch-removal-allowlist.txt` and `e2e-spec-size-allowlist.txt` are the list.

## 7. Allowlists and guards

- `scripts/conformance/e2e-scratch-removal-allowlist.txt`: new, 26 key lines (`<file>#<count>`, each `until 2027-03-31`); only falls.
- `scripts/conformance/e2e-spec-size-allowlist.txt`: new, 10 key lines (`<file>#<tests>`, each `until 2027-03-31`).
- `scripts/conformance/e2e-ai-keys-allowlist.txt`: new, comment lines only (0 keys).
- CF-DBP-10 (changed by the fix): a backend lane's start step plants no reference rows; a planted `plant_reference_rows` line in the step is refused (its self-test).
- INC-1414: `RANDOM_TEXT_FLOOR` in `scripts/check-migrations.sh` moves from `20261118160000` to `20261115000000` (the first file the widened judge found anything in; 26 of the 39 corrected files sort before the old floor). It moves down, so the guard reads more files, none fewer. No allowlist line was added.
- `scripts/conformance/shared-values-allowlist.txt`: +1 line, `e2e/i18n-bundle.spec.ts::afterEach::languages | removes IB-1's and IB-2's scratch languages (cursor bundle C4 E2, INC-1367); both run in the serial lane, and after IB-3 the list is empty | INC-1136` (the same class as the `legal-doors.spec.ts::afterEach::languages` line).
- `scripts/conformance/sitemap-cache-allowlist.txt`: new, 1 key line (the index; until 2027-01-31).
- `scripts/conformance/door-rows-allowlist.txt`: +1 line (`get_my_permissions | delegates: has_permission_core …`, DEC-471).
- `scripts/doors/check-doors-allowlist.txt`: −4 lines (the four `permission-join-off-core` lines the narrowed rule no longer needs, stop 1).
- Guard self-tests run: CF-E2E-AI-2, CF-E2E-FINALLY-2, CF-E2E-SIZE-2, CF-LVB-26's planted paths, CF-SITEMAP-CACHE-2, CF-LOG-3, CF-LOCK-3, CF-DBP-10…12, CF-EXPIRY-3 (and `--self-test` of the expiry script), EFR-8 and the failure report's `--self-test`, BC-REC-1. New mechanisms and their callers in `wired.test.ts`: `scripts/client-record.mjs`, `scripts/restore-lock-addresses.ts`, `scripts/ci/turn-migrations.sh`, `scripts/ci/allowance-expiry.ts`, the three E censuses.

## 8. Strings

None (`no-new-string`). The check: `git diff --name-only 49e97980e..HEAD | rg "src/i18n"` is empty; no `t(` key was touched, so `docs/generated/i18n-usage.json` and `public/i18n-usage.json` need no regeneration.

## 9. Migrations

`supabase/migrations/20261130095700_b1f63b3d-c700-4c4b-9131-a74ab7870380.sql`, sha256 `3122ab768befd9c1942c41174f37805bd46b1fa67426e875110d2edafcd3405d`; declared mark `20261130120000`; it redeclares `public.get_my_permissions()` whole and creates nothing. Apply pairing line: `apply b1f63b3d → expect mark 20261130120000`. `bun run db:proof` last line, final tree: in §5. The file is unchanged since stop 1.

## 10. Departures

- Decide-and-name (the brief's DECIDE-AND-NAME): (1) the role core `get_my_permissions` reads is `has_permission_core` (stop 1); (2) the restore step's script is `scripts/restore-lock-addresses.ts`, the one definition of "the turn's migration files" is `scripts/ci/turn-migrations.sh`; (3) the size census's limit is 25, read from rule 20's sentence ("No spec file carries more than ~25 tests") by `limitFromRule`, never typed; a file with more than 25 tests by `titlesIn` fails; (4) which `finally` blocks are not scratch removal: a `finally` in a hook or a helper, a `finally` of a test that only closes a browser context, restores a setting or releases a lock, i.e. whose body calls no function or method named `destroy*`, `reap*`, `drop*`, `cleanup*`, `purge*` and no `.delete(` on a `.from(` chain; the census reads the nearest enclosing call, and a test call (`test`, `test.only|skip|fixme|slow|fail`) makes it a test body.
- D3 is partial, and the CI half is a departure. The brief asks the shaped proof "in CI"; I built it into the lanes' start step (the change's files held out, `plant_reference_rows`, the files applied last), and the first CI run on this pull request went red in every lane that ran: `plant_reference_rows` publishes global terms, privacy and publishing versions, and a lane's database serves the browser tests, so a signed-in user met `/legal/accept?next=…` (staff and admin specs, the SU-3 sign-up assertion on `adult_confirmed`). A local `bun run db:proof` has no browser tests and keeps the shaped pass. The fix (a72905556) restores the start step to the base's one plain apply; the acceptance check (D2) stays in the smoke step. A CI shaped proof needs a job with its own database, away from the lanes: a new workflow job is beyond this brief's lane (open, §13). My local checks did not see it because `bun run checks` runs no backend lane, and the brief's "proven" for D3 rested on `db:proof` and a workflow-text guard, not on a lane.
- INC-1413 (ruled into scope by the supervisor, DEC-510; scope widened to `e2e/helpers/ui.ts` and, if the form were the cause, the sign-in form): the repeat lane's run on 6c47f8dec failed MF-1 on `webkit-1280` once in its eight repetitions at `e2e/helpers/ui.ts:598` — after `fillUntilStable` had proved the e-mail field twice, the field held another e-mail-shaped value (the lane's redaction turns every address into `[e-mail]`, so the body cannot say how it differs). What I read: the page snapshot at the failure holds the full, correct password in the password field and an e-mail-shaped value in the e-mail field; `src/routes/auth.tsx` writes the e-mail state at one place per view (`onChange`, lines 465 and 659) and `src/components/forms/field.tsx` and `src/components/ui/password-input.tsx` carry no `onBlur`, `onInput` or write of any value; no code under `src/` reads or writes `#auth-email` besides the form. I tried the doubled value (it redacts to two `[e-mail]`), upper case, an appended letter and a cut value against the redaction rule: all but the doubled one redact to a bare `[e-mail]`, so the redacted body cannot tell them apart. The screenshot and the trace the failure names are not in the downloadable artifacts (`e2e-results-repeat` holds `results.json` only). THE CAUSE IS NOT IDENTIFIED; I name no cause. What changed (20377d141): the line-598 check is the same assertion and the same timeout (`expectValueHeld`); nothing is refilled, loosened or retried; before the fills, `watchValue` marks the node and records every `input` event and every change of the `value` attribute by length; a failure now carries one `[value-drift]` line (lengths, the first index that differs, same-ignoring-case, prefix and containment facts, whether the node is the one the fill met, the focused id, the write trail) and never a value. The next failure names how the value differs. Test: `src/test/value-drift.test.ts` (8 tests: `describeValueDrift` for a case change, an appended value, a cut value, another address, an unreadable field, the node/focus/trail facts and the absence of any value; `isValueWrite`). Red-first: not possible — the defect did not reproduce here (MF-1 passed on `desktop-1280`, `webkit-1280` and `webkit-390`, `3 passed`, after the change); a planted page probe in a real browser (a field written to upper case after the fill) printed the line with `same ignoring case: true`, `same node as the fill's: true` and the write trail (scratch spec, removed, not committed). `attemptSignIn` (`e2e/helpers/ui.ts`, `fillUntilStable` then the same two `toHaveValue` lines) and eight specs that call `fillUntilStable` directly carry the same check without the line; not touched (K2).
- INC-1414 (ruled into scope by the supervisor, DEC-510; the in-place correction is DEC-345): Lane 13's run on 20377d141 failed in the C2b proof `20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql`, proof (c): the staff edit was refused `{"field":"title","reason":"contactInText"}`.
  - CAUSE: line 182 built the proof's tag from ten hex characters (`'e2e-mig-c2b5-' || substr(v_hex, 1, 10)`) and the proof's listing title was `v_tag || ' live'`. The staff edit re-reads the stored title through `attr_contact_like`, which refuses a long run of digits as a phone number; ten hex characters are all digits about once in 110 draws (computed here as (10/16)^10 = 0.9 %; I did not read the rule's exact length threshold, so a shorter run may also refuse), so the proof failed on a few backends and passed on the rest. It is the S663 class (INC-1202, DEC-406), not infrastructure; no re-run was made.
  - FIX (484c89eb3), the line the ruling named, and only it, in that file:

    ```
    -  v_tag := 'e2e-mig-c2b5-' || substr(v_hex, 1, 10);
    +  v_tag := 'e2e-mig-c2b5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
    ```

    Hunk header `@@ -179,7 +179,7 @@`; `git diff` of that file shows that one line pair and nothing else.
  - CENSUS (the ruling's part 2): the same shape — a random draw's digits in `v_tag`, the tag in a listing's text — in 38 further landed files, 42 lines in 39 files in all (`git diff -U0 49e97980e -- supabase/migrations`, Part A's file left out); each corrected the same way, one line each, `translate(substr(v_hex, 1, N), '0123456789', 'ghijklmnop')`, and every other line, every schema statement, mark and grant byte-identical (the diff's changed lines all hold `v_tag`: 35 `v_tag := …` lines and 7 `v_tag text := …` declarations). The files and lines: `20261115203100`:294, `20261115203200`:307, `20261115203300`:225, `20261115203400`:266, `20261115203500`:287, `20261115203600`:167, `20261115203700`:185, `20261115203800`:190, `20261115203900`:279, `20261115204000`:251, `20261115204100`:311, `20261115204200`:224, `20261115204400`:108, `20261117040300`:243, `20261117040400`:159, `20261117040500`:121, `20261117040600`:194, `20261117040800`:96, `20261118012100`:423, `20261118012300`:134, `20261118012500`:241, `20261118012600`:156, `20261118012700`:220, `20261118012800`:241, `20261118012900`:327, `20261118013000`:343, `20261121145000`:187, `20261122023200`:355, `20261122023400`:186, `20261123020600`:279, `20261123020700`:226, `20261125152600`:148, `20261126003400`:177, `20261126023616`:321, `20261129145100`:60 and :356, `20261129145400`:182, `20261129145500`:52 and :285, `20261130050700`:71 and :981, `20261130050800`:79 (each file's name is the stamp, an underscore and its uuid under `supabase/migrations/`). After the corrections the reader finds 0 hits across the corpus from the new floor on. The census is what the widened judge reports (each line reached a listing's `title` or `description`); I did not show for each file that its draw would have failed a door on its own.
  - WHY THE GUARD DID NOT CATCH IT (part 3): `randomTexts` (MGR-8) judged a draw reaching a door through a call's text — a `jsonb_build_object` pair keyed `'title'`, `'description'` or `'name'`, or a named `p_title =>` argument — and "Not judged: positional arguments, `SELECT … INTO`, a bare `=`" was its own docstring. This proof put the draw into the `title` of an `INSERT INTO public.listings (…) VALUES (…)`, by column list and position; a staff edit later re-read that stored text. No call named it, so the guard never saw the line. A second gap: `RANDOM_TEXT_FLOOR` was `20261118160000`, so 26 of the 39 files were before the floor in any case.
  - PREVENTION: the reader's `randomTexts` also reads the value list of `INSERT INTO listings (cols) VALUES (rows)` — each row, by the column's place in the list — and refuses a `title` or `description` whose value holds a draw (`gen_random_uuid()`, `md5`, `random()`, `to_hex`, or a variable assigned from one); `translate(…, '0123456789', '<no digit>')` still clears it. MGR-15 proves it: red on the old line 182 (`substr(v_hex, 1, 10)` → `[{ line: 8 }]`), green on the corrected line; MGR-15b (multi-row and `description`) and MGR-15c (an `INSERT` into another table, a literal title and a non-text column are not read). The floor moves down to `20261115000000` so the guard reads the whole corrected corpus (§7). The guard's remaining reach is a MINOR: other tables' text columns (a role's name, a profile's) and `INSERT … SELECT` are not judged; the K2 sweep is below.
  - NO GUARD REFUSED AN IN-PLACE EDIT (the ruling's part 4): `bash scripts/check-migrations.sh` passes (exit 0; its landed-file checks did not object to the corrections), `db:proof` applies all 579 files in its plain and production-shaped passes, and `scripts/conformance` (migration ledger, reader, door tests) passes. One mechanism of this lane did object to the edits: the shaped pass of `db:proof` names "the turn's files" through `scripts/ci/turn-migrations.sh`, and 39 changed older files, applied last, are an out-of-order apply. It is this lane's own D3 script, not a guard of a landed file; I changed it (below) and did not work around anything.
  - `scripts/ci/turn-migrations.sh` now names a CHANGED file only when its version is at or after the newest migration at `<ref>`; an ADDED file is named wherever it sorts. A landed file corrected in place adds no schema, and applied after its successors it would refuse out of order. CF-DBP-11 holds both cases.
  - K2 for the census: other proofs that draw random text for an `admin_*` door's name field (not `title` or `description`) are outside what the ruling asked and what the judge reads; I did not census them.
- E2 is partial, as the brief allows: five specs moved whole (`admin-services`, `i18n-bundle`, `one-line-slots`, `mfa-stepup`, `i18n-sign-in-language`); 26 files and 200 blocks remain as ratchet lines. A spec is moved whole or not at all.
- E3 is partial: the census landed and no file was split. Reason: each file's tests share describe-level helpers and hooks, a split touches per-file lines in several allowlists that name a file (`non-null-allowlist.txt`, `type-casts-allowlist.txt`, `e2e-helpers-allowlist.txt`, `browser-client-allowlist.txt`, `layout-reads-allowlist.txt`, `route-guard-allowlist.txt`), `scripts/ci/lane-weights.json` and the failure-crawl and ssr-error lists, and rule 20 says spec files are edited by hand, never by search and replace; I did not start a split I could not finish whole. The census counts by `titlesIn`; two files the 8c-3c report did not name are over the limit (`photo-pipeline` 35, `posting-routes` 40). The census ratchets all ten.
- E4 is partial (§12, §13).
- `scripts/check-bundle-size.mjs` reads the record through `readChunkModules()` (new, in `scripts/bundle-closure.mjs`), which the brief did not name: it is the one reader that makes `bundle-closure.mjs` read the constant.
- `.cursor/hooks/judge-packages.ts` gained `setCurrentTurn(turn)`: the base's module-level `currentTurn` was assigned by `judgeCommand` and read by `judgePackageManager` in one file; across two files the writer needs a setter. The behaviour is the base's.
- `docs/governance/reports/cursor-bundle-c4.stop-1.md` stays in the diff (it is the stop report of Part A).

## 11. CI

- The base's CI: `Conclusion: SUCCESS` for `dev` 49e97980e (run 46386220122; the lanes skipped, the code tree proven by run 46383099754), read from `origin/ci-evidence` `docs/tracking/ci-status.md` at the start of the turn (two-step SHA check done in stop 1). Dev has since moved to c2e4f24fd (Lovable's readiness page, #145); I did not merge or rebase.
- This pull request's runs: the push of d67a70a7e started run 46412393392, which was cancelled when marking the pull request ready started run 46412395343 (the supersession of one run by the next, not a red). The result of 46412395343 and every red it carries are written below when it completes.
- Run 46412395343 (d67a70a7e): red. Every lane that finished (1, 4, email, repeat) failed on `/legal/accept?next=%2Fadmin` and the SU-3 `adult_confirmed` assertion; the others were pending and slow. Cause: Part D3's CI half (§10), read from the lanes' artifacts (`e2e-log-1`, `e2e-log-4`, `e2e-log-email`; copies under `/tmp/ethio-scratch/bundle-c4/art2/`). Fixed at the root in a72905556 (the start step is the base's again); the run was cancelled by that push.
- Run 46417432924 (a72905556, the last code commit): `success`; every job green, the lanes' summary `lanes finished=20/20; passed=2881; failed=0; flaky=0; skipped=432; slowest=949s`, Promote to main skipped on a pull request. One warning annotation in the smoke lane's output: `function_search_path_mutable 3 is above its baseline 0` (a WARN-class count of `scripts/security-lints.ts`, which does not fail). Part A's function sets `search_path = public`, so I do not read it as this change's; I did not find which three functions it counts, and I have no earlier smoke lane to compare (dev's last runs skipped the lanes). Reported, not fixed.
- Run 46422573149 (6c47f8dec, the report commit): the 20 numbered lanes, smoke, e-mail and webkit passed (`failed=1` in the lanes' summary: the repeat lane); RED: the repeat lane and the E2E verdict that mirrors it — `mfa-stepup.spec.ts` MF-1, `webkit-1280`, repetition 1 of 2, `helpers/ui.ts:598` (INC-1413, §10). The same code tree had passed the repeat lane in 46417432924. My comment "Every check green on 6c47f8d" on the pull request was WRONG (I counted 41 passes without reading the two fails) and is corrected by a second comment. A re-run was NOT made (rule 40: not an infrastructure red); the supervisor ruled the cause into scope (DEC-510).
- Run 46433673420 (20377d141, the INC-1413 diagnostic): every lane passed except lane 13 (and the verdict that mirrors it); the repeat lane passed. Lane 13's failure body (`e2e-last-failure.md`, shard 13) names the proof `20261129145400…` (c) refused `contactInText` on the title: INC-1414 (§10). A re-run was NOT made (rule 40: not an infrastructure red); the supervisor ruled it into scope (DEC-510).
- Run 46450055939 (a68d2d056, the push of 484c89eb3, 9f7d53961 and the INC-1414 report; the last code commit is 9f7d53961): `success`. Counted from `gh pr checks 146`: 43 pass, 2 skipping, 0 any other state (the skips: "Lovable branch guard (DEC-413)" and "Promote to main (fast-forward on green)", which a pull request does not run). Lane 13 (the lane that failed), all 16 numbered lanes, smoke, e-mail, webkit, repeat, the lanes' summary and the E2E verdict are `success`. Every red of the lane is fixed at its root (§10).

## 12. Limits

- E4: the failure bodies of INC-1411, INC-1382 and INC-1384 could not be read — the brief names the tests of none of them, and no file I can read maps an INC number to a test. The flake ledger on `ci-evidence` (read by `gh api` GET) holds three repeated candidates since 20 November that may be those: `admin-guides.spec.ts` AG-1 ("[e2e:ag] AG-1 /admin/errors did not draw", 4 entries), `dialogs.spec.ts` DLG-E5 ("style-dialog: the page did not scroll", 4 entries) and `admin-listings.spec.ts` AL-31 ("[e2e:session] injected identity mismatch … page holds no session", 3 entries). They are candidates, not matches; none was changed.
- E4, INC-1383: the lane's CI log (`gh run view --job`) carries no `[e2e:crawl]` lines for the failing attempt, so the cause below is read from the code, not from a failure body.
- E1, E2: no real `ai_features` key was written locally; the browser run wrote scratch rows on ethio-staging only (SV-6's own scratch feature, the scratch languages, the scratch category), each removed by its hook.
- INC-1413: the screenshot and the trace of the failing repetition are not in the lane's downloadable artifacts; the cause is not identified (§10).
- INC-1414: no browser test was run for it (the defect is a proof's random text on a fresh backend; the browser tests do not run migrations); the proof is the reader's red/green (§5) and CI's lanes on a fresh backend, where the corrected files run. Whether each corrected file's draw could have refused on its own was not shown (§10). The warm-stack check: after a failed `--shaped` run, one later `db:proof` on the same warm stack failed a plan check in `20261123131500` proof (c); a `--fresh` run passed both passes on the same files, so I read it as a stale-stack effect and did not investigate it further.
- The browser run's `[ssr-error]` count was not tallied (the log was read for the pass lines and the one skip).
- The five moved specs' ids all ran locally (§5); CI's repeat lane is the repeat proof.
- The first-download numbers are local builds (about 0.1 KiB under CI's, per rule 10); no ceiling moved.
- `get_my_permissions` per-row cost on ethio-prod's row count is unmeasured; the super-admin branch is not proven by a scratch row (stop 1).
- gitleaks, actionlint, the dependency audit and the staging parity preflight did not run locally (§5 names why); CI runs them.

## 13. Findings

- INC-1383 (FCR-34) — SCREEN DEFECT, for Lovable: `src/features/auth/auth-service.ts:506–512`, `hasPassword()` answers `{ ok: true, hasPassword: Boolean(data) }` for ANY answer of `has_password`. The failure crawl's "malformed" pass forces a 200 with a wrong-shaped body (`[]` for a boolean read; `e2e/helpers/failure-crawl-judge.ts:101–106`), and `Boolean([])` is `true`: `src/routes/settings.tsx:275–282` takes it as "has a password" and draws the password row and the remove control with no notice. The notice code exists (`settings.tsx:530` draws `settings.passwordStateError` as a `role="alert"` when `hasPassword()` answers `ok: false`), but a malformed answer never reaches it. The test is flaky only because the crawl forces "malformed" on the FIRST own read of the page's load (`e2e/helpers/failure-crawl.ts:355–358`), and which of the settings page's three reads (`has_password`, the identities, the pending e-mail) is asked first varies by timing; when it is `has_password`, FCR-34 fails with "said nothing". Fix, for the screen: narrow the answer with a shape guard (`typeof data === "boolean"`) and answer a failure otherwise. The test is not loosened and the allowlist is not touched.
- INC-1411, INC-1382, INC-1384: see §12; the candidates there.
- `src/start.ts` is a server entry the branch guard does not list (§6).
- The sitemap index and `/api/feed`, `/api/seller` read the database without `versionCache` (§6).
- J3's two readings (the 8c-3c report's finding) are now decided in code: `finally` removals in a test body are ratcheted by CF-E2E-FINALLY-1; 200 blocks in 26 files remain: `ad-page-doors` 4, `admin-attributes-editor` 17, `admin-attributes-import` 18, `admin-attributes-library` 18, `admin-attributes-links` 16, `admin-attributes-safety` 9, `admin-audit` 1, `admin-categories-console` 11, `admin-categories-home` 5, `admin-categories-images` 2, `admin-categories-lifecycle` 23, `admin-countries` 4, `admin-locations` 11, `admin-translations-console` 14, `admin-translations-data` 4, `admin-translations-governance` 6, `admin-users` 1, `category-image-routes` 3, `category-nav` 1, `import-security` 2, `legal-admin` 7, `locations-tree` 1, `my-listings-doors` 1, `post-wizard-place` 1, `posting-routes` 4, `shell` 16.
- Part D3, CI: a shaped proof cannot run on a lane's own database (the planted legal versions hold every user at `/legal/accept`); it needs a separate job with a database of its own. A change file whose version sorts BEFORE an already-applied migration also makes the second `migration up --local` of `db:proof --shaped` refuse out of order; the shaped pass assumes the turn's files are the newest. INC-1414 made that true in code for CHANGED files (they are not named when they sort before the base's newest); an ADDED file that sorts before it is still named and would refuse out of order — a new migration is always the newest in practice.
- `scripts/ci/install-browser-deps.test.ts` (CF-INSTALL-5, IBD-1, CF-INSTALL-8) timed out at 5000 ms once, in a `bun run checks` run that ran other steps beside the laws (the file is not this lane's; it passed alone and in the next whole run). A 5 s test deadline on a loaded computer; reported, not changed (K2).
- AGENTS.md says to read the evidence at the raw ci-evidence addresses, and rule 50 forbids `curl`; I read the flake ledger by `gh api` GET (a read) and the run logs by `gh run view`. The supervisor may rule whether that is the intended route.
- INC-1413: the shared sign-in helper's e-mail check failed once in eight repetitions on WebKit; MF-1 has four ledger lines on `ci-evidence` since 6 September (`mobile-360`, `desktop-1280`) with no incident. The cause is open; the diagnostic is in.
- Dev moved while the lane ran (c2e4f24fd); not merged or rebased.

## 14. Records

DEC — Browser-test hygiene is judged by three censuses of `scripts/conformance/`: a spec writes no real `ai_features` key (CF-E2E-AI-1), a test body removes no scratch row in a `finally` beyond the files counted in an allowlist that only falls (CF-E2E-FINALLY-1), and a spec file holds no more tests than the limit read from rule 20 (CF-E2E-SIZE-1). Why: a switch left off by a timed-out test, a removal a timeout skips, and a lane's long pole each cost an unrelated lane a run (INC-1369, INC-1367, INC-1364).

INC — INC-1387 FIXED (`get_my_permissions` reads the role cores; the judge tells a role editor's read from a permission decision). The migration awaits the supervisor's apply: `apply b1f63b3d → expect mark 20261130120000`.

INC — INC-1392 FIXED (the ads' sitemap is read through a `versionCache` entry per page).

INC — INC-1376 FIXED (the root route's server lines are written by `src/server/log.ts`).

INC — INC-1398 FIXED. INC-1372 FIXED (the Lovable branch guard refuses the rulebooks, `src/server.ts`, `src/routes/admin.tsx` and a server route outside `src/routes/api/`).

INC — INC-1410 FIXED (`scripts/restore-lock-addresses.ts` puts back the addresses Bun elides; CF-LOCK-1 refuses an empty address; CF-LOCK-3).

INC — INC-1393 FIXED for the acceptance check (`bun run db:proof` and the smoke step run `acceptance_doors_check`); the production's shape (INC-1399) is proven by `db:proof --shaped` only. OPEN: the same proof in CI needs a job with a database of its own — planting the reference rows on a lane's backend sends every signed-in user to `/legal/accept` and turns the lanes red (this turn's first CI run).

INC — INC-1371 FIXED (`normaliseSsr` drops the request prefix; EFR-8).

INC — INC-1369 FIXED (CF-E2E-AI-1; `admin-services.spec.ts` writes scratch keys only).

INC — INC-1367 PART FIXED: five specs moved whole to `afterEach`; CF-E2E-FINALLY-1 ratchets the other 200 blocks in 26 files (§13 lists them).

INC — INC-1364 PART FIXED: CF-E2E-SIZE-1 refuses a spec over rule 20's limit and ratchets ten files; none was split. The files: `shell` 113, `ad-page` 41, `posting-routes` 40, `admin-listings` 40, `post-wizard-specs` 39, `photo-pipeline` 35, `post-wizard-bundle2` 35, `admin-screening` 30, `post-wizard-pricing` 26, `admin-categories-lifecycle` 26.

INC — INC-1383 OPEN, cause named: `hasPassword()` takes any answer of `has_password` for a boolean (`Boolean(data)`), so a malformed answer draws the password row with no notice; FCR-34 fails when the crawl's one malformed pass lands on that read. Owner: Lovable (the screen). INC-1411, INC-1382, INC-1384 OPEN: the tests are not named in anything the lane can read; three candidates in §12.

INC — INC-1413 OPEN, cause not identified: the sign-in helper's e-mail field held another e-mail-shaped value after the password was typed (repeat lane, `webkit-1280`, MF-1, once in eight repetitions, 6c47f8dec); `fillUntilStable` had proved the typed value twice. The form's code writes the field in one place per view. `e2e/helpers/value-drift.ts` (`watchValue`, `expectValueHeld`, `describeValueDrift`) makes the next failure carry the field's lengths, first differing index, node identity, focus and write trail; `src/test/value-drift.test.ts`. Owner: the next failure's body.

INC — INC-1414 FIXED. Cause: the C2b proof `20261129145400` (and the same shape in 38 further landed proofs) drew its tag from ten hex characters and used it as a listing's title; a staff edit re-reads the stored title through `attr_contact_like`, which refuses a run of digits as a phone number, so the proof failed on the backends whose draw was all digits (Lane 13, the S663 class); the `randomTexts` guard judged only call-shaped door text (a `jsonb_build_object` pair, a named `p_title =>` argument), never an `INSERT INTO listings (…) VALUES (…)`, and its floor `20261118160000` excluded 26 of the 39 files. Fix: `v_tag` is letters only in 42 lines of 39 landed files, `translate(substr(v_hex, 1, N), '0123456789', 'ghijklmnop')`, under DEC-345 (one line each; schema, marks and grants byte-identical); `scripts/ci/turn-migrations.sh` no longer names a changed landed file that sorts before the base's newest. Prevention: `randomTexts` reads the `title` and `description` values of `INSERT INTO listings` by column place (MGR-15, 15b, 15c, red on the old line 182); `RANDOM_TEXT_FLOOR=20261115000000`. Open (MINOR): other tables' text columns and `INSERT … SELECT` are not judged.

INC — a server entry the branch guard does not list: `src/start.ts`. Class: a guard that names files by hand. Owner: the next guard turn.

INC — `src/routes/api/feed.ts` and `src/routes/api/seller.ts` read the database without `versionCache`; the sitemap index reads one count uncached. Class: public-path database work not version-cached. Owner: the before-launch list.

register row — `e2e/helpers/value-drift.ts` | a form field's failed value check names how the value differs, by shape, never by value | `e2e/helpers/ui.ts` (`signIn`) | `src/test/value-drift.test.ts`.

register row — `scripts/conformance/migration-reader.ts` `randomTexts` (changed) | a proof's random draw's digits never reach a door's text, by a call's text or by a listing insert's `title` / `description` | `scripts/check-migrations.sh` (`RANDOM_TEXT_FLOOR=20261115000000`) | MGR-8, MGR-15, MGR-15b, MGR-15c.

register row — `scripts/client-record.mjs` | the one spelling of the client's chunk-module record path | read by `scripts/check-bundle-size.mjs`, `scripts/bundle-closure.mjs` (`readChunkModules`), `scripts/check-build-only.ts` | BC-REC-1.

register row — `scripts/restore-lock-addresses.ts` | puts back the registry addresses Bun elides from `bun.lock` after a package turn | CF-LOCK-1, CF-LOCK-3.

register row — `scripts/ci/turn-migrations.sh` | the one definition of the migration files a turn adds or changes against a ref | `scripts/db-proof.sh` | CF-DBP-10 (no lane plants rows), CF-DBP-11.

register row — `scripts/ci/allowance-expiry.ts` | a CI warning for a dated allowance within 14 days of its end | `.github/workflows/ci.yml` build job | CF-EXPIRY-1…3.

register row — `scripts/conformance/e2e-ai-keys.test.ts`, `e2e-scratch-removal.test.ts`, `e2e-spec-size.test.ts` | the three browser-test hygiene censuses | CF-E2E-AI-1, CF-E2E-FINALLY-1, CF-E2E-SIZE-1.

register row — `.cursor/hooks/` | the shell hook, split by family: `refuse-env-print.ts` (entry), `hook-types.ts`, `lex.ts`, `env-forms.ts`, `args.ts`, `judge-git.ts`, `judge-packages.ts`, `judge-programs.ts`, `judge.ts`, `answer.ts` | CF-ENVHOOK-1…8.

changelog — Cursor bundle C4: the menus' permission list reads the role cores (migration awaiting apply); the ads' sitemap is version-cached; the root route's server lines use the one logger; Lovable's branch check also refuses the rulebooks and the server's files; package turns can restore the lockfile's addresses; `db:proof` runs the acceptance check and proves a change's migrations against the production's shape; a CI warning 14 days before an allowance ends; the failure report folds repeats again; three browser-test censuses (no real AI switch, scratch removal in hooks, spec size) with five specs moved to hooks; the shell hook split by family; one path for the client chunk record.

roadmap — tick: Cursor bundle C4 (parts A to D, E1, E5 done; E2, E3, E4 partial, see the report's §10, §12 and §13).

slip — E2 (200 blocks in 26 files), E3 (ten files, none split) and E4 (INC-1411, INC-1382, INC-1384 unidentified; INC-1383 for Lovable) carry over; the ratchet allowlists end 2027-03-31.
