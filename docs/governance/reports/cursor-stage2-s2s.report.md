# Stage 2 s2s: three fixes found while the AI screening was switched on (INC-1619, INC-1617, INC-1618), and Lovable's branch check opened to plain server modules (DEC-637) — report

Base: 5651e4550afbc7c67fcaf5151cc4b0f70553010a · Final commit: f7de3c5a8823088491899ba9e6e23dcc0fc6020a · Brief: docs/governance/briefs/cursor-stage2-s2s.md (sha256 f98a3e7c42908f712ec6f4163d66a9be78404af3cf86602985c8668d9d250f5b)
Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on f7de3c5 · tree 2ed68bb21aeef00e859aa7da5fe6d5cb6c453a0a

CI at the start of the turn (base 5651e4550): run 49251887099, conclusion SUCCESS (2026-12-14T09:25:02Z), "Lanes: skipped — the code tree was proven by run 49247432107 (pull_request, cursor/stage2-b16, head da6651f)". `e2e-last-failure.md`: "last E2E run 49251887099 ran no lanes". `guards-last-failure.md`: warnings only (non-gating steps), no failure. `local-backend-proof.md`: last row smoke, applied 673/673, 68 passed, 0 failed. `origin/dev` was still 5651e4550 (BASE = HEAD). No red to fix first. CI on this pull request: section 11.

## 1. Done / not done, by part and step

STEP 0 (lane `cursor/stage2-s2s` from origin/dev 5651e4550; the brief saved by scripted copy, sha256 equal to the stated value; roadmap line 3), STEP 1 (the census: section 4), STEP 2 (the one migration file, its proofs, `bun run db:proof --fresh` PASS, the stop report `cursor-stage2-s2s.stop-1.md`), then the supervisor's ruling 1 (saved as `docs/governance/briefs/cursor-stage2-s2s-ruling-1.md`, sha256 cc3a039c8e1d1dff52f7607950ecaa3df1694a7476e94f1aca5a24e2fc109f07 = the carrier's), then STEP 3:

| Part | Commit | Done |
|---|---|---|
| A — item 1 (a), item 3's database half: the two-run proof and the unusable cause (migration) | `8e1ea9256` (+ stop report `75e922e2e`) | done; applied on ethio-staging by the operator, read back by the supervisor (ruling 1) |
| ruling 1 | `c7797546b` saved; `f0ddf39e5` client types from the applied file; `a94f799b7` the shared proof function joins the worker's list | done |
| B — item 1 (b): the judges' sentence | `b7a55d8c6` | done |
| C — item 2: a handle in an ad's text is `contact_in_text` | `aac85b0ec` | done |
| D — item 3's gateway half: the unusable answer's cause | `fa841c654` | done |
| E — item 4 (DEC-637): the guard admits plain server modules | `66ee634c2`, `f7de3c5a8` (wording) | done |

STEP 4: `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2`, the unit suites, `bun run checks`, `check-go`, the browser specs the brief owes, the self-review, `gh pr ready 223` and one push, CI: sections 5, 11 and the Review line above. STEP 5: this report.

Not done: nothing the brief orders is left. LEFT by the brief itself: a run of seven or eight digits (INC-1617's second half), named in the census's allowlist and in section 14.

## 2. Files changed

`git diff --name-only 5651e4550` (the report itself is the last line once committed):

```
docs/features/ai-gateway.md
docs/features/ci-guards.md
docs/features/screening-judges.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-s2s-data.json
docs/governance/briefs/cursor-stage2-s2s-ruling-1.md
docs/governance/briefs/cursor-stage2-s2s.md
docs/governance/reports/cursor-stage2-s2s.report.md
docs/governance/reports/cursor-stage2-s2s.stop-1.md
e2e/helpers/screening-reads.ts
roadmap.md
scripts/ci/lovable-branch-guard.sh
scripts/ci/lovable-branch-guard.test.ts
scripts/conformance/ai-task-versions.txt
scripts/conformance/masked-contacts-allowlist.txt
scripts/conformance/masked-contacts.test.ts
scripts/conformance/masked-contacts.ts
scripts/conformance/screening-rules-hash.txt
src/integrations/supabase/types.ts
src/server/ai/audit.ts
src/server/ai/gateway.test.ts
src/server/ai/gateway.ts
src/server/ai/tasks.ts
src/server/screening/clean.test.ts
src/server/screening/clean.ts
src/server/screening/judge-instructions.ts
src/server/screening/judge-tasks.test.ts
src/server/screening/rules-check.test.ts
src/server/screening/rules-check.ts
src/server/screening/rules-version.ts
src/server/translation-checks.test.ts
src/server/translation-checks.ts
supabase/migrations/20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql
```

New files (`git ls-files` proof): `docs/governance/briefs/cursor-stage2-s2s-data.json`, `docs/governance/briefs/cursor-stage2-s2s-ruling-1.md`, `docs/governance/briefs/cursor-stage2-s2s.md`, `docs/governance/reports/cursor-stage2-s2s.stop-1.md`, `scripts/conformance/masked-contacts-allowlist.txt`, `scripts/conformance/masked-contacts.test.ts`, `scripts/conformance/masked-contacts.ts`, `supabase/migrations/20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql`, this report. Every path is in the brief's items, a ruling's text or the standing allowance (`docs/governance/briefs/**`, `docs/governance/reports/**`, `docs/features/**`, `roadmap.md` line 3, `scripts/conformance/*-allowlist.txt`). Nothing outside `e2e/helpers/screening-reads.ts` and `src/integrations/supabase/types.ts` is outside the brief's own list, and both are named by ruling 1 (Departures 2 and 3).

## 3. Behaviour contract — answer tables before → after

Everything is today's except the brief's numbered changes.

**`rulesCheck(judge, listed, words)`** (`src/server/screening/rules-check.ts`)

| input | at 5651e4550 | now |
|---|---|---|
| a title, description or answer holding a handle the masking hides (`ask @fake_handle`), `contact_in_text` on the claim's list | `codes: []` (SJC-6 asserted it) | `codes: [{ code: "contact_in_text", box, evidence: "[handle]" }]` |
| the same, `contact_in_text` off the list | `[]` | `[]` |
| `@5000`, `price @ 5000`, a lone `@` | `[]` (`@5000` was masked as a handle by the old pattern, not reported) | `[]` and not masked |
| an e-mail address, a link | `[email]`, `[link]` | the same; in one box the order is e-mail, link, handle |
| `forced_second`, every other field | as before | as before |

**`HANDLE_RE`** (`src/server/translation-checks.ts:132`): `@[\p{L}\p{Nd}_]{2,32}` → `@[\p{L}_][\p{L}\p{Nd}_.]{1,31}`. `@5000`, `@1abc`: handle → none. `@addis.dress.house`: `@addis` marked and `.dress.house` left → one handle. `@_fake`, `@fake_handle`, `@ab`: handle → handle. Readers: `maskContacts` and the new `holdsHandle` (`clean.ts`), level two's `addedBy(original, translation, [HANDLE_RE, EMAIL_RE])` (`translation-checks.ts:413`).

**`aiCall` audit write** (`src/server/ai/gateway.ts`, `audit.ts`): the caller's answer is unchanged (`{ ok: false, reason: "unusableAnswer" }` on each of the four paths). The audit row gains `unusableCause`: `parse` (text not JSON), `validate` (the task's own check), `schema`, `provider` (the provider's answer held nothing usable, any of the three providers) on an `unusableAnswer` outcome; null for every other outcome and for every other cause a path might have set. `ai_record_call` receives `p_unusable_cause` only when a cause is set.

**The judges' instructions** (`judge-instructions.ts`, from `docs/governance/briefs/cursor-stage2-s2s-data.json`): one sentence added after the line that begins "You are also given RULES" in each of the three. Versions 2 → 3 (`screening_first`, `screening_second`, `screening_appeal`; the test-run twins share the first two). `RULES_CONSTANT` 5 → 6. The rules version a run records moves from `c5.f2.s2.a2.<digest>` to `c6.f3.s3.a3.<digest>` (digest: the three models, unchanged).

**The database (item 1 (a), item 3's file)**: the stop report `cursor-stage2-s2s.stop-1.md` holds the table; in one line — `screening_language_proven`, the audit row of `screening_test_close` and the `proven` cell of `admin_screening_tests` read one function, `screening_proof_read`, true only when the newest closed test run and the newest closed attack run of the market both passed under the rules version; `ai_record_call` gains its last argument, default null.

**`scripts/ci/lovable-branch-guard.sh`** (every other path rule untouched):

| a pull request's file | at 5651e4550 | now |
|---|---|---|
| a plain server module under `src/server/` (modified, added, removed, nested, renamed with both names plain) | refused: `src/server/** — server code (DEC-386)` | passes |
| `src/server/route.ts`, `door.ts`, `request-scope.ts`, `security-headers.ts`, `upstream.ts`, `stand-in.ts`, `ai/gateway.ts`, `ai/providers/**`, `supabase/**`, any `route.ts` | refused | refused, with `DEC-637 keeps it closed: <the list's entry>` |
| a file under `src/server/` holding a closed pattern at the base or in an added line | refused | refused, naming the pattern and the line |
| `src/server.ts`, `src/routes/api/**`, `*.sql` under `src/server/`, everything else | refused | refused, text unchanged |

## 4. Censuses

Commands run at the final tree; the base's tree is 5651e4550 plus the brief's files.

- **consumers — a language's proof.** `rg -n "language_proven|languageProven|proven" supabase/migrations src e2e scripts` → 563 hits (the word `proven` is used in many other senses). Narrowed to the proof: `rg -n "screening_language_proven|screening_proof_read|languageProven|language_proven\b" src e2e scripts` → `e2e/helpers/screening-reads.ts:43` and `:44`, `e2e/screening-test-sets.spec.ts:226, 236, 779`, `src/integrations/supabase/types.ts:8456, 8475`; in `supabase/migrations`: `20261203150100` (8), `20261203150200` (7), `20261207075520` (1), `20261210064500` (19), `20261210064600` (7), `20261210064700` (7), `20261210064800` (1), `20261213082236` (1), and this turn's file (43). SQL readers: `screening_record` (newest body `20261213082236…sql:122`), `screening_test_record` (`20261210064700…sql:378`), `screening_test_close`, `admin_screening_tests` — the last two redeclared, the first two unchanged and now read the two-run proof through `screening_language_proven`. Apps that read the cell: `src/features/admin-safety/safety-service.ts` (`proven`), `start-here.tsx`, `languages-page.tsx`, `about-testing.tsx` — they read the door's answer; no code change. The words about the proof: finding INC-1625.
- **consumers — `HANDLE_RE` and `MARKS.handle`.** `rg -n "HANDLE_RE" src scripts e2e` → `clean.ts:2,163,187`, `translation-checks.ts:98 (comment),132,413`, `translation-checks.test.ts:4,25,337`. `rg -n "MARKS\.handle|holdsHandle" src scripts e2e` → `rules-check.ts:2,37,94`, `clean.ts:163,186`, `clean.test.ts` and `scripts/conformance/masked-contacts.test.ts:71`. No other reader.
- **consumers — `ai_calls` and `ai_record_call`.** `rg -l "ai_record_call|ai_calls" src e2e scripts` → `src/server/ai/audit.ts` (the one caller of `ai_record_call`, a named-argument rpc), `src/server/ai/tasks.ts:73` and `src/server/media/policy.test.ts:527` (comments), `src/features/admin-ai/ai-service.ts:451` (reads through the `admin_list_ai_calls` door, whose core names its columns), `src/routes/api/listings/identity.test.ts:224,233` (counts the audit call), `e2e/admin-ai-calls.spec.ts`, `e2e/helpers/pool-reset-map.ts` and `src/test/pool-reset-map.test.ts` (the table's reset entry), `scripts/doors/manifest.txt`, `permission-register.txt`, `public-surface-allowlist.txt`, `door-words-allowlist.txt`, `src/features/permissions/door-permissions.generated.ts`, `src/lib/door-codes.generated.ts`, `src/integrations/supabase/types.ts`. No file under `src/` reads the table directly (`rg -n "ai_calls" src --glob '!*.test.ts'` finds the door's name, the job's name in the operations screen and comments).
- **consumers — the guard's callers.** `.github/workflows/lovable-branch-guard.yml` (the one command), `scripts/ci/check-lovable-guard-ran.ts` (reads the run's verdict; not modified), the tests `scripts/ci/lovable-branch-guard.test.ts`, `scripts/conformance/wired.test.ts`, `event-base.test.ts`, `scripts/route-budgets.test.ts` (name it; unchanged).
- **definition — the files under `src/server/` the new rule opens at the base**, computed by the guard's own reading (`/tmp/ethio-scratch/cursor-stage2-s2s/server-census.sh`: each of the 133 tracked files under `src/server/` as a `modified` entry with a one-line patch, run at the final tree): 51 pass, 82 stay closed (31 by an import of a server mechanism, 15 by an import of `@/server/supabase`, 12 by `supabaseAdmin`, 5 by an import of `@supabase/`, 3 by `getRequest`, one each by `process.env` and `aiCall(`, 14 by name):

```
src/server/ad-page.test.ts
src/server/ai/features-census.ts
src/server/ai/response-schema.test.ts
src/server/ai/response-schema.ts
src/server/ai/tasks.ts
src/server/ai/template.ts
src/server/ai/translate-tokens.ts
src/server/answer.test.ts
src/server/catalog-find.test.ts
src/server/category-images/icons.ts
src/server/category-images/suggest-icon-route.test.ts
src/server/first-screen.ts
src/server/geo/guess.ts
src/server/imports/csv.test.ts
src/server/imports/csv.ts
src/server/imports/gate.test.ts
src/server/imports/registry.ts
src/server/jobs/ad-translation-run.test.ts
src/server/jobs/job-core.census.test.ts
src/server/jobs/signature.ts
src/server/media/hold.test.ts
src/server/media/purge-queue.test.ts
src/server/media/strip.ts
src/server/qr.test.ts
src/server/qr.ts
src/server/screening/claim-shape.ts
src/server/screening/clean.test.ts
src/server/screening/clean.ts
src/server/screening/doors.test.ts
src/server/screening/doors.ts
src/server/screening/judge-answer.ts
src/server/screening/judge-fields.ts
src/server/screening/judge-instructions.ts
src/server/screening/judge-material.test.ts
src/server/screening/judge-material.ts
src/server/screening/rules-check.test.ts
src/server/screening/rules-check.ts
src/server/screening/rules-version.test.ts
src/server/screening/test-photos.ts
src/server/screening/worker-types.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
src/server/seller-page.test.ts
src/server/sitemap.ts
src/server/translation-checks.test.ts
src/server/translation-checks.ts
src/server/translation-languages.test.ts
src/server/translation-languages.ts
src/server/translation-test-step.test.ts
src/server/version-cache.test.ts
src/server/version-cache.ts
```

- **tests.** SJT-1 (`src/server/screening/judge-tasks.test.ts`) reads the first and second instructions and the new data file's sha256 and lines, and that the one sentence is the only addition (`sentenceOnlyAdded`) and appears once; SJA-5 the same for the appeal; SDA-3's version list `[3, 3, 3]` (`judge-tasks.test.ts:421`); `scripts/conformance/screening-rules.test.ts` (CF-SCW-2) reads `screening-rules-hash.txt` (constant 6, the new digest); `src/server/screening/rules-version.test.ts` and `worker.test.ts` read `RULES_CONSTANT` through the module; GWC-16 (`ai-task-versions.txt`, five lines) reads the task words' sha256 and versions; SJC-1, SJC-6, SJC-16 (`clean.test.ts`, `rules-check.test.ts`), TXC-16; AIG-60…65 (`gateway.test.ts`); CF-MASK-1…4 (new); CF-LVB-1…42 (`lovable-branch-guard.test.ts`; CF-LVB-1's `src/server/route.ts` row keeps its text, CF-LVB-8's planted old name is now a closed file); SCP-2 (`screening-pipeline.spec.ts:157`) reads `WORKER_FUNCTIONS` whole.
- **lists.** `WORKER_FUNCTIONS` (`e2e/helpers/screening-reads.ts`) gains `screening_proof_read` (read by SCP-2; `screening-test-sets.spec.ts:797` takes only its `screening_test_` names); `scripts/doors/manifest.txt` and the permission and public-surface lists: the migration's lines were checked by `check-doors` (275 lines reconcile) and `scripts/check-migrations.sh` at the stop; `ai-task-versions.txt` (five lines moved); `screening-rules-hash.txt`; `masked-contacts-allowlist.txt` (new: one line).
- **second-readers** (every export this task changes): `HANDLE_RE` (above), `INSTRUCTION_FIRST`, `INSTRUCTION_SECOND` and `INSTRUCTION_APPEAL` (`judge-instructions.ts`; read by `tasks.ts` and SJT-1/SJA-5 only), `RULES_CONSTANT` (`rules-version.ts:24`, read at `:39` by `codeRulesVersion`, which `screening-run.ts:102,152` and `screening-test-run.ts:83` pass to the worker as the code half of every run's rules version; `rules-version.test.ts:32` and `screening-rules.test.ts`), `maskContacts` (unchanged signature; readers `clean.ts` and `judge-material.ts` through `forJudge`), `UNUSABLE_CAUSES` and `UnusableCause` (new, `audit.ts`; read by `gateway.ts` and `gateway.test.ts`).
- **callee-codes: `ai_record_call`.** Refusals with the new argument: a fifth word is refused by the CHECK `ai_calls_unusable_cause_check` (proof (e) of the migration: no row); a call of ten arguments writes null (the live gateway before this change reaches the eleven-argument function unchanged). The gateway passes `p_unusable_cause` only for the four words of `UNUSABLE_CAUSES`, so it cannot meet the CHECK's refusal; if the write fails for any reason `recordAiCall` logs `ai audit <task> <outcome>: write failed` and answers false, as before, and a task marked `judgesPerson` then answers `unavailable` and never its verdict (GWC-10, `tasks.ts:73`): the new argument changes neither.
- **environments:** no new secret, no new setting. **mechanisms:** the four of THE SYSTEM (rows in section 14). **permission-owner, whole-app-calls, cell-meaning, first-download, chunk-graph, old-file-readers, user-cases:** not applicable, as the brief says (no route, screen, dial, door or permission changes; no file a page imports changes).
- **queued:** INC-1610 to INC-1616 and S1219: not this task's, untouched; INC-1611, INC-1613, INC-1614 wait for the next tests or rules turn.
- **gate-reach / seeded-gates:** the guards the brief names — `ai-response-schema.test.ts`, `executor-hooks.test.ts`, `screening-worker.test.ts`, `screening-rules.test.ts` — are inside the laws run (section 5), green. A test that runs a screening pass meets the new rules version and the new proof: the browser specs of section 5.

## 5. Tests

**Red-first** (each on the base's code, saved under `/tmp/ethio-scratch/cursor-stage2-s2s/`, then green after):

| premise | the test | at 5651e4550 |
|---|---|---|
| INC-1619, a passed test run beside a failed attack run | the migration's proof (b), and a scratch proof file holding only that case | `bun run db:proof` on the base: `ERROR: INC-1619 red-first: a passed test run beside a failed attack run read as proven (t)` and `db:proof FAIL`; the unmutated migration passes its proof; seven planted defects in the function code each fail it (stop report) |
| INC-1617, a handle is `contact_in_text` | SJC-16, TXC-16, SJC-1 (`inc1617-red-base.txt`) | 3 failed, 27 passed |
| INC-1617, every mark refused by some rule | CF-MASK-1…3 (`mask-census-red-base.txt`) | 3 failed, 1 passed (CF-MASK-2 is the planted bypass: a handle no rule refuses) |
| INC-1618, an unparseable answer's record carries `parse` | AIG-60…63 (`inc1618-red-base.txt`) | 5 failed, 62 passed |
| DEC-637, a plain server module passes | CF-LVB-37…42 (`dec637-red-base.txt`) | 6 failed; CF-LVB-1 and CF-LVB-8 passed |

**Added:** SJC-16, TXC-16, CF-MASK-1…4 (planted: a bypass, an uncovered mark, an unknown kind, a sample the masking does not turn into its mark; the stale-line and expired-line cases are the kit's), AIG-60…65, CF-LVB-37…42 (a plain module in all four statuses; each closed pattern with its line number and a table of neighbouring lines that pass; the base's own lines; every closed-by-name file, planted and across the real tree; both names of a rename; a patchless entry read from a planted git, an unreadable side, an unreadable path; the rules beside `src/server/`). **Changed shape (assertions listed):** SJC-1 (three more lines: the dotted handle, `@_fake`, and the numbers after an at sign), SJC-6 (its name and the one line that asserted a handle is not reported), SJT-1 and SJA-5 (the data file, the sha256, the one-sentence-added check), SDA-3 (`[2, 2, 2]` → `[3, 3, 3]`), CF-LVB-8 (the planted old name `src/server/x.ts` → `src/server/route.ts`: a plain old name now passes). Nothing loosened; no timeout raised.

**Unit totals** (commands run at the tree before the last wording commit; the laws and the guard's suite re-run at the final tree below):
- `bun run typecheck`: clean. `bun run lint`: clean.
- `bunx vitest run scripts --maxWorkers=2`: 205 files, 1223 passed, 1 skipped.
- `bunx vitest run src/server/screening src/server/ai scripts/ci`: 34 files, 364 passed, 1 skipped.
- `bun run checks`: `checks (fast): 27 PASS · 0 FAIL · 946s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)` and the last line `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1029s`. Every NOT RUN, by its reason: the dependency installs (the sandbox's dependencies are installed: build-and-check, bundle-budget, changed-tests, component-tests, i18n-usage-map, dependency-audit, e2e-preflight); actionlint and gitleaks (pinned linux/x64 binaries; this machine is darwin/arm64); dependency-audit's audit (the advisory service is not reachable); the e2e job's six artifact steps (the lanes need the temporary backend and browsers); e2e-preflight's four steps (compare migrations with ethio-staging, whose credentials the script never holds); lovable-guard-ran (reads the Actions API); promote's four steps (only CI promotes); scope's two steps (the Actions API); semgrep's two SARIF steps (GitHub only).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-s2s.md --at 5651e4550`: `[check-go] no finding`.
- Laws and the guard's suite after the last code commit (`f7de3c5a8`): `bunx vitest run scripts --maxWorkers=2` → 205 files passed, 1223 tests passed, 1 skipped (the guard's suite, `scripts/ci/lovable-branch-guard.test.ts`, is inside it: CF-LVB-1…42 green).

**Browser (rule 00 step 7; the OWED RUN of the brief, whole specs):** the E2E values for ethio-staging are set in this environment (names tested, never read). SCP-2 by id, before the rest: passed. Then every spec the census found that runs a screening pass or reads the worker's function list, each whole, `--project=mobile-360 --project=desktop-1280 --retries=0` through `bun run e2e:local`: `admin-screening`, `admin-screening-reject`, `my-listings-screening`, `screening-judge`, `screening-photos`, `screening-pipeline`, `screening-readings`, `screening-test-sets`, `screening-words` (the screening specs, among them the four that import `e2e/helpers/screening-reads.ts`) and `legal-certify`, `my-listings-levels`, `post-wizard-bundle2`, `post-wizard-where`, `posting-routes` (the five that call the publish or screen route, which start a pass): 450 tests (14 specs × 2 projects), 444 passed, 0 failed, 6 skipped by the specs' own conditions (SJA-13 and SST-12 in both projects: they need the lane seed and run on CI's temporary backends only; the pipeline's stop test on mobile-360: it runs in the desktop layout once; legal-certify's ticks test on mobile-360: ticks exist from 768 px), 52.0 min, exit 0, 0 transport retries (`[e2e:teardown]`), at HEAD `f7de3c5a8`. No spec of this lane publishes an ad whose text holds a handle (`rg` over `e2e/` for ad texts with an at sign finds only seller-contact channel values and test tags), so no browser outcome depends on the new rule; the lanes' seeded switches (`screening_first`, `screening_second`, `ad_translation` open on every temporary backend) are CI's proof of a pass under the new rules version, and ethio-staging's own switch answered `switch_off` in this run's logs (`[screening-start] … switch_off`), so the local run proves the specs' own outcomes, not a pass through the judges. J1–J9: no test added or changed in `e2e/`; the one change is a list line in `e2e/helpers/screening-reads.ts`.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "looksLikeContact|attr_contact_like" src supabase/migrations`, `rg -n "MARKS\.|maskContacts" src`, `rg -n "screening_test_runs" supabase/migrations e2e src`, `rg -n "ai_record_call" src e2e scripts`, `rg -n "src/server" scripts/ci .github/workflows`.
- The form's contact rule `looksLikeContact` (`src/features/posting/contact-like.ts:44`) and its SQL mirror `attr_contact_like` (newest `supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql`) are a second reading of "a contact in text" that does not read `HANDLE_RE`: by design they refuse phone-like runs, e-mail addresses and messenger links, and the rules check now refuses handles. Left: no change in scope; the census CF-MASK-1 judges the two together.
- `PHONE_RE`'s masking of shapes neither rule refuses: finding in section 13 (INC), file:line there.
- `e2e/screening-test-sets.spec.ts:226` reads `screening_language_proven` directly (a read in a test): not a second reading of the runs.
- `src/server/ai/audit.ts` is the only caller of `ai_record_call`; no sibling bypasses the gateway's audit.
- The Models-and-languages words about the proof: INC-1625 (section 14).
- None else found by the greps above.

## 7. Allowlists and guards

- `scripts/conformance/masked-contacts-allowlist.txt` (new): 0 → 1 line, `unrefused:7-8-digit-run | INC-1617's second half: a run of seven or eight digits is masked for the judges and refused by neither the rules check nor the form's rule; on the before-launch list | INC-1617` (reason and until as the kit's grammar asks).
- No other allowlist changed (`git diff --name-only 5651e4550 | rg allowlist` → this one); `non-null-allowlist.txt` unchanged, no new non-null assertion (CF-NN-1 green in the laws).
- New guard: the census `scripts/conformance/masked-contacts.ts` (its caller is its test, which names it: `wired.test.ts`'s domain reads it); planted cases CF-MASK-2 and CF-MASK-3; one stale-line case is the kit's own. The guard's own planted tests: CF-LVB-37…42. The guards the brief names run inside the laws.

## 8. Strings

None. FLAGS `no-new-string`: no key added or changed (`git diff --name-only 5651e4550 | rg i18n` → nothing; the `i18n-usage-map` job of `bun run checks` passed; `docs/generated/i18n-usage.json` and `public/i18n-usage.json` unchanged). The judges' sentence is instruction text, not a string of the app.

## 9. Migrations

- File: `supabase/migrations/20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql` (63,726 bytes, 769 lines), sha256 `409ecc92ab3dd55faaec075d9e41e8b753f9461459971ac071991a12c96a39da` (`sha256sum` of the file at the final tree).
- Mark: `20261214150000`. Pairing line: `apply 288d6b58 → expect mark 20261214150000`. It drops and recreates `ai_record_call` (DEC-323's DROP rule: the operator applies it by his paste).
- Applied on ethio-staging by the operator (14 Dec 13:31Z) and read back by the supervisor (ruling 1): the mark present; one declaration of each function; `ai_record_call` with eleven arguments, `p_unusable_cause` last; md5s `screening_proof_read` c191d8e1549b849c020d039a608e6eb7, `screening_language_proven` 1fd9058ff0bd19ae02867a3e8c09f7af, `screening_test_close` 14c68bdcd0e8a64076593737cb861935, `admin_screening_tests` b6d6252037f2421a059c4679e0818f47, `ai_record_call` b87066a76bf18998a4d1c121ce805317. Not applied on ethio-prod (the operator's step, section 14).
- Size: DEC-638 waives rule 30's split for this file (ruling 1; the text is in section 14).
- `bun run db:proof` (a cold start: no stack was running), the last line, run on the final code tree (HEAD `f7de3c5a8`): `db:proof PASS (production-shaped) — applied 676/676, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (147 write doors), CLI 2.120.0, cold, 102 s`
- Proofs (a)–(e) and the seven mutation runs: the stop report, unchanged: the file did not change after the stop (`git diff 75e922e2e..HEAD -- supabase/` is empty).

## 10. Departures

1. **The one migration file is 63,726 bytes** (rule 30 says split at about 25 KB). Ruling 1, §2: "the one file stands, as briefed. DEC-638: rule 30's split at about 25 KB is waived for `288d6b58` alone".
2. **`e2e/helpers/screening-reads.ts`, one list line** (`WORKER_FUNCTIONS`, after the `screening_language_proven` line): a list a census demanded that the brief did not name, in scope by the brief's DECIDE-AND-NAME and ruling 1, §4 ("add exactly this line … Name it under Departures"). SCP-2 passed by id.
3. **`src/integrations/supabase/types.ts`** changed by `git apply` of the supervisor's `cursor-stage2-s2s-types.patch` (sha256 b932118da271e8c5a08b8662f9f830a642f79b8fefe15012b68a79b263245070), no hunk written by hand (ruling 1, §3): `ai_calls` Row/Insert/Update, `ai_record_call`'s `p_unusable_cause`, `screening_proof_read`.
4. **CF-LVB-8's planted old name** moved from `src/server/x.ts` to `src/server/route.ts`: the test asserted that a rename away from `src/server/x.ts` refuses, which a plain old name no longer does by the brief's own rule ("a rename passes only when both names pass").
5. **The guard's reading goes beyond the brief's literal list in these ways, each a choice named here** (G60): the seven mechanisms of the brief's list also close when imported by a relative specifier (`./upstream`, `../door`, `./providers/…`, `../supabase/…`), because the same file reached by another specifier is the same import; `import(…)` and `require(…)` count as imports; `process.env` and `fetch (` are read with the whitespace JavaScript allows between their tokens; a path that is not plainly a repository path (a character outside letters, digits, `.`, `_`, `-`, or a dot segment) refuses; a patchless entry is read from git as DEC-398 reads it, and a removal needs no patch; a `copied` entry is judged as a rename. A `getRequest`, `setCookie`, `createServerFn` or `supabaseAdmin` hit is a substring (so `getRequestHeader` closes the file, the safer side).
6. **New exports and helpers:** `holdsHandle` (`clean.ts`, exported, the rules check's read of the masking's own view of a text) and `withoutOtherContacts` (internal); `UNUSABLE_CAUSES` and `UnusableCause` (`audit.ts`). The order of codes in one box (e-mail, link, handle) is the order of the checks, as the existing two already were.
7. **Docs:** `docs/features/ci-guards.md`, `screening-judges.md`, `screening-pipeline.md`, `ai-gateway.md` (the standing allowance for `docs/features/**`).
8. **The browser run is wider than the OWED RUN's four specs** (the brief asks for every spec the census finds that runs a screening pass; section 5 lists the fourteen), whole, on ethio-staging.
9. **Stops and rulings of the turn:** STOP 1 (the migration; `cursor-stage2-s2s.stop-1.md`) and ruling 1 (items 1 to 8 of its text). Ruling 1, §6: run 49294102576 (on 75e922e2e) failed one job, the staging preflight, because ethio-staging was behind until the operator's paste; not re-run, as ruled.

## 11. CI

The pull request's checks (`gh pr checks 223`) on the head of the one push, `966f66a68` (its code tree is the last code commit `f7de3c5a8`'s: the two commits after it change only `docs/governance/reports/`), run 49340565220 (workflow CI, event pull_request, 27 min 32 s): 45 pass, 0 fail, 2 skipping (`Lovable branch guard (DEC-413)`, which judges a Lovable branch, and `Promote to main (fast-forward on green)`, which runs only on `dev`). The jobs: Build, typecheck, lint; Component tests; Changed test files, each alone; Migration linter (with self-test); i18n used-on map; Hardcoded string scan; Import gate guard; Listing-write seam guard; Browse-path guard; Marketplace weight guard; First-paint bundle budget; Gitleaks; Dependency vulnerability audit; Semgrep; E2E preflight (migration parity, staging); Lovable branch guard ran (INC-1460); Scope; CodeQL and its three analyses (actions, python, javascript-typescript); E2E lanes: Backend images, lanes 1 to 16, smoke, e-mail, webkit and repeat on a temporary Supabase, and the lanes' summary; `E2E (Playwright, ethio-staging)`.

`branches/cursor/stage2-s2s/ci-status.md` on `ci-evidence` (first six lines): commit `966f66a684c2cc51e40f7cf606777a3a66dadd37`, conclusion SUCCESS, completed 2026-12-14T17:20:42Z, run 49340565220. `branches/cursor/stage2-s2s/e2e-last-failure.md`: "last E2E run 49340565220 passed". The base's (dev) evidence is in the report's first paragraph.

Other runs on the branch, read by `gh run list`: 49340544305 (CI, cancelled after 27 s, superseded by the push's run: no verdict, rule 40 (d)); 49340560853 (Lovable branch guard, skipped); 49294102576 (the migration stop's push, failed at the staging preflight, ruled not to be re-run, section 10 item 9). One `gh pr checks --watch` ended on a transport error (`TLS handshake timeout` reaching api.github.com) and was started again; no run was re-run.

## 12. Limits

- The judges' new sentence is proven by the runs the operator makes after the production apply, not by this task's tests: SJT-1 and SJA-5 prove the text, its place and its sha256, and the task versions; whether the sentence moves a model's verdict is a measurement only a run of the test and attack sets under the new rules version can make.
- The local browser runs used ethio-staging, whose screening switch is off (the logs read `[screening-start] … switch_off`): they prove the specs' outcomes against this tree, and the CI lanes (seeded switches, a temporary backend) are the proof of a pass under the new rules version.
- `shellcheck` is not installed on this computer; the guard's script is judged by its 40 planted cases, by `bun run checks` and by the workflow lint CI runs (actionlint: NOT RUN here, a linux/x64 binary).
- `bun run checks`: 28 NOT RUN, each named in section 5.
- The guard judges a line by itself and by the patterns of the brief's list (with the choices of Departure 5); it is a check beside the supervisor's review of any Lovable pull request that touches `src/server/`, not a parser of the language. It is exercised only by planted inputs and the 133 real files of today's tree: it has not yet judged a real Lovable pull request, which can happen only once dev holds it (it runs from the base, DEC-413).
- The logs of the earlier CI run 49294102576 were not read beyond the one job's name and conclusion the ruling gives.
- Not run: a prototype (DEC-628 A, as the brief says).
- The scratch directory `/tmp/ethio-scratch/cursor-stage2-s2s/` (the red-first outputs named in section 5, the census script and its output, the probe, the gate's logs, the migration's working files) was removed after the gate, as ruling 1 orders; the files named there no longer exist, and the figures in this report are the ones the commands printed while they did.

## 13. Findings

- **INC (new) — masked as a phone for the judges, refused by no rule.** Beyond the seven- and eight-digit runs the brief names, the census's probe (a scratch test, never committed) found further phone-like shapes that `PHONE_RE` (`src/server/translation-checks.ts`, used by `maskContacts`, `clean.ts:152`) masks and that neither the rules check nor the form's rule (`looksLikeContact`, `src/features/posting/contact-like.ts:44`) refuses: six shapes, which the operator holds from this turn's chat message and which this public file does not list (rule 50: the screening's gap is unfixed). The census's `SAMPLES` do not hold them, so CF-MASK-1 does not judge them. A product decision with the seven- and eight-digit runs: which of them is a phone. Owner: the supervisor's next screening task; before launch.
- **A question for the supervisor on the definition's reach (DEC-637 applied as written).** The 51 files the rule opens at the base include the five rules modules of CF-SCW-2 (`src/server/translation-checks.ts`, `src/server/screening/clean.ts`, `rules-check.ts`, `judge-fields.ts`, `judge-material.ts`), the judges' instructions (`judge-instructions.ts`), the screening worker and its doors (`worker.ts`, `doors.ts`, `judge-answer.ts`, `claim-shape.ts`) and the task definitions (`src/server/ai/tasks.ts`); the records of the rules modules and of the task definitions (`screening-rules-hash.txt`, `ai-task-versions.txt`) sit under `scripts/conformance/`, which DEC-529 opened to a Lovable branch. Whether any of these joins the closed list is the supervisor's decision; the list is one `case` arm of `server_closed_by_name` in the guard, and nothing in this lane changes it.
- **INC-1625 and INC-1624** (the supervisor's numbers, ruling 1, §5): section 14, word for word.
- **`scripts/check-caller-gates.ts` does not exist** (named by AGENTS.md's Authority line, rule 10 and register row 1): INC-1624 above covers it.
- **`docs/features/screening-pipeline.md` and `ai-gateway.md`** name both database changes; nothing else major met beyond the task: the greps of section 6 and the reads of sections 3 and 4 found none.

## 14. Records

DEC — DEC-638 (14 Dec 2026, the supervisor, cursor-stage2-s2s ruling 1): rule 30's split of a migration at about 25 KB is waived for `20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql` (63,726 bytes), whose four redeclared bodies and restated headers alone are about 13 KB; the file was applied whole on ethio-staging before the ruling.

INC — INC-1625 OPEN (found by cursor-stage2-s2s's census, 14 Dec): the words that say how a language is proven still describe the test run alone: src/i18n/locales/en-admin.ts `admin.safety.languages.intro`, `admin.safety.languages.provenHelp`, `admin.safety.about.sealed`, their Amharic in src/i18n/locales/am-admin.ts, and src/i18n/locales/en-guide.ts. Owner: the next Lovable lane, after this lane merges; the user-facing manifest rows A31.9 and A38.2 are read in that lane's census, and a row whose meaning changes joins the before-launch list as a Cursor line.

INC — INC-1624 OPEN (found by cursor-stage2-s2s's census, 14 Dec): `.cursor/rules/10-code-laws.mdc` and register row 1 of `docs/governance/mechanisms.md` name the caller-gates script (`check-caller-gates.ts` under `scripts/`), retired by 110eba3ef (f1-doors-1 part B). Owner: Cursor's next rules turn: both name the door guard, and a conformance test checks that every `scripts/` path named in AGENTS.md, the Cursor rules and the register exists.

INC — (new, no number; found by cursor-stage2-s2s's census, 14 Dec) a contact the masking hides from the judges that no rule refuses, beyond the seven- and eight-digit runs of INC-1617: six further phone-like shapes (the operator holds the list from the turn's chat message; it is not written in this public file while the gap is unfixed); the masking is `PHONE_RE` (`src/server/translation-checks.ts`, read by `maskContacts`, `src/server/screening/clean.ts`), the rules refusing phones are the form's `looksLikeContact` (`src/features/posting/contact-like.ts:44`) and its SQL mirror `attr_contact_like`, and the census `scripts/conformance/masked-contacts.ts` holds none of these shapes in `SAMPLES`. LEFT, before launch, with the seven- and eight-digit runs: a product decision.

INC — INC-1617: FIXED in cursor-stage2-s2s (`aac85b0ec`); seven- and eight-digit runs LEFT, before launch.

INC — INC-1618: FIXED in cursor-stage2-s2s (`8e1ea9256` the column and the function, `fa841c654` the gateway).

INC — INC-1619: FIXED in cursor-stage2-s2s (`8e1ea9256` the proof, `b7a55d8c6` the judges' sentence).

register row — "A language's proof reads its test run and its attack run (INC-1619)": mechanism `public.screening_proof_read(text, text, text, boolean)` (the one reading of the newest closed test run and the newest closed attack run of a market under a rules version; read by `screening_language_proven`, by the audit row of `screening_test_close` and by the `proven` cell of `admin_screening_tests`); guard: the database proof of `supabase/migrations/20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql` (proofs (a)–(d), shown red on the base and under seven planted defects), `SPT-1`, `SPT-4`, `SPT-5` (`e2e/screening-test-sets.spec.ts`); exceptions: none; growth axes: a language, a market and a rules version are arguments.

register row — "A plain server module passes Lovable's branch check (DEC-637)": mechanism `server_judge` in `scripts/ci/lovable-branch-guard.sh` (the closed-by-name list: the six mechanism files under `src/server/`, `src/server/ai/gateway.ts`, `src/server/ai/providers/**`, `src/server/supabase/**`, every `route.ts`; the closed patterns read at the base and in every added line; a rename passes only when both names pass); guard: `scripts/ci/lovable-branch-guard.test.ts` CF-LVB-37…42; exceptions: none; growth axes: a pattern or a closed name is one line of the script.

register row — "Every mark the masking lays is refused by some rule (INC-1617)": mechanism `maskedKindFindings` in `scripts/conformance/masked-contacts.ts` over `maskContacts`, `rulesCheck` and `looksLikeContact`; guard: `scripts/conformance/masked-contacts.test.ts` CF-MASK-1…4 (planted bypass, uncovered mark, unknown kind, a sample the masking does not turn into its mark); exceptions: `scripts/conformance/masked-contacts-allowlist.txt` (one line, `unrefused:7-8-digit-run`, until INC-1617); growth axes: a new mark needs its samples.

changelog — Stage 2 s2s: the two-run proof, a handle in text, the unusable answer's detail, plain server modules for Lovable (INC-1619, INC-1617, INC-1618, DEC-637)

roadmap — none beyond line 3, which this lane wrote.

slip — none.

The operator's steps after the merge: (1) apply `20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql` on ethio-prod by his paste (pairing line `apply 288d6b58 → expect mark 20261214150000`; the file refuses to apply unless the previous mark `20261214020000` is applied and the four live bodies are the ones it names); (2) in Admin → AI and safety → Models and languages, a new run of every language's test set and attack set under the new rules version (until both pass, no language is proven: the first judge decides nothing in a market).
