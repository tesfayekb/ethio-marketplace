# Stage 2, Cursor's task j1629: a job whose first judge gives no usable answer within its tries is read by the second judge, in the live queue and the test queue alike (INC-1629) — report

Base: 65a4d4e040a23f154daa788389d1d05792a31cf4 · Final commit: 8f7cc0df82e12e0417a745b3377344d658c75449 · Brief: docs/governance/briefs/cursor-stage2-j1629.md (sha256 2483dbbcf3dfc4386c4169161add896c0c566ae432cd6877e017ae229a177f16)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 8f7cc0d · tree d3562c8bb24333f586dcb676d46b1bd74acbc93b

## 1. Done / not done, by part and step

Everything the brief and ruling 1 ask is done. Nothing is left undone except the CI section below, which the report's last commit completes.

- **STEP 0** — the lane: `cursor/stage2-j1629` from `origin/dev` at `65a4d4e04`; the brief saved by a scripted copy (sha256 above, equal to the carrier's); roadmap line 3 names it (commit `ab4163789`, "task saved").
- **STEP 1** — the census: section 4, every key word answered.
- **STEP 2** — item 1 (a) and (b): the one migration file `supabase/migrations/20261216081500_d293f92d-3c65-4c4b-853b-ac7dc6ee6461.sql` with its proofs, and the feature guide (commit `ccc3901e2ce9c69bc882afa3e4e344f62b082fe3`). The MIGRATION stop: `docs/governance/reports/cursor-stage2-j1629.stop-1.md` (commit `cc05589ffcea47d4e3349022a0f3b44df533224f`), draft pull request #228.
- **Ruling 1** (sha256 `9e032d9dacdac77ba7765537ca706a2994d92a5d34d5e7c470df7164613d75c8`, saved as `docs/governance/briefs/cursor-stage2-j1629-ruling-1.md`, commit `9a5b2b7df`): "continue"; stop 1 accepted; the file read and applied on ethio-staging by the operator and read back by the supervisor (the mark `20261216100000`, the three md5s, the grants). Its items: 2 the client types by `git apply` (commit `fc8f44c1b7d6f26e1feaf64dde647b7c114f2cbc`), 3 the one list line (commit `01620b99353c0e224b471dab77cf12ccfa5cdb1c`), 4 the notes answered (Departures, Limits), 5 the two findings (section 14, word for word), 6 the run on the stop not re-run, 7 the scratch removed (section 10), 8 steps 3 to 5.
- **STEP 3** — item 1 (c): `RULES_CONSTANT` 6 → 7 and the record's `constant` line, in its own commit `8f7cc0df82e12e0417a745b3377344d658c75449`, with the guide's sentence.
- **STEP 4** — the gate (section 5): typecheck, lint, the laws, `bun run checks`, `check-go.ts`, `bun run db:proof --fresh`, the owed unit and browser runs, the self-review (the `Review:` line above), the pull request marked ready, one push.
- **STEP 5** — this report.

## 2. Files changed

`git diff --name-only 65a4d4e04` (the paths of the final tree; the two new records and the migration are new files, proven by `git ls-files`):

```
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-j1629-ruling-1.md
docs/governance/briefs/cursor-stage2-j1629.md
docs/governance/reports/cursor-stage2-j1629.report.md
docs/governance/reports/cursor-stage2-j1629.stop-1.md
e2e/helpers/screening-reads.ts
roadmap.md
scripts/conformance/screening-rules-hash.txt
src/integrations/supabase/types.ts
src/server/screening/rules-version.ts
supabase/migrations/20261216081500_d293f92d-3c65-4c4b-853b-ac7dc6ee6461.sql
```

`git ls-files` for the new files: `docs/governance/briefs/cursor-stage2-j1629-ruling-1.md`, `docs/governance/briefs/cursor-stage2-j1629.md`, `docs/governance/reports/cursor-stage2-j1629.stop-1.md`, `supabase/migrations/20261216081500_d293f92d-3c65-4c4b-853b-ac7dc6ee6461.sql` (this report is the fifth, in its own commit). Scope: the migration, `rules-version.ts` and the record are the brief's; the briefs, reports, `roadmap.md` line 3 (the only roadmap line changed: `git diff -U0 -- roadmap.md` shows one line) and `docs/features/screening-pipeline.md` are the standing allowance; `src/integrations/supabase/types.ts` and `e2e/helpers/screening-reads.ts` are outside the brief's scope and in the diff by ruling 1 (section 10, items 6 and 7).

## 3. Behaviour contract — answer tables before → after

Everything is today's except the brief's item 1. For each door, the whole difference between the body live at the base and the new body is the out-of-tries branch (the migration's post-check takes the named lines out of each new body and reproduces the live md5 of each: `57deffbec78da29f66c34763497fd927`, `7e2a4045d6eecc97c8ae8188b1206f4a`).

`public.screening_claim(integer, text, uuid, uuid)` — a job found with `tries >= tries.max` (the market's dial):

| the job's stage | at the base | now |
| --- | --- | --- |
| `first` | `state failed`, `outcome failed`, lease and claim token cleared; on the staff failure list | `state queued`, `stage second`, `tries 0`, `forced_second true`, `claimed_at`, `lease_until`, `claim_token` cleared, `last_failure` kept; the NEXT claim takes it |
| `rules`, `second`, `appeal`, `apply` | `failed` / `failed` as above | the same, byte for byte |

`public.screening_test_claim(integer, text, uuid)` — an item found with `tries >= tries.max`:

| the item's stage | at the base | now |
| --- | --- | --- |
| `first` | `state done`, `decision` kept or `undecided`, lease and token cleared; `screening_test_close(run)` called | `state queued`, `stage second`, `tries 0`, `forced_second true`, lease and token cleared, `heartbeat_at = now()`, `last_failure` kept; no decision, no close; the NEXT claim takes it |
| `rules`, `second`, `apply` | `done` / `undecided`, close called | the same, byte for byte |

`public.screening_spent_stage(text) returns text` (new): `first` → `second`; every other stage, and NULL → NULL. `LANGUAGE sql IMMUTABLE`, `SET search_path = public`; closed to PUBLIC, anon and authenticated, open to the service role. Asked by the two doors and by no other function of `public` (proof (o)).

Unchanged and proven so by proof (o): both doors' argument lists, defaults, flags (definer, volatile, `search_path`), comments and grants. Both record doors and `screening_route_core`, `screening_apply`, `screening_test_apply`, `screening_test_close` are untouched. The worker (`src/server/screening/worker.ts`) is untouched: it walks a claimed job from the stage the claim names.

`codeRulesVersion()` (`src/server/screening/rules-version.ts`): `c6.f<n>.s<n>.a<n>.<8 hex>` → `c7.f<n>.s<n>.a<n>.<8 hex>`; a verdict recorded or a run opened after Publish carries the new version, so every language's proof is made again from new runs.

`src/integrations/supabase/types.ts`: one entry, `screening_spent_stage: { Args: { p_stage: string }; Returns: string }`. `WORKER_FUNCTIONS`: one entry, `["screening_spent_stage", { p_stage: "first" }]`.

## 4. Censuses

**consumers** — `rg -n "tries.max|tries >=" supabase/migrations src e2e scripts`: 73 hits at the base (`git grep -n -E "tries.max|tries >=" 65a4d4e04`: 27 in `supabase/migrations`, 31 in `src`, 11 in `e2e`, 4 in `scripts`); 81 on this tree, the new file adding 8 (`rg -c` on it: 8: the two branches, the two post-check replaces, comments).
- uses the dial: `screening_dial('tries.max', country)` at the one out-of-tries branch of each live door — `supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql:334` (live claim) and `supabase/migrations/20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql:140` (test claim), both redeclared by the new file (lines 137 and 299). The older declarations of the same two doors are superseded history and read by nothing: `20261203150200_4fcfd50d-….sql:142`, `20261206150543_70081f04-….sql:75`, `20261207075510_da8c1e6d-….sql:101`, `20261208025000_bc181d3a-….sql:103`, `20261208140200_5d7a2c91-….sql:106`, `20261209050300_c1a10003-….sql:109`, `20261210064700_3b70f611-….sql:289`.
- the dial's own definition, band and editor: the rest of the 27 migration hits; `src/features/admin-safety/` (`dial-words.ts`, `dials-answer.fixture.ts`, `dials-page-states.test.tsx`, `safety-service.test.ts`: the dial's words and its screen, they read the dial, not a job's `tries`); `e2e/screening-pipeline.spec.ts` (11 hits: the dial's declared cell); `scripts/conformance/migration-guards.test.ts` (4 hits: the guards' fixtures).
- bypasses: the ad-translation queue ends its tries on a literal `3` (`20261211062400_feab926b-535e-4bdb-b838-25a9cc7cc7e9.sql:201` and `:202`, `20261211133200_….sql:108`) — another queue, section 6 and INC-1634.
- the worker reads no `tries` limit: `src/server/screening/worker.ts` takes the stage the claim names.

**definition** — a job out of tries, as both doors read it today: the row the claim has selected `FOR UPDATE SKIP LOCKED` (state queued and due, or claimed with the lease over) whose `tries >= screening_dial('tries.max', country)`. Every place that ends such a job: the live claim's branch (`…20261210064600…:334-336`) and the test claim's (`…20261212200244…:140`), and nothing else. Read by `rg -n "state = 'failed'" supabase/migrations`, each hit mapped to its enclosing function: the only production writer of a failed screening job is `screening_claim` (its declarations from `20261203150200:144` to `20261210064600:336`); the other hits are proofs' fixtures (`pg_temp.s2a4_code`, `pg_temp.b3_count`, `pg_temp.b3_claim`, `pg_temp.s8_snap`, `pg_temp.s9k_call`, `pg_temp.b10_told`), readers and a trigger that act on the state (`admin_screening_overview`, `screening_appeal_for_person`, `notify_screening_setting`, whose trigger fires on the transition to `failed`) and the states of other tables (`admin_notice_matrix` reads the outbox, `admin_set_language_ai_approval` and `translation_test_record` the translation runs, `ad_translation_claim` and `admin_ad_translation_jobs` the ad-translation queue).

**tests** — each assertion of a spent job's end, and what it reads after this task: the new proofs (a) to (e) (below); `e2e/screening-judge.spec.ts` SJB-4 (`:186`, every judge call fails: three failed tries at `first`, the move, three at `second`, the end `failed` / `failed`, the ad still `screening`, verdicts `["rules"]` — the same assertions hold) and SJA-12 (`:309`, an appeal's second AI fails three tries: the job fails, the appeal lists for a person — its job is at stage `appeal`, which ends as before); `e2e/screening-test-sets.spec.ts` SPT-1 (`:124`, a test run through the test queue's real doors) passes unchanged. Both SJB-4 and SJA-12 pass in both projects against ethio-staging, which holds the new bodies (section 5).

**definition of a spent job's other readers** — `screening_test_close` counts first and second calls per item: a moved item is counted by its second pass's decision once applied (proof (d)).

**lists** — every exact list a census reads that a new function joins: `WORKER_FUNCTIONS` (`e2e/helpers/screening-reads.ts`, read whole by SCP-2 at `e2e/screening-pipeline.spec.ts:157`; the test-sets spec takes only its `screening_test_` names, `:797`) — joined, by ruling 1 (section 10, item 7); `scripts/doors/manifest.txt` (a door is a browser-callable function; this one is closed, born with `REVOKE … FROM PUBLIC, anon, authenticated`, so no line: `check-doors` in `bun run checks` PASS); `scripts/public-surface-allowlist.txt` (a browser grant needs a line; none is made); `scripts/acceptance-doors-allowlist.txt` (no write door); the hooks record (`scripts/conformance/screening-hooks.test.ts`, which reads the screening job's files: passes); `scripts/conformance/screening-rules-hash.txt` (item 1 (c)); `ai-task-versions.txt` (no task words changed). Found by `rg -n "screening_proof_read|WORKER_FUNCTIONS" --glob "*.{ts,tsx,md,txt,sh}"` (the previous lane's list line and its readers: `e2e/screening-pipeline.spec.ts:157`, `e2e/screening-test-sets.spec.ts:797`) and by the laws suite (205 files green).

**old-file-readers**, **second-readers**, **chunk-graph**, **cell-meaning**, **first-download**, **whole-app-calls**, **user-cases**, **permission-owner**: not applicable — as the brief says (no file moves; no export changes but `RULES_CONSTANT`'s value; no file a page downloads changes; `tries.max` is read as today, per stage; no route or screen changes; no new door and no new permission).

**environments** — no new secret and no new setting.

**mechanisms** — the two doors' branches (above) and `screening_route_core` (`20261210064600_e23516a3-….sql:210-251`): a `second` pass decides `pass` with the reading `disagreement` when it is clean and under `second.pass_mark`, else `refuse`; a severe code in this pass or an earlier one holds. It reads nothing from a first pass but the `p_earlier` codes the record door hands it (empty when there is none).

**callee-codes** — every refusal each record door can answer at pass `second` for a job with no first pass, and what the worker does with it:
- `screening_record` (`20261213082236_894a597d-….sql`): `badShape: answer` (answer not an object), `staleJob` (the job is not claimed, the fingerprint or the claim token differs, or the lease is over), `badValue: pass` (the pass is not the job's stage), plus the refusals of `screening_answer_read` (`badShape`, `badValue` on the answer's codes, risk and fields); the exception handler answers `door_refused`. None reads a prior first pass.
- `screening_test_record` (`20261210064700_3b70f611-….sql:338-399`): the same four, `staleJob` twice (also when the run is not `running`), and `badValue: rulesVersion` (the answer's version differs from the run's). None reads a prior first pass.
- the worker (`worker.ts:42-47`, `:189-192`): `staleJob` → the job ends `stale` (counted in no figure, it is already queued again); any other code → `left` (counted `unavailable`, retried after the lease). A moved job is claimed with `stage second` and recorded as pass `second`, which no guard refuses: proof (a) records it and `screening_route_core` decides it.

**premises** — (1) INC-1629 red-first: proof (a) is red on the base (the job ends `failed`) and proof (d) is red on the base (the item ends undecided): section 5. (2) Neither record door refuses or misroutes a second pass with no first pass before it: proof (a) records the second pass of a moved job through `screening_record`, `screening_route_core('second', …)` decides it, `screening_apply` applies it; proof (d) records it through `screening_test_record` and the run's close counts it. (3) Both claim doors' bodies were equal on ethio-staging and ethio-prod at the base (the supervisor's read, CHECKED); the new bodies are on ethio-staging, read back by the supervisor in ruling 1 (section 9).

**findings** — section 13. **gate-reach**, **seeded-gates**: as the brief says, no browser test is asked for a new outcome; the escalation is not reachable in a browser lane on its own (a judge must fail its tries) and is held by the database proofs. **queued**: INC-1628 and the rest of the judges lane are not this task's.

## 5. Tests

**The migration's proofs** (one `DO $proof$` of the file, scratch market XZ, currency XTS and a scratch language, under a sentinel rollback; the real doors on scratch rows; site dials parked, a scratch `tries.max` row and a pinned `auto_decide.listing` row so no expectation is a real row's value): (o) the function and the two doors (existence, closed to PUBLIC, anon and authenticated, open to the service role; argument lists, flags, comments and md5; the askers of the function are the two doors alone); (s) the function's answer for the five stages a job can hold; (a) live: a job spent at `first` is moved by the real claim and taken by the next, a second-judge answer recorded for it (no first pass on record) is decided and applied (item 1 (b)); (b) live: the moved job spent again at `second` ends `failed`; (c) live: a job spent at each other stage ends `failed` as before; (d) test: an item spent at `first` is moved, claimed at `second`, decided by its second pass and counted by that decision at the run's close; (e) test: items spent at `second`, `rules` and `apply` end `done` / `undecided` as before.

**Red-first** (rule 20's form for a migration), on the same file with both doors' new branch put back to the base text, through `bun run db:proof`: it stopped at `cursor-stage2-j1629 proof (a): a job spent at the first judge is not queued at the second (state failed, outcome failed, stage first, tries 3)`; with the live door left as written and only the test door put back, it stopped at `cursor-stage2-j1629 proof (d): a test item spent at first is not queued at second (state done, stage first, tries 3, decision undecided)`. The variants and their logs lived under `/tmp/ethio-scratch/cursor-stage2-j1629/` (removed, section 10).

**CF-SCW-2** (`scripts/conformance/screening-rules.test.ts`) red first on the raise, as the census names it: `RULES_CONSTANT is 7, the record says 6: write \`constant 7\` and \`sha256 651b52070bd099ed1a71c3f58bdad16d1ee6ab24bee0ec7efa4662374bc8173d\` into scripts/conformance/screening-rules-hash.txt`; green after the record's `constant 7` line (the digest is unchanged: no rules module's text changed).

**Unit and law totals** (each from its run in this task):
- `bun run typecheck`: `tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`, exit 0 (with the types patch in).
- `bun run lint`: `eslint . --max-warnings 0`, exit 0.
- `bunx vitest run scripts --maxWorkers=2`: Test Files 205 passed (205); Tests 1226 passed | 1 skipped (1227).
- `bunx vitest run src/server/screening --maxWorkers=2` (the owed unit suite): Test Files 7 passed (7); Tests 71 passed (71). With `scripts/conformance/screening-rules.test.ts`, `screening-worker.test.ts` and `screening-hooks.test.ts`: 10 files, 84 tests passed.
- `bash scripts/check-migrations.sh` (final file): Self-marking guard OK (floor 20260817054246) · Real-row proof guard OK (floor 20261007000000) · Spanning-literal guard OK (floor 20261109000000) · Raw-md5 guard OK (floor 20261205090000) · Random-text guard OK (floor 20261115000000) · Migration guard OK.
- `bunx vitest run $(rg -l "supabase/migrations" scripts/conformance --glob "*.test.ts") --maxWorkers=2`: 13 files, 126 tests passed.
- `bun run checks` (final tree, last line): `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 959s`; its fast line: `checks (fast): 27 PASS · 0 FAIL · 873s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`. The 28 NOT RUN, named (section 12 gives the reasons): scope ×2, lovable-guard-ran ×1, the pinned `actionlint` and `gitleaks` binaries (linux/x64; this machine is darwin/arm64), `Install dependencies` in build-and-check, component-tests, changed-tests, i18n-usage-map and bundle-budget, dependency-audit ×2, e2e-preflight ×4, e2e ×6 (the artifact steps and the verdict), promote ×4, semgrep's two SARIF steps. `bundle-budget` PASS (0 NEAR); `semgrep › Scan` PASS.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-j1629.md --at 65a4d4e04`: `[check-go] at 65a4d4e040a23f154daa788389d1d05792a31cf4 (--at 65a4d4e04): …` then `[check-go] no finding`; the same on `docs/governance/briefs/cursor-stage2-j1629-ruling-1.md`: `no finding`.

**Browser runs** (`bun run e2e:local -- <spec> [--grep <id>]`, ethio-staging, which holds the new bodies; both viewport projects, retries 0 (CI unset), `transport retries this run: 0` in each):
- `e2e/screening-pipeline.spec.ts --grep "SCP-2"` (ruling 1, item 3, with the types patch and the list line in): `2 passed (19.5s)` — `[desktop-1280]` and `[mobile-360]`.
- `e2e/screening-judge.spec.ts`, whole: `4 skipped`, `20 passed (2.4m)`; SJB-4 and SJA-12 pass in both projects. The four skipped are SJA-13 and SST-12 in each project (`test.skip` unless the backend carries the lane seed, `:359` and `:514`); CI's lanes run them.
- `e2e/screening-photos.spec.ts`, whole: `8 passed (1.0m)`.
- `e2e/screening-test-sets.spec.ts`, whole: `6 passed (1.3m)`.
- The census for "a spec that runs a screening pass" (`rg -c "screening_record|screening_apply|screening_test_record|screening_test_apply|screening_claim|screening_test_claim|runWorkerOn|runTestWorker" e2e`): `screening-judge.spec.ts` (11), `screening-photos.spec.ts` (4), `screening-test-sets.spec.ts` (3); the helpers beneath them are `e2e/helpers/screening-judge.ts`, `screening-moves.ts`, `screening-reads.ts`, `ad-translation.ts`. The other specs that import `screening-moves` (`screening-pipeline`, `screening-words`, `screening-readings`, `admin-screening`, `my-listings-screening` and others) move ads and read states; none drives a pass. CI runs all of them.
- `[ssr-error]` count: 0 lines in the four run logs (`rg "\[ssr-error\]"`); the runner prints its own output, not the server's log, so this is a read of the runner's output only.
- J-audit line: `e2e/**` changed in one file, `e2e/helpers/screening-reads.ts`, one list entry and no test; no test was added or changed, so J1 to J9 (the authoring laws) are not engaged; the local gate does not print its own J-audit line.
- CI proves what is not run here: every lane and the repeat lane (section 11).

## 6. K2 — siblings that bypass the mechanism

The greps: `rg -n "tries.max|tries >=" supabase/migrations src e2e scripts` (section 4); `rg -n "state = 'failed'" supabase/migrations --glob "!20261216081500*"` (each hit mapped to its enclosing function); `rg -n "v_tries >= |tries >= [0-9]|tries >= v_|tries > [0-9]" supabase/migrations --glob "!20261216081500*"` (the only literal limits on a job's tries: the two ad-translation sites below; the rest are column checks); `rg -l "disagreement" supabase/migrations` and `rg -n "disagreement"` in the newest screening migrations; `rg -n "RULES_CONSTANT|\bc6\.f|constant 6|rules constant|codeRulesVersion"` and `rg -n "\bc\d+\.f\d|rules_version.*'c\d|codeVersion.*c\d"` outside `docs` and the migrations (the fixtures use their own `c1.…` and `c9.…` strings; no test or e2e file names the constant's value); `rg -n "RULES_CONSTANT|codeRulesVersion|rules-version|c[0-9]+\.f" e2e` (none); `rg -l "screening_spent_stage" --glob "!docs/**" .` answers three files: the migration, `src/integrations/supabase/types.ts` and `e2e/helpers/screening-reads.ts` (and proof (o) judges the askers inside the database).
- The ad-translation queue ends its tries on a literal `3`, not the `tries.max` dial: `supabase/migrations/20261211062400_feab926b-535e-4bdb-b838-25a9cc7cc7e9.sql:201-202` (the record door's failure path) and `supabase/migrations/20261211133200_….sql:108` (the claim's takeover, `tries + 1 >= 3`). Another queue; out of this brief; INC-1634 (section 14).
- `screening_route_core` gives every clean second pass the reading `disagreement`: `supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql:236-239`. Not a bypass of this mechanism; a consequence for a moved job; INC-1633 (section 14).
- No other place with the same concern (what an out-of-tries screening job does) bypasses the function: the two doors are the only production writers of the end.

## 7. Allowlists and guards

No allowlist line is added, changed or removed (`scripts/conformance/*-allowlist.txt`, `non-null-allowlist.txt`, `scripts/public-surface-allowlist.txt`, `scripts/doors/manifest.txt`: no diff; `git diff --name-only 65a4d4e04` above). `scripts/conformance/screening-rules-hash.txt`: the `constant` line 6 → 7, the digest `651b52070bd099ed1a71c3f58bdad16d1ee6ab24bee0ec7efa4662374bc8173d` unchanged; CF-SCW-2 and CF-SCW-3 (planted) pass. The new mechanism's guard is the migration's own proofs, as the brief's register row and ruling 1 (item 4) say; no `scripts/conformance` census is added (section 10, item 4). `check-doors` (static) and `check-migrations.sh` pass.

## 8. Strings

None. FLAG `no-new-string`: no `t(` key is added or changed; `string-scan` and `i18n-usage-map` PASS in `bun run checks`; no usage map moved.

## 9. Migrations

- File: `supabase/migrations/20261216081500_d293f92d-3c65-4c4b-853b-ac7dc6ee6461.sql`
- sha256: `29af4c81627e40937facca7aaa5f2ee07b18e9d979e72714ac5f55c7f81545f5` (read again on the final tree: unchanged since the stop)
- mark: `20261216100000`
- pairing line: `apply d293f92d → expect mark 20261216100000`
- `bun run db:proof --fresh`, last line, final tree: `db:proof PASS (production-shaped) — applied 682/682, the turn's 1 file(s) applied after the reference rows were planted, acceptance check OK (152 write doors), CLI 2.120.0, cold, 100 s`
- On ethio-staging: applied by the operator's paste (16 Dec) and read back by the supervisor (ruling 1, item 1): the mark `20261216100000`; `screening_claim` md5 `be6c956c686b60e528a06a658c16841e`, `screening_test_claim` md5 `006ca3436976dbd959c6203a4c72112e`, `screening_spent_stage` md5 `7bcc797bd0a92ce22092d98652cc888a`; both doors definer and volatile as before, the new function immutable; anon and authenticated execute none of the three, the service role all three; no scratch row left. These are the md5s the file declares.
- On ethio-prod: not applied (the operator's step, section 14).

## 10. Departures

1. Roadmap line 3 names this brief first and keeps the line it replaced after "Previous:" whole, as the earlier lanes did.
2. The brief's DECIDE-AND-NAME: the shared function is `screening_spent_stage(p_stage text) returns text` (NULL for a stage with no next stage); a moved job is claimable by the NEXT claim, not the same call (the claim walks a fixed `FOR … IN SELECT … LIMIT` list; a round whose only due job was the spent one answers an empty claim and the worker stops its round on an empty claim, so the second judge reads that job in the next worker round). Ruling 1, item 4: "Next call, not same call: accepted as built. Do not build the same-call variant." The commit titles are the ones in `git log`.
3. One file of 68,481 bytes, over the migration rule's 25 KB, because the two doors are redeclared whole beside their proofs. Ruling 1, item 4: "The 68 KB file: stands as one file, as briefed."
4. The guard's form: the migration's own proofs, no new `scripts/conformance` census proven on a planted bypass (rule 10 K3). Ruling 1, item 4: "The guard's form (the migration's own proofs): accepted, as the brief's register row says."
5. The stop and ruling: MIGRATION stop 1 (`docs/governance/reports/cursor-stage2-j1629.stop-1.md`), ruling 1 (sha256 `9e032d9dacdac77ba7765537ca706a2994d92a5d34d5e7c470df7164613d75c8`).
6. `src/integrations/supabase/types.ts` (platform-generated; outside the brief's scope) changed by `git apply` of the supervisor's `cursor-stage2-j1629-types.patch` (sha256 `56f494dbb4796ce18b36ec2ecb79f88aa9ab0b510f0e99268eda4e0cf72024af`), no hunk written by hand: one entry, `screening_spent_stage` (ruling 1, item 2).
7. `e2e/helpers/screening-reads.ts`, one list line (`WORKER_FUNCTIONS`, right after the `screening_proof_read` line): a list a census demanded that the brief did not name, in scope by ruling 1, item 3 ("add exactly this line … Name it under Departures"): `  ["screening_spent_stage", { p_stage: "first" }],`. SCP-2 passed by id, both projects.
8. The owed browser runs: the brief asks every spec "that runs a screening pass" whole; the census (section 5) finds three, run whole (judge, photos, test-sets), and SCP-2 by id as ruling 1 asks. The other screening-named specs (pipeline, words, readings, admin, my-listings) do not drive a pass and ran in none locally; CI runs them.
9. The scratch directory `/tmp/ethio-scratch/cursor-stage2-j1629/` (the migration's build scripts and variants, the red-first variants and every run log) was removed at the end of STEP 4, after the gate, as ruling 1, item 7 says (its 32 files deleted one by one with the editor's delete tool, then the empty directory by `rmdir`; no `rm -rf` was run; `ls /tmp/ethio-scratch/cursor-stage2-j1629` answers "No such file or directory"). The numbers above were taken before.
10. The report commit before the push carries the `Review:` line the push judge reads; its section 11 is completed by the report's last commit.

## 11. CI

The base's (dev): `ci-evidence` root `ci-status.md`, first six lines, read at the start of this turn and again after the stop: Commit `65a4d4e040a23f154daa788389d1d05792a31cf4` (short `65a4d4e`) · Conclusion **SUCCESS** · Completed (UTC) 2026-12-16T04:01:56Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/49713238304. The commit equals `origin/dev` (which did not move during the turn: `git diff --name-only 65a4d4e04 origin/dev` is empty).

Reds of an earlier turn: none.

This pull request's runs so far: run 49755870256 on the stop's push (`cc05589ff`, a draft): the lanes skipped for a draft pull request and the one job that ran, the staging preflight ("STAGING BEHIND"), failed because ethio-staging was behind until the operator's paste; class (a) of rule 40; ruling 1, item 6 says not to re-run it, and it was not.

The pull request's checks (`gh pr checks 228`) on the head of the one push, `89259f778942e121c31b375da1928f4cee1971de` (the commit `cursor-stage2-j1629: report`; its code tree is the last code commit `8f7cc0df82e12e0417a745b3377344d658c75449`'s: the commit after it changes only `docs/governance/reports/`), run 49779839986 (workflow CI, event pull_request, 10:54:04Z to 11:15:00Z, 20 min 56 s): 45 pass, 0 fail, 2 skipping — `Lovable branch guard (DEC-413)` (a separate workflow, skipped) and `Promote to main (fast-forward on green)` (runs only on `dev`). Every one of the 16 numbered lanes, the smoke, e-mail, webkit and repeat lanes, `E2E preflight (migration parity, staging)`, `Component tests`, the budget, weight and guard jobs passed.

`branches/cursor/stage2-j1629/ci-status.md` on `ci-evidence` (first six lines, read after the run): Commit `89259f778942e121c31b375da1928f4cee1971de` (short `89259f7`) · Conclusion **SUCCESS** · Completed (UTC) 2026-12-16T11:15:00Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/49779839986 · Lanes: ran — no proven code tree (the lanes ran in full: no earlier green run held this code tree). The reported commit equals the head judged: the two-step check holds. `branches/cursor/stage2-j1629/e2e-last-failure.md`: "last E2E run 49779839986 passed".

Other runs on the branch, read by `gh run list --branch cursor/stage2-j1629`: 49779826184 (CI on `cc05589ff`, started at 10:53:59Z as the pull request was marked ready, cancelled after 39 seconds and superseded by the push's run: no verdict, rule 40 (d), not re-run); 49779835409 (the Lovable branch guard, skipped); 49755870256 (CI on the stop's push `cc05589ff`: the lanes skipped as a draft and the staging preflight failed, "STAGING BEHIND", rule 40 (a); ruling 1, item 6: not re-run) and 49755870868 (the guard, skipped). No red of this pull request's own runs is left, and none was re-run.

Flaky passes in run 49779839986 (the flake ledger, `git show origin/ci-evidence:docs/tracking/flake-ledger.md`, three lines name the run, each passed on its retry): `settings.spec.ts › ACS-E5b …` (`mobile-360`, shard 13, "Test timeout of 90000ms exceeded"), `admin-translations-data.spec.ts › U4b translations console › TR-34 …` (`desktop-1280`, shard 14, a `toEqual` failure) and `offline.spec.ts › OFFLINE … › OFF-1 …` (`desktop-1280`, shard 15, a `toHaveCount` failure). None is a screening spec or names a path this task changed. Section 13 carries the ledger's counts.

## 12. Limits

- That the second judge answers where the first did not is proven by the runs after the production apply, not by this task's tests (the brief's own limit): the database proofs hold the claim door's move, the record doors' acceptance of a second pass with no first pass, and the apply; no test here makes a real judge fail its tries and read the answer of a real second judge.
- Proofs (c) and (e), the "as today" outcomes, were shown green on the new file and not shown red on a mutated body; the red-first runs prove (a) and (d), the changed behaviour (accepted, ruling 1, item 4).
- SJB-4 passes through the new path on ethio-staging, but its assertions do not name the second stage (they hold the job's end `failed` / `failed`, the ad `screening` and the verdicts `["rules"]`); the move is held by the database proofs.
- SJA-13 and SST-12 skipped locally (they run only on a backend with the lane seed); CI's lanes run them.
- `bun run checks`' 28 NOT RUN: `scope` ×2 and `e2e` ×6, `promote` ×4, `lovable-guard-ran`, semgrep's SARIF ×2 need GitHub (the Actions API, artifacts, the promote token, code scanning); `actionlint` and `gitleaks` are pinned linux/x64 binaries and this machine is darwin/arm64 (the gitleaks verdict is CI's; I read `git diff --cached` before each commit for key-, secret-, token- or password-shaped text and found none); `Install dependencies` ×5 (the sandbox's dependencies are installed; no package change); `dependency-audit` ×2 (its advisory service is not reachable here); `e2e-preflight` ×4 (it compares migrations with ethio-staging through credentials the script never holds).
- No log under `~/.cache/ethio-db-proof/` was opened (rule 50); `db:proof`'s own output was read.
- Browser runs were against ethio-staging; the local backend's lane seed is absent there.
- The first-download numbers: no file a page downloads changed (`bundle-budget` PASS, 0 NEAR); no page's number was moved, so none is reported.

## 13. Findings

- **The reading of a moved job's second pass**: `screening_route_core` answers every clean `second` pass `{decision: pass, reading: disagreement}` (`supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql:236-239`), because until now the second judge was reached only after a first answer that sent the ad on. A job moved by `screening_spent_stage` carries that reading although no first judge answered (proof (a) records this). Not changed in this lane; numbered INC-1633 by ruling 1 (section 14).
- **The ad-translation queue's literal 3**: `supabase/migrations/20261211062400_feab926b-535e-4bdb-b838-25a9cc7cc7e9.sql:201-202` and `supabase/migrations/20261211133200_….sql:108` end tries on a literal `3` where the screening queues read the `tries.max` dial. Not changed; numbered INC-1634 by ruling 1.
- **A worker round's delay for a lone spent job**: the second judge reads a moved job in the next worker round (section 10, item 2), accepted by ruling 1; a provider outage (both judges failing) and its alert remain the judges lane's (INC-1628).
- **The flake ledger, read whole (rule 40)**: since 9 December it holds 41 lines; by test title, `OFF-1` (`e2e/offline.spec.ts`) has 5 lines, `PR-23` (`e2e/posting-routes.spec.ts`) 4 and `AG-1` (`e2e/admin-guides.spec.ts`) 3, each three or more in seven days; this run added one to `OFF-1` (section 11). I did not check each against an incident number; none is a screening test and none is this task's. Raised so it is planned.
- No security hole found: the new function is closed to browser roles, the doors' authority order and locking are unchanged, and the second judge's calls stay behind `aiCall`'s switch and budget (read, not changed).
- A rule that misled: none.

## 14. Records

DEC — none.

register row — "a job out of tries at the first judge goes to the second": mechanism `public.screening_spent_stage(text)` (the one answer to where a job, or a test item, out of tries at a stage goes next: `first` → `second`, every other stage NULL; asked by `screening_claim` and `screening_test_claim` at their out-of-tries branch and by no other function); guard: the database proofs of `supabase/migrations/20261216081500_d293f92d-3c65-4c4b-853b-ac7dc6ee6461.sql` (proofs (o), (s), (a)–(e), shown red on the base for (a) and (d)); exceptions: none; growth axes: a later stage or judge joins by one branch of the function.

changelog — Stage 2 j1629: a job out of tries at the first judge goes to the second judge (INC-1629)

INC — INC-1629 FIXED in cursor-stage2-j1629 (commit `ccc3901e2ce9c69bc882afa3e4e344f62b082fe3`, the migration; the rules constant 6 → 7 in `8f7cc0df82e12e0417a745b3377344d658c75449`).

INC — INC-1633 OPEN (found by cursor-stage2-j1629 at its stop, 16 Dec): `screening_route_core` gives every clean second pass the reading disagreement, so a job moved to the second judge by `screening_spent_stage` carries that reading although no first judge answered. Owner: the judges lane before launch.

INC — INC-1634 OPEN (found by cursor-stage2-j1629 at its stop, 16 Dec): the ad-translation job ends its tries on a literal 3 where the screening queues read the `tries.max` dial. Owner: Cursor's next database lane before launch.

roadmap — none (the brief dictates no tick).

slip — none.

The operator's steps: (1) after the merge, apply the one migration file on ethio-prod: `apply d293f92d → expect mark 20261216100000`; (2) Publish (the new rules version, `RULES_CONSTANT` 7, starts every language's runs again by itself).
