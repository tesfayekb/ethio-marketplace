# CURSOR STAGE 2, PULL REQUEST T, PART 3 — the translation system's server part (ACT-037; DEC-565, DEC-575, DEC-580, DEC-581) — report
Base: dev 4c1f91454 (the lane's task commit 9ac8c95cf) · Final commit: c4a6df782 · Brief: docs/governance/briefs/cursor-stage2-t3.md (sha256 3da2854b182c71cf0baa0b45a47ed51c08083dae3c39519e045c96af4d947669)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on c4a6df7

The two MINOR findings of the review: (1) commit `9ba533bb5` left `TRS-2` red for one commit (fixed forward in `3a85ac3cd`; §10); (2) `src/server/translation-verdict.ts` reads `input.review as string` for the generated argument type that has no null (a cast with its reason written beside it; the type-casts guard passed; §13).

## 1. Done / not done, by part and step

- STEP 0 (task saved, `9ac8c95cf`) and STEPS 1 to 3 (census, Part 0's migration, the stop): done earlier; the stop report is `docs/governance/reports/cursor-stage2-t3.stop-1.md`. Ruling 1 (saved as `docs/governance/briefs/cursor-stage2-t3-ruling-1.md`) answered it.
- STEP 4 (the types patch, its own commit `da6c4540c`): done, as ruling 1 item 2 wrote it.
- Part 0 — the two verdict functions bound to the database's source: done (`20261205140822_9522fcc0-ae29-461e-a8b9-d85ac1d75b33.sql`), applied on ethio-staging by the operator and read back by the supervisor (ruling 1 item 1).
- Part A — the `numbered` field kind (`1da3a30e4`), the tasks `site_translation` and `translation_review` (`6408f3856`), the stamp reader (`60ef4c037`), GWC-11 (`bb0bcb4a4`), Google Translate removed (`f12b82c4a`): done.
- Part B — the checks module, both levels (`025f04222`): done.
- Part C — the body's `usedOn` (`c85189c1f`), the verdict module (`ee6503368`), the picker's list (`fe539db40`), the pipeline (`9d83d3df8`), the route in ten steps (`f3e8f0b4e`), the caller's deadline (`9ba533bb5`, `3a85ac3cd`), TR-47 / TR-48 and the documents (`ea2908cf6`), the guards' own lines (`c4a6df782`): done.
- STEP 7: `bun run typecheck`, `bun run lint` clean; `bunx vitest run scripts --maxWorkers=2` green; `bun run checks` no FAIL (§5); the owed browser run green (§5); `check-go` no finding; the self-review above.
- STEP 8: one push (`dcdab7053..c4a6df782`); the pull request stays a draft ([#173](https://github.com/tesfayekb/ethio-marketplace/pull/173)).
- Not done, by the brief's own limits: no real model is asked anywhere (§12).

## 2. Files changed

`git diff --name-only 9ac8c95cf..HEAD` (this lane's own work; the branch also carries the earlier lanes' commits under the same pull request):

```
docs/features/ai-gateway.md
docs/features/ai-services.md
docs/features/routes.md
docs/features/translations.md
docs/governance/briefs/cursor-stage2-t3-ruling-1.md
docs/governance/reports/cursor-stage2-t3.stop-1.md
docs/tracking/intentional-deletions.txt
e2e/admin-translations-governance.spec.ts
scripts/conformance/door-words-allowlist.txt
scripts/conformance/format-allowlist.txt
scripts/conformance/provider-errors-allowlist.txt
scripts/conformance/shared-values-allowlist.txt
src/features/admin/translations/translations-service.test.ts
src/features/admin/translations/translations-service.ts
src/integrations/supabase/types.ts
src/lib/schemas/translate.ts
src/routes/api/translate.route.test.ts
src/routes/api/translate.test.ts                 (deleted)
src/routes/api/translate.ts
src/server/ai/gateway.census.test.ts
src/server/ai/gateway.test.ts
src/server/ai/gateway.ts
src/server/ai/providers/google-translate.ts      (deleted)
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/ai/template.ts
src/server/ai/translate-tokens.ts
src/server/translation-checks.test.ts            (new)
src/server/translation-checks.ts                 (new)
src/server/translation-languages.test.ts         (new)
src/server/translation-languages.ts              (new)
src/server/translation-pipeline.ts               (new)
src/server/translation-verdict.test.ts           (new)
src/server/translation-verdict.ts                (new)
supabase/migrations/20261205140822_9522fcc0-ae29-461e-a8b9-d85ac1d75b33.sql (new)
```

Every path is in the brief's SCOPE (by area) or the standing allowance. `src/integrations/supabase/types.ts` is the supervisor's patch (ruling 1 item 2). The report itself and `roadmap.md` line 3 (already naming the brief) are the only other writes.

## 3. Behaviour contract — answer tables before → after

`POST /api/translate` (every row of today's contract holds except the brief's numbered changes):

| Case | Base | Now |
| --- | --- | --- |
| Body ceiling, caller without `translations:machine`, content type, encoding, schema | `defineRoute`'s answers | the same; an item may carry `usedOn` (optional, strict, bounded) |
| Language scope refused | 403 `languageNotAssigned`, nothing spent | the same, now also from the kit's door (`permissionDenied:language`) |
| Target the provider does not list | 422, nothing spent | 422 from the kit's `badLanguage`, nothing spent |
| Language's base text locked | not read | every item `failed` with its code, no model asked |
| Press dial spent | 429 before any provider call | the same, taken after the kit (a refused target spends no press) |
| Feature off / budget / unavailable on the first chunk | 409 / 503 before any write | the same |
| A later chunk fails | its keys `providerUnavailable`, others written | the same, chunks of 25 asked together four at a time |
| Writer refusal | fixed reason by code | the same |
| Answer body | `done`, `flagged`, `failed`, `flagRead` | the same keys, plus `outcomes` (one per written item: `approved`, `passed`, `held`, `stale`, `gone` or `unrecorded`, with its codes and review word) |
| Verdict | none | after each caller-written item, through the server's one hand (`translation-verdict.ts`); a failed call is logged and the item is `unrecorded` |

`GET /api/translate`: base returned the provider's list; now the runtime's picker list (`Intl.DisplayNames`), no provider read (TXL-2).

Gateway: the `translation` task and `translationLanguages()` are gone; two tasks join; `taskStamp` is the one reader of `{task, version, model}`.

Browser-visible change: none. The console's `TRANSLATE_CALL_MS` rose to 150 000 (the brief's deadline, TRS-12).

## 4. Censuses

- Callers of the removed provider: `rg -n "google-translate|translationLanguages|GOOGLE_TRANSLATE" src e2e scripts` — the only hits are `src/server/ai/gateway.census.test.ts:20` (the census's environment-name pattern) and `:355`, `:366` (its planted-bypass fixture); no production file names the provider or its secret.
- Verdict functions: `rg -n "ui_translation_verdict|entity_translation_verdict" src` — `src/server/translation-verdict.ts` only (code), `src/integrations/supabase/types.ts` (generated), tests; GWC-12 judges it.
- `E2E_FAKE_TRANSLATE`: `rg -n "E2E_FAKE_TRANSLATE" src e2e scripts .github` — set by `scripts/e2e-local.ts` and the workflows, read by `standInMode`; the brief's premise that `playwright.config.ts` sets it was wrong (ruling 1 item 5, accepted).
- Banned patterns over the diff: `rg` for `as unknown as`, `: any`, `@ts-ignore`, `@ts-expect-error`, non-null `!`, `?? 'ET'`-class defaults, key-shaped strings over `git diff 9ac8c95cf..HEAD` of non-test code — no hit but the one documented cast (§13). Literal `"am"` / `"en"` appear only in tests.
- Callers of an on-demand loader: no new one.

## 5. Tests

Added (ids from the diff): AIG-49, AIG-50, AIG-51, AIG-52, AIG-53, AIG-54, AIG-55, AIRS-6, GWC-11, GWC-12, GWC-13, TXC-1..15, TXV-1..4, TXL-1, TXL-2, TRR-12..20, TRS-12, TR-48.
Rewritten: AIG-39 (the marker rules now in `translate-tokens.ts`), TRR-1, 2, 3, 5, 9, 10 (the mock layer moved to the gateway and the verdict client), TRS-2 (the 150-second deadline), TR-47 (carries `p_source`).
Removed with their reasons: AIG-37, AIG-38 (the Google adapter's tests; the key-in-a-header law stays proven for the one provider left), AIG-40 → AIG-52, AIG-41 and AIG-42 → AIG-53, AIG-43 and AIG-44 (the language-list call; the picker's list is TXL-1, TXL-2), TRR-4 → TRR-13 (the kit's `badLanguage`), TRR-7 → TXL-2 (GET), and the file `src/routes/api/translate.test.ts` (the adapter route's own old test, declared in `docs/tracking/intentional-deletions.txt`).

Red-first: the migration's two source conditions were each proven by a planted mutation in `bun run db:proof` (`mutA.log`: the proof's case c1 raised "the source Another English text answered approved"; `mutB.log`: case c2 raised the same for the entity function; both under the scratch folder, then restored). GWC-11, GWC-12 and GWC-13 carry their planted-bypass fixtures inside `src/server/ai/gateway.census.test.ts` (each census is judged on a fixture that must be found and a clean one that must pass); I did not run a separate planted bypass of the production files. TXV-4's quoted refusal line is the migration's own line 74.

Totals read in this turn:
- `bun run typecheck`: clean. `bun run lint`: clean.
- `bunx vitest run scripts --maxWorkers=2`: `Test Files 186 passed (186) · Tests 1097 passed | 1 skipped (1098)`.
- `bun run checks`, fast line: `checks (fast): 27 PASS · 0 FAIL · 863s`; last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 966s`.
- NOT RUN (named, each with the tool's own reason): scope › Decide whether the lanes run; scope › Index the code tree the lanes prove; lovable-guard-ran › Judge the guard's run (GitHub-only reads); build-and-check › Workflow lint (pinned linux/x64 binary); build-and-check, component-tests, changed-tests, i18n-usage-map, bundle-budget › Install dependencies (the sandbox's are installed; a package change is its own turn); secrets-scan › Secrets scan (pinned linux/x64 binary); dependency-audit › Install dependencies and Audit (advisory service unreachable); e2e-preflight (4 steps; staging credentials never held); e2e (6 steps; GitHub artifacts); promote (4 steps; only CI promotes); semgrep › Upload SARIF and its warn step (GitHub-only).
- Owed browser run (local, against ethio-staging, 0 retries, by id, both projects): `23 passed · 1 skipped (2.9m)`. The skip is TR-25 in `mobile-360` (the brief's "in its one project"). Ids: TR-48 and TR-47 of `admin-translations-governance.spec.ts`; TR-11, TR-12, TR-13, TR-16, TR-23, TR-35 and "TR-scope AI" of `admin-translations-console.spec.ts`; TR-24 and TR-26 of `admin-translations-data.spec.ts`; TR-25.
- `[ssr-error]` lines in that run: 4, all `/api/translate flag read-back admin_list_translations: permissionDenied`, from TR-48 in the two projects (its machine-only scratch staff has no list permission, so the route's UI-only read-back answers `flagRead`; the writes and verdicts it asserts are unaffected). No other `[ssr-error]`.
- J-audit (`e2e/**` changed): `e2e/admin-translations-governance.spec.ts` only; TR-48 uses `staffSession`, `kitLanguage(…, lettersOnly)` scratch languages that the harness removes, no `waitForTimeout`, no `.first()`, no `test.only`, no real row.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-t3.md --at 9ac8c95cf`: `[check-go] no finding`.
- CI proves the rest: every other spec in its lane and the repeat lane.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "createClient|supabaseAdmin" src/server src/routes` for service-role use; `rg -n "fetch\(" src/server/ai src/routes/api/translate.ts`; `rg -n "translat" src/server --files-with-matches`.
- No new bypass of `aiCall`, `defineRoute`, `doorCall` or the verdict module found.
- `scripts/e2e-select.ts` (not in scope; INC-1500, §14) selects the `admin-translations` area by a folder that does not exist.
- `src/lib/refusal.ts`'s `splitRefusal` is used for the kit's door answer as the route's other doors do; no second parser.

## 7. Allowlists and guards

| Allowlist | Before → after | Line |
| --- | --- | --- |
| `scripts/conformance/door-words-allowlist.txt` | 32 → 33 | `door admin_translation_pipeline_kit \| a route reader: badLanguage answers the route's own 422, … \| permanent` (DW-2) |
| `scripts/conformance/format-allowlist.txt` | 10 → 11 | `src/server/translation-languages.ts (1) \| the picker's list: … \| 2027-04-30` (CF-FMT-1, L-2) |
| `scripts/conformance/provider-errors-allowlist.txt` | 53 → 52 | the AIG-38 outage-text line removed (its test left with the adapter) |
| `scripts/conformance/shared-values-allowlist.txt` | 10 → 11 | `e2e/admin-translations-governance.spec.ts::TR-48::languages \| … \| INC-1136` (CF-LANES-4) |
| `docs/tracking/intentional-deletions.txt` | +2 paths | `src/server/ai/providers/google-translate.ts`, `src/routes/api/translate.test.ts` |

Guards judged green by `bunx vitest run scripts` and `bun run checks`: PROVERR-1 (TXV-4 quotes the migration's line with the `// raised:` form), gateway census GWC-1…13, routes, door-words, format, shared-values, type-casts, deletions manifest. No ceiling moved.

## 8. Strings

None. The brief's flag is `no-new-string`; the checks' codes and review words are closed lists with no user-visible text here (Lovable's lane draws their words). `bun run checks` › i18n-usage-map: the build's map equals a fresh generation.

## 9. Migrations

- File: `supabase/migrations/20261205140822_9522fcc0-ae29-461e-a8b9-d85ac1d75b33.sql`
- sha256: `a5580360e55bccca84f820fe2f3375fbb15dbb2acde2f081f3df07636abb6009`
- Mark: `20261205160000`
- Apply pairing line: `apply 9522fcc0-ae29-461e-a8b9-d85ac1d75b33 → expect mark 20261205160000`
- Applied on ethio-staging by the operator (14:57Z, 5 Dec) and read back by the supervisor (ruling 1 item 1). Production: not applied; it waits for the bundle's merge (§14, operator's steps).
- `bun run db:proof` last line, final tree: `db:proof PASS (production-shaped) — applied 612/612, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (137 write doors), CLI 2.120.0, cold, 62 s`

## 10. Departures

- The migration stop and ruling 1 (STEP 3 and STEP 4): the file waited for the operator's paste; the types patch landed as its own commit.
- Commit `9ba533bb5` ("the translate call's own 150-second deadline (TRS-12)") landed while `TRS-2` was red: a chained command committed after the edit to TRS-2's expectation had failed. `commit --amend` is refused by the hook (final), so the fix is `3a85ac3cd`. Between the two commits the tree was red; the final tree is green.
- DECIDE-AND-NAME (brief): the new files' names and split (`translation-pipeline.ts`, `translation-languages.ts`, `translation-verdict.ts`, `translation-checks.ts`); chunks asked four at a time by a small local runner in `translation-pipeline.ts`; placeholders masked as `⟦n⟧` markers (bare, total-or-nothing restore); the picker's list via `Intl.DisplayNames`; the removed tests above; each guard line (§7) is a mechanical edit a guard demanded (DW-2, CF-FMT-1, PROVERR-1, CF-LANES-4).
- E2E scratch language codes are letters only (`^[a-z]{2,8}(-[a-z]{2,8})?$`), hence `kitLanguage(…, lettersOnly)` in the spec.
- Model fallbacks (the brief's STEP-2 premise): the provider's models page, fetched 2026-12-05T15:45Z, reads: "Our strongest reasoning model … Model code gemini-4-carbon"; "`gemini-4-argon` is deprecated. Effective December 15, 2026 … will automatically route to `gemini-4-carbon` … or use `gemini-4-neon` for faster responses"; and the Gemini 3 table: "Gemini 3.8 Flash | `gemini-3.8-flash`" with "Our previous-generation Flash model …" (the page's Gemini 4 table also lists `gemini-4-neon` and `gemini-4-hydrogen`). The translator's fallback is therefore **`gemini-4-carbon`** (the brief had `gemini-4-argon`, now deprecated, as the supervisor's reading of 28 Oct), and the reviewer's is **`gemini-3.8-flash`** (the most capable stable Flash model on the page that is not a preview and is not the translator's family). `GEMINI_TRANSLATE_MODEL` and `GEMINI_REVIEW_MODEL` override both; the two ids differ, so `reviewerIsTranslator` (GWC-11) holds. Page lines saved at `/tmp/ethio-scratch/cursor-stage2-t3/models-page-lines.txt`.
- Rulings of the turn: ruling 1 (items 1–5) followed as written; the `playwright.config.ts` premise correction accepted.

## 11. CI

- Base's CI (`dev` 4c1f91454, the brief's base): read at the start of the turn; the staging preflight on `dcdab7053` reported "STAGING BEHIND" for this lane's file until the operator's apply (run 47530597451), which ruling 1 item 3 said not to re-run.
- `origin/dev` moved to `53d9453c0` (49 files, none of this lane's files; it touches `src/features/admin-safety/**`, the locale files, `scripts/route-budgets.mjs` and `scripts/check-bundle-size.mjs`). I did not merge or rebase. The supervisor rules on it.
- This pull request's runs on `c4a6df782`: runs [47543797143](https://github.com/tesfayekb/ethio-marketplace/actions/runs/47543797143) and [47543801889](https://github.com/tesfayekb/ethio-marketplace/actions/runs/47543801889): both completed, every check that ran passed (22 pass: the three CodeQL analyses and CodeQL, Build/typecheck/lint, Changed test files each alone, Component tests, Dependency audit, E2E preflight (migration parity on staging, which the operator's apply had cleared), E2E (the verdict job), Gitleaks, Hardcoded string scan, Import gate, Listing-write seam, Lovable branch guard ran, Marketplace weight, Migration linter, Scope, both Semgreps, i18n used-on map). Four jobs were SKIPPED, not run: `E2E lanes`, `First-paint bundle budget`, `Lovable branch guard (DEC-413)` and `Promote to main`. Cause, read from the Scope job's log: `DEC-365 lanes: skipped: draft pull request` — the pull request is a draft (the brief keeps it one), so the browser lanes and CI's bundle-budget job did not run on this tree. They are not proven by CI yet; they run when the pull request is marked ready, which is the operator's act (the owed ids ran locally, §5; the local bundle check is §12). No red; no re-run.
- Earlier-turn reds fixed first: none read.

## 12. Limits

- Local page sizes: `node scripts/check-bundle-size.mjs` fails on `/admin/images`: "223.6 KiB + 0.1 KiB local allowance sits within the NEAR band (0.3 KiB) of its ceiling of 224 KiB". The same failure is on the unchanged base (`bun run checks` read `grew +0.0 since 4c1f9145`); CI's bundle-budget job judges; no ceiling moved (ruling 1 item 4). Every other page's number is under its ceiling.
- No real model is asked in any test or run: the stand-in answers and no key is in the sandbox, so the instructions' quality is proven only by the last part's test of a language.
- No language's AI approval is on, so on a real backend every text still waits for a person after this part.
- A request of more than 100 items is asked in waves of four chunks and can outlast its caller's 150-second deadline (the console never sends one).
- The picker's list holds two-letter codes only; a language with only a three-letter code cannot be added through it until Lovable's lane reworks the picker.
- The console draws no outcome and sends no `usedOn` until Lovable's lane.
- The meter counts the characters of the texts sent, as today, against a price a character that was set for the removed provider.
- `bun run checks` NOT RUNs are named in §5; the browser lanes beyond the owed ids are CI's.
- Logs read: `checks.log`, `e2e-run.log`, `db-proof-final.log`, `vitest-scripts.log` of this turn. Logs of CI runs are read in §11 only as far as the table says.
- Scratch folder: `/tmp/ethio-scratch/cursor-stage2-t3/` (scripts, logs, `build-base.log`), the operator's to remove.

## 13. Findings

- `src/server/translation-verdict.ts` (the `p_review` line): the generated `Args` type has no null for an argument with no default, though the database function reads null as "no review answered"; one `as string` cast with its reason beside it. Proper fix: the generator's types for defaulted arguments (the migration could declare `DEFAULT NULL`, a later turn's file).
- `scripts/e2e-select.ts:125` — INC-1500 (§14).
- `src/routes/api/translate.ts` (flag read-back, step 9): a translator with `translations:machine` but without the list permission gets `flagRead` and four `[ssr-error]` lines in the test; harmless to the writes and the verdicts, noted so the console lane knows `flagRead` is a live state.
- The brief's `Last updated 2026-10-28` models page premise was stale by the day of the build (the flagship moved from `gemini-4-argon` to `gemini-4-carbon`); recorded in §10.
- No security hole met.

## 14. Records

INC — INC-1500 OPEN (found by cursor-stage2-t3's census, 5 Dec): `scripts/e2e-select.ts`'s area `admin-translations` names, as its first source glob, a folder admin-translations under src/features that does not exist, and as its second `src/routes/api/admin/translations/`; the console's folder `src/features/admin/translations/` and the translate route `src/routes/api/translate.ts` select that area by no path, so a change to either picks its browser specs only through a migration's area header. Owner: Cursor's next tests and CI lane.

INC — INC-1498 FIXED (found by the supervisor's review of this task, before any caller existed: the verdict functions took no source; they now answer `stale` unless the source is the database's own).

DEC — DEC-581 (the supervisor's, 5 Dec): the database binds a verdict to the row's text, its writer and its own source; the functions are dropped and created with the new argument in this part, before their first caller.

DEC — DEC-580 (the supervisor's, 5 Dec): the ad's translation task and its feature row move to the last part, which holds the lane's remaining migration; a press stays at most 100 items and its chunks of 25 are asked together, four at a time, under the caller's own 150-second deadline; the target's check is the kit's door and the picker's list is the runtime's own; white space and placeholders are kept by code, never asked of a model; a failed review holds its items under `reviewUnavailable`; the checks' codes are one closed list that Lovable's lane draws; the two model fallbacks are the provider's most capable stable text model and its most capable stable Flash model on the day of the build.

roadmap — ACT-037's server part BUILT (the two tasks; the checks; the route with the verdict).

register row — the translation tasks: `site_translation` and `translation_review` (`src/server/ai/tasks.ts`), one registry entry per task, the answer parsed against a fixed shape, a person's words only as quoted material; guard `src/server/ai/gateway.census.test.ts` (GWC-4, GWC-9, GWC-11).

register row — the translation checks: `src/server/translation-checks.ts`, both levels' codes as one closed list, pure (no client, no gateway, no environment); guard GWC-13 and TXC-1..15.

register row — the translation mark and verdict (gains the rule): the database binds a verdict to the row's exact text, its writer and its own English source; `ui_translation_verdict` and `entity_translation_verdict` take `p_source` and answer `stale` unless it is the database's own (DEC-581).

register row — the translate route's verdict step: `src/routes/api/translate.ts` step 8 records, for every item the caller's own door wrote, what the checks said, through `src/server/translation-verdict.ts` (the one hand that holds the server's key for a verdict; GWC-12); a failed call is logged and the item is `unrecorded`.

changelog — Stage 2, the translation system's server part.

Operator's steps (named, not done): the production apply of this bundle's migration files waits for the bundle's merge; after it the secret `GOOGLE_TRANSLATE_API_KEY` may be removed from the deploy; the price of a character of the feature Translations is read again on Admin › Services › AI once the first real presses are billed; the scratch folder `/tmp/ethio-scratch/cursor-stage2-t3/` may be removed.
