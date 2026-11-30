# CURSOR BUNDLE C4 — the foundation close's last Cursor lane — report
Base: dev 49e97980e · Final code commit: a72905556 (CI success on it) · Brief: docs/governance/briefs/cursor-bundle-c4.md (sha256 7e32123eecdbc47c6238fc2fef7f981bda23679e796ddf40d2d5b0170b19fccb)
Review: READY · 0 BLOCKER · 1 MAJOR · 3 MINOR · on d67a70a, and the D3 fix a72905556 read again (§10)

The MAJOR is E4: three of its four INCs are neither fixed nor named by a failure body (§12). The MINORs are E2 partial (§10), E3 partial (§10) and INC-1383's cause read from the code, not from a failure body (§12, §13). None is hidden: the brief allows E2 and E3 to be left in part, named in §12.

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
| E5 | the hook split; one client record path; the typed holds | done | a7d8b7d52 |

Steps: 1 (orient, census) done; 7 (the checks) done on the tree before the D3 fix, §5, with the touched tests, typecheck and the laws re-run after it; 8 (the self-review) done; 9 (the push) d67a70a7e, then a72905556 (§11); the CI section is §11.

## 2. Files changed

`git diff --name-only 49e97980e` (65 files, plus the new files listed by `git ls-files` in the same commits):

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
src/server/log.ts
supabase/migrations/20261130095700_b1f63b3d-c700-4c4b-9131-a74ab7870380.sql
```

(The run of `git diff --name-only 49e97980e..HEAD` in the review counted 65 paths; the list above is that output with the new files in it.) Every path is in the brief's scope by area or in the standing allowance. `scripts/conformance/shared-values-allowlist.txt` is the one allowlist outside the brief's own list; it is a `scripts/conformance/` allowlist, which Part E's scope names.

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

- Added: DOORS-25, DOORS-26; CF-LVB-26; SMP-10, CF-SITEMAP-CACHE-1, CF-SITEMAP-CACHE-2; CF-LOG-3; CF-LOCK-3 (CF-LOCK-1 also fails on an empty address); CF-DBP-10, CF-DBP-11, CF-DBP-12; CF-EXPIRY-1, CF-EXPIRY-2, CF-EXPIRY-3; EFR-8; CF-E2E-AI-1, CF-E2E-AI-2; CF-E2E-FINALLY-1, CF-E2E-FINALLY-2; CF-E2E-SIZE-1, CF-E2E-SIZE-2; BC-REC-1. Each census names its planted bypass (the `-2` ids) and its caller in `scripts/conformance/wired.test.ts`.
- Red-first shown: DOORS-25 (old judge fails, new passes), EFR-8 (old `normaliseSsr` fails), the acceptance check (a planted stale line in `scripts/acceptance-doors-allowlist.txt` made `db:proof` FAIL with the guard line; the file was restored). DOORS-26 is a positive control and was green on both judges (stated in stop 1).
- Changed spec ids: no assertion changed shape. `admin-services.spec.ts` SV-1: the two refused calls use `e2e-sv-no-such-feature` where they used a real key (E1). The moved specs keep titles and bodies; only the removal moved.
- `bun run typecheck`: `tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json` clean on the final tree.
- `bunx vitest run scripts --maxWorkers=2`: the first run after Part E had one failure, CF-LANES-4 (a hook that writes `languages` in `i18n-bundle.spec.ts`), fixed at its root by one allowlist line (d67a70a7e); the checks' laws pass on the final tree.
- `bun run checks`, last line: `checks: 38 PASS · 0 FAIL · 26 NOT RUN · 805s`. First lines: `PASS laws-first › scripts/ tests first (INC-1030) (166s)`, `PASS laws-first › changed folders' unit tests (INC-1030) (15s)`, `PASS laws-first › Semgrep ERROR on changed files, CI's pins (INC-1030) (7s)`. NOT RUN, each with its reason in the log: `scope › Decide whether the lanes run`, `scope › Index the code tree the lanes prove` (the Actions API's artifacts exist only in a GitHub run); `build-and-check › Workflow lint (actionlint, pinned)` and `secrets-scan › Secrets scan (gitleaks, pinned)` (the pins are linux/x64, this machine is darwin/arm64); `Install dependencies` in build-and-check, component-tests, i18n-usage-map, dependency-audit and e2e-preflight (the dependencies are installed; a package change is its own turn); `dependency-audit › Audit` (the advisory service is not reachable from here); `e2e-preflight › Cache bun install`, `Bun cache hit?`, `Migration parity preflight (staging)` (staging credentials the script never holds); the six `e2e › Download … / Verify … / Publish … / Verdict` steps (they merge the lanes' artifacts from GitHub); `promote › Promote token present (DEC-210)`; `semgrep › Upload SARIF` and its warning step (GitHub's code-scanning upload).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-bundle-c4.md --at 442bab1ad`: `[check-go] no finding`.
- Browser, by id, `mobile-360` and `desktop-1280`, 0 retries, `bun run e2e:local`: `admin-services.spec.ts` SV-1…SV-6, `i18n-bundle.spec.ts` IB-1 and IB-2, `one-line-slots.spec.ts` OLS-5, `mfa-stepup.spec.ts` MF-9, `i18n-sign-in-language.spec.ts` D239-E6: `21 passed (1.7m)`, `1 skipped` (OLS-5 on `desktop-1280`, which the spec skips by design). The `[ssr-error]` count of the run: the log was not read for it beyond the pass lines (§12). No changed spec ran whole. CI's repeat lane is the proof of repeatability (DEC-283).
- `bun run db:proof` (final tree) LAST line: `db:proof PASS (production-shaped) — applied 579/579, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (126 write doors), CLI 2.120.0, cold, 58 s`.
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
- The first red (run 46412395343) cost one push and about 35 minutes; nothing else red on this pull request.

## 12. Limits

- E4: the failure bodies of INC-1411, INC-1382 and INC-1384 could not be read — the brief names the tests of none of them, and no file I can read maps an INC number to a test. The flake ledger on `ci-evidence` (read by `gh api` GET) holds three repeated candidates since 20 November that may be those: `admin-guides.spec.ts` AG-1 ("[e2e:ag] AG-1 /admin/errors did not draw", 4 entries), `dialogs.spec.ts` DLG-E5 ("style-dialog: the page did not scroll", 4 entries) and `admin-listings.spec.ts` AL-31 ("[e2e:session] injected identity mismatch … page holds no session", 3 entries). They are candidates, not matches; none was changed.
- E4, INC-1383: the lane's CI log (`gh run view --job`) carries no `[e2e:crawl]` lines for the failing attempt, so the cause below is read from the code, not from a failure body.
- E1, E2: no real `ai_features` key was written locally; the browser run wrote scratch rows on ethio-staging only (SV-6's own scratch feature, the scratch languages, the scratch category), each removed by its hook.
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
- Part D3, CI: a shaped proof cannot run on a lane's own database (the planted legal versions hold every user at `/legal/accept`); it needs a separate job with a database of its own. A change file whose version sorts BEFORE an already-applied migration also makes the second `migration up --local` of `db:proof --shaped` refuse out of order; the shaped pass assumes the turn's files are the newest.
- AGENTS.md says to read the evidence at the raw ci-evidence addresses, and rule 50 forbids `curl`; I read the flake ledger by `gh api` GET (a read) and the run logs by `gh run view`. The supervisor may rule whether that is the intended route.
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

INC — a server entry the branch guard does not list: `src/start.ts`. Class: a guard that names files by hand. Owner: the next guard turn.

INC — `src/routes/api/feed.ts` and `src/routes/api/seller.ts` read the database without `versionCache`; the sitemap index reads one count uncached. Class: public-path database work not version-cached. Owner: the before-launch list.

register row — `scripts/client-record.mjs` | the one spelling of the client's chunk-module record path | read by `scripts/check-bundle-size.mjs`, `scripts/bundle-closure.mjs` (`readChunkModules`), `scripts/check-build-only.ts` | BC-REC-1.

register row — `scripts/restore-lock-addresses.ts` | puts back the registry addresses Bun elides from `bun.lock` after a package turn | CF-LOCK-1, CF-LOCK-3.

register row — `scripts/ci/turn-migrations.sh` | the one definition of the migration files a turn adds or changes against a ref | `scripts/db-proof.sh` | CF-DBP-10 (no lane plants rows), CF-DBP-11.

register row — `scripts/ci/allowance-expiry.ts` | a CI warning for a dated allowance within 14 days of its end | `.github/workflows/ci.yml` build job | CF-EXPIRY-1…3.

register row — `scripts/conformance/e2e-ai-keys.test.ts`, `e2e-scratch-removal.test.ts`, `e2e-spec-size.test.ts` | the three browser-test hygiene censuses | CF-E2E-AI-1, CF-E2E-FINALLY-1, CF-E2E-SIZE-1.

register row — `.cursor/hooks/` | the shell hook, split by family: `refuse-env-print.ts` (entry), `hook-types.ts`, `lex.ts`, `env-forms.ts`, `args.ts`, `judge-git.ts`, `judge-packages.ts`, `judge-programs.ts`, `judge.ts`, `answer.ts` | CF-ENVHOOK-1…8.

changelog — Cursor bundle C4: the menus' permission list reads the role cores (migration awaiting apply); the ads' sitemap is version-cached; the root route's server lines use the one logger; Lovable's branch check also refuses the rulebooks and the server's files; package turns can restore the lockfile's addresses; `db:proof` runs the acceptance check and proves a change's migrations against the production's shape; a CI warning 14 days before an allowance ends; the failure report folds repeats again; three browser-test censuses (no real AI switch, scratch removal in hooks, spec size) with five specs moved to hooks; the shell hook split by family; one path for the client chunk record.

roadmap — tick: Cursor bundle C4 (parts A to D, E1, E5 done; E2, E3, E4 partial, see the report's §10, §12 and §13).

slip — E2 (200 blocks in 26 files), E3 (ten files, none split) and E4 (INC-1411, INC-1382, INC-1384 unidentified; INC-1383 for Lovable) carry over; the ratchet allowlists end 2027-03-31.
