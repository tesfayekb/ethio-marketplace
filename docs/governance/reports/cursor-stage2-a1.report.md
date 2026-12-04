# STAGE 2, PULL REQUEST A, PART 1: the base of automatic screening — report
Base: dev b085c2146 · Final commit: c9e7a60 · Brief: docs/governance/briefs/cursor-stage2-a1.md (sha256 b20866061b2b13c799a721203bd0b3c5cee46c7985ed7d81e96b59dbfb379137) · Ruling 1: docs/governance/briefs/cursor-stage2-a1-ruling-1.md (sha256 ab72d7d569a5c2d0b315d21bbced0b5529a8eaeb0cbb9848649091914a8ce929)
Review: Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on c9e7a60

## 1. Done / not done, by part and step

STEP 0 to STEP 3 (stops 1 and 2) and the seventh file (stop 3) were done in earlier pushes; each stop's report is in `docs/governance/reports/` (`cursor-stage2-a1.stop-1.md`, `.stop-2.md`, `.stop-3.md`). The six files of stop 2 and the seventh file of stop 3 are applied on ethio-staging (the supervisor's apply; the staging preflight of this push's CI passed).

| Part | State |
|---|---|
| A tables born closed | DONE, files 1 (migration), the lists it joins, SCP-1 |
| B material, fingerprint, enqueue, the worker's doors | DONE, files 2 to 4, SCP-2 to SCP-4 |
| C the state law, person verdicts, held rules, INC-1468 | DONE, files 5 and 6, and file 7 (DEC-554, a cleared line is not typed text); SCP-5 to SCP-7; the `notEditable` mapping (ruling item 3) |
| D the screening-hook census | DONE, `a44e8d848`, pattern fix `e804f3b92` |
| E a provider's block is its own answer (INC-1270) | DONE, `64178a700`; the audit row's outcome word is a limit (section 10) |
| F `[a11y-nodes]` lines (INC-1467) | DONE, `e7df59dfa`; seen on a real crawl page (section 5) |
| Ruling item 5, the service-role moves | DONE: PR-23, FE-12, ML-6 take the reviewer's move; SC-19 takes the pipeline's move in a scratch market; LG-28 sends cleared lines |
| Ruling item 9, INC-1472 (AW-3) | DONE, red-first shown locally, not committed |
| Ruling item 10, INC-1459 (the nightly's wrangler log) | DONE, the step added as given |
| `docs/features/screening-pipeline.md` (new), the crawl guide's `[a11y-nodes]` line | DONE |

STEP 5: typecheck, lint, the touched unit tests, `vitest run scripts`, `bun run checks` (section 5), the browser runs by id (section 5), `check-go` (section 12), the self-review (above). STEP 6: one push after file 7's stop, `c9e7a60c1`, on top of `163f9ecd1`; the pull request was a draft until I marked it ready (rule 00 step 9) so that the lanes run on this tree.

## 2. Files changed
`git diff --name-only b085c2146` (52 paths):

```
.github/workflows/nightly-e2e.yml
docs/features/failure-crawl.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-a1-ruling-1.md
docs/governance/briefs/cursor-stage2-a1.md
docs/governance/reports/cursor-stage2-a1.stop-1.md
docs/governance/reports/cursor-stage2-a1.stop-2.md
docs/governance/reports/cursor-stage2-a1.stop-3.md
e2e/admin-screening.spec.ts
e2e/app-worker.spec.ts
e2e/feed-index.spec.ts
e2e/helpers/a11y.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/screening-moves.ts
e2e/legal-certify.spec.ts
e2e/my-listings-doors.spec.ts
e2e/posting-routes.spec.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/conformance/market-columns.txt
scripts/conformance/perm-vocabulary-allowlist.txt
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.test.ts
scripts/conformance/screening-hooks.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/shared-value-tables.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-failure-report.test.ts
scripts/e2e-failure-report.ts
scripts/e2e-select.ts
src/features/posting/refusal-text.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/routes/api/translate.ts
src/routes/api/upload/photo.ts
src/server/ai/gateway.test.ts
src/server/ai/gateway.ts
src/server/ai/providers/gemini.ts
src/server/jobs/name-check-catchup.test.ts
src/server/jobs/name-check-catchup.ts
src/server/media/policy.test.ts
src/server/media/policy.ts
src/test/a11y.test.ts
supabase/migrations/20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql
supabase/migrations/20261203150100_c4f51cd8-e379-4b65-903e-ee8f9fe0e177.sql
supabase/migrations/20261203150200_4fcfd50d-3b22-4f50-b677-ce38a2e53dc1.sql
supabase/migrations/20261203150300_3f1e98c6-b77a-4541-86eb-90805b7b40a8.sql
supabase/migrations/20261203150400_b2fd5828-6975-4bba-ab85-2dd495beb8d3.sql
supabase/migrations/20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql
supabase/migrations/20261203150600_d7e2a9b4-5c31-4f08-9a76-1b3c8e5f0d27.sql
```

New files, proven by `git ls-files --error-unmatch` (all tracked): `docs/features/screening-pipeline.md`, `docs/governance/reports/cursor-stage2-a1.stop-3.md`, `e2e/helpers/screening-moves.ts`, `e2e/screening-pipeline.spec.ts`, `scripts/conformance/screening-hooks.ts`, `scripts/conformance/screening-hooks.test.ts`, `src/test/a11y.test.ts`, the seven migrations, the two briefs and stops 1 and 2 (`git diff --name-status b085c2146` lists each `A`).

Outside the brief's SCOPE, each by a ruling or answer: `scripts/e2e-select.ts` (one line, the operator's answer in this chat, section 10); the four specs, `e2e/legal-certify.spec.ts`, `e2e/app-worker.spec.ts` and `.github/workflows/nightly-e2e.yml` (ruling 1 items 5, 9 and 10); `src/features/posting/refusal-text.ts` (ruling 1 item 3, one line); `src/integrations/supabase/types.ts` (the supervisor's patch, sha256 `7b9e3de3111da50f063262053551ca6db947b982a2d66c3847fb4f8c4b059b12`).

## 3. Behaviour contract — answer tables before → after

| Door / function | Before (`b085c2146`) | After |
|---|---|---|
| `listings` entry | no job | an insert or an update of `status` into `screening` makes one open `screening_jobs` row (reset when the content changes) |
| `transition_listing_core` | a service-role move out of review passes | passes only through `screening_gate`: `autoOff` while the market's `auto_decide.listing` is 0, `noVerdict` without a verdict for exactly this content; out of `held` for the service role: `personOnly`; the reviewer's branch writes a `person` verdict |
| `admin_edit_listing_core` | edits the ad | the same, and a staff edit of a live ad writes a `pass` person verdict |
| `set_listing_pin` | any ad status in the allowed list takes any lines | a non-draft ad refuses a typed street or directions that differs from the stored one (`notEditable:street_address` / `notEditable:directions`); an empty or NULL line clears it; a `held` ad is refused `pinNotEditable:held` |
| `aiCall` answer | a provider's block was `unusableAnswer` | `providerBlocked` (with the block code); the audit row still reads `unusableAnswer` |
| photo check | a block was an unusable answer | held for a person with the block code |
| translate route / name check | a block failed or was unusable | a chunk fails its keys as `providerNoText`; a name is marked `unusable` |
| `auditPage` | `[a11y]` and `[a11y-rules]` | also `[a11y-nodes]` (first three elements of each serious or critical rule) |

Everything else is today's: the census that proves it is the section 4 grep of every writer of `listings.status` (`screeningWriters`) and the walk of every manifest door's chain by `scripts/conformance/screening-hooks.test.ts` (CF-SHK-1).

## 4. Censuses

- Writers of `listings.status` and the hook list: `scripts/conformance/screening-hooks.ts` walks the manifest's `owner` and `public-door` doors and every non-admin write route; `screening-hooks.txt` has one line each. The list line `route#src/routes/api/i18n.$lang.ts` was removed (the route's only method is GET); the file therefore differs from the supervisor's carrier byte for byte.
- Gate reach (who the new service-role gate stops): `rg 'rpc\("(transition_listing|admin_review_listing)"' e2e` after this turn: `e2e/my-listings-doors.spec.ts:361` (`closed` → `active`, expects `ownerOnly:closed-active`, not a move out of review) and `e2e/my-listings-ad.spec.ts:669` (`removed` → `screening`, expects `ownerDeleted`, not a move out of review) are unaffected by the gate; I did not run them. Every other call is an owner's or a person's. The six service-role moves out of review named by the ruling (PR-23 two, FE-12, ML-6 two, SC-19) were all moved.
- Callee codes: `scripts/doors/check-doors-allowlist.txt` carries 34 `callee-code-missing` lines (until 2027-05-31, stop 2's QUESTION 2, kept as ruling 1 item 4 says).
- The pin door's callers: `src/features/posting/step-where.tsx` `onSave` (Lovable's lane) sends the typed lines of a live ad's Edit; section 13.
- `rg "INC-1270|INC-1467|stage2-a|REQ-021"` across briefs, reports, features and roadmap: each item built here.

## 5. Tests

Unit and laws, from commands run on the final tree:
- `bun run typecheck`: clean (`tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json`). `bun run lint`: clean (`eslint . --max-warnings 0`).
- `bunx vitest run scripts src/server/ai/gateway.test.ts src/server/media/policy.test.ts src/server/jobs/name-check-catchup.test.ts src/test/a11y.test.ts --maxWorkers=2` (the laws and the touched unit tests in one run, on the final tree): `Test Files 188 passed (188) · Tests 1173 passed | 1 skipped (1174)`.
- `bun run checks`: fast line `checks (fast): 27 PASS · 0 FAIL · 771s`; last line `checks: 39 PASS · 0 FAIL · 27 NOT RUN · 847s`. NOT RUN, each with its reason from the run: `scope` (two steps: the Actions API); `lovable-guard-ran` (the Actions API); `build-and-check › Workflow lint (actionlint, pinned)` (the pinned binary is linux/x64, this machine is darwin/arm64); `secrets-scan › gitleaks` (same reason); the five `Install dependencies` steps and `Cache bun install` / `Bun cache hit?` (installed already; a package change is its own turn); `dependency-audit` (two steps; the advisory service is not reachable); `e2e-preflight › Migration parity preflight` (needs staging credentials the script never holds); six `e2e` merge steps (GitHub artifacts); four `promote` steps (only CI promotes); `semgrep` upload steps (GitHub only).
- Added unit ids: `AIG-45` to `AIG-48` (`src/server/ai/gateway.test.ts`), `PPOL-21`, `PPOL-22` (`src/server/media/policy.test.ts`), `NCC-4` (`src/server/jobs/name-check-catchup.test.ts`), `A11N-1`, `A11N-1b`, `A11N-2` (`src/test/a11y.test.ts`), `A11N-3` (`scripts/e2e-failure-report.test.ts`), `CF-SHK-1` to `CF-SHK-8` (`scripts/conformance/screening-hooks.test.ts`).
- Red-first: DEC-554 (file 7): `db:proof` on the file with its change removed fails (`db:proof FAIL — 20261203150600_d7e2a9b4-… failed`, `/tmp/ethio-scratch/stage2-a1/proof7red.log`); INC-1468 (file 6): its own red run is in stop 2. Part D: each finding kind is proven on a planted tree in `screening-hooks.test.ts`. INC-1270 (part E): the red-first numbers were not kept in a log I can cite now; its tests (AIG-45 to AIG-48, PPOL-21, PPOL-22, NCC-4) pass on the final tree and are not claimed red-first here.
- Browser runs by id, locally, on ethio-staging after file 7 was applied, 0 retries, `mobile-360` and `desktop-1280`:
  - `e2e/admin-screening.spec.ts` SC-19, `e2e/posting-routes.spec.ts` PR-23, `e2e/feed-index.spec.ts` FE-12, `e2e/my-listings-doors.spec.ts` ML-6, `e2e/legal-certify.spec.ts` LG-28, `e2e/app-worker.spec.ts` AW-3, and `e2e/screening-pipeline.spec.ts` SCP-1 to SCP-4 and SCP-6: first run `22 passed (3.2m)`, `4 failed`.
  - The four failures were SCP-5 and SCP-7 in both projects: they read a refusal as an envelope (`doorRefusal`), but the door shell raises it as the transport's error (`notEditable:street_address`, `noVerdict:active`). Fixed in `6f3bc8411` (the specs assert the raised code); then `4 passed (31.2s)` for SCP-5 and SCP-7 in both projects.
  - `FCR-65` (`/admin/audit`, an allowed `svg-img-alt` finding) in `mobile-360`: `1 passed (1.4m)`; it printed `[a11y-nodes] FCR-65 mobile svg-img-alt svg[data-testid="audit-chart-svg"]` and the same line for `desktop`.
  - AW-3 red-first (not committed): with the first read's registrar released after the hand-made registration and awaited, `Expected: 1 · Received: 0` in both projects ("the worker is registered before the page is read again"); the spec was restored from the saved copy and `git status` showed it unchanged. My first red variant (a registrar let through and awaited with no hold) did not reproduce, because the registrar had already run before the hand-made registration; it is not claimed.
  - No spec file ran whole except the new `e2e/screening-pipeline.spec.ts` (run in two invocations, SCP-1 to SCP-7).
- First-download check, `bun run build && node scripts/check-bundle-size.mjs` on the base (an archive of `b085c2146` under `/tmp/ethio-scratch/stage2-a1/base`, the operator's to remove) and on this tree: JS `210.3 KiB / 211 KiB`, CSS `22.3 KiB / 24 KiB` on both; 54 pages; 22 pages read `+0.1 KiB` at the check's one-decimal precision (for example `/$name` 227.5 → 227.6, `/admin/audit` 307.5 → 307.6, `/admin/screening` 369.0 → 369.1); the check printed no NEAR line and no ceiling moved. Cause: no first-paint module changed; the per-chunk gzip sizes of chunks this turn did not touch differ by -4 to +6 bytes between the two builds (the hashes of the chunk names they reference changed), which sums to a tenth of a KiB on a page; the one client source line, `notEditable` in `src/features/posting/refusal-text.ts`, belongs to the posting chunk, and `door-codes.generated.ts` gained a type-only member. I did not measure each chunk's own delta page by page.
- J-audit line: there is no J-audit command in the repository (`rg "J-audit" scripts package.json docs/features/e2e-harness.md` found none); the laws that judge `e2e/**` (`e2e-helpers.test.ts` CF-HELPERS, `door-answers.test.ts` CF-DOOR-1, `e2e-select.test.ts`) are inside the green `vitest run scripts` above.
- `[ssr-error]` counts: not read.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg '(adminClient\(\)|service)\s*\.rpc\("(transition_listing|admin_review_listing|admin_move_listing)"' e2e`; `rg 'rpc\("(transition_listing|admin_review_listing)"' e2e`; `rg "new RegExp" scripts/conformance/screening-hooks.ts`; `rg "screening_dials" e2e/global-setup.ts` (no match).
- `e2e/global-setup.ts` (the stale scratch-market reaper, the block that starts at the `USER_ASSIGNED` line, about :770 onward) deletes a scratch country's places, rail order and roles, then the country row; it does not delete `screening_dials` rows. `screening_dials.country_code` references `markets` with ON DELETE RESTRICT, so a run killed between `openPipelineMarket` and its removal leaves a scratch market the reaper cannot delete, and the reaper throws. Outside this lane's scope; not changed. Raised in section 13.
- `e2e/my-listings-doors.spec.ts:122` (its own `roles` reap loop) is the third copy of the role-reaping loop; the helper `reapRoles` (`e2e/helpers/screening-moves.ts`) is now the fourth. The older copies are `e2e/admin-screening.spec.ts` afterEach and `e2e/my-listings-doors.spec.ts` afterEach; left (outside the brief's changes).
- Other service-role moves (`my-listings-doors.spec.ts:361`, `my-listings-ad.spec.ts:669`) do not leave review; left.

## 7. Allowlists and guards

- `scripts/conformance/screening-hooks.txt`: new, one line per subject (the supervisor's carrier less the `i18n` route line). Grammar `<subject> | <class> | <reason>`; judged by `screening-hooks.test.ts` CF-SHK-1 (a stale line fails).
- `market-columns.txt`: `screening_dials.country_code`, `screening_policy.country_code` (class `market`), `screening_appeals.home_country_code` (class `residency`). `shared-value-tables.txt`, `refusal-classes.txt`, `perm-vocabulary-allowlist.txt`, `scripts/doors/check-doors-allowlist.txt`, `scripts/doors/manifest.txt`, `scripts/doors/permission-register.txt`: the lines the new names and codes needed (stop 2, section "lists"); the callee-code allowlist carries its 34 lines.
- New guard: the screening-hook census (K3): its test names every finding kind on a planted tree (CF-SHK-2 to CF-SHK-8) and `wired.test.ts` is unchanged (the census is reached through its own test; `wired.test.ts` passes without a line).
- `pool-reset-map.ts`: the pool-reset lines for the new tables (stop 2). The green `vitest run scripts` includes `src/test/pool-reset-map.test.ts`'s law.
- Guard self-tests run: the full `vitest run scripts` (184 files).

## 8. Strings
none. FLAG `no-new-string` holds: no `t(` key was added or changed (`git diff b085c2146 -- src/i18n` is empty; `bun run checks`' `i18n-usage-map` and `string-scan` PASS). The one line in `refusal-text.ts` maps the code `notEditable` to the existing key `post.refusal.unknown`.

## 9. Migrations

| File | sha256 | Mark | Apply pairing |
|---|---|---|---|
| `20261203150000_e2677799-…` | `380f9d6095a89a528aa8d374307478d590b7c8d9213eb0411e5bbeb94a3e3bdd` | `20261203170000` | apply e2677799 → expect mark 20261203170000 |
| `20261203150100_c4f51cd8-…` | `544980e8f86e23bad50397e431a1a470b8c1c043698c5714c1a017b1e52df89d` | `20261203170100` | apply c4f51cd8 → expect mark 20261203170100 |
| `20261203150200_4fcfd50d-…` | `2088a77177ba108f188fee7c54a1aacd14a074d94529d70fda2472220354201e` | `20261203170200` | apply 4fcfd50d → expect mark 20261203170200 |
| `20261203150300_3f1e98c6-…` | `45477e8bb1fbb9012855bcfa11981f851038c8de74dc600e204edc638d0aff5c` | `20261203170300` | apply 3f1e98c6 → expect mark 20261203170300 |
| `20261203150400_b2fd5828-…` | `5382d8349ae8dbf0e810693a5277415ae1762012c28a10bf17fd4b606ef8861e` | `20261203170400` | apply b2fd5828 → expect mark 20261203170400 |
| `20261203150500_9b342fe6-…` | `11a417342e70dec465b9056cf41fc8ffdcb166d8f0b173798c85b0144733f68f` | `20261203170500` | apply 9b342fe6 → expect mark 20261203170500 |
| `20261203150600_d7e2a9b4-…` | `5f07505404554147e77041c1ac75fe5ee9d1ef3293a890ff4ede2225069a7e83` | `20261203220000` | apply d7e2a9b4 → expect mark 20261203220000 |

All seven are applied on ethio-staging (the supervisor's apply; the preflight of this push's CI passed). Redeclared bodies, md5 before → after: `transition_listing_core` `35fe09aa690dc26e31aff01114ecd440` → `1ab08fb019b06f490ef0b54782839926`; `admin_edit_listing_core` `91f8926e5c94cc2a56d14f06731ab8b7` → `e374b8bbb201f24497fcdf01b10910a5`; `set_listing_pin` `3ed3aa2a32a01f557db05fa677b38050` → `735db2d566104270b501ca0ae884b408` (file 6) → `26c05421b6dab6a982099e304ff667e4` (file 7).

`bun run db:proof --fresh`, last line, from this tree's seven files (run for the stop-3 push, `163f9ecd1`; `git diff 163f9ecd1..HEAD -- supabase/migrations` is empty): `db:proof PASS (production-shaped) — applied 596/596, the turn's 7 file(s) applied after the reference rows were planted, acceptance check OK (125 write doors), CLI 2.120.0, cold, 61 s`. `bash scripts/check-migrations.sh`: `Migration guard OK.`

The production apply waits for the merge, after Part 4 (the brief's STEP 7).

## 10. Departures

- Ruling 1 item 3: one line in `src/features/posting/refusal-text.ts`, `notEditable: "post.refusal.unknown"` straight after `pinNotEditable`, as the ruling authorised.
- `scripts/e2e-select.ts`: one line adding `e2e/screening-pipeline.spec.ts` to the `admin-screening` area. The file is not in the brief's SCOPE; without it `scripts/e2e-select.test.ts` fails ("spec not reachable from any area"). The operator allowed it in this chat when asked.
- `scripts/conformance/screening-hooks.txt` is not the carrier byte for byte: the `route#src/routes/api/i18n.$lang.ts` line is removed (the route takes GET only; the line was stale).
- INC-1270's audit word: `ai_calls.outcome`'s CHECK and `ai_record_call` hold a closed list with no word for a block, and no migration was allowed in this part, so a block is audited as `unusableAnswer`; the caller still gets `providerBlocked`. The real word needs: a migration (the CHECK and `ai_record_call`), `AI_OUTCOMES` in `src/features/admin-services/ai-service.ts` (Lovable's lane) and its admin label keys, EN and AM.
- AW-3's form (ruling item 9): the first read's registrar is held by `holdRegistrar` from before `gotoReady`; the hold ends by `page.unroute(REGISTRAR_GLOB)` after the hand-made registration is counted, not by a release, so that the first read's held download goes with its page and the second read's registrar is let through. Every assertion stands.
- SC-19's `pass`: the routing cannot reach `pass` while the pass marks are sealed at 0 (a market row may not sit outside the site's limits), so the pipeline's move records a `pass` as a verdict row inserted by the service role (the table accepts inserts), under the rules version of the helper, then claims and applies it through `screening_claim` and `screening_apply`. `refuse` and `hold` go through `screening_record`. The ad's home is changed to the scratch market by a service-role update of `listings.home_country_code`; its place stays the one the spec seeds.
- SC-19's, SCP-5's and SCP-7's assertions on a refusal read the raised transport error, because the door shell raises (400) and PostgREST returns it as the error; no assertion of the existing specs was loosened or removed.
- The brief laws (`scripts/conformance/briefs.test.ts`) are inside the green vitest run of section 5. I did not run a separate `check-go` against the brief on the final tree, so I state nothing about its findings here.
- Every STOP and ruling in the turn: stop 1 (the Edit's pin sheet sends a changed street; the operator chose option A, build as written), stop 2 (ruling 1), the question on the owed runs (migration stop for file 7, stop 3), the one-line `e2e-select.ts` answer.

## 11. CI

- The base's CI (first six lines of `ci-status.md`, dev, read after the push through the `ci-evidence` branch): commit `ed3b2c11026a2a4252cdf788c3bb50298cebf973`, conclusion SUCCESS, completed 2026-12-03T23:23:45Z, run 47192997051, lanes skipped (the code tree was proven by run 47159254082, lovable/next, head fad4a7c). The turn's own base `b085c2146` was SUCCESS (run 47103192291) when read at stop 2. `origin/dev` moved from `b085c2146` to `ed3b2c110` (356 changed paths); `comm -12` of that list with this turn's 52 paths is empty, so I went on and did not merge or rebase.
- The branch's own run for `163f9ecd1` (the stop-3 push): CANCELLED (superseded by this push; lanes skipped, draft pull request).
- The first run of `c9e7a60c1` (47231641252, draft: lanes skipped) was CANCELLED by the second run (47233734833), which started when I marked the pull request ready. In 47233734833: 43 checks pass, 3 skip (`E2E lanes` roll-up, `Lovable branch guard (DEC-413)`, `Promote to main`), 1 fails: **Component tests**, `The operation was canceled` at the job's 20-minute deadline. Read from the job log (`gh api` read of job 144707388882): the whole suite step passed (`Test Files 844 passed (844)`, 14 min), the slow-test step passed, and the step `Changed test files, each alone (INC-1306)` printed `changed tests alone: 254 test file(s) changed against b085c2146…`, passed 128 of them in 5.7 minutes, and was cancelled by the job deadline. `git diff --name-only b085c2146 HEAD` over this branch lists 6 test files; the 254 are the pull request's merge commit with `origin/dev` (`ed3b2c110`), which changed 248 more test files, because GitHub still reports this pull request's base as `b085c2146` (`gh pr view 168 --json baseRefOid`). Of this branch's 6 test files, `screening-hooks.test.ts` and `e2e-failure-report.test.ts` passed alone before the cancel; `gateway.test.ts`, `name-check-catchup.test.ts`, `policy.test.ts` and `a11y.test.ts` had not run alone yet (each passed in the suite step and locally). I did not re-run: the same 254 files would run again on a runner that spent 14 minutes on the suite step, so a re-run is not an infrastructure retry I can claim will differ; the supervisor rules (section 13).

## 12. Limits

- `actionlint` (workflow lint) and `gitleaks` did not run locally (linux/x64 binaries on darwin/arm64). INC-1459's new step in `.github/workflows/nightly-e2e.yml` therefore has not been linted here, and the step runs only on a failed job: this pull request's CI cannot show it, and the next red night is its proof. I swept `git diff --cached` of every commit by eye for key-, secret- or token-shaped text; CI's gitleaks job judges again.
- The browser runs were on ethio-staging only; no WebKit project was run (none of the new ids is `@webkit` except AW-3, which ran in `mobile-360` and `desktop-1280` only; the `webkit-1280` and `webkit-390` projects of AW-3 were not run).
- CI's browser lanes on `c9e7a60c1` (run 47233734833, `gh pr checks 168`): Lane 1 to Lane 16, Lane email, Lane repeat, Lane smoke, Lane webkit and `E2E (Playwright, ethio-staging)` pass; the `E2E lanes` entry itself reads `skipping` in that list, so I name the lanes, not the roll-up. The checks in that list's non-pass rows are in section 11.
- Fixtures for INC-1270 are authored from Google's documented `generateContent` shape (`promptFeedback.blockReason`, `candidates[].finishReason`), not captured from a live provider answer (no provider key is in this environment); rule 10's "fixtures are captured, never authored" is therefore not met for AIG-45 to AIG-48 and PPOL-21 to PPOL-22.
- The two `ownerOnly` / `ownerDeleted` service-role calls (`my-listings-doors.spec.ts:361`, `my-listings-ad.spec.ts:669`) were not run.
- Page-by-page chunk deltas of the first-download check were not measured (section 5).
- `[ssr-error]` counts were not read.

## 13. Findings

- `e2e/global-setup.ts` (the `USER_ASSIGNED` block, about :770 onward): the scratch-market reaper does not delete `screening_dials` rows (`ON DELETE RESTRICT` to `markets`), so a killed run that leaves a scratch market with its switch row blocks the reaper's country delete and every later global setup. Proposed: one `screening_dials` delete by `country_code` before the country row. Outside this lane's scope.
- `src/features/posting/step-where.tsx` `onSave` (Lovable's lane) still sends the typed street and directions of a live ad's Edit to `set_listing_pin`; the door now refuses a changed typed line (INC-1468), so the Edit's pin sheet must send them through `edit_my_listing` or send them unchanged. The sheet fix lands on `lovable/next` before this pull request merges (ruling 1 item 8, DEC-553). A cleared line (Remove pin) is allowed by file 7 (DEC-554).
- `AI_OUTCOMES` (`src/features/admin-services/ai-service.ts`) and `ai_calls.outcome` have no word for a provider's block; see section 10.
- `screening_language_proven` is constant false in this part, so every judged ad is forced to the second pass; the pass marks are sealed at 0; both are Part 2's to set. Until then a market that turns `auto_decide.listing` on can only refuse or hold ads, never pass them.
- Reaping scratch roles is copied in four places (section 6).

## 14. Records

INC —

```
- INC-1476 (4 Dec; class: what a run changes, read against a base that does not move with the commit the run tests) — pull request #168's CI run 47233734833 was cut at the Component tests job's 20-minute limit while its step "Changed test files, each alone" ran 254 test files; the lane changes six. The step read the changes against the event's recorded base `b085c2146`, where the pull request was opened; the run had checked out GitHub's merge commit on dev's head `ed3b2c110`, so the 248 test files of #169, merged after the pull request opened, came in with the lane's.
  Cause: the step's base was `github.event.pull_request.base.sha`, which does not move when dev does, while a pull request's run tests the merge commit built on dev's newest head (read: .github/workflows/ci.yml:292 at c9e7a60c1; the run's log lines `CHANGED_BASE: b085c2146…`, `254 test file(s) changed against b085c2146…`, `HEAD is now at 53939e7 Merge c9e7a60c1… into ed3b2c110…`).
  Fix: on a pull request the base is the merge commit's first parent, read from the commit itself, and its second parent must be the pull request's head (scripts/conformance/changed-tests.ts `resolveBase`); the step reads `PR_HEAD` and `github.event.before`, never the recorded base; the local gate gives the step the environment of a push from the turn's base (`localChangedEnv` in scripts/ci/turn-checks.ts).
  Prevention: CF-EVB-1…2 (scripts/conformance/event-base.test.ts): a workflow names `pull_request.base.sha` only when `pull_request_target` is its one trigger (red on c9e7a60c1 at ci.yml:292); CF-ALONE-4 and CF-ALONE-5 (scripts/conformance/changed-tests.test.ts) prove the base on planted commits and in a planted repository where dev moved; TCK-1 (scripts/ci/turn-checks.test.ts) proves `resolveBase` accepts the local gate's environment.
```

DEC — The service role moves an ad out of review only through the pipeline's gate: with the market's `auto_decide.listing` switch on and a verdict for exactly the content (its fingerprint); a person's move writes its own verdict (`pass` person). (DEC-553 is named by the supervisor for the stop-1 ruling; DEC-550 and DEC-551 are the supervisor's records; DEC-554 is the supervisor's record for the pin door's cleared line; named here beside them, not numbered.)
DEC — A cleared place line of a live ad is not typed text: the pin door refuses a typed street or directions that differs from the stored one, and takes an empty or NULL line (DEC-554).
INC — INC-1270 FIXED: a provider's block is its own answer at the gateway (`providerBlocked`); the photo check holds the photo for a person. The audit row's outcome word is `unusableAnswer` until a migration adds the word (section 10).
INC — INC-1467 FIXED: the accessibility audit prints `[a11y-nodes]` lines naming the first three elements of each serious or critical rule, with their colours and ratio; the failure report prints them.
INC — INC-1468 FIXED (named by number only in this lane's files; its text comes with the records turn after the fix is live, rule 50).
INC — INC-1472: AW-3 raced the page's own registrar; the spec now holds the first read's registrar until the hand-made registration is counted and ends the hold by `page.unroute` before the second read; the red-first run read `Expected: 1 · Received: 0`; CI's repeat lane is the proof beside the lanes.
INC — INC-1459 / DEC-557: the nightly's parity smoke keeps wrangler's own log (`wrangler-log-cf-parity`, retention 7 days) on failure; this pull request's CI cannot show it; the next red night is its proof.
INC — `e2e/global-setup.ts` does not reap `screening_dials` rows of a stale scratch market (section 13).
register row — screening pipeline (base) | `docs/features/screening-pipeline.md` | the tables `screening_kinds`, `screening_policy`, `screening_dials`, `screening_jobs`, `screening_verdicts`, `screening_appeals`, `screening_readings`, `listing_translations`; the worker's doors `screening_claim`, `screening_record`, `screening_apply` and the gate `screening_gate`; the hook census `scripts/conformance/screening-hooks.ts` with `screening-hooks.txt` and `screening-hooks.test.ts`; the test helper `e2e/helpers/screening-moves.ts` | guards: `schema-template.test.ts`, the permission register's judge, `screening-hooks.test.ts` (CF-SHK-1 to CF-SHK-8), `door-answers.test.ts`, `e2e-select.test.ts`.
changelog — Stage 2, the base — the screening pipeline's tables, born closed; a job for every ad that enters review; the worker's three doors with the decision made in the database; the ad's state law; the screening-hook census; a provider's block as its own answer; the audit names its elements.
roadmap — tick the Stage 2, pull request A, part 1 line (the base of automatic screening); Part 2 (the pass marks, the language proof, the model passes) follows.
slip — none.

## 15. CI state

Run 47233734833 on `c9e7a60c1`: every check passed except Component tests (section 11, the job's 20-minute deadline inside `Changed test files, each alone`, 254 files against the pull request's stale base). I did not re-run it; the next push did.

Run 47240874374 on `b92ca3d1b` (the report commit, the first push after it; the code tree is `c9e7a60c1`'s, no code file changed): `gh pr checks 168` read 88 pass, 4 skipping (`Lovable branch guard (DEC-413)` and `Promote to main`, each twice); `Component tests` passed in 16m27s and `Scope (docs-only push, DEC-365)` passed. Every E2E lane of the run passed. No check failed.

The second run's job log prints the same `changed tests alone: 254 test file(s) changed against b085c2146…`, so the first red was the 20-minute deadline met by a slower runner on the same 254 files, not a failing test; the job needs about 16.5 minutes on a fast runner, 3.5 minutes under its deadline. That margin is a finding for the supervisor (section 13 addition below), caused by the pull request's stale base, not by this lane's six test files.

Finding added: a pull request whose base is behind `dev` runs every test file `dev` changed in its `Changed test files, each alone` step; with `dev` 248 test files ahead, that step plus the suite took 16.5 to over 20 minutes against the job's 20.

## 16. Ruling 4 and the ruling after it (INC-1476)

Brief of the ruling: docs/governance/briefs/cursor-stage2-a1-ruling-4.md (sha256 53c1f8696026ac6577bf8dbe242e103d2c764111a2b776c63028bc7db46af886, proved after the scripted copy). The second ruling (the local gate, option A of my question) came in the chat as text and is not saved as a file; its text is in the chat.

Departures, each by ruling (the fix of a block on the lane in flight):
- Ruling 4's six files, applied by `git apply` of `cursor-stage2-a1-inc1476.patch` (sha256 7daf46a38c0db7667dce86fe7b53152bd118c8a88f5fc2924170886f734d7896, `sha256sum -c` OK before; `after-apply.txt` six OK after): `.github/workflows/ci.yml`, `docs/features/ci-guards.md`, `scripts/conformance/changed-tests.ts`, `scripts/conformance/changed-tests.test.ts`, `scripts/conformance/event-base.test.ts` (new), `scripts/conformance/workflow-reader.ts`.
- The second ruling's two files: `scripts/ci/turn-checks.ts` (`localChangedEnv`, used for the step's local environment) and `scripts/ci/turn-checks.test.ts` (TCK-1 asserts `resolveBase` takes the local gate's environment and refuses a bare `CHANGED_BASE`). They are a second commit, `fa0e6d0b7`, beside ruling 4's `1c2252bf8`, not one: the ruling asked for one commit, and my first commit was made before the gap was found; folding the two files into it needed `commit --amend`, which the hook refuses (rule 00 git list).
- Why the second ruling: after ruling 4's patch, `bun run checks` read 38 PASS, 1 FAIL, 27 NOT RUN, the FAIL being `component-tests › Changed test files, each alone (INC-1306)` (`GITHUB_EVENT_NAME is “”`); after the two files: `checks (fast): 27 PASS · 0 FAIL · 764s`, last line `checks: 39 PASS · 0 FAIL · 27 NOT RUN · 840s`, and the step PASSED (12 s, 8 changed test files, against the turn's base).

Tests, on the final tree: the four files (`turn-checks.test.ts`, `changed-tests.test.ts`, `event-base.test.ts`, `kit-adoption.test.ts`) `Test Files 4 passed (4) · Tests 27 passed (27)`; the three of the ruling's step 2 `Tests 9 passed (9)` before the second ruling; `bunx vitest run scripts --maxWorkers=2`: `Test Files 185 passed (185) · Tests 1077 passed | 1 skipped (1078)`; typecheck and lint clean. Self-review of the ruling's diff against rule 80: SCOPE the nine files by the two rulings; no banned pattern in the added lines (a grep for `any`, `as unknown`, `@ts-`, a non-null `!` printed nothing); the one remaining `pull_request.base.sha` is in `lovable-branch-guard.yml` (`pull_request_target`, which CF-EVB-1 allows). Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on fa0e6d0 (for ruling 4's change only; section 1's review line stands for the earlier tree).

Not run: the `.github/workflows/ci.yml` change was not linted by `actionlint` locally (linux/x64 binary, this machine is darwin/arm64); CI's actionlint is the judge.

The judged run: 47262777459 on `fa0e6d0b7`, conclusion success (`gh run list`; `gh pr checks 168`: 44 pass, 2 skipping — `Lovable branch guard (DEC-413)` and `Promote to main`). Component tests passed in 9m38s. Its job log (a `gh api` read of the job's log) reads: `HEAD is now at c03c699 Merge fa0e6d0b7… into 42329139c…`, `PR_HEAD: fa0e6d0b7…`, `CHANGED_BASE: dec8b73f4…` (the push-only value, unread on a pull request), and `changed tests alone: 9 test file(s) changed against 42329139c59a6c0f52e79d8b169cf6ee0a77b509`, the merge commit's first parent: the lane's own test files (the run before this one read 254).
