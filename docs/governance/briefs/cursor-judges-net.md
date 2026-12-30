Stage 2, Cursor's task judges-net: the first screening AI becomes a wide net that knows each market's own names, every AI call is priced by what it really used, and the server's first page offers its own market's categories. One task with one migration stop. Base: dev e0f211e2a

Stem: `cursor-judges-net` (brief `docs/governance/briefs/cursor-judges-net.md` (new); report `docs/governance/reports/cursor-judges-net.report.md` (new)). Tier A (the check every posted ad passes; the money the AI budgets are held to; two service doors redeclared with new argument lists). FLAGS: no-package-change, no-agents-change. New strings: none. One MIGRATION STOP (rule 30). NO PLANNING STOP (DEC-492, card A5).

**MODEL — Claude Sonnet 5.5, in a NEW Cursor chat.** After the migration stop's answer, STEPS 4 to 6 run in a second NEW chat on Claude Sonnet 5.5 that first reads this brief, the stop report and the ruling (DEC-387).

THE OPERATOR'S WORD: the cheaper screening plan (DEC-992, his yes of 28 Dec: measure, a wide net, each market's names as data, and marked categories only if misses remain); the one server file joining this task with no extra turn (DEC-997, his yes of 29 Dec); Cursor's work travels in few and full turns (DEC-995). So the code that needs no database is written already and rides in this package (`code.patch`): you apply it, you write the SQL, its proofs, the lists and the browser tests.

THE OPERATOR'S TIME: hands about 15 minutes in all (ESTIMATE): the task and one ruling handed over, one staging apply, one production apply, one Publish (no Sync keys: no new string); wait: about an hour after the Publish for the test runs, which start by themselves on the new rules version (`screening_test_claim`); again: nothing by hand; the runs start themselves every seven days and after a change of a rule, a model or a names row, and no judgement of his is asked twice.

EVERY MARKET (DEC-726, rule W4): the instruction, the code and the SQL name no country, language or currency. A market's names are rows. A visitor in Kenya or the United States meets the same net with Kenya's or the United States' own rows, or none.

NEVER IN A COMMITTED FILE: a real name or slang word for a thing a rule refuses, a pass mark, an item of a test set. Proofs and tests use made-up words.

THE SYSTEM (G0) — 1
CONCERN: what one AI call cost is read from what the provider says it used, at that model's own price, everywhere money is counted.
MECHANISM: `public.ai_record_spend` and `public.ai_record_call` behind `recordAiSpend` (`src/server/ai/meter.ts`) and `recordAiCall` (`src/server/ai/audit.ts`); NONE YET for a model's price: the table `ai_model_prices` and the one function `ai_call_cost`, built in STEP 2 (`git grep -l model_prices -- src supabase scripts` answers nothing).
CONSUMERS: `src/server/ai/gateway.ts` (the only caller of both); the budgets (`ai_feature_gate`), the credit warnings (`ai_provider_figures`) and the staff pages read `ai_spend_days` and follow with no change.
COVERED HERE: INC-1959 a. LEFT: the staff screen of the prices (a Lovable lane).
CONFORMANCE GUARD: `src/server/ai/gateway.census.test.ts` (one gateway, one meter call) with AIG-67 and AIM-3 (in `code.patch`); the migration's proof that both doors price by the one function; GWC-9's census line stands.
EXCEPTIONS: a call with no counts, or a model with no price in force, is priced at the feature's unit price, never at zero.

THE SYSTEM (G0) — 2
CONCERN: a rule means the same thing whatever a market calls what it refuses.
MECHANISM: `public.screening_rulebook` (the one reader of a market's rules for both claims, live and test) and `public.screening_policy_version` (what a proof is bound to).
CONSUMERS: `screening_claim`, `screening_test_claim`, `src/server/screening/claim-shape.ts`, `src/server/screening/judge-material.ts`; the staff reader `admin_screening_policy`.
COVERED HERE: INC-1959 b and c. LEFT: INC-1959 d, only if misses remain after the next proof; the staff field that enters the names (a Lovable lane).
CONFORMANCE GUARD: `scripts/conformance/screening-rules.test.ts` (a changed rules module raises the constant) with SDM-6 and SJW-14 (in `code.patch`: the names reach the first judge and never the second); CF-SCW-2 and GWC-16 bind the words to their versions.
EXCEPTIONS: none.

THE SYSTEM (G0) — 3
CONCERN: the first page the server draws offers its own market's categories.
MECHANISM: `readFirstCategoryTree` and `readFirstFeedPage` (`src/server/first-screen.ts`); the market is `initialCountries` (`src/components/shell/location-data.ts`), the rule the shell uses.
CONSUMERS: `src/routes/__root.tsx` (the rail's first list), the feed's first page.
COVERED HERE: both, in `code.patch`. CONFORMANCE GUARD: FSP-12, FSP-13, FSP-14 in `src/server/first-screen-market.test.ts` (new). EXCEPTIONS: none.

FIVE LENSES — security: both spend doors stay service-only; the names and prices are written by staff alone, behind the permission, the step-up and the dial of the door beside each; no name is written to a log line, a verdict or a page a member reads · performance: one row read by key for a price; one join of a handful of rows for a rulebook; the first page asks one tree as today · failure modes: a broken count never breaks an answer; a missing price falls back to the unit price; a missing names row is a rule without names · consistency: one function prices, one function builds the rulebook · future growth: a price change is a dated row, a new market's names are rows.
FORWARD-SCAN: the staff screens of the prices and the names; the desk's and the translator's tasks take `thinking` and the prices with no new code. REGISTER: the rows of the AI gateway and of the screening pipeline gain these lines.

THE CONTRACTS (names fixed; the SQL is yours within each). Live md5 of `md5(replace(prosrc, chr(13), ''))` on ethio-staging, 30 Dec: `ai_record_spend` 7e0a3884bbf34b9b0a923132213fcd1d, `ai_record_call` b87066a76bf18998a4d1c121ce805317, `screening_rulebook` 4e93f9e4f598929fbbc90f4903baa379, `screening_policy_version` 2e0b957fd550d627473717dc03748532, `admin_screening_policy` 07edffc6e0e12f41f0580d341bbd07e6, `admin_set_screening_meaning` 34c42a76923de6509f0262121141e76f.

J1. THE PRICE OF A MODEL.
- `ai_model_prices (model text, starts_on date, input_microusd_per_mtok integer, cached_microusd_per_mtok integer, output_microusd_per_mtok integer, created_at, updated_at, updated_by)`, key (model, starts_on), each price 0 or more, `model` 1 to 80 characters. RLS on, no browser grant.
- Rows the file enters, from Google's price page: `gemini-3.5-flash-lite` from 2026-01-01: 300000, 30000, 2500000. `gemini-3.8-flash` from 2026-01-01: 750000, 75000, 3750000; and from 2027-01-01: 1500000, 150000, 7500000. No other model: it keeps its unit price until staff enter one.
- `ai_call_cost(p_model text, p_input integer, p_cached integer, p_output integer, p_thought integer)` (STABLE, bigint, service only): the price row of that model with the newest `starts_on` not after today (UTC); ((input − cached) × input price + cached × cached price + (output + thought) × output price) / 1,000,000, rounded up; NULL with no row, a NULL input or a count below 0. A cached count above the input reads as the input.
- `ai_record_spend(p_feature text, p_units integer, p_model text DEFAULT NULL, p_input_tokens integer DEFAULT NULL, p_cached_tokens integer DEFAULT NULL, p_output_tokens integer DEFAULT NULL, p_thought_tokens integer DEFAULT NULL)`: the live body with `v_cost := coalesce(public.ai_call_cost(…), p_units::bigint * v.unit_cost_microusd)` and nothing else changed. The old signature is DROPPED in the same file, its grants restated: a call by name with two arguments (the published site until the next version, and the tests) reaches the new one.
- `ai_calls` gains `input_tokens`, `cached_tokens`, `output_tokens`, `thought_tokens` (integer, NULL, 0 or more) and `cost_microusd` (bigint, NULL). `ai_record_call` gains `p_input_tokens`, `p_cached_tokens`, `p_output_tokens`, `p_thought_tokens` (DEFAULT NULL, last), writes them, and writes `cost_microusd` from `ai_call_cost`; the old signature is dropped the same way.
- `admin_ai_model_prices()` (staff-reader, `services:view`, global): the rows, newest first, and `unpriced`: the models of `ai_calls` in the last 7 days, not fake, with no price in force. `admin_set_ai_model_price(p_model, p_starts_on, p_input, p_cached, p_output)` (staff, `services:manage`, step-up, dial `staff_config`, global): enters or changes one dated row; `badValue` with `model`, `startsOn` or `price`; one audit row, action `ai.model_price`. Both on the shell, as `admin_set_ai_feature` stands.

J2. A MARKET'S OWN NAMES FOR WHAT A RULE REFUSES.
- `screening_policy_names (code text, country_code character(2) NULL, names text, created_at, updated_at)`: `code` references `screening_policy(code)` ON UPDATE CASCADE ON DELETE CASCADE, the market references `markets(country_code)` ON DELETE CASCADE, unique (code, country_code) NULLS NOT DISTINCT, `names` 1 to 400 characters with no control character. RLS on, no browser grant. No row is entered by the file.
- `screening_rulebook(p_country)`: each line gains the key `names`: the row for every market, then the row of that market, joined by a comma and a space; the empty text with neither.
- `screening_policy_version(p_country)`: a code's line gains its `names` after a further separator, ONLY where they are not empty: with no row entered every market's version stays byte for byte what it is, so no standing proof moves by this file.
- `admin_set_screening_names(p_code text, p_country character, p_names text, p_reason text)` (staff, `screening:policy`, step-up, `staff_config`, global): the gates, the note and the audit form of `admin_set_screening_meaning`; blank names delete the row; `unknownCode`, `unknownMarket`, `noteRequired`, `noteTooLong`, `badValue` with `names` (too long, a control character, or a code whose `refuses` is empty) or `country` (a code that is itself one market's, with another market); action `screening.policy_names`.
- `admin_screening_policy()`: each code gains `names`, a list of `{country, names}` for the markets the caller sees, every market's row first.

J4. A DOOR WITH NO CALLER GOES (INC-1969). `admin_set_country_exclusions(uuid, text[])` is DROPPED: the categories console writes the whole scope through `admin_set_category_markets` since #293. Its lines leave `scripts/doors/manifest.txt`, `scripts/doors/allowances/standing-allowlist.txt`, `scripts/conformance/catalogue-readers.txt`, `scripts/public-surface-allowlist.txt` and `scripts/acceptance-doors-allowlist.txt`; `docs/features/categories.md` names it no more; the generated files follow. You remove these lines yourself in this lane; `scripts/ci/lovable-branch-guard.sh` is not met. The published site has not called it since 30 Dec (#293 is published), so the file may go to ethio-prod after the merge.

J3. THE CODE (`code.patch`, sha256 in `expected.txt`), written and proven by the supervisor: the token counts of both Gemini adapters (`src/server/ai/usage.ts` (new)), `thinking` and `maxOutputTokens` as parts of a task's words, the first judge's instruction (its lines in `docs/governance/briefs/cursor-judges-net-data.json` (new)), the versions, the rules constant 8, the names in the first judge's rules alone, and the server's first page. It changes no name of yours: the RPC arguments above are what it sends. It is applied in STEP 4 with the types, because the types name the new arguments.

SCOPE, by area: `supabase/migrations/` (new files); the files of `code.patch`; `scripts/doors/`, `scripts/conformance/` and the lists of `scripts/` a guard demands; the generated files, each by its own generator; the client types by the supervisor's patch; `e2e/` for the specs named below; `docs/features/`; the brief, the reports and roadmap line 3. No screen, no locale file. A mechanical edit a standing guard demands as a consequence of this task's own change is in scope wherever it falls, named under Departures.

WRITERS: `ai_calls` — `ai_record_call`, and the browser test's own scratch row in `e2e/admin-ai-providers.spec.ts`; the new columns are NULL for both. `ai_spend_days` — `ai_record_spend` alone. `screening_policy` — its two staff doors; no change of theirs here.

EXISTING ROWS: no row of `ai_calls` gains a count (the columns are NULL); no row of `ai_spend_days` changes; `screening_policy_names` is born empty, so every market's policy version and every rulebook's text stay as they are but for the new empty key; the two priced models are read from the live registry's fallbacks (`src/server/ai/tasks.ts`).

LOCK CENSUS: `ai_record_spend` keeps its one row lock on `ai_features`; `admin_set_screening_names` locks the code's row of `screening_policy` as `admin_set_screening_meaning` does. No other lock.

WRITERS: `markets` — `scripts/feed-bench-market.ts`: no rule of this task on this table; a names row's key to it takes the row with a removed market.

GUARDS (markets): `scripts/conformance/catalogue-readers.test.ts`, `scripts/conformance/catalogue-readers.ts`, `scripts/conformance/market-columns.ts`, `scripts/conformance/market-features.test.ts`, `scripts/conformance/markets.ts`, `scripts/conformance/scratch-market-removal.test.ts`, `scripts/conformance/scratch-market-removal.ts`, `scripts/feed-bench.test.ts`. What they say to this task: it writes no row of the table; the names' key to it cascades, so the remover of a scratch market needs no step; `scripts/conformance/market-columns.ts` judges the new column, which is a key; no body names a market.

THE TESTS THAT READ WHAT CHANGES (each brought level, none loosened): `e2e/screening-pipeline.spec.ts` SCD-1 (the exact row of the policy reader gains `names: []`); `e2e/helpers/screening-reads.ts` (the rulebook's reader); `e2e/admin-services.spec.ts` (the spend door by two named arguments, unchanged); `e2e/screening-readings.spec.ts` (the policy version moves with a meaning: unchanged). `e2e/admin-categories-console.spec.ts` CT-5 calls the door J4 drops, as an older staff page would: that last call, its two assertions and its import of `pageDoor` leave with the door; what CT-5 holds of the stored choice stays. In `src/features/admin-safety/` the staff page reads the policy by named keys and ignores a new one.

CENSUSES THAT READ THE CHANGED FILES (each run by the supervisor on the prototype, each passing; none asks for a line): `scripts/conformance/e2e-ai-keys.test.ts`, `scripts/conformance/ai-response-schema.test.ts`, `scripts/conformance/ai-providers.test.ts`, `scripts/conformance/ai-tools.test.ts`, `scripts/conformance/executor-hooks.test.ts`, `scripts/conformance/wired.test.ts`, `scripts/conformance/admin-guides.test.ts`, `scripts/conformance/installable.test.ts`, `scripts/conformance/server-log.test.ts`, `scripts/conformance/strings-layers.test.ts` with `scripts/conformance/strings-layers.ts`, `scripts/conformance/screening-rules.test.ts`, `scripts/conformance/screening-worker.test.ts`.

THE TURN, IN THIS ORDER
STEP 0 — the lane (rule 00). `git fetch origin dev main ci-evidence`; `git status --short` empty; `git switch -c cursor/judges-net origin/dev`; save this brief byte for byte as `docs/governance/briefs/cursor-judges-net.md` (new) by a scripted copy, checked against its sha256; `code.patch` is checked against `expected.txt` and stays outside the repository. Roadmap line 3: `The brief in force: docs/governance/briefs/cursor-judges-net.md (the first AI as a wide net; the real cost of an AI call). Previous: ` + the line as it stands after "The brief in force: ".

STEP 1 — THE CENSUS (no stop; it goes in the stop report of STEP 3). Answer every item by its key word, or write "CENSUS-ITEM <key>: not applicable — <why>":
- consumers: every caller of each redeclared or dropped function across `src/`, `e2e/`, `scripts/` and the newest bodies.
- definition: a priced call is a call that reaches `ai_record_spend`; a reader of a rulebook is a function whose body calls `screening_rulebook`.
- tests: each redeclared function's tests and proofs.
- lists: `scripts/doors/manifest.txt`, `scripts/doors/permission-register.txt`, `scripts/public-surface-allowlist.txt`, `scripts/acceptance-doors-allowlist.txt`, `scripts/conformance/market-columns.txt` (the names' market is a key to `markets`; `scripts/conformance/market-columns.test.ts`), `scripts/conformance/door-words-allowlist.txt` (`scripts/conformance/door-words.test.ts`), `scripts/conformance/refusal-classes.txt` (`scripts/conformance/refusal-readers.test.ts`), `scripts/migration-real-row-allowlist.txt`, the areas of `scripts/e2e-select.ts` for each migration's `-- e2e-areas:` line; each with the test that reads it.
- old-file-readers: the readers of the two dropped signatures by `rg -n "ai_record_spend|ai_record_call" src e2e scripts supabase/migrations`.
- second-readers: not applicable — no export moves.
- chunk-graph: the changed files under `src/` are server modules and a server function of the root: no page's chunk gains code.
- environments: no new secret and no new setting.
- mechanisms: the gateway, the door shell, the policy version, the claim's rulebook.
- callee-codes: the refusals of the three new doors, each a code the shell answers; no screen calls them yet.
- cell-meaning: `staff_config` rations one staff member's writes, as for the doors beside them; a names row's country is the market the names are used in.
- first-download: no page grows; the table before and after.
- premises:
  - (1) INC-1959: the first AI cleared at risk 0 every bad ad it missed. CONTROL: SJT-1 and SJW-14; the proof is the next test runs on ethio-prod, which start by themselves. SOURCE: `ethio-prod`'s runs of 28 Dec, read by the supervisor.
  - (2) the published site calls both spend doors by name, with fewer arguments. SOURCE: `src/server/ai/meter.ts`, `src/server/ai/audit.ts` at the base.
  - (3) a test run's claim reads the same rulebook as a live one. SOURCE: the newest body of `screening_test_claim`.
  - (4) the provider bills thinking as output. SOURCE: Google's price page, read 30 Dec.
  A premise found wrong is corrected in the stop report and the build goes on, unless the correction changes what a person sees: then STOP.
- whole-app-calls: no screen's call changes.
- findings: anything major outside the task, file and line.
- gate-reach: the three new staff doors ask permissions that exist; no gate changes.
- seeded-gates: as SEEDED GATES below.
- user-cases: not applicable — no screen changes but the first list of the server's page, held by FSP-12 to FSP-14.
- permission-owner: the prices are the AI services' (`services:manage`), the names the policy's (`screening:policy`); no permission is new.
- queued: `rg -n "INC-1959|judges-net" docs/governance/briefs docs/governance/reports roadmap.md`, each marked built here | left (where).

STEP 2 — the migrations: (1) J1; (2) J2 with J4's drop. Each self-marking (every mark above dev's newest and ethio-staging's newest at the commit), each with its `-- e2e-areas:` line, its md5 pre-checks and post-checks (law 13), its grants restated.
THE PROOFS, on scratch rows only, in blocks that roll back: J1 — a scratch model with two dated prices is priced by the one in force, one that starts tomorrow is not read, cached tokens at their own price, rounding up, NULL for no row, no input or a count below 0; the spend door adds the token price when it has one and the unit price when it has none, called by two names and by seven; the call door writes the counts and the cost, and NULL for a call without them; a price door refusal each. J2 — the rulebook's `names` for no row, a row for every market, a market's row, both in order; the version of a scratch market equal to the old body's before a row is entered, moved by a row of its own or of every market, and not by another market's; the names door's refusals, its delete by blank, its audit row; the reader's filter by a caller's markets; the grants.

STEP 3 — the MIGRATION STOP: before the stop push the whole `bunx vitest run scripts` runs on the stop's tree; `docs/governance/reports/cursor-judges-net.stop-1.md` (new) with the census of STEP 1, `bun run db:proof --fresh` PASS and its last line, `bun run checks`' last line, each file's pairing line "apply <fragment> → expect mark <value>", the md5 of every new or redeclared body; push; STOP. The supervisor reads every file; the staging apply is the operator's; then the read-back and the types patch.

STOP REDS: the staging preflight alone, until the apply; no other red.

STEP 4 — after `continue`, in the second chat: the types patch, then `code.patch` (`git apply`), each its own commit; a hunk that does not apply is a STOP with the hunk.

STEP 5 — the browser tests, on scratch rows only, both projects, retries 0, each removing its rows in `afterEach`: in `e2e/screening-readings.spec.ts`, SNM-1 the names door sets a scratch code's names in a scratch market, the staff reader answers them, the market's policy version moves and another scratch market's does not, and blank names take them away; SNM-2 a member, a staff account without `screening:policy` and one without its second step are refused; in `e2e/admin-ai-providers.spec.ts`, AMP-1 the price door enters a dated price for a scratch model, the reader answers it, and a price below 0 and a missing date are refused.

SEEDED GATES: none — no dial or switch is added; every asked outcome runs on the test's own scratch market, code and model.

OWED RUN: `e2e/screening-readings.spec.ts` and `e2e/admin-ai-providers.spec.ts`, whole, both projects, retries 0. For `e2e/helpers/screening-reads.ts`, "4 specs import" it: only the shape it expects of the rulebook's line grows, so those specs run in CI.

BROWSER TESTS THAT RUN THE WORKER (through the helper screening-judge, untouched, whose `runScreening` keeps its form; one argument inside the worker changes): `e2e/desk-writer.spec.ts`, `e2e/help-page.spec.ts`, `e2e/messages-judge.spec.ts`, `e2e/messages-safety.spec.ts`, `e2e/messages-seller-tools.spec.ts`, `e2e/records-hold.spec.ts`, `e2e/screening-judge.spec.ts`, `e2e/screening-test-sets.spec.ts`, `e2e/shops-deny.spec.ts`, `e2e/shops.spec.ts`, `e2e/site-channels.spec.ts`, `e2e/staff-inbox.spec.ts`, `e2e/staff-read-conversations.spec.ts`, `e2e/telegram-deny.spec.ts`, `e2e/telegram-link.spec.ts`. They run in CI.

STEP 6 — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks` on the final tree; `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-judges-net.md --at e0f211e2a` (its output pasted); the feature documents brought level (`docs/features/ai-services.md`, `docs/features/ai-gateway.md`, `docs/features/screening-judges.md`, `docs/features/admin-safety.md`); the self-review (rule 80); mark the pull request ready (`gh pr ready <n>`) FIRST, then ONE push; `gh pr checks <n> --watch --interval 60`; the report (rule 60's headings; §14 Records word for word), its last commit pushed BEFORE you say the task is done.

DECIDE-AND-NAME: the content of every new file within its contract (DEC-628 D); constraint, index and trigger names; the files' fragments and split; the order of a file's proofs; a list a census demands that this brief did not name (in scope, named under Departures, G60).

RECORDS: the manifest's lines; the two register rows; the changelog line "The first AI is a wide net that knows each market's own names, and an AI call costs what it used"; every number the lane writes is assigned in the migration stop's ruling.

TOLERANCES (G60), by defect: a red whose failure or server log names a path this turn changed is a STOP after one fix at its cause; any other red is named under Limits and CI judges; nothing is retried or loosened.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

CHECKED: `code.patch` applies on dev e0f211e2a (after #294), whose own run https://github.com/tesfayekb/ethio-marketplace/actions/runs/52740673302 passed; check-go has no finding on this text; every live body above was read again on ethio-staging and ethio-prod on 30 Dec after #294's apply, and #291's and #294's files redeclare none of them. The SQL, its proofs and the browser tests are yours and were not run by me. Read against a second market: Kenya.
CHECKED (cursor, base e0f211e2a, head e0f211e2a+edits): `648 test files run, Tests  4269 passed (4269);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 23 changed files, no ERROR)`
