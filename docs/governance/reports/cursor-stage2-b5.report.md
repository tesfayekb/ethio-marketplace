# Stage 2, pull request B, part 2: the judge in the shadow, second half, third task — the forcing word list — report
Base: 252b9d244 · Final commit: 3d7f80fe0 · Brief: docs/governance/briefs/cursor-stage2-b5.md (sha256 4114ba2608f9863bde8b8af15ee451a39215f874d2bdc6ea12843d7d8559b801) · Ruling 1: docs/governance/briefs/cursor-stage2-b5-ruling-1.md (sha256 06fdccfc5355173c18e025500147218348b3eb525552ef3f6f231d8ff23f3fc2) · Ruling 2: docs/governance/briefs/cursor-stage2-b5-ruling-2.md (sha256 91a75903b0672ff7398bc5a016a73ec1741262dbf59cea3e5841b1e4178a3eec)
Review: READY · 0 BLOCKER · 1 MAJOR · 2 MINOR · on 094226d
Review of the fix (ruling 2): the self-review above is of `094226d83`; `3d7f80fe0` is ruling 2's ten edits, applied exactly as written, and its MAJOR (13.1) is the one it fixes.

## 1. Done / not done, by part and step

- STEP 0 (the lane), STEP 1 (the census), STEP 2 (four migration files), STEP 3 (the migration stop, `cursor-stage2-b5.stop-1.md`): done in the first chat; the stop was answered by ruling 1.
- Ruling 1 saved byte for byte as `docs/governance/briefs/cursor-stage2-b5-ruling-1.md` by scripted copy; its sha256 and the types patch's sha256 (`c5128cf18999787d7db4e21c490b23b46f520328b6730719cc40a7f2202b151b`) equal `expected.txt`.
- STEP 4, each piece its own commit: the types patch with the pool-reset line (ruling 2, 3); the parser, the worker and the rules check with SJC-10 to SJC-14, SJW-12, SJW-13 and the constant raised (ruling 4); the door codes generated; the real-row lint's list; the feature documents.
- STEP 5: SWL-1 to SWL-4 in `e2e/screening-pipeline.spec.ts`, run by `--grep`, `--retries=0`; the two `grant-without-caller` lines left in the commit that added them (ruling 6).
- STEP 6: `bun run checks` on the final tree, the self-review, ONE push (`0cbfe1392..094226d83` on `cursor/stage2-b5`). The pull request (#184) stayed a DRAFT, as the brief says, until the supervisor's word.
- STEP 7: this report. Not done: nothing of the brief is left. The staff screen of the word list is a later Lovable part (brief).
- Ruling 2 (final report): saved byte for byte as `docs/governance/briefs/cursor-stage2-b5-ruling-2.md` by scripted copy, its sha256 equal to `expected.txt`; its ten edits as ONE commit (`3d7f80fe0`, `cursor-stage2-b5: INC-1536, a listed word cleaned as the text is`): the rules check cleans every listed word with the function that cleans the ad's texts (EDIT 1, 2), SJC-15 (EDIT 3 to 5), `RULES_CONSTANT` 3 → 4 and the digest (EDIT 6, 7, DEC-598), the feature document (EDIT 8 to 10). The checks it names, then the push (`67696f8d6..3d7f80fe0`), then `gh pr ready 184` on the supervisor's word, then the judged run (11).

## 2. Files changed

`git diff --name-only 252b9d244` (the tree of `3d7f80fe0` plus this report), 37 files (the first 35 are the list at `094226d83`; the two added are ruling 2 and this report; ruling 2's code edits touch only files already in the list):

```
docs/features/screening-judges.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b5-ruling-1.md
docs/governance/briefs/cursor-stage2-b5-ruling-2.md
docs/governance/briefs/cursor-stage2-b5.md
docs/governance/reports/cursor-stage2-b5.report.md
docs/governance/reports/cursor-stage2-b5.stop-1.md
e2e/helpers/pool-reset-map.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/e2e-spec-size-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-rules-hash.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/server/jobs/screening-run.test.ts
src/server/screening/claim-shape.ts
src/server/screening/doors.test.ts
src/server/screening/judge-material.test.ts
src/server/screening/rules-check.test.ts
src/server/screening/rules-check.ts
src/server/screening/rules-version.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
supabase/migrations/20261208140000_3b1f6a9e-5c2d-4e8a-9d47-1a6e0c7b2f51.sql
supabase/migrations/20261208140100_8c4e7d21-6a3b-4f95-b1d8-2e5a9f0c3b62.sql
supabase/migrations/20261208140200_5d7a2c91-3e68-4b0f-a4c5-9f1b8e6d2a73.sql
supabase/migrations/20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql
```

New files (each is in the list above and absent at the base): the four migrations, the brief, rulings 1 and 2, the stop report and this report. `docs/governance/briefs/cursor-stage2-b5-ruling-1.md` and `docs/governance/briefs/cursor-stage2-b5-ruling-2.md` are new.

The writer's body md5 (ruling 5): `admin_set_screening_word` is `821e63cbd75529426c18a9f126b89da9`, computed by `bash /tmp/ethio-scratch/cursor-stage2-b5/body-md5.sh supabase/migrations/20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql 3` (the third `$function$` marker, the opening of the second function; carriage returns removed, `md5 -q`), and again by a separate command: `perl -0777 -ne 'while(/\$function\$(.*?)\$function\$/sg){ $b=$1; $b =~ s/\r//g; open(P,"|md5 -q"); print P $b; close(P);}' <file>`, whose second line is `821e63cbd75529426c18a9f126b89da9` (the first, `a767a2cc699bdf012208839371ca1eb3`, is `admin_screening_words`). The stop report's `c6c154de…` came from the same script read at occurrence 2, which hashes the text between the two functions; the stop report stays as committed. The other four md5 are the ruling's own and equal the migrations' post-checks (applied by `bun run db:proof` on this tree and on ethio-staging by the operator).

## 3. Behaviour contract — answer tables before → after

Everything is today's except the brief's numbered CHANGEs.

| Function / door | At the base | Now |
| --- | --- | --- |
| `screening_claim(integer, text, uuid, uuid)` | answers `{jobs, policies}` | answers `{jobs, policies, words}`; `words` is keyed by rules version as `policies` is: the market's active words and the words for every market, each once, byte order, `[]` when none; `{}` when no job is due. A new key only (law 23). Refusals unchanged (`badValue:limit`, `badValue:rulesVersion`, `badValue:aim`). |
| `screening_policy_version(text)` | digest of the rulebook | with no active word the digest equals the old formula's byte for byte (proved in file 2); a word typed, retired or typed for another market moves, or leaves, exactly the markets it should |
| `admin_screening_words()` (new) | — | staff reader under `screening:dials`; answers `{id, word, country, active, retired_at, created_at}`, every market first, byte order |
| `admin_set_screening_word(word, country, active, reason)` (new) | — | staff writer, `screening:dials`, second factor, dial `staff_config`, audit `screening.word_set` that never carries the word; answers `{ok, id, country, active}`; refusals in order: gate (`permissionDenied`, `P0009`), `noteRequired`, `noteTooLong`, `badValue:word`, `badValue:active`, `unknownMarket`, `badValue:reason`, `unknownWord`, `nothingChanged` |
| `claim-shape.ts` `parseClaim` | `{jobs, policies}`; malformed → null | `{jobs, policies, words}`; a malformed `words` entry → null (a failed claim, never a pass); a missing `words` key → an empty map |
| `worker.ts` rules stage | rulebook for the job's rules version | also the job's word list; a rules stage whose rulebook is claimed but whose list is not (`words === undefined`) records `failed: "unavailable"` — a failed try, never a pass (SJW-13) |
| `rulesCheck(judge, listed, words)` | `forced_second` only from a photo's label | also set when the cleaned (`cleanForJudge`), lower-cased title, description or answers hold a listed word as a whole word (no letter, mark or digit, `\p{L}\p{M}\p{Nd}`, just before or after). A word never refuses by itself and never reaches `judgeMaterial`, `appealMaterial`, an instruction, an answer, a log or an audit row. Answer keys unchanged (`codes`, `forced_second`). Ruling 2 (INC-1536): each listed word is first cleaned by the function that cleans the texts (`cleanForJudge`, then lower case), so a word the cleaning rewrites (a run of spaces, spaced or dotted single letters, a look-alike letter in a Latin word) is compared in the form it takes; before, such a word never matched. |
| `RULES_CONSTANT` | 2 | 4: 3 with the word list (DEC-597), 4 with INC-1536's fix (DEC-598); every market's rules version moves at deploy; ethio-prod holds no screening verdict (ruling 1 item 4, ruling 2 item 3) |

Deploy order: the migrations first (applied on ethio-staging by the operator), then the app. The present parser ignores `words`, so the claim can answer it before the new app exists; the new app against an older claim treats the missing list as a failed try.

## 4. Censuses

The brief's census is in the stop report (STEP 1). Re-run on this tree:

- `rg -n "screening_words" src e2e scripts` — `src/integrations/supabase/types.ts` (the patch), `e2e/helpers/pool-reset-map.ts` (the line), `e2e/screening-pipeline.spec.ts` (SWL-1 to SWL-4), `scripts/conformance/migration-guards.ts` and its test (the real-row lint), `scripts/conformance/market-columns.txt`, `scripts/doors/permission-register.txt`, `scripts/doors/manifest.txt`; no other file under `src` names the table.
- Lists the new names joined: door manifest, permission register (three lines), public-surface allowlist (two lines), acceptance-doors allowlist (the writer), market-columns, refusal-classes (`unknownWord`), the generated door codes and permissions (`bun scripts/doors/door-types.ts`; DW-1 to DW-4 green with no string needed), the pool-reset map, the rules hash record, the real-row lint's list, the spec-size allowlist.
- `rg -n "judgeMaterial|appealMaterial" src` — the builders take the judge part and the rulebook, never the words; SJC-14 searches a planted word in both builders' output.
- No other reader of `forced_second` or of `screening_claim`'s answer exists beyond the stop report's census.

## 5. Tests

- Added: `SJC-15` (ruling 2, INC-1536; below), `SJC-10` to `SJC-13` (`rules-check.test.ts`: a whole word forces the second judge in Latin and Ethiopic script; spaced and look-alike letters still match after the cleaning; a word inside a longer word, or beside a letter, mark or digit, does not; the claim's list is the only source), `SJC-14` (`judge-material.test.ts`: no word reaches the judge's or the appeal's material), `SJW-12`, `SJW-13` (`worker.test.ts`), `MGR-27` (`migration-guards.test.ts`: a proof statement reading `public.screening_words` in a file stamped after `20261208140300` must carry the scratch key), and `SWL-1` to `SWL-4` (`e2e/screening-pipeline.spec.ts`).
- Re-pointed: the brief names `SJC-8` to `SJC-12`; `SJC-8` and `SJC-9` already existed (TI-1: test ids are unique), so the new ids start at `SJC-10`. The existing calls to `rulesCheck` pass an empty list; `doors.test.ts`, `screening-run.test.ts`, `judge-material.test.ts` and `worker.test.ts` gain `words` in their claim answers.
- Every scratch word is random text of the test's own (an Ethiopic one built from code points), none a word of the severe categories; no word of any list is in this repository.
- SWL-1: the table and both doors refuse a visitor, a member and staff without `screening:dials`; a session with no second factor gets "step-up required" on both doors (observed: the reader needs the second factor's presence too); a refused call wrote no word and no audit row, and a gate or step-up refusal is metered as the doors' law says. SWL-2: the writer's refusals in order, each metered once, then three audit rows without the word. SWL-3: the claim's `words`, sorted, retired and foreign words absent, its keys equal `policies`' keys, `{}` for no due job. SWL-4: a typed word moves the version, a retired one returns it, the key stays with `[]` when none is left, another market's version never moves. No test types a word for every market (it would move every market's rules version under parallel tests).
- Red-first: none owed for the feature (a new feature; no defect fixed). For INC-1536 (ruling 2): `SJC-15` (`rules-check.test.ts`, EDIT 3 to 5) plants four forms as listed words — a run of spaces inside two words, spaced single letters, dotted single letters, a look-alike letter in a Latin word — each must force, and a word inside a longer one still must not. Red on the old matcher (EDIT 2's comparison put back to the raw list words, everything else as committed): `AssertionError: q u i l l f r o s t: expected { codes: [], forced_second: false } to deeply equal { codes: [], forced_second: true }`, `Tests  1 failed | 7 passed (8)`; green with EDIT 1 and 2 restored exactly (file restored by the same text edit, `git diff` read after).
- Ruling 2's checks, each its own command, on `3d7f80fe0`: `bun run typecheck` (no output beyond the two `tsc` lines, no error); `bun run lint` (exit 0); `bunx vitest run src/server/screening scripts/conformance/screening-rules.test.ts` (`Test Files  8 passed (8)`, `Tests  50 passed (50)`); `bunx vitest run scripts --maxWorkers=2` (`Test Files  192 passed (192)`, `Tests  1134 passed | 1 skipped (1135)`, 182 s). `bun run checks` was not run again on this tree (the ruling names the four commands; CI's run is the whole proof, 11).
- Unit: `bunx vitest run src/server/screening src/server/jobs/screening-run.test.ts scripts/conformance/migration-guards.test.ts` — `Test Files 9 passed (9)`, `Tests 68 passed (68)`. `bun run typecheck` and `bun run lint` — both exit 0 on the final tree.
- `bun run checks` on the final tree (`094226d83`), its fast line: `checks (fast): 27 PASS · 0 FAIL · 816s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight`; its last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 899s`. NOT RUN, each with the script's reason: `scope` (Decide whether the lanes run, Index the code tree the lanes prove: GitHub's artifacts API); `lovable-guard-ran` (the Actions API); `build-and-check` (actionlint pinned linux/x64; Install dependencies: already installed); `component-tests`, `changed-tests`, `i18n-usage-map` (Install dependencies); `secrets-scan` (gitleaks pinned linux/x64); `dependency-audit` (Install dependencies, Audit: the advisory service is not reachable); `e2e-preflight` (Cache bun install, Bun cache hit?, Install dependencies, Migration parity preflight: staging credentials the script never holds); `e2e` (Download shard results, job log tails, error contexts, Verify the artifacts, Publish merged E2E report, Verdict: GitHub's artifacts); `promote` (four steps: only CI promotes, DEC-020); `bundle-budget` (Install dependencies); `semgrep` (Upload SARIF, Warn on its failure: GitHub only). The bundle budget's local check ran and passed: `0 NEAR (DEC-296's one band; NOTE lines above)`; the brief changes no page, and I did not measure each page's size on the base.
- A first `bun run checks` on an earlier tree had 2 FAIL (CF-HELPERS-1: two `.data` reads without an `.error` read in the spec, in laws-first and component-tests); fixed at the root (commit `094226d83`, which changed only the spec's reads of a refused reader's error), the whole run again as above.
- Browser run on the pushed tree (`094226d83`), by id: `bun run e2e:local -- e2e/screening-pipeline.spec.ts --grep "SWL-[1-4]" --retries=0 --project=mobile-360 --project=desktop-1280`: `8 passed (1.7m)`, transport retries 0, 0 `[ssr-error]` lines (log: `/tmp/ethio-scratch/cursor-stage2-b5/swl-final.log`). CI's lanes are the full proof (see 11 and 12).
- J-audit line for `e2e/**`: the added tests call doors through the shared helpers (`scratchStaffer`, `openPipelineMarket`, `scratchMarket`, `doorAnswer`, `metered`, `screeningAudit`, `jobFirst`); scratch rows are removed by the harness; a name-only environment check was used (no value read).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "forced_second" src supabase/migrations`, `rg -n "cleanForJudge" src`, `rg -n "screening_claim|rulesCheck" src scripts e2e`, `rg -n "new RegExp" scripts src/server/screening`. Result: no sibling bypasses the rules check, the claim or the cleaning; nothing else matches a person's words against a list. The matcher uses `cleanForJudge` and a static pattern (CF-PATTERN-4). None found.

## 7. Allowlists and guards

- `scripts/doors/check-doors-allowlist.txt`: 137 at the base → 138 (stop 1 added `filter-off-helper` for the writer and two temporary `grant-without-caller` lines; this turn removed the two, ruling 6, in the commit that adds SWL-1 to SWL-4).
- `scripts/conformance/e2e-spec-size-allowlist.txt`: 10 → 11. New line: `e2e/screening-pipeline.spec.ts#27 | over rule 20's size: cursor-stage2-b5's brief puts SWL-1 to SWL-4 in this file beside the claim's tests, on its shared helpers; split by area in its own turn | 2027-03-31`.
- `scripts/conformance/screening-rules-hash.txt`: `constant 4`, `sha256 42caa98f1027fc5be700ae0c0a6b0d9815df02bcd98701a3a705e01b4e987b0e` (CF-SCW-2; at `094226d83` it was `constant 3`, `sha256 e09662dc322dc108dbeaa36f25a32d7f9dbdc3c68b7f553e94add9aede28a017`; ruling 1 item 4, then ruling 2 item 3, DEC-598; the census names the same digest on the edited tree, CF-SCW-2 green in the whole `scripts` run above and in CI).
- `scripts/conformance/migration-guards.ts`: the real-row lint gains `screening_words` for files stamped after `20261208140300` (`SCREENING_WORDS_AFTER`), a static pattern, `MGR-27`. The four applied migration files hold four statements that read scratch rows by variable; applied files cannot be edited, so the stamp gates the lint to later files (see 10).
- Other allowlist lines of stop 1 (acceptance-doors, public-surface, market-columns, refusal-classes, permission-register, manifest): see the stop report.
- Guards run whole by `bun run checks` (laws-first green): CF-SCHEMA-TEMPLATE-1, CF-SCW-2, CF-HELPERS-1, CF-PATTERN-4, CF-E2E-SIZE-1, DW-1 to DW-4, TI-1, CF-MARKET-COLUMNS-1, CF-FK-INDEX-1.

## 8. Strings

None. No new key (no screen changes); `DW-2` to `DW-4` asked for no word for `nothingChanged` or `unknownWord`; `screening:dials` is an existing permission, no new `admin.roles.perm.*` key.

## 9. Migrations

No migration is written in this turn; the four of stop 1 are unchanged. sha256 (computed on this tree):

| file | sha256 | mark |
| --- | --- | --- |
| `20261208140000_3b1f6a9e-5c2d-4e8a-9d47-1a6e0c7b2f51.sql` | `32d57aad0523503d09bfa1f1ff806bc01ff0ee60feb4fedfecb3053bfb80685d` | `20261208160000` |
| `20261208140100_8c4e7d21-6a3b-4f95-b1d8-2e5a9f0c3b62.sql` | `1bda206f5a000a2470872590ce9f2f198f25352fc891d2d2fd18ca53dd31e555` | `20261208160100` |
| `20261208140200_5d7a2c91-3e68-4b0f-a4c5-9f1b8e6d2a73.sql` | `a533fa995799c5ec1fd89a2a373aee83046eaa6b23c873eeacd8c1cadac833d1` | `20261208160200` |
| `20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql` | `db3656443f71db973ec9902af4e5b7d3d83f8088ef1b376db449b73d304e7e5a` | `20261208160300` |

Applied on ethio-staging by the operator (8 Dec, 11:5x New York), read back by the supervisor (ruling 1). `bun run db:proof --fresh` from the final tree, its last line: `db:proof PASS (production-shaped) — applied 641/641, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (143 write doors), CLI 2.120.0, cold, 75 s`.

Operator's steps: the production apply of the four files waits for the merge (each file's `apply … → expect mark …` line is in the stop report); no Publish is owed by this task (no page changes).

## 10. Departures

- Ruling 1, the types patch, the pool-reset line and the constant raise (files outside the brief's list): the ruling's own words (items 2, 3, 4): `src/integrations/supabase/types.ts`, `e2e/helpers/pool-reset-map.ts`, `src/server/screening/rules-version.ts`, `scripts/conformance/screening-rules-hash.txt`.
- Test ids: `SJC-10` to `SJC-14` instead of the brief's `SJC-8` to `SJC-12` (TI-1: `SJC-8` and `SJC-9` exist), plus `SJW-12`, `SJW-13` and `MGR-27`, which the brief did not number.
- The real-row lint is gated by the stamp `20261208140300` (INC-1522's form), not extended over the four applied files. Correction to the stop report: it said the proofs "already carry `e2e-mig-` in every statement that names the table"; the lint found four statements (files 1 and 3) that read scratch rows through variables and carry no key. Applied files cannot be edited, so the gate is by stamp.
- `scripts/conformance/e2e-spec-size-allowlist.txt` gained one line (CF-E2E-SIZE-1, 27 tests in one spec) because the brief puts SWL-1 to SWL-4 in `e2e/screening-pipeline.spec.ts`; the split by area is its own turn.
- Commit `6ebc22556` ("real-row lint names screening_words") is red on its own (CF-PATTERN-4: a dynamic `RegExp`); `f8437c477` fixes it. Not amended: history was left as made, no commit of the pushed branch is red at its head.
- The writer's scope is `global` and the reader's `filter` (stop 1's decisions, accepted in ruling 7a).
- Ruling 2 (final report): the ten edits exactly as written, one commit; no departure from them. `SJC-15` is the next free id after `SJC-14` (the ruling's number). The ruling's `rules-check.ts` comment lines exceed 100 columns in two places; kept word for word, `bunx prettier --check` passes on the files.
- Ruling 2's order was the push, then `gh pr ready 184` (the supervisor's word). The CI run started by the push (`48148561800`) read the pull request as a draft, 5 seconds before the ready landed, and skipped the lanes; the supervisor then ruled (the operator's word): `gh pr ready 184 --undo`, wait for `isDraft` true, then `gh pr ready 184`, nothing pushed between; done, which started the judged run (11).
- The STOPs and rulings of the turn: stop 1 (migration), ruling 1, ruling 2 (final report).

## 11. CI

- Base: `252b9d244`, dev's CI `48059144267` green, 41 jobs (the brief's own line; the stop report holds the first six lines of `ci-status.md`, SUCCESS, 2026-12-08T12:50:08Z). Two reds of the stop's push (run `48086656288` on `0cbfe1392`) were the brief's order: E2E preflight (staging lacked the four marks; it holds them now) and Component tests (DW-1 and CF-SCHEMA-TEMPLATE-1, both fixed in this turn).
- This pull request, last code commit `094226d83`, run `48129930982` (pull request #184, a DRAFT): every job that ran is green (Build, typecheck, lint; Component tests; Changed test files, each alone; Migration linter; E2E preflight; Gitleaks; Hardcoded string scan; Import gate; Listing-write seam; Browse-path guard; Marketplace weight guard; i18n used-on map; Dependency audit; CodeQL ×3; Semgrep; the Lovable branch guard ran). Four jobs skip by design on a draft: `E2E lanes`, `First-paint bundle budget (gzipped ceiling)`, `Promote to main`, `Lovable branch guard (DEC-413)` (the Scope job's log: `DEC-365 lanes: skipped: draft pull request`).
- Run `48134497544` on the report commit `67696f8d6` (a draft): success, as the supervisor read it (ruling 2 item 1).
- The judged run: last code commit `3d7f80fe0` (ruling 2's ten edits), run `48152105986` (https://github.com/tesfayekb/ethio-marketplace/actions/runs/48152105986), started 2026-12-08T20:17:49Z by `gh pr ready 184` after `--undo`, finished 20:35:58Z: conclusion success, 40 jobs success, 1 skipped (`Promote to main (fast-forward on green)`, which never runs on a pull request). Its Scope job did not skip the lanes (read by `gh run view 48152105986 --json jobs` before the lanes ended: `E2E lanes / Backend images` and `First-paint bundle budget` in progress, not skipped); the lanes ran: 16 numbered lanes plus smoke, email, webkit and repeat, `E2E (Playwright, ethio-staging)`, the bundle budget, `Component tests`, `Build, typecheck, lint`, `Migration linter`, `Semgrep`, `Gitleaks`, `Dependency audit`, `E2E preflight`, all success. `gh pr checks 184` after it: 45 pass, 3 skipping (`Promote to main`, and two listings of the earlier run 48148561800 and of the pull-request-target guard that the new run did not repeat). The first six lines of `branches/cursor/stage2-b5/ci-status.md` (ci-evidence, read after the run): `Commit: 3d7f80fe09bf02a959e3463b417a94e9f0532777 (short 3d7f80f)`, `Conclusion: SUCCESS`, `Completed (UTC): 2026-12-08T20:35:58Z`, `Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48152105986`, `Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-e16d4a820a98… (0 read)`. Two steps of the SHA check: success, and the commit equals `3d7f80fe0`.
- Run `48148561800` on the same commit `3d7f80fe0` (https://github.com/tesfayekb/ethio-marketplace/actions/runs/48148561800) was the push's run: success, but it skipped the lanes because ruling 2 put the push before the ready (13.5). Not the judged run.
- No red of this pull request's own runs; no re-run (`gh run rerun` was not used).

## 12. Limits

- Every lane ran on the judged run (11), so no CI proof is missing for `3d7f80fe0`. Before it, the lanes had not run on this branch (a draft skips them): SWL-1 to SWL-4's proof was the local run alone.
- `bun run checks` was not run again after ruling 2's edits (the ruling names its four commands; CI's run is the whole proof).
- Browser run: `mobile-360` and `desktop-1280` only; no `@webkit` test is added. The first browser run (before the last two spec commits) also passed 8 of 8; the figures above are from the second, on the pushed tree.
- NOT RUN lines of `bun run checks` are named in 5 with their reasons; actionlint and gitleaks are pinned for linux/x64 and the CI jobs are their proof.
- I could not read ethio-staging or ethio-prod (rule 50); the apply's read-back is the supervisor's (ruling 1).
- The pushed commit's gate was run twice: the first run (earlier tree) had its NOT RUN list in my chat only; the figures above are from a second run on the pushed tree, saved at `/tmp/ethio-scratch/cursor-stage2-b5/checks-final.log` (the operator's to remove, with the other files there).

## 13. Findings

1. MAJOR, FIXED by ruling 2 (INC-1536) — a listed word could be one the rules check could never match (`supabase/migrations/20261208140000_3b1f6a9e-5c2d-4e8a-9d47-1a6e0c7b2f51.sql` :32 to :44, `screening_word_ok`; `src/lib/untrusted-text.ts` :71 to :80; `src/server/screening/rules-check.ts`). My finding as first written said a tab or a line break inside a word is accepted; the supervisor read ethio-staging and corrected it: the predicate REFUSES a tab, a line break, a no-break and an ideographic space (the control range, :43, and NFKC, :40), and ACCEPTS four forms the cleaning rewrites — a run of spaces, four spaced single letters, dotted single letters, and a Cyrillic `а` inside a Latin word — because `cleanForJudge` (`src/server/screening/clean.ts` :123, :137, :145) folds white space, joins a run of single letters and folds look-alike letters. Each such word could never match the cleaned text, so it never forced the second AI. Fixed at the mechanism, no migration: the rules check cleans every listed word with the same function as the ad's texts (`rules-check.ts`, EDIT 1 and 2); the predicate stays as it is; `SJC-15` plants the four forms; `RULES_CONSTANT` is 4 (DEC-598). Correction to my report: the tab and line-break case I named is not one the predicate accepts.
2. No cap on the number of words and no page on the reader (the ruling's 7b: no change here; the question goes to the part that draws the list).
3. The real-row lint's list is gated by stamp for files after `20261208140300`; a later migration's proof reading `screening_words` must carry the scratch key (MGR-27).
4. `e2e/screening-pipeline.spec.ts` now holds 27 tests; split by area, its own turn (allowlist line, until 2027-03-31).
5. Run 48148561800 (https://github.com/tesfayekb/ethio-marketplace/actions/runs/48148561800) skipped the lanes because ruling 2 put the push before the ready (the supervisor's slip S1099). The judged run is 48152105986 (11).

## 14. Records

DEC — DEC-597 (the supervisor's, cursor-stage2-b5 ruling 1): RULES_CONSTANT raised from 2 to 3 with the forcing word list's change to the rules check (CF-SCW-2); ethio-prod held no screening verdict at the raise, so no verdict is judged again.

DEC — The forcing word list (cursor-stage2-b5): a word of the list never refuses by itself; it sets `forced_second` on a whole-word match in the cleaned, lower-cased text (no letter, mark or digit just before or after), and never reaches `judgeMaterial`, `appealMaterial`, an instruction, an answer, a log or an audit row. A rules stage whose claim answered no `words` for its rules version is a failed try, never a pass. The writer's refusal of a reason that holds the word (`badValue:reason`), `nothingChanged` and `unknownWord` are accepted (ruling 7a).

INC — INC-1536 (cursor-stage2-b5 ruling 2): a listed word in a form the cleaning rewrites — a run of spaces, spaced or dotted single letters, a look-alike letter inside a Latin word — passed `screening_word_ok` and could never match the cleaned text, so it never forced the second AI (a tab or a line break inside a word is refused by the predicate's control range). Cause: the brief stored a word in its cleaned form and let an SQL predicate stand in for the JS cleaning. Fix: the rules check cleans each listed word with the same function as the ad's texts (`src/server/screening/rules-check.ts`). Prevention: SJC-15, the four forms planted as listed words.


DEC — DEC-598 (the supervisor's, cursor-stage2-b5 ruling 2): RULES_CONSTANT raised from 3 to 4 with INC-1536's fix to the rules check (CF-SCW-2 as written); no verdict was recorded under 3 outside scratch rows, and ethio-prod holds none.


register row — the screening pipeline's row gains "the forcing word list": `screening_words` (closed table), `admin_screening_words` and `admin_set_screening_word` (`screening:dials`), `screening_policy_version` and `screening_claim` carrying it, `rulesCheck`'s third argument, guards CF-SCW-2, CF-SCHEMA-TEMPLATE-1, the real-row lint (`MGR-27`), SJC-10 to SJC-15, SJW-12, SJW-13, SWL-1 to SWL-4.

changelog — Stage 2, pull request B: the forcing word list. A closed table of words for the severe categories, two staff doors under `screening:dials`, the claim's `words` by rules version, and the rules check forcing the second AI on a whole-word match, a listed word cleaned as the ad's text is (INC-1536); the rules constant is 4.

roadmap — tick: Stage 2, pull request B, part 2, second half, the forcing word list (cursor-stage2-b5); the doubted photo's bytes for the second AI is the next task, then the test-set and attack-set runners, then the ad translation (the brief's order).

slip — a self-made slip of the stop: the writer's md5 was read at the wrong marker in the stop report (`c6c154de…` for `821e63cb…`); corrected in 2, the stop report stays as committed.

slip — the supervisor's slip S1099 (the operator's ruling, cursor-stage2-b5): run 48148561800 skipped the lanes because ruling 2 put the push before the ready; the judged run is 48152105986, started by `gh pr ready 184 --undo` and `gh pr ready 184` with nothing pushed between.

slip — my finding 13.1 as first written named a tab or a line break inside a word as accepted by `screening_word_ok`; they are refused (the control range); the accepted forms are a run of spaces, spaced or dotted single letters and a look-alike letter in a Latin word (ruling 2 item 2).
