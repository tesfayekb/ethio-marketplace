# Stage 2, Cursor's task b12: the gate's proofs, Stage 2's test findings, and today's follow-ups — report
Base: dev ca1d7be89 · Final commit: 79af22239 · Brief: docs/governance/briefs/cursor-stage2-b12.md (sha256 16e8a2afd1be1f716341d3dafe396eec4842094b55ffadeb3cb2a0d415bc037d) · Rulings: docs/governance/briefs/cursor-stage2-b12-ruling-1.md (sha256 fd4e1a2badf76a8717553192c2123e499f9682b6626a5908257ba7f4d4ecb196, confirmed by the supervisor as the one sent) and docs/governance/briefs/cursor-stage2-b12-ruling-2.md (sha256 d290daec751cec0829f6124f71e423744624122af188691fd8c504e27bd1740f; the message that carried it stated none, §10)
Review: READY · 0 BLOCKER · 1 MAJOR · 2 MINOR · on 79af222

CI: dev's `ci-status.md` reads `24290c11b` SUCCESS (run 49021047548, 2026-12-12T20:28:02Z); this pull request's last code commit `79af22239` is SUCCESS (run https://github.com/tesfayekb/ethio-marketplace/actions/runs/49041140913, completed 2026-12-12T23:58:27Z; 45 pass, 2 skipping, one flaky pass named in §11).

## 1. Done / not done, by part and step

Done, in order (one chat for the whole task, one STOP and one QUESTION on the way, each answered by a ruling):

- Step 0 (`36f17d1b6`): lane `cursor/stage2-b12` from `origin/dev` at `ca1d7be89`; the brief saved by scripted copy (sha256 equal to the stated one); roadmap line 3 names it.
- Step 1, the census: `docs/governance/reports/cursor-stage2-b12.stop-1.md` (every Part A and Part D open check at the base, with its command and hit; every key word the brief asked for).
- Step 2, Part A: A1 the notice allowance beside the other lists (`a4ba07b0c`, `066ac012b`); A2 the entry's closure in the branch guard (`0145228c4`); A3 INC-1474, `countText` retired (`b8e1006d8`).
- Step 2, Part D (the script and test items): INC-1500 and INC-1492 (`c25f1dad0`), INC-1497 (`8c91b34c4`), INC-1503 (`8b641df96`), INC-1534 (`12f27735e`), INC-1535 (`d0e93bbd5`), INC-1589 (`3e74756c3`), INC-1590 (`bc0286d3c`), INC-1566 (`56bef9314`), INC-1557 (`b50081f2a`), INC-1575 (`de7618c06`), INC-1564 (`64fa73e8e`), INC-1512 (`08baba1c5`). INC-1583 and INC-1584 were already FIXED at the base (`707052da3`, `6bd1f4729`), named FIXED in the census and dropped.
- Step 2, Part B: B1 the lane seed, its workflow step and its census (`922c6ae7a`); B2 the three end-to-end proofs SJA-13, SST-12, PLT-7 and the four premises that now read the seed's state (`9a6de74ae`).
- Step 2, Part C: the migration (`e4eebc86d`, `35a2dc2fa`, the guide `476771a6c`).
- Step 3, the MIGRATION STOP (`f5bf78fed`, `docs/governance/reports/cursor-stage2-b12.stop-1.md`); the supervisor applied the file on ethio-staging and answered with ruling 1 (`179280d1a`).
- Step 4: the types patch, `p_set?: string` on `screening_test_claim`'s `Args` (`b83fe7204`).
- Ruling 1's items: INC-1315 `src/server.ts` reads the stack through `errorStack` (`4a175b681`); C1 and F1, SPT-1 and SPT-5 aim their claim at their own set and leave the serial lane (`3c7b4f1f2`); INC-1586 the scratch-market maker reaps its slot before it refuses (`bada61f11`); INC-1588 the three K2 siblings of b9 in the ad translation specs (`bce1ba140`). F2 to F6 did not join this lane (ruling 1).
- The QUESTION (`747d13562`, `docs/governance/reports/cursor-stage2-b12.stop-2.md`): INC-1587. Ruling 2 (`c2b6997e8`) chose option A: this lane lands neither half; the Records carry INC-1587 OPEN. Its other item: the counts spec's `afterEach` chain (`79af22239`).
- Step 5: every browser run named in §5, against ethio-staging with the migration applied, both Chromium projects, retries 0, each alone, logs kept.
- Step 6: the gate on the final tree (§5), the brief's go check, the first-download comparison (§5), the self-review (the Review line above; its headings are answered in the chat message that closes this turn), `gh pr ready 210`, one push (`79af22239`), then `gh pr checks 210 --watch`.
- Step 7: this report.

Not done, and why:

- INC-1587 (the lanes' weights): ruling 2 option A. Its census is in stop 2; its Records line is in §14.
- INC-1459 (the nightly's parity smoke): its recorded Fix is a wrangler pin raise in `package.json` and the lockfile, which the brief's FLAGS (no-package-change) and rule 50 forbid; a package turn owns it (stop 1, question 4; ruling 1 kept it out).
- INC-1533 and the rule 20 sentence of INC-1512: both edit `.cursor/rules/*.mdc`, which rule 00 and rule 50 forbid without the SCOPE naming the file (stop 1, question 5). INC-1512's census and the TR-49 fix are done.
- INC-1588's prevention (a census of code-shaped literals in `e2e/` specs): ruling 2 accepted my reasoning; the next Cursor tests-and-CI lane owns it (§14).
- Never mine to do: the merge of this pull request; the apply on ethio-prod (§10, Operator's steps).

## 2. Files changed

`git diff --name-only ca1d7be89` at the last code commit `79af22239` (81 files; this report is added by its own commit):

```
.github/workflows/local-backend-proof.yml
docs/features/ci-guards.md
docs/features/ci-local-backend.md
docs/features/e2e-harness.md
docs/features/notifications-core.md
docs/features/screening-judges.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b12-ruling-1.md
docs/governance/briefs/cursor-stage2-b12-ruling-2.md
docs/governance/briefs/cursor-stage2-b12.md
docs/governance/reports/cursor-stage2-b12.stop-1.md
docs/governance/reports/cursor-stage2-b12.stop-2.md
docs/tracking/intentional-deletions.txt
e2e/ad-translation-counts.spec.ts
e2e/ad-translation-jobs.spec.ts
e2e/admin-monetisation.spec.ts
e2e/admin-screening-reject.spec.ts
e2e/admin-services.spec.ts
e2e/admin-shell.spec.ts
e2e/admin-translations-governance.spec.ts
e2e/global-setup.ts
e2e/global-teardown.ts
e2e/helpers/ad-translation.ts
e2e/helpers/countries.ts
e2e/helpers/country-slot.ts
e2e/helpers/door-answer.ts
e2e/helpers/lane-seed.ts
e2e/helpers/language-reap-plan.ts
e2e/helpers/scoped-base-roles.ts
e2e/helpers/scratch-market-rows.ts
e2e/helpers/scratch.ts
e2e/helpers/screening-judge.ts
e2e/helpers/screening-moves.ts
e2e/helpers/screening-reads.ts
e2e/helpers/screening-tables.ts
e2e/helpers/screening-test-sets.ts
e2e/helpers/ui.ts
e2e/legal-admin.spec.ts
e2e/legal-doors.spec.ts
e2e/my-listings-levels.spec.ts
e2e/my-listings-promote.spec.ts
e2e/screening-judge.spec.ts
e2e/screening-photos.spec.ts
e2e/screening-pipeline.spec.ts
e2e/screening-test-sets.spec.ts
e2e/screening-words.spec.ts
roadmap.md
scripts/ci/local-backend-db.sh
scripts/ci/lovable-branch-guard.sh
scripts/ci/lovable-branch-guard.test.ts
scripts/conformance/door-answers.test.ts
scripts/conformance/door-answers.ts
scripts/conformance/e2e-branches-allowlist.txt
scripts/conformance/e2e-branches.test.ts
scripts/conformance/e2e-helpers-allowlist.txt
scripts/conformance/e2e-helpers.test.ts
scripts/conformance/e2e-menu-rows-allowlist.txt
scripts/conformance/e2e-menu-rows.test.ts
scripts/conformance/e2e-spec-size-allowlist.txt
scripts/conformance/e2e-spec-size.test.ts
scripts/conformance/format-allowlist.txt
scripts/conformance/lane-seed.test.ts
scripts/conformance/notice-events-allowlist.txt
scripts/conformance/notice-events.ts
scripts/conformance/scratch-market-removal.test.ts
scripts/conformance/scratch-market-removal.ts
scripts/conformance/wired.test.ts
scripts/e2e-select.test.ts
scripts/e2e-select.ts
src/features/admin-ai/ai-page.tsx
src/features/admin-ai/ai-service.ts
src/features/admin-ai/ai-spend-days.tsx
src/integrations/supabase/types.ts
src/lib/error-stack.census.test.ts
src/server.ts
src/test/country-slot.test.ts
src/test/language-reap-plan.test.ts
src/test/scoped-base-roles.test.ts
src/test/screening-tables.test.ts
supabase/lane-seed/screening-gates.sql
supabase/migrations/20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql
```

New files (21, the lines with status A of `git diff --name-status ca1d7be89..HEAD`): each is tracked, proven by `git ls-files --error-unmatch` over the list, 21 of 21: the brief, both rulings and both stop reports; `e2e/helpers/{lane-seed,scoped-base-roles,screening-reads,screening-tables}.ts`; `e2e/screening-{photos,test-sets,words}.spec.ts`; `scripts/conformance/{e2e-branches,e2e-menu-rows,lane-seed}.test.ts` and the two allowlists `e2e-branches-allowlist.txt`, `e2e-menu-rows-allowlist.txt`; `src/test/{scoped-base-roles,screening-tables}.test.ts`; `supabase/lane-seed/screening-gates.sql`; the migration `20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql`. One file moved: `scripts/notices/allowlist.txt` → `scripts/conformance/notice-events-allowlist.txt` (A1, declared in `docs/tracking/intentional-deletions.txt`).

Files the brief's SCOPE did not name, and why each is here: `scripts/ci/local-backend-db.sh` (the one function that applies the seed, `apply_lane_seed`, beside the ledger check it follows; named in stop 1's FILES, the supervisor continued; §10); `src/server.ts`, `src/lib/error-stack.census.test.ts`, `src/integrations/supabase/types.ts` (ruling 1, items 6 and the types patch); `e2e/ad-translation-jobs.spec.ts`, `e2e/helpers/ad-translation.ts`, `e2e/helpers/countries.ts`, `e2e/helpers/country-slot.ts`, `e2e/helpers/language-reap-plan.ts`, `e2e/helpers/screening-judge.ts`, `e2e/helpers/screening-test-sets.ts`, `src/test/country-slot.test.ts`, `src/test/language-reap-plan.test.ts` (ruling 1, items 3 and 7); the two rulings.

## 3. Behaviour contract — answer tables before → after

Everything is today's except the brief's numbered changes and the rulings' items.

| thing | at `ca1d7be89` | now |
|---|---|---|
| `screening_test_claim` arguments | `(p_limit integer, p_rules_version text)` | `(p_limit integer, p_rules_version text, p_set uuid DEFAULT NULL)`; one function of the name; a call of two arguments is the claim as it was |
| its refusals | `badValue:limit` (limit null, below 1 or above 20), `badValue:rulesVersion` (null, empty, over 40) | the same two, in the same order, then `badValue:set` (a set id not in `screening_test_sets`) through `door_refuse`, so the one `door_refused` shell answers it |
| what it reads | every set's runs | with `p_set`: that set's running runs (the abandon-and-close loop, the closing of items an abandon could not take, the claim of due items) and that set alone (the open-what-is-due loop); without or NULL: every set, as before |
| its body | md5 `dea8be05786443d08de043b59ebc7153` | md5 `7e2a4045d6eecc97c8ae8188b1206f4a`; the five named changes and no other line (the supervisor diffed it, ruling 1) |
| its grants | service role only (REVOKE FROM PUBLIC, anon, authenticated) | restated on the new signature, same effect; no browser grant, no manifest line (it has none) |
| `runTestWorker(script)` | claims every set | `runTestWorker(script, set?)`: the set goes to the claim as `p_set` |
| `runTestWorkerUntil(script, done, rounds?)` | positional `rounds`, no other caller | `runTestWorkerUntil(script, done, { rounds?, set? })` |
| SPT-1, SPT-5 | `@global-state`, the serial lane | pass their own market's only set (`onlySetOf`); untagged, parallel |
| the AI console's call counts (month, today, by day, the by-day total) | en-US digits and grouping through `countText` | the reader's language through `tv` / `formatNumber` (the one number formatter); `countText` and its `Intl.NumberFormat("en-US")` are gone |
| the server's error line (`src/server.ts`) | `error instanceof Error ? error.stack…slice(1,4)` | `(errorStack(error) ?? "").split("\n").slice(1, 4)`; the same lines, read through the one reader; the census exception is removed |
| the lane's temporary backends | no seed | after the ledger check, `apply_lane_seed supabase/lane-seed/screening-gates.sql`: the site `second.pass_mark` band `[0, 1]` sealed (value stays 0), and `ai_features` `screening_first`, `screening_second`, `ad_translation` on; the two test-queue switches stay off; hosted databases never read it |
| the branch guard (`lovable-branch-guard.sh`) | a changed line of `scripts/route-budgets.mjs` is a ceiling line or a refusal | also a key line, a one-line entry, a reason or an entry's close inside the base's `ENTRY_CLOSURE` block, judged by shape and place; any other line of the file is still refused (CF-LVB-35, CF-LVB-36) |
| the scratch-market maker (`scratchCountryCode`) | refuses "every user-assigned code in slot N is taken" when every code of the worker's slot is held | once, reaps the slot's stale scratch markets (scratch form, older than the test's first draw, not handed out in this process) through `destroyCountry`, then draws; refuses only when none could be reaped or the second attempt fails |
| the setup's reaper (`e2e/global-setup.ts`) | no storage purge sweep; a stale market's scoped base role stopped the pass at `user_roles_protect` | sweeps the scratch key prefix of `storage_purges` rows the job never tried; removes a scratch staff account that holds a base role scoped to a stale market, before the market's rows; `removeScratchMarketRows` also deletes the market's staff notices |

No route, door other than `screening_test_claim`, screen other than the AI console's counts, string, or permission changed.

## 4. Censuses

- The census of step 1, every grep with its command and hit, is `docs/governance/reports/cursor-stage2-b12.stop-1.md`, §STEP 1 (the open checks of every Part A and Part D item at `ca1d7be89`, consumers, definition, tests, lists, old-file-readers, chunk-graph, premises, callee-codes, whole-app-calls, findings, gate-reach, seeded-gates, user-cases, WRITERS). The two items it left open were recorded and built after ruling 1; their census:
- INC-1586: a code is free only if no `countries` row holds it (`e2e/helpers/countries.ts`, the maker; `e2e/helpers/country-slot.ts`, the slot pool). COUNT of ruling 1, run at the final tree: `rg -l -e 'helpers/ad-page"' -e 'helpers/ad-translation"' -e 'helpers/countries"' -e 'helpers/crawl-fixtures"' -e 'helpers/failure-crawl-tests"' -e 'helpers/locations"' -e 'helpers/notice-paths"' -e 'helpers/screening-judge"' -e 'helpers/screening-moves"' -e 'helpers/screening-paths"' -e 'helpers/screening-test-sets"' e2e --glob '*.spec.ts' | wc -l` → 76, as the ruling states; CI's lanes run every one of those 76 files.
- INC-1587: `docs/governance/reports/cursor-stage2-b12.stop-2.md` (where the lanes' weights live, the committed copy against the evidence copy, the 745 s group); not landed (ruling 2, option A).
- INC-1588: `rg -n "function fingerprintOf|const fingerprintOf" e2e` → `e2e/helpers/ad-translation.ts:211` (exported) and `e2e/helpers/screening-paths.ts:135` (over another door, `screening_fingerprint`; no copy); `rg -n "afterEach" e2e/ad-translation-counts.spec.ts e2e/ad-translation-jobs.spec.ts` → the two chained blocks (`jobs:90`, `counts:82`), and the two blocks that make no scratch language (`jobs:547`, `counts:410`), which need no chain.
- The seed's readers, at the final tree: `rg --hidden -n "supabase/lane-seed" .github scripts e2e` → `.github/workflows/local-backend-proof.yml:546` (the one step) and `scripts/conformance/lane-seed.test.ts:8,28` (the census); `e2e/helpers/lane-seed.ts` names no folder.
- The claim's callers, at the final tree: `rg -n "screening_test_claim" src e2e` → `src/server/jobs/screening-test-run.ts` (the job, no set), `src/server/jobs/screening-test-run.test.ts`, `e2e/helpers/screening-judge.ts` (`runTestWorker`), `e2e/helpers/screening-reads.ts` (the browser-role probe, two arguments, expects "permission denied"), `src/integrations/supabase/types.ts` (the patch). Callers of `runTestWorker` / `runTestWorkerUntil`: `e2e/screening-test-sets.spec.ts` (SPT-1, SPT-5) and `e2e/helpers/screening-judge.ts`.
- Old-file readers: `rg -n "countText|scripts/notices/allowlist"` outside `docs/governance/**` → only `docs/tracking/intentional-deletions.txt:180` (the declaration) and the ledger's own text in `docs/tracking/incidental-findings.md:9256`; no code reads either.

## 5. Tests

Ids added (by area): SJA-13, SST-12, PLT-7 (B2, seeded backends only); CF-LSEED-1 to CF-LSEED-5 (B1); CF-LVB-35, CF-LVB-36 (A2); CF-MENUROW-1, CF-MENUROW-2 (INC-1503); CF-BRANCH-1, CF-BRANCH-2 (INC-1512); CF-E2E-SIZE-3, CF-E2E-SIZE-4 (INC-1564); CF-HELPERS-18 (INC-1566), CF-HELPERS-19 (INC-1557); CFD-4, CFD-5 (INC-1497); SEL-5, SEL-6 (INC-1500, INC-1492); SMR-6, SMR-7 (INC-1535, INC-1589); SBR-1 to SBR-3 (INC-1590); STB-1 to STB-3 (INC-1575); CSR-1 to CSR-5 (INC-1586); SLP-6 (INC-1588); the migration's own proof (a to e).

Ids changed or re-pointed, and why: SJA-9, SST-5, SPT-4 read `laneSeeded()` for the state they judge and record the branch (their premise "the gate is shut" now has two backends); PLT-1 skips on a seeded backend (its premise, the switch off, is broken by the seed; PLT-7 holds the on half; see the Review's MAJOR, §10 and §12); SPT-1, SPT-5 aim their claim (C1) and leave `@global-state`; SCP-1 reads its table list from the migrations (fourteen on staging); SCD-4 and TR-49 as INC-1557 and INC-1512 say; LG-7, LG-8 read the shell door's answer (INC-1497); the menu readers of `admin-services.spec.ts`, `admin-shell.spec.ts`, `legal-admin.spec.ts` are thin callers of `adminMenuRow` (INC-1503); CF-HELPERS-1 reads the helpers' exports (INC-1534, sixty-one dated lines of declarations that already carried a name); the format census's `ai-service.ts` allowance 6 → 4 (A3); PLT-3's malformed codes come from `malformedLanguageCodes` (INC-1588). The spec split (INC-1564) moved text, not tests' meaning: the base's `e2e/screening-pipeline.spec.ts` held 34 tests; it now holds 23 (SCP, SCD, SRA), with `screening-words.spec.ts` 4 (SWL), `screening-photos.spec.ts` 4 (SDP) and `screening-test-sets.spec.ts` 3 (SPT) = 34; the line multiset was checked at the commit. Prettier re-indented the whole bodies of SPT-1 and SPT-5 when their `{ tag }` argument went (they now stand as SPT-4 does): most of `3c7b4f1f2`'s diff is that, not new logic.

Red-first and planted evidence, each as it stands in a commit message or a stop report:
- the migration: the five named changes each fail the file's own proof when left out, one at a time under `bun run db:proof` (stop 1; the fifth needed a proof step added, `35a2dc2fa`);
- CF-HELPERS-19: red on the old SCD-4 (`b50081f2a`); CF-BRANCH-1/2: red on the old TR-49 (`08baba1c5`); SMR-6/SMR-7: red on the old files and on a planted spec (`d0e93bbd5`); CF-LVB-35: run now against the base's guard script put back in place (`Tests  1 failed | 33 skipped (34)`, exit 1) and against the lane's (`1 passed | 33 skipped (34)`, exit 0), the lane's script restored byte for byte (`cmp` equal, `git status` clean); each other census (CF-LSEED-5, CF-MENUROW-2, CF-BRANCH-2, CF-E2E-SIZE-4, CFD-5, CF-HELPERS-1's widening, SEL-5) carries its own planted test in its file;
- CSR-1 to CSR-5 (INC-1586): each proven red on a planted fault (a plan that never reaps, one that reaps a handed-out code, one that reaps a market made after the test began; stop 2);
- not red-first, by their nature: INC-1315 (ESC-1 passes with the exception removed), A1, A3, INC-1588 (SLP-6 proves the generator's shapes), the counts spec's `finally` (no test fails when `reapScreening` throws; the chain is read, and the two specs now share one form).

The gate on the final tree (`79af22239`), pasted:
- `bun run typecheck`: exit 0 (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`); `bun run lint`: exit 0 (`eslint . --max-warnings 0`).
- `bunx vitest run scripts --maxWorkers=2`: `Test Files  201 passed (201)` · `Tests  1198 passed | 1 skipped (1199)` · `Duration  218.43s`.
- `bun run checks`, its fast line: `checks (fast): 27 PASS · 0 FAIL · 966s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard`; its last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1060s`. The 28 NOT RUN, each with its reason in the log: the installs ("the sandbox's dependencies are already installed; a package change is its own turn"), the pinned linux/x64 binaries (gitleaks, actionlint, shellcheck, semgrep: "this machine darwin/arm64"), GitHub-only steps (the SARIF uploads), the advisory service, and the steps that need staging credentials or a temporary backend.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b12.md --at ca1d7be89`: `[check-go] no finding`.
- The four guards ruling 1 names for the countries work (`scripts/conformance/scratch-market-removal.ts`, `scripts/conformance/door-args.test.ts`, `scripts/doors/permission-register.test.ts`, `scripts/feed-bench.test.ts`) run inside the scripts suite above and the checks' component tests: 0 FAIL.
- The first-download comparison, `bun run build && node scripts/check-bundle-size.mjs` on a base copy (`git archive ca1d7be89`, `/tmp/ethio-scratch/cursor-stage2-b12/base/`) and on the tree at `bce1ba140` (no file under `src/`, `scripts/`, `supabase/` or `.github/` has changed since: `git diff --stat bce1ba140..HEAD -- src scripts supabase .github` is empty), both exit 0, "Bundle budget OK" (local builds read about 0.1 KiB under CI). The entry is 132.7 KiB in both. 37 of 65 pages are unchanged; 28 move by 0.1 KiB (`/admin/screening` by +0.2, `/auth_/callback` by −0.1): `/admin/ai`, `/admin/attributes`, `/admin/categories`, `/admin/countries`, `/admin/errors_/$group`, `/admin/impersonation_/$sessionId`, `/admin/listings`, `/admin/listings_/$listingId`, `/admin/listings_/$listingId_/edit`, `/admin/safety`, `/admin/safety-stop`, `/admin/safety_/{dials,exceptions,languages,log,policy,quality,readings}`, `/admin/screening`, `/admin/translations`, `/admin/users`, `/auth_/callback`, `/auth_/reset`, `/l/$slug`, `/my-listings`, `/my-listings_/$listingId`, `/my-listings_/$listingId_/edit`, `/post_/$listingId`, `/settings`. CORRECTION to stop 2, which said these are "all admin or signed-in pages": `/auth_/callback`, `/auth_/reset` and `/l/$slug` are public pages. The cause, chunk by chunk, read now from the two builds' `dist/client/assets` (316 chunks each): once the eight-character chunk-name hashes are masked, 314 of 316 chunks are byte-identical; the two that differ are `admin.ai` (A3: 27,395 → 27,338 characters, −57) and `app-version` (the build's version stamp, same size). The stamp changes every chunk's hash, so the hash strings the manifests carry compress differently: the ±0.1 KiB of the 28 pages is the compressed size of those strings, not source growth, and the only source-caused change is `admin.ai`, a page's own lazy chunk (`/admin/ai` itself reads +0.1 for the same noise). The nearest margin to a ceiling is `/admin/countries` at 0.4 KiB local (333.6 against 334); the public pages' nearest is `/l/$slug` at 0.5 (258.5 against 259). No page is inside the 0.3 KiB band locally, so no ceiling moves; CI's own measure is the judge (§11).
- `bun run db:proof` on the final tree: `db:proof PASS (production-shaped) — applied 673/673, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (147 write doors), CLI 2.120.0, cold, 96 s`

The browser runs (step 5), against ethio-staging with the migration applied, mobile-360 and desktop-1280, retries 0, each run alone, logs kept in the scratch folder of §12. By id, the brief's B2 and C1, and the owed runs of the two rulings; whole, the specs the brief and the rulings name:
- `e2e/screening-test-sets.spec.ts`, whole, two workers: 6 passed (SPT-1, SPT-4, SPT-5 in both projects; SPT-1 and SPT-5 ran in parallel, each on its own set).
- `e2e/screening-judge.spec.ts`, whole: 20 passed, 4 skipped (SJA-13 and SST-12 skip on a backend without the lane seed, as designed).
- PLT-3 and PLT-7, alone, `--grep "PLT-3|PLT-7"`, before the counts spec's `finally`: 2 passed, 2 skipped; and again alone after it (ruling 2, item 2): `2 skipped` · `2 passed (54.4s)`: PLT-3 passed in both projects, PLT-7 skipped in both (it needs the lane seed, so CI's temporary backends are its proof).
- `e2e/ad-translation-jobs.spec.ts`, whole: 16 passed.
- `e2e/screening-pipeline.spec.ts`, whole: 45 passed, 1 skipped (the stop test, desktop only, INC-1557).
- `e2e/screening-words.spec.ts` and `e2e/screening-photos.spec.ts`, whole: 16 passed.
- The other specs Part D changes, whole, alone, both projects, one worker, retries 0 (the brief's step 5; `step5b/` in the scratch folder): `e2e/my-listings-levels.spec.ts` 28 passed; `e2e/my-listings-promote.spec.ts` 10 passed; `e2e/admin-monetisation.spec.ts` 34 passed; `e2e/admin-screening-reject.spec.ts` 10 passed; `e2e/legal-doors.spec.ts` 34 passed; `e2e/legal-admin.spec.ts` 48 passed; `e2e/admin-services.spec.ts` 48 passed.
- `e2e/admin-shell.spec.ts`, whole: `1 failed` · `11 passed (5.2m)`. The one failure is IN-1 on desktop-1280 (`getByTestId('admin-section-categories')` not found within 10 s after the section's page loaded; no network error in its log). IN-1 and what it reads are not in the lane's diff (the lane changed `railOffers` and an import; IN-1 calls neither). Alone, `--grep "IN-1 "`, both projects: `2 passed (32.6s)`. I did not find its cause; CI's lanes ran this spec green (§11). Named in §13 (F7).
- `e2e/admin-translations-governance.spec.ts`, whole: `10 failed` · `4 skipped` · `18 passed (58.3m)`. Nine of the ten (TR-21, TR-22, TR-29, TR-31, TR-32, TR-46, TR-47, TR-48, TR-49, mobile-360) failed inside one stretch of this computer's lost name resolution (`fetch failed (ENOTFOUND) after 4 attempts` in the scratch-language and reaper helpers); alone, `--grep` on those nine ids, mobile-360: `9 passed (2.8m)`. The tenth, TR-30 on desktop-1280 (a test the lane did not change), waits 240 s for the pseudo-localization summary and read `3,690 of 4,538` rows when the wait ended; alone it fails the same way (`1 failed`), and the base copy (`ca1d7be89`, the same command) fails the same way at `3,872 of 4,538`; CI's smoke lane passed it in 72 s. So the lane did not cause it; from this computer to ethio-staging the generation runs at about a quarter of CI's speed. Named in §13 (F8).
- Not proven locally, and proven only by CI's temporary backends: the seeded branches (SJA-13, SST-12, PLT-7); the reaper's live maintenance pass over a stale market; the maker's reap-before-refuse wiring in `e2e/helpers/countries.ts` (its pure plan, `planSlotDraw`, is proven by CSR-1 to CSR-5); the 76 specs that import `countries.ts` through any helper.

Rule 20, the J-audit (e2e changed): J1 every row a new test makes is a scratch row from the existing helpers (scratch sellers, ads and markets of the `E2E-Scratch-` form; scratch languages `q` plus seven letters; scratch roles and staff); the lane seed's rows are no test's, and no test writes a real switch, band or mark (CF-E2E-AI-1). J2 not applicable (no sweep, no catalogue key). J3 every row is reaped in `afterEach` by `reapScreening` or by the market's one remover, and the counts spec's scratch languages now go even when that throws; SMR-6 and SMR-7 refuse any other spec deleting a table by the market key. J4 counts and lists are read by the database's truth or the door's shape guard. J5 locators are test ids and roles; no `.first()`, no `waitForTimeout`, no `test.only` in an added line (grep of the added lines). J6 every list assertion reads the test's own ad by its fact. J7 each fact is seeded before it is read (the premise after the fixture, `laneSeeded()` first). J8 SPT-1 and SPT-5 leave `@global-state` (each aims its own set); SCD-4 stays `@global-state` and skips every layout but one; no test is added to the serial lane. J9 no pooled identity is mutated: fresh accounts, no auth state written.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "count \?\? 0" e2e`; `rg -n "function fingerprintOf|const fingerprintOf" e2e`; `rg -n -A1 "await reapScreening\(reap\);" e2e/*.spec.ts`; `rg -n "global-state" e2e`; `rg -n "from\(\"(market_settings|listings)\"\)\.delete" e2e/*.spec.ts`; `rg --hidden -n "supabase/lane-seed" .github scripts e2e`; plus the censuses of §4.

- `e2e/admin-services.spec.ts:1513` (ASF-5) presses the emergency stop through its screen at both widths; CF-HELPERS-19 judges a call of the stop door by name and does not see it; its file header says ASF-4 and ASF-5 run alone. Reported as INC-1595 (ruling 1); left.
- `e2e/screening-readings.spec.ts` keeps its own `keysOf` and `latestAudit` beside the shared ones in `e2e/helpers/screening-reads.ts`: two dated lines of `scripts/conformance/e2e-helpers-allowlist.txt`; left (outside the INC-1564 split's files).
- `e2e/helpers/screening-paths.ts:135` has its own `fingerprintOf`, over another door (`screening_fingerprint`): not a copy of `e2e/helpers/ad-translation.ts:211`.
- `e2e/helpers/screening-reads.ts:70` (`screeningAudit`, a moved body) returns `count ?? 0`; the same form stands at `e2e/helpers/countries.ts:306`, `e2e/screening-pipeline.spec.ts:1387`, `e2e/my-listings-promote.spec.ts:106`, `e2e/my-listings-doors.spec.ts:84`, `e2e/admin-translations-governance.spec.ts:694,1362,1937`, `e2e/admin-translations-console.spec.ts:301`, `e2e/import-security.spec.ts:1028,1073`, `e2e/helpers/ui.ts:1159`. In a "a refused attempt wrote no audit row" proof a null count (never seen: the error is thrown first) would read as 0. Left; none is a read of a screen's number (CF-NUM-1, which lives on dev only, judges `src/`).
- The sixty-one declarations of a name an `e2e/helpers` module exports (INC-1534), each a dated line of the helpers allowlist; the specs keep their copies until their own turn.
- The matchers that judge a conditional outside a recording test: thirty-one counted sites, twelve dated lines of `scripts/conformance/e2e-branches-allowlist.txt` (they read a layout or a page's state, not a door's answer).
- The geometry tests of `e2e/admin-services.spec.ts` and `e2e/admin-shell.spec.ts` (and one in `e2e/submenu.spec.ts`) read a menu row's test id themselves: three dated lines of `scripts/conformance/e2e-menu-rows-allowlist.txt`.

## 7. Allowlists and guards

Data lines (not comments), base → now, by `bash` over `git show`: `scripts/conformance/e2e-helpers-allowlist.txt` 48 → 111 (+63: the sixty-one declarations of INC-1534 and two for `e2e/screening-readings.spec.ts`, each `<file> <name> | reason | 2027-03-31`); `e2e-spec-size-allowlist.txt` 11 → 10 (the `e2e/screening-pipeline.spec.ts#34` line removed: the file is 23 tests now, under rule 20's size); `e2e-menu-rows-allowlist.txt` (new) 0 → 3 (`admin-services.spec.ts#8`, `admin-shell.spec.ts#19`, `submenu.spec.ts#1`, each until 2027-06-30); `e2e-branches-allowlist.txt` (new) 0 → 12 (until 2027-03-31); `format-allowlist.txt` 11 → 11 lines, the `src/features/admin-ai/ai-service.ts` count 6 → 4 (A3); `notice-events-allowlist.txt` 1 → 1 (moved, the same line, A1); `docs/tracking/intentional-deletions.txt` 99 → 100 (`scripts/notices/allowlist.txt`).

Guards, each proven on a planted input in its own file and named in `scripts/conformance/wired.test.ts`: CF-LSEED-1 to 5 (`lane-seed.test.ts`, the seed's folder is named by the lane workflow alone; the hosted apply reads `supabase/migrations` alone; the seed's statements are the shapes it needs; its step runs once after the ledger check), CF-MENUROW-1 and 2, CF-BRANCH-1 and 2, CF-E2E-SIZE-3 and 4 (ceilings only fall), the notice census's moved allowance. The guard self-tests ran in the scripts suite (§5): 201 files, 1198 passed.

## 8. Strings

None. The brief's FLAG is no-new-string, and `git diff --stat ca1d7be89..HEAD -- src/i18n docs/generated public/i18n-usage.json` is empty; the `i18n-usage-map` and `string-scan` jobs of `bun run checks` are PASS. A3 changes how a count is written, not a key.

## 9. Migrations

- File: `supabase/migrations/20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql`; sha256 `43b6c3d7ec080aa901e3aa314c07eb8a0fa33e3fe94f765ae678281885a28f42` (unchanged since stop 1; the supervisor applied it on ethio-staging and read it back); mark `20261212220000`.
- The apply pairing line: `apply 41bae0ed-d9fd-4cf7-8448-eaf6822f6241 → expect mark 20261212220000`.
- The md5 of the new body, `md5(replace(prosrc, chr(13), ''))`: `7e2a4045d6eecc97c8ae8188b1206f4a` (old: `dea8be05786443d08de043b59ebc7153`).
- One `DROP FUNCTION public.screening_test_claim(integer, text)` (no CASCADE) and the three-argument `CREATE` in the same file; ruling 1 accepted it, applied by the operator's paste.
- `bun run db:proof`, last line, from the final tree: `db:proof PASS (production-shaped) — applied 673/673, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (147 write doors), CLI 2.120.0, cold, 96 s`

## 10. Departures

Every STOP and ruling of the turn: stop 1 (`f5bf78fed`, the migration) answered by ruling 1 (`179280d1a`); stop 2 (`747d13562`, the question about INC-1587) answered by ruling 2 (`c2b6997e8`).

- INC-1459: not built, a package turn owns it (brief FLAG no-package-change; ruling 1, item 4).
- INC-1533 and INC-1512's rule 20 sentence: not built, the next Cursor rules turn owns them (ruling 1, item 4).
- INC-1587: not landed, option A (ruling 2, item 1); Records carry its OPEN line.
- INC-1588's prevention: a census of code-shaped literals in `e2e/` specs does not exist (CF-FMT-1 reads number and date formatting only; the K4 census is the SQL one); a new one would flag the language and country literals of most specs at once and needs a dated allowlist, a harness decision; accepted by ruling 2, item 3.
- The two rulings' sha256: ruling 1's message stated none; I saved it by scripted copy (`cmp` equal to the attached file) and went on, which rule 00 calls a STOP; the supervisor then confirmed the saved hash as the one sent (ruling 2, item 4). Ruling 2's message stated none either; saved the same way, sha256 `d290daec751cec0829f6124f71e423744624122af188691fd8c504e27bd1740f`, not yet confirmed by the supervisor.
- `scripts/ci/local-backend-db.sh` is a file the brief's SCOPE did not name; it holds `apply_lane_seed`, so the seed is applied by the same library that runs the ledger check and `bun run db:proof` never calls it. Named in stop 1's FILES; no objection came. (Review, MINOR.)
- PLT-1 skips on a seeded backend (Review, MAJOR): the brief seeds the ad translation's switch on in every lane, so PLT-1's premise "the switch ships off" cannot hold on CI's backends; it runs only where the seed is absent (ethio-staging, locally). The brief's list of tests the seed moves did not name it. I did not verify that another CI test asserts the switch's shipped default.
- "The running test's start" (ruling 1, INC-1586): this Playwright version's `TestInfo` carries no start time; the maker uses the test's first draw (a market the test makes follows a draw of its own), keyed by `testId#retry`, plus a per-process set of the codes handed out. Named in `docs/features/e2e-harness.md`.
- `runTestWorkerUntil(script, done, rounds?)` became `(script, done, { rounds?, set? })`; `rounds` had no other caller.
- Prettier re-indented SPT-1's and SPT-5's whole bodies (§5).
- The brief's step 5 says "every spec file Part D changes, whole, alone"; rule 00 step 7 says no changed spec file runs whole locally unless the task wrote it new. I ran them (the list in §5) and say so; CI's lanes run them all as well.
- No file outside the brief's SCOPE, the standing allowance and the two rulings was changed.

Operator's steps:
1. After the merge, the ethio-prod apply of the one migration by the Apply migrations workflow (`20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql`, expect mark `20261212220000`); ethio-staging already holds it.
2. A Publish only if A3's page changes are visible: the AI console's call counts now follow the reader's language digits and grouping; no new string.
3. With the supervisor (F6): the stale scratch markets QM, XC and XK on ethio-staging are removed by a person's step, never a test's (INC-1590).
4. The scratch folder `/tmp/ethio-scratch/cursor-stage2-b12/` (§12) is the operator's to remove.

## 11. CI

The two-step read (rule 40), by `git fetch origin ci-evidence` and `git show`, then `gh pr checks 210`:

- Dev (the base's line), `docs/tracking/ci-status.md`: Commit `24290c11b6087cb64d3f8887fb95d9f33242bc47` (short `24290c1`) · Conclusion SUCCESS · Completed 2026-12-12T20:28:02Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/49021047548. That is dev's head today (`git rev-parse origin/dev` = `24290c11b`), a descendant of the base `ca1d7be89`; at the stop-1 read it was `005076d66` (SUCCESS, run 49008874347). No red of an earlier turn stood, so none was fixed first.
- This pull request, `docs/tracking/branches/cursor/stage2-b12/ci-status.md`: Commit `79af222398cfa32b112667876d054df4d9b87a90` (short `79af222`) · Conclusion **SUCCESS** · Completed 2026-12-12T23:58:27Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/49041140913 · "Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-a57784eddc91… (0 read)". The reported commit equals the pull request's head (`gh pr view 210 --json headRefOid`) and my last code commit; the run took 21m12s.
- `gh pr checks 210`: 45 pass, 2 skipping. The skipping two: "Promote to main (fast-forward on green)" (it runs only on `dev`) and "Lovable branch guard (DEC-413)" (the `pull_request_target` run is skipped for a `cursor/…` branch; "Lovable branch guard ran (INC-1460)" is pass). Every other job passed, among them: Build, typecheck, lint; Component tests; Changed test files, each alone; E2E preflight (migration parity, staging); the twenty lanes (1 to 16, smoke, email, webkit, repeat); Summarize temporary backend lanes; E2E (Playwright, ethio-staging); First-paint bundle budget (gzipped ceiling); Hardcoded string scan; i18n used-on map; Migration linter; Gitleaks; Dependency vulnerability audit; Semgrep; CodeQL.
- The twenty lanes' result artifacts (`e2e-results-1` to `-16`, `-smoke`, `-email`, `-repeat`, `-webkit`, downloaded and read as `results.json`): expected (passed) 3,340 · skipped 452 · unexpected 0 · flaky 1, which is the total line of `docs/tracking/branches/cursor/stage2-b12/local-backend-proof.md` (Passed 3340, Failed 0, Flaky 1, Skipped 452, Total 3793). The tests this lane's proofs rest on, each read in those reports: SJA-13 and SST-12 passed in both projects (lane 1), PLT-7 passed in both projects (the smoke lane), SPT-1, SPT-4 and SPT-5 passed in both projects (lane 2, with SPT-1 and SPT-5 untagged and parallel), PLT-3 passed, PLT-1 skipped (seeded, as designed), SJA-9 and SST-5 passed. So the three proofs that skip on ethio-staging ran and passed on the temporary backends.
- Lane job seconds in that file: 633 (lane 7) to 895 (lane 16); lane 1 886 s; the slowest lane overall is the repeat lane, 1157 s. The repeat lane did not repeat `e2e/admin-services.spec.ts`, `e2e/admin-translations-governance.spec.ts` and `e2e/legal-admin.spec.ts` (its budget, DEC-283: "Not repeated" lines).
- The one flaky pass: lane 7, desktop-1280, `e2e/admin-services.spec.ts` ASF-3 ("Dials draws every real-door row read only…"): attempt 0 failed at `e2e/admin-services.spec.ts:1349` (`expect(getByTestId('safety-dial-appeal.window_days-XD')).toBeVisible()`, 10 s, element not found), attempt 1 passed (CI's reporter ledgered it, `docs/tracking/flake-ledger.md`, one line for ASF-3 in all its 1,545 lines, so below the three-in-seven-days law). This lane's edits in that file are the menu readers and a helper (hunks at new lines 50, 827, 860, 866, 1114, 1282, 1532, 1640); none is in ASF-3's dial assertions, and I did not find the cause beyond the first attempt's error, so I name it and do not claim it unrelated: a market `XD` the safety overview listed was not drawn within 10 s. It is a finding for the supervisor (§13).
- Runs of this pull request, all classed: `49023952652` (the stop-1 push `f5bf78fed`, a draft, so the lanes were skipped): one red, "E2E preflight (migration parity, staging)", class (a) STAGING BEHIND, expected until the apply; `49033166517` (the stop-2 push `747d13562`, still a draft): success, 11m32s; `49041130908` (triggered by `gh pr ready 210`): cancelled, class (d), superseded by the push seconds later, no verdict; `49041137739` (Lovable branch guard, `pull_request_target`): skipped; `49041140913`: the run above. No re-run was made.
- Logs read: the two `ci-status.md` files, the branch's `e2e-last-failure.md` ("last E2E run 49041140913 passed"), `guards-last-failure.md` ("No failed build/guard jobs in this run"), `local-backend-proof.md`, `flake-ledger.md` (searched for ASF-3), the twenty `results.json`, and `gh pr checks 210`. Not read: the lane logs line by line (no lane failed; the twenty lane logs I fetched were searched for the three test names only: they print none, the reporter of a passing lane is quiet); `docs/tracking/local-backend-last-failure.md`.
- The final "every check green" line goes in the pull request's comment, not here.

## 12. Limits

- No secret was read or printed. The browser runs used the harness's own environment (ethio-staging); the hosted databases never receive the seed, so the second AI's real decision on a real market is proven only when the operator's switch is turned on there (the brief's limit).
- The seeded branches (SJA-13, SST-12, PLT-7) skip on ethio-staging; CI's temporary backends are their proof. SJA-9, SST-5, SPT-4 take their unseeded branch locally and passed.
- PLT-1 does not run on a seeded backend (§10).
- The ad translation's run itself (the worker, `JOB_SECRET`, a dispatched `job_run_claim`) is not reachable from a browser test and the brief adds no secret: PLT-7 proves the read side (the page's `public_listing` read with the switch on); the run is proven by `ad-translation-run.test.ts` and the b8 and b9 migration proofs (stop 1, question 6).
- `bun run db:proof` cannot apply the seed (CF-LSEED-1 allows one reader), so the proof stack has no seeded gate, by design.
- Not run by `bun run checks` on this computer (28 NOT RUN, §5): the pinned linux binaries, the GitHub-only uploads, the advisory service, the steps needing staging credentials or a temporary backend; CI runs them.
- Local browser runs, whole specs (§5): two reds remain unexplained by the lane and are not green locally: IN-1 on desktop-1280 (passed alone; cause not found) and TR-30 on desktop-1280 (fails the same way on the base; this computer's round trip to ethio-staging). One stretch of lost name resolution on this computer (`ENOTFOUND`) failed nine governance tests during the whole run; they passed alone. CI's lanes ran all of them green (§11).
- Not read: CI's evidence for this pull request's last commit until it completed (§11 says which logs were read); the e2e artifacts of lanes 1 to 16 for this run.
- The dev branch has moved to `24290c11b` since the base (24 files: `scripts/conformance/read-numbers.{ts,test.ts}` and files under `src/features/admin-listings`, `admin-safety`, `admin/audit`, `admin/translations`, `admin/users`, `notices`). `comm -12` of its changed names with this lane's 81 files is empty. I did not merge or rebase (rule 00). CF-NUM-1 (`read-numbers`) lives on dev and has not run over this tree; the lane's added `src/` lines hold no `?? 0` (grep of the diff).
- Scratch copies (the operator's to remove; the tool refuses `rm`): `/tmp/ethio-scratch/cursor-stage2-b12/` (notes, step 5 logs under `step5/`, `step5b/` and `step5c/`, the check logs, `base/` (a `git archive` copy of the base with a symlinked `node_modules`), the weighing copies of stop 2, the bundle builds, `report/`); and `node_modules/.cache/b12/` (scratch edit and comparison scripts, never committed).

## 13. Findings

- F2 / INC-1595 (§6): `e2e/admin-services.spec.ts:1513`, ASF-5, presses the emergency stop through its screen; CF-HELPERS-19 does not see it. On the before-launch list.
- INC-1587 (§14): the crawl spec `e2e/failure-crawl-admin-system.spec.ts` is one 745 s group (above LWM-11's 653 s) and the committed fallback weights lack 13 spec files; the evidence copy (the one the lanes plan from) lacks the three spec files this lane's split made, 69 s. `scripts/ci/lane-plan.ts` costs a file the weights lack at the median (47.4 s), which CF-LANES-2 cannot see.
- F3 and F5 (dated allowlist lines already): `e2e/screening-readings.spec.ts`'s copies and the sixty-one INC-1534 declarations.
- F4: with the three switches on in every lane, an ad that enters live on a temporary backend takes the screening route with stand-in judges; every test I read asserts the end state of its own ad and none reads a stray job, but the full lanes are the proof (CI).
- F7: `e2e/admin-shell.spec.ts` IN-1 failed once on desktop-1280 in a whole-spec run on this computer (`admin-section-categories` not found within 10 s after sign-in and the section's load, 60 s test budget, no network error in its log) and passed alone in both projects; CI's runs of the spec are green. One ledger line; the lane's diff does not touch what IN-1 reads.
- F8: `e2e/admin-translations-governance.spec.ts` TR-30 waits 240 s for the pseudo-localization summary; from this computer to ethio-staging the generation read `3,690 of 4,538` rows (the tree) and `3,872 of 4,538` (the base) when the wait ended, so it cannot pass here at either commit; CI's backend finishes in 72 s. A wait sized to CI's backend, not to a laptop's round trip; the supervisor decides whether it needs a line.
- F6: stale scratch markets QM, XC and XK on ethio-staging (the operator's step, §10).
- The flaky pass of ASF-3 in lane 7 (§11, `e2e/admin-services.spec.ts:1349`): the safety overview listed a market `XD` whose dial row the Dials page did not draw within 10 s on the first attempt. A scratch market another test made or removed between the overview read and the page's read is one reading; I did not prove it. One ledger line so far, below the three-in-seven-days law; the supervisor decides whether it needs an INC.
- `e2e/helpers/lane-seed.ts` throws on a half-seeded backend, naming what it found: if the operator turns one of the three switches on at ethio-staging, the tests that read the seed's state fail loudly until it is off again. By design (no test runs on a guess), recorded in `docs/features/e2e-harness.md`.
- A public page moves by a build stamp's noise: `/auth_/callback`, `/auth_/reset` and `/l/$slug` read ±0.1 KiB between two local builds of identical source for the same reason (`app-version`'s stamp rehashes every chunk), so a page with a margin under about 0.3 KiB can cross its ceiling on CI by chance; none is under 0.4 locally.

## 14. Records

DEC-346: the lane never edits the shared ledgers; these lines go word for word, with no numbers.

- INC — INC-1595 OPEN (cursor-stage2-b12 stop 1, finding F2; owner: the before-launch list): ASF-5 (e2e/admin-services.spec.ts:1513) presses the emergency stop through its screen, which CF-HELPERS-19 does not see because it judges a call of the stop door by name.
- INC — INC-1587 OPEN (cursor-stage2-b12 stop 2; owner: the next Cursor tests-and-CI lane). Cause: `e2e/failure-crawl-admin-system.spec.ts` grew to one 745 s group on mobile-360 (15 tests over the pages of `e2e/helpers/crawl-pages.ts` area admin-system), above LWM-11's 653 s ceiling, so one lane's wall time is at least 745 s whatever the plan does; and the committed fallback `scripts/ci/lane-weights.json` lacks 13 spec files, which CF-LANES-2 costs at the median file and cannot see. Fix: split that crawl spec by area (cursor-bundle-c6 part C's form), then re-weigh by `scripts/ci/lane-weights.ts` from a green all-lanes run. Prevention: LWM-12 in `scripts/ci/lane-weights.test.ts` (the files the committed weights do not hold, costed by tests × `medianCost`, at most SPREAD_LIMIT of one lane's mean seconds), landed with the re-weigh.
- INC — INC-1588 FIXED (cursor-stage2-b12): the three siblings and the afterEach chain in both ad translation specs. Its prevention, a census of code-shaped literals in `e2e/` specs with a dated allowlist, is owned by the next Cursor tests-and-CI lane.
- INC — the later word "FIXED in cursor-stage2-b12" on each Part D item built here, with its commit: INC-1575 (`de7618c06`), INC-1564 (`64fa73e8e`), INC-1557 (`b50081f2a`), INC-1566 (`56bef9314`), INC-1492 and INC-1500 (`c25f1dad0`), INC-1497 (`8c91b34c4`), INC-1503 (`8b641df96`), INC-1512 (`08baba1c5`; its rule 20 sentence waits for a rules turn), INC-1534 (`12f27735e`), INC-1535 (`d0e93bbd5`), INC-1589 (`3e74756c3`), INC-1590 (`bc0286d3c`), INC-1586 (`bada61f11`), INC-1588 (`bce1ba140`, `79af22239`), INC-1570 (`e4eebc86d`, the migration; `3c7b4f1f2`, its first callers), INC-1474 (`b8e1006d8`), INC-1315's server line (`4a175b681`). INC-1583 and INC-1584 were FIXED before the base (`707052da3`, `6bd1f4729`). INC-1459 and INC-1533 stay OPEN (a package turn; a rules turn).
- register row — a new row "a switch or band a test needs on a temporary backend" → the lane seed (`supabase/lane-seed/screening-gates.sql`, applied by `apply_lane_seed` in `scripts/ci/local-backend-db.sh` from `.github/workflows/local-backend-proof.yml` alone) → its census (`scripts/conformance/lane-seed.test.ts`, CF-LSEED-1 to 5) → exceptions: none.
- register row — the screening claim's row (`screening_test_claim`) gains "aimed by set": `p_set uuid DEFAULT NULL`, an unknown set is `badValue:set`, a call without it claims every set as before; callers: the test-run job (no set), `runTestWorker` and `runTestWorkerUntil` (SPT-1, SPT-5 pass their own).
- changelog — Stage 2 b12: the lane seed and the gate's end-to-end proofs; an aimed test claim; Stage 2's test findings
- roadmap — Stage 2, b12 (the gate's proofs): done; b11 (the e-mail sender) follows
- slip — none.
