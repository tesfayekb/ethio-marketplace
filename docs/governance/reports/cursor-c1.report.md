# Cursor lane C-1: the screening doors' integrity, what each reader is told, the staff doors' order — report

Base: dev a92067b2c · Final commit: bc237570a · Brief: docs/governance/briefs/cursor-c1.md (sha256 48be0636add99d0adb0534182261cca8201c7f7183c702e5ba66efdd9b2227f7); ruling 1 `cursor-c1-ruling-1.md` (sha256 71d220a41cfd395490bec1b5d7d32e83f860a182fc4fe16dd97f956a0fb1cca0); ruling 2 `cursor-c1-ruling-2.md` (sha256 7a9d00f6618af9cb3b23149a442fb899cc5713879e29fc37f27e3710bd45532f)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on bc23757

The two MINOR, both named in §10 and §12: (1) `check-go.ts --at HEAD` reports 6 findings on the final tree and none `--at a92067b2c`; (2) the pull request is a draft, so CI's browser lanes are skipped until it is marked ready.

## 1. Done / not done, by part and step

- STEP 0, STEP 1 (census), STEP 2 (seven migration files), STEP 3 (the migration stop, `cursor-c1.stop-1.md`): done in the first chat; the staging apply of the seven files was the operator's.
- STEP 4 (the second chat, after ruling 1): done. Part A: the claim token in the worker, its parser, its doors' wrappers and the e2e helpers (SCT-1 to SCT-5); HWM-1, HWM-2 and `screening_secret` in the real-row lint (MGR-28). Part B: the staff edit's words for a held ad (`postingHeld`, key `admin.listings.edit.error.held`, EN and AM, copied by script from `c1-held-words.json`). Part C: the staff doors' order is the migrations' (file 6), no code of this chat. Part D: the publish route (SST-8, SST-11) and the translation-test route (TLR-1, TLR-3, TLR-7). The document's paragraphs (`docs/features/screening-pipeline.md`).
- STEP 5 (tests by id): done after stop 2 (the spec line SCD-15 and the base's PROVERR-1, both ruled in ruling 2). §5.
- STEP 6 (the gate, the self-review, the one push of this chat): done; pushed once (bc237570a) after stop 2's own push of the stop report (8601df1e7). §5, §10.
- STEP 7 (this report): written while CI runs; §11 is completed when CI is green on the last code commit.
- Not done: nothing the brief orders is left. A browser spec for the staff edit of a held ad was not added (the brief names none and rule 20 makes an unenumerated spec a STOP): user-case id NONE; the words are proved by `edit-listing.test.ts`, `photo-remove.test.ts` and `undo-edit.test.ts` (one `postingHeld` expect each).

## 2. Files changed

`git diff --name-only a92067b2c` at bc237570a (43 files; this report is the 44th when committed):

```
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-c1-ruling-1.md
docs/governance/briefs/cursor-c1-ruling-2.md
docs/governance/briefs/cursor-c1.md
docs/governance/reports/cursor-c1.stop-1.md
docs/governance/reports/cursor-c1.stop-2.md
e2e/helpers/screening-moves.ts
e2e/screening-pipeline.spec.ts
e2e/screening-readings.spec.ts
roadmap.md
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/provider-errors-allowlist.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
src/features/admin-listings/edit-listing.test.ts
src/features/admin-listings/listing-refusals.ts
src/features/admin-listings/photo-remove.test.ts
src/features/admin-listings/undo-edit.test.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-member.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/routes/api/listings/publish.ts
src/routes/api/publish.test.ts
src/routes/api/translate-test.route.test.ts
src/routes/api/translate-test.ts
src/server/jobs/screening-run.test.ts
src/server/screening/claim-shape.ts
src/server/screening/doors.test.ts
src/server/screening/doors.ts
src/server/screening/judge-material.test.ts
src/server/screening/worker-types.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
supabase/migrations/20261209050100_c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51.sql
supabase/migrations/20261209050200_c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62.sql
supabase/migrations/20261209050300_c1a10003-7f50-4d3c-9e99-2c3d4e5f6073.sql
supabase/migrations/20261209050400_c1a10004-8061-4e4d-8faa-3d4e5f607184.sql
supabase/migrations/20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql
supabase/migrations/20261209050600_c1a10006-a283-405f-81cc-5f60718293a6.sql
supabase/migrations/20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql
```

Every path is in the brief's scope or the standing allowance, or is a Departure (§10). The types patch and the proverr patch were applied by `git apply` from the rulings' folders and are not files of the tree.

## 3. Behaviour contract — answer tables before → after

Everything not listed is today's.

| Where | Base | Now |
|---|---|---|
| `screening_claim` answer, per job | `job, stage, fingerprint, rules_version, material…` | the same keys plus `claim` (a uuid); `parseClaim` fails a job without a non-empty text `claim` |
| `screening_record(job, fingerprint, pass, answer)` | accepted a claimed job | `screening_record(job, fingerprint, pass, answer, claim)`: `staleJob` unless the token equals and the lease is live; a fit outside `{category: yes|no|unsure}` answers `badValue:fit` |
| `screening_apply(job)` | accepted a claimed job | `screening_apply(job, claim)`: the same token law |
| the worker | `doors.record(job, fingerprint, pass, answer)`, `doors.apply(job)` | `doors.record(job, claim, fingerprint, pass, answer)`, `doors.apply(job, claim)`; the token is carried to those two calls and never logged (SCT-4) |
| `my_listing_result` (seller) | each severe reason by its own code | one `{code: 'severe', kind: 'severe', box: null}` entry, first, once |
| `admin_screening_dials`, `_log`, `_readings` | the private numbers to a holder of `screening:dials` | the same, only with a fresh second factor; a stale factor reads the viewer's shape, never a refusal |
| `admin_screening_readings` | `marked_by` | plus `marked_by_name` (null when unmarked) |
| `admin_edit_listing`, `admin_undo_listing_edit` on a held ad | edited | `postingHeld`, after `listingRemoved`; the screen shows `admin.listings.edit.error.held` |
| every move to `held` (`transition_listing_core`) | left the `severe` mark as it was | writes `severe` true (service role) or false (by hand) |
| `POST /api/listings/publish` | started the screening after every answer | starts it only when the door answered without an error (SST-8, SST-11); the answer is unchanged |
| `POST /api/translate-test` | chunk read, kit read, dial, step | dial, chunk read, kit read, step; a call that reads a finished run spends one dial; a refused or unreadable dial makes no read with the service key (TLR-1, TLR-3, TLR-7) |
| `admin_upsert_language`, `admin_upsert_country` | existence read, then write | an advisory lock first, then the read |
| `admin_set_screening_meaning`, `screening_policy_floor` | a pinned code's text could be emptied | `badValue:refuses` |
| `screening_policy_version` | digest of the words alone | digest salted with `screening_secret`; a market with no word keeps its digest byte for byte |
| a person's pass in `screening_claim` | reused whatever rule came after | reused only while no severe rule of its market was made active after it |

## 4. Censuses

Greps run in this chat, on `bc237570a`:

- Callers of the three service doors: `rg -n "screening_record|screening_apply" e2e src scripts` (generated files excluded) finds the doors named only in `e2e/helpers/screening-moves.ts:194,288`, `e2e/helpers/screening-judge.ts:80-81` (through the typed wrapper), `src/server/jobs/screening-run.ts:42-43` (through `screeningDoors`), `e2e/screening-pipeline.spec.ts:76-79` (the refusal table, now with `p_claim`), the two guard files and tests. No other caller; no bypass of the wrapper.
- Hold writers: `holdWriters` in `scripts/conformance/migration-guards.ts` reads every newest body whose UPDATE of `listings` sets `status` and names `'held'`; the census on the tree names `transition_listing_core` only, and it writes the key (HWM-1). On `a92067b2c` and on `0b1207d4e`: `git grep holdMarkOffenders` finds nothing (no census).
- Starters of the screening: `rg -n "startScreening\(" src --glob '!*.test.ts'` finds `src/routes/api/listings/publish.ts:71` (now behind the door's answer), `src/routes/api/listings/screen.ts:39` (§6), and the browser's own `src/features/my-listings/*` calls of the screen route.
- The browser specs that read the mark: `markOf` (`e2e/screening-pipeline.spec.ts:895`) is read at 932, 947, 961 (SCD-6) and 1726, 1794 (SCD-15), per ruling 2's census; the only hand hold that lands is the one at :1791.
- Specs that import the changed helpers: from `e2e/helpers/screening-moves.ts` and `screening-judge.ts`, the tests that call `pipelineMove`, `claimOne` or `runWorkerOn` (`rg -n "pipelineMove\(|claimOne\(|runWorkerOn\(" e2e`), directly or through a local helper of the spec, are the ones run in §5; `admin-services`, `feed-index`, `my-listings-doors`, `my-listings-screening` and `posting-routes` import only helpers whose bodies did not change.
- Specs reading a private number or the log read it through `.staff` (a fresh second factor through `asStaff`): `rg -c "\.staff\b"` finds 51 hits in `e2e/screening-pipeline.spec.ts`, 12 in `e2e/screening-readings.spec.ts` and 8 in `e2e/admin-services.spec.ts`; no spec needed a step-up helper added (every run in §5 that reads a number passed).
- `rg -n "waitForTimeout|\.first\(\)|test\.only"` over the diff of `e2e/`: none.

## 5. Tests

IDs added: SCT-1, SCT-2, SCT-3, SCT-4 (`src/server/screening/worker.test.ts:311,327,348,361`), SCT-5 (`src/server/screening/doors.test.ts:79`), SST-8 and SST-11 (`src/routes/api/publish.test.ts:158,167`), TLR-7 (`src/routes/api/translate-test.route.test.ts:348`), HWM-1 and HWM-2 (`scripts/conformance/migration-guards.test.ts:618,631`), MGR-28 (`:581`). No title changes except TLR-1 and TLR-3, whose titles now say the order (dial before chunk) and one dial for a finished run; `scripts/test-ids.test.ts` passed.

IDs changed, with reasons:
- TLR-1: the order is `press, chunk, kit, step, record` (INC-1548); TLR-3: a finished-run read spends one dial (the brief's change; the old `presses` equal to `[]` became a count of one per read, stricter, not looser).
- SRL-4 (`e2e/screening-readings.spec.ts`): the exact key list gains `marked_by_name` and `marked_by_name: null`; SRL-6 asserts the key.
- SCP-2 (`e2e/screening-pipeline.spec.ts`): the refusal table's `screening_record` and `screening_apply` bodies carry `p_claim` (a nil uuid), as the doors now take it.
- SCD-15 (`e2e/screening-pipeline.spec.ts:1785,1795,1796`): the hand hold's mark reads `false`, no longer absent; ruling 2, item 1; stricter, not looser.
- Fixtures in `judge-material.test.ts`, `screening-run.test.ts` and the worker and doors tests gain the claim key the door now answers; SJA-2's exact list (`worker.test.ts:480`) gains `claim`.

Red-first (by the working tree's own old file written from `git show 0b1207d4e:<path>`, the test run, the new file written back from `HEAD`; `git status` clean after; logs in `/tmp/ethio-scratch/cursor-c1/runs/red-sst11.log` and `red-tlr.log`):
- INC-1537: `src/routes/api/publish.test.ts` SST-11 on the old route: `AssertionError: expected [ …(3) ] to deeply equal []`, `Tests  1 failed | 6 skipped (7)`.
- INC-1548: `translate-test.route.test.ts` TLR-1, TLR-3, TLR-7 on the old route: `Tests  3 failed | 4 skipped (7)`.
- INC-1551: `git grep holdMarkOffenders` on `a92067b2c` and `0b1207d4e`: no hit; HWM-2 plants a body that holds without the key and the census refuses it.
- INC-1542, 1543, 1547, 1539, 1540, 1538, 1541, 1545, 1550, 1529, 1549: the migrations' proofs, red on the base, shown in `cursor-c1.stop-1.md` (the RED-FIRST lines).

Local runs, each on this machine, final tree:
- `bun run typecheck`: no output, exit 0 (`tsc --noEmit` and `tsc --noEmit -p tsconfig.scripts.json`). `bun run lint`: no output, exit 0.
- `bunx vitest run scripts --maxWorkers=2`: `Test Files  192 passed (192)` / `Tests  1137 passed | 1 skipped (1138)`.
- The touched unit tests (`src/server/screening`, `src/server/jobs/screening-run.test.ts`, `publish.test.ts`, `translate-test.route.test.ts`, `src/features/admin-listings`, `migration-guards.test.ts`, `provider-errors.test.ts`): `Test Files  42 passed (42)` / `Tests  215 passed (215)`.
- `bun run db:proof` on the final tree, last line: `db:proof PASS (production-shaped) — applied 648/648, the turn's 7 file(s) applied after the reference rows were planted, acceptance check OK (143 write doors), CLI 2.120.0, cold, 77 s`.
- `bun run checks`, fast line: `checks (fast): 27 PASS · 0 FAIL · 834s`; last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 917s`. NOT RUN, by reason: the browser lanes' artifact steps of `e2e` (6) and the `promote` steps (4), which only CI's GitHub can run; the install steps (5, dependencies are installed; a package change is its own turn); `e2e-preflight`'s comparison with ethio-staging (4, the script never holds the staging credentials; the e2e runner's own preflight read parity OK before every browser run below); the advisory service of the dependency audit (2); the Lovable branch guard's Actions read (1); gitleaks and actionlint (2, pinned linux binaries, this machine is darwin/arm64); the code-tree artifact lookup (2); the SARIF upload and its warning (2). Passing in it: `bundle-budget › Check the first-paint budget`, and `the NEAR band (R4)`: `0 NEAR`.
- `bash scripts/check-migrations.sh`: it is the `migration-lint` job of `checks` (PASS).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-c1.md --at a92067b2c` (the commit STEP 0 began from, as the tool's header says): `[check-go] no finding`; `--at 0b1207d4e`: `no finding`; `--at HEAD`: 6 findings (CF-BRIEF-6 four times: a line the brief cites at the base now holds other text because this lane edited it; CF-BRIEF-7 once: line 17 calls INC-1542 new, and the tree now uses it). Departure 9.

Browser runs (ethio-staging; the runner's preflight read `migration parity OK … (newest: 20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql)`; each file alone, `--retries=0`, both `mobile-360` and `desktop-1280`; logs under `/tmp/ethio-scratch/cursor-c1/runs/`; `[ssr-error]` count 0 and `[slow-rpc]` count 0 in every run):
- `screening-readings` SRL-4, SRL-6: `4 passed (42.8s)`; SRL-5, SRL-7: `4 passed (50.1s)`.
- `screening-pipeline` SCP-2, SCP-4, SCP-5, SCP-6, SCP-7, SCD-1, SCD-2, SCD-3, SCD-5, SCD-6, SCD-7: `22 passed (3.5m)`.
- `screening-pipeline` SCD-8, SCD-9, SRA-1, SCD-10, SCD-14: 10 passed in that run; SCD-4 and SCD-15 failed there (below).
- SCD-4 alone, `--project=mobile-360` then `--project=desktop-1280`: `1 passed (38.3s)`, `1 passed (32.3s)`. SCD-4 in both projects at once failed in one project in each of two runs (§12, INC-1557).
- SCD-15, after ruling 2's edit, both projects: `2 passed (1.3m)`.
- `screening-judge` SJB-1, SJB-2, SJB-3, SJB-4, SJA-9, SJA-10, SJA-11, SJA-12, SST-5, SPM-1: `20 passed (2.8m)`.
- `admin-screening` SC-19: `2 passed (22.1s)`.
- Not run, with the reason: SCD-11, SCD-12, SCD-13 and SC-15 call none of the changed helpers (accepted by ruling 2, item 4).
- J1 to J9 over the changed `e2e/` lines: no timeouts added, no `.first()`, no `test.only`, no real row: the helper's scratch rows are the harness's own.
- What CI proves instead: every test in its lane, and the repeat lane for the changed specs; while the pull request is a draft the lanes are skipped (§11, §12).

## 6. K2 — siblings that bypass the mechanism

Greps: `rg -n "startScreening\(|afterAnswer\(" src --glob '!*.test.ts'`; `rg -n "screening_record|screening_apply|screening_claim" e2e src scripts`; `rg -n "markOf\(" e2e`.

- `src/routes/api/listings/screen.ts:36-41` starts the screening after its answer with no door of its own: by its own header's ruling (no ownership check, the aimed claim takes only a queued, due job, the answer carries no count), not a bypass of INC-1537, which is about a door that refused. Left as it is.
- `src/features/my-listings/my-listing.ts:464,793` and `listing-result.ts:216` call the screen route's browser caller (`screen-start.ts`); they start nothing a door refused. None changed.
- No second reader of `screening_secret`; no caller of the three service doors outside `screeningDoors`.
## 7. Allowlists and guards

- `scripts/conformance/provider-errors-allowlist.txt`: 54 lines before and after; lines 37 and 38 re-keyed to the two declarations in `src/routes/api/publish.test.ts` (`REFUSED`, `UPSTREAM_DOWN`), each with its reason and its until unchanged (ruling 2, item 2; the patch's sha256 `85b8934dae915613b5200751132f79f9bab49b52a4e012f1a44d7cfcacd7d61e`).
- `scripts/doors/check-doors-allowlist.txt`: 153 → 156 (three `chain-asks-further` lines for `admin_screening_dials`, `admin_screening_log`, `admin_screening_readings` on `screening:dials`, until 2027-05-31, each with its reason).
- `scripts/doors/permission-register.txt`: 260 → 261 (`screening_secret | none | …`). `scripts/doors/manifest.txt`: 277 → 277 (two lines gain `postingHeld`).
- `scripts/conformance/non-null-allowlist.txt`: not touched; the publish route's `supabase!` is the one it already had (the count of that file did not rise; `CF-NN-1` passed in the laws).
- New guard material: `holdMarkOffenders` and `holdWriters` with their `newRuleLines` line (`hold-mark`), HWM-1 and HWM-2 (the census, and a planted body without the key refused), MGR-28 (`screening_secret` joins the real-row lint for files stamped after `20261209050700`). `migration-guards.test.ts` is the guard's wired caller; no new `scripts/conformance` census file, so no `wired.test.ts` line.
- Guard self-tests: the laws' self-tests ran inside `bun run checks` (migration linter with self-test, import gate, listing-write seam, browse-path guard) and `check-doors` (`36 finding kinds fired on their planted fixtures`, per the stop report).

## 8. Strings

One new key, in both member layers, copied by script from `c1-held-words.json`:

- `admin.listings.edit.error.held`: EN "A held listing is not edited. Decide it first."; AM "የተያዘ ማስታወቂያ አይታረምም። መጀመሪያ ይወስኑ።".

`i18n-usage-map` in `bun run checks`: PASS, `The build's map equals a fresh generation`; neither `docs/generated/i18n-usage.json` nor `public/i18n-usage.json` is in §2, so the new key moved neither map (it is read through `EDIT_REFUSALS`, not a `t(` call site). I did not run `bun run i18n:usage` by itself. No other key.

## 9. Migrations

Applied on ethio-staging by the operator after the stop; the seven files and their apply lines (mark = what the file inserts; sha256 as at the stop, unchanged since: `git diff --name-only 0b1207d4e..HEAD -- supabase` lists nothing):

| File | sha256 | mark |
|---|---|---|
| `20261209050100_c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51.sql` | `c30ad681cff104040264058ecb6a302323c53e01eaa892d72949b11b3d4a69c4` | `20261209070000` |
| `20261209050200_c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62.sql` | `3ae0bdf1a89548e5b8862aa7a062373fa8f332593e7504ef39f8c308ff078e8b` | `20261209070100` |
| `20261209050300_c1a10003-7f50-4d3c-9e99-2c3d4e5f6073.sql` | `b764aabae637f5c002bea8dbc2be7172a10e646ec5b87dfb96ca1ce08f3bc268` | `20261209070200` |
| `20261209050400_c1a10004-8061-4e4d-8faa-3d4e5f607184.sql` | `d596baca71ce03c9ff2643b78ea9f74b5db011d1f4d252a1b862134a277523c3` | `20261209070300` |
| `20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql` | `122f60c6f8e94f2a44c223979ca4f5a4b584c2b5e7026c7ad0c403a595f8925c` | `20261209070400` |
| `20261209050600_c1a10006-a283-405f-81cc-5f60718293a6.sql` | `e074eb9f70e18cfddb6737a0cf6b2dc23f9c6f0f98c2d9dc4738dc505cfea667` | `20261209070500` |
| `20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql` | `78a515b6fa36e8ced5a829fb531218bc44ec39d49f28a2bd309a4dd3a643c9ef` | `20261209070600` |

```
apply c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51 → expect mark 20261209070000
apply c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62 → expect mark 20261209070100
apply c1a10003-7f50-4d3c-9e99-2c3d4e5f6073 → expect mark 20261209070200
apply c1a10004-8061-4e4d-8faa-3d4e5f607184 → expect mark 20261209070300
apply c1a10005-9172-4f5e-90bb-4e5f60718295 → expect mark 20261209070400
apply c1a10006-a283-405f-81cc-5f60718293a6 → expect mark 20261209070500
apply c1a10007-b394-4160-92dd-60718293a4b7 → expect mark 20261209070600
```

`bun run db:proof`'s last line from the final tree: `db:proof PASS (production-shaped) — applied 648/648, the turn's 7 file(s) applied after the reference rows were planted, acceptance check OK (143 write doors), CLI 2.120.0, cold, 77 s`. File 4 is a DROP and create of two functions; its production apply is the operator's paste (DEC-384), after the merge.

## 10. Departures

From the first stop (carried, each by its ruling): seven files, not six (file 7, the hold writer's finding); `badValue:refuses` in place of a new `pinnedCode` door code; the readings reader takes the step-up too; four deny policies on `screening_secret` and a token-clearing trigger; the lint's exclusion of two readers; the RED-FIRST lines of INC-1537, INC-1548 and INC-1551 left for this chat (§5); the three older ci-evidence files unread in the first chat.

From this chat:

1. SCT-5 (`doors.test.ts`) added beside SCT-1 to SCT-4 (`worker.test.ts`): the wrapper sends `p_claim` to the two doors; the brief names SCT-1 to SCT-4.
2. Fixture additions: `judge-material.test.ts`, `screening-run.test.ts` and SJA-2's exact list carry the claim key the door now answers; needed by the types patch.
3. `e2e/screening-pipeline.spec.ts` SCP-2's table gains `p_claim` (not enumerated by the brief; its doors' signatures changed under it).
4. SCD-15, three lines (ruling 2, item 1; the stop was `cursor-c1.stop-2.md`).
5. PROVERR-1: `src/routes/api/publish.test.ts` writes its two answers once (`REFUSED`, `UPSTREAM_DOWN`) and the allowlist's lines 37 and 38 are re-keyed (ruling 2, item 2; the base's own red, run 48266183515).
6. `SCREENING_SECRET_AFTER = "20261209050700"`: the real-row lint judges `screening_secret` for files stamped after the lane's last file, so the seven landed files are not judged again (the INC-1522 precedent); `screening_secret` is not added to `NEW_TABLES` (born closed in file 1, with its own deny policies).
7. The hold writers' census definition (`holdWriters`): an UPDATE of `listings` whose SET clause assigns `status` and names `'held'`; a body that mentions the key only in a comment or reads it is not a mark (HWM-2's planted bodies).
8. No browser spec for the staff edit of a held ad (user-case id NONE): the brief enumerates none.
9. STEP 6's `check-go.ts --at HEAD` is not clean on the final tree, and the tool's own header says to run it `--at` the commit STEP 0 began from: so I ran it `--at a92067b2c` (clean) and `--at 0b1207d4e` (clean) and pasted `--at HEAD`'s six lines' kinds above. The supervisor may wish to read whether the brief meant HEAD at STEP 0.
10. A comment of `e2e/helpers/screening-moves.ts` rewrapped after the self-review (comment only).
11. Two rulings bind this chat: ruling 1 (the types patch, the held words) and ruling 2 (the SCD-15 edit, the PROVERR-1 patch, INC-1557); each saved by scripted copy and compared by sha256 (the header).

## 11. CI

The base's CI (two-step SHA check): `origin/ci-evidence:docs/tracking/ci-status.md` at the start of this chat's work:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `a92067b2c5282188bbc9a90a76d6a52092f4843b` (short `a92067b`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-09T02:26:45Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48211638517
```

The reported commit equals dev's head `a92067b2c` (`git rev-parse origin/dev`, fetched before the push). `e2e-last-failure.md`, `guards-last-failure.md` and `local-backend-proof.md` for the base were not read in this chat (the guards file's header names the base's own run).

This pull request's own runs:

- Run 48266183515 on `8601df1e7` (the first stop's push plus stop 2's report): FAILURE, one job, `Component tests`, one test, PROVERR-1 (class (e), mine): `readPlacedAllowlist` found the allowlist's line 37 on two lines of `src/routes/api/publish.test.ts`. Cause and fix: ruling 2, item 2; the commit `0dbad355d` (`cursor-c1: publish test writes its two answers once (PROVERR-1)`). Not re-run.
- Run 48285303329 on `bc237570a` (the last code commit): conclusion SUCCESS, completed 2026-12-09T11:01:19Z (`gh run view 48285303329`: `conclusion success`, `headSha bc237570a1c0d2dbab609d02db6945bc738b6dd1`). `gh pr checks 186` at the end: every job that ran passed (Build, typecheck, lint; Component tests 10m27s; Changed test files; Migration linter; i18n used-on map; Hardcoded string scan; Import gate; Listing-write seam; Browse-path guard; Marketplace weight guard; Dependency audit; Gitleaks; Semgrep; E2E preflight; E2E (Playwright, ethio-staging) verdict job; Lovable branch guard ran; Scope; CodeQL and its three analyses). Skipped, because the pull request is a draft: `E2E lanes`, `First-paint bundle budget (gzipped ceiling)`, `Promote to main`, `Lovable branch guard (DEC-413)`.
- The branch's `ci-status.md` (`origin/ci-evidence:docs/tracking/branches/cursor/c1/ci-status.md`), read after the run: Commit `bc237570a1c0d2dbab609d02db6945bc738b6dd1` (short `bc23757`), Conclusion **SUCCESS**, Completed (UTC) 2026-12-09T11:01:19Z, Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48285303329, `Lanes: skipped: draft pull request`. The two-step check holds: the conclusion is SUCCESS and the reported commit equals `bc237570a`.
- No infrastructure red, no re-run.

## 12. Limits

- Browser lanes: the pull request is a draft and CI skips the lanes for a draft (`Lanes: skipped: draft pull request` in the branch's `ci-status.md` for `8601df1`), so the full browser proof, the repeat lane and CI's own `First-paint bundle budget` job come only when the supervisor marks it ready (the brief keeps it a draft until the supervisor's word); the local runs in §5 are staging runs by id, not CI. "Every check green" is therefore true of the checks that ran, not of the lanes that were skipped.
- First-download: `check-bundle-size` passed locally with `0 NEAR` (`bun run checks`, `bundle-budget`); I did not build the base for a per-page comparison (the lane's code changes the staff edit's refusal map and one member-layer key; no code every page carries). The numbers by page were not measured against the base.
- INC-1557: SCD-4's emergency stop closes every market's switch, so two projects running it at once on ethio-staging collide (ruling 2, item 3); CI is not hit; for Stage 2's next task that touches the spec.
- `bun run checks`' NOT RUN lines are named in §5.
- No test reads the forcing words or the server secret; no step read, printed or tested `screening_secret.secret` (ruling 1's rule 4).
- The scratch directory of this task, the operator's to remove: `/tmp/ethio-scratch/cursor-c1/` (build and red-first scripts, run logs, the census output, the held-words copy scripts).

## 13. Findings

- `src/routes/api/listings/screen.ts:36-41`: the screen route starts a screening with no ownership check, by its own header's ruling; a stranger's call costs one aimed read and learns nothing. Raised for Stage 2's route census only because INC-1537 is the same family (the start after an answer); not a hole.
- `scripts/brief/check-go.ts`: after a lane's own edits, the brief's line anchors and the "new INC" test cannot be clean `--at HEAD`; its header says `--at` the starting commit. The brief's STEP 6 says HEAD. Suggest the brief template says "the commit STEP 0 began from".
- E2E: a project-parallel collision of the emergency-stop spec (INC-1557, above).
- `docs/governance/reports/cursor-c1.stop-1.md` (the first chat's, already public on the branch): its RED-FIRST and CONTROL lines say what the base did for several of the INC numbers. The brief's G51 keeps that detail out of committed files until the fix is live on ethio-prod, which waits for the merge. I did not edit that report; the supervisor may wish to rule whether it stays. In this chat I reworded one sentence of `docs/features/screening-pipeline.md` (the salted words' paragraph) to say what the code does and no more.
- A security hole: none met beyond the task, after the reads in §4 and §6.

## 14. Records

INC — FIXED in cursor-c1 (pull request 186), each by number and by what the code now does, for INC-1529 (door half), INC-1537, INC-1538, INC-1539, INC-1540, INC-1541, INC-1542, INC-1543, INC-1545, INC-1547, INC-1548, INC-1549, INC-1550 (database half) and INC-1551:
- INC-1529 (door half): `admin_screening_readings` answers `marked_by_name` beside `marked_by`.
- INC-1537: the publish route starts the screening only for a publish the door accepted.
- INC-1538: the rulebook digest folds the active words in with the server's own secret; the secret is a closed singleton read by one function.
- INC-1539: a refused seller reads one general `severe` entry for every severe reason.
- INC-1540: the dials, the log and the readings give the private numbers only to a holder of `screening:dials` whose second factor is fresh; a stale one reads the viewer's shape.
- INC-1541: a pinned code's text cannot be emptied, by the meaning door or the floor.
- INC-1542: a job's record and apply take the claim's token and the live lease.
- INC-1543: a judge's fit is stored only as `{category}` with `yes`, `no` or `unsure`, at most 256 octets, by the door and by a CHECK.
- INC-1545: the staff edit refuses a held ad as `postingHeld`, with words.
- INC-1547: a person's pass stands until a severe rule is made active after it.
- INC-1548: the translation test spends its press dial before its first read made with the service key.
- INC-1549: the language and country upserts take an advisory lock before their existence read.
- INC-1550 (database half): `security_lints`' `translation_ai_mark_writers` also counts a body that names the note column.
- INC-1551: every move to `held` writes the screening mark's `severe` key, and `holdMarkOffenders` fails a body that holds without writing it.

INC — INC-1557 (named by ruling 2): the screening pipeline spec's emergency-stop test (SCD-4) collides when both projects run it at once on ethio-staging; CI is not hit; for Stage 2's next Cursor task that touches the spec.

register row — the screening pipeline's row gains: "the claim token (a job's record and apply take the live claim's token, INC-1542)", "the closed fit shape (INC-1543)", "a person's pass until a severe rule (`severe_since`, INC-1547)", "the salted words' part (`screening_secret`, INC-1538)", "the seller's general severe marker (INC-1539)", "the private numbers' read-side step-up (INC-1540)" and "the hold mark census (`holdMarkOffenders`, INC-1551)".

changelog — Cursor lane C-1: the screening doors take one claim's answer once (claim token, closed fit shape, a person's pass until a severe rule), the readers are told only what their role may know (a seller's general severe line, the private numbers behind a fresh second factor, a marker's name, a salted words digest), the staff edit refuses a held ad with words, every hold writes the severe mark and a census guards it, the publish route starts the screening only after the door accepted, and the translation test spends its dial before it reads with the service key.

roadmap — none dictated by the brief beyond line 3, which names it.

slip — none.

The operator's steps, in order: (1) the pull request is merged by the operator, "Create a merge commit"; (2) the seven files' production apply is the operator's paste, in file order, each read back to its mark (DEC-384 for file 4's drop and create); (3) a Publish follows the merge, for the staff edit's words; (4) then Admin, Translations, Sync keys, for the new key `admin.listings.edit.error.held`; (5) no setting, secret or switch changes; every market's screening switch stays off.
