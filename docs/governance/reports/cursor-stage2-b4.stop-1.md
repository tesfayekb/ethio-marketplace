MIGRATION — cursor-stage2-b4 part B, E, A: the lock order, the block word, the appeal's id (STEP 2's four files)
DONE: STEP 0, STEP 1 (the census, below), STEP 2 (four migration files, one commit `64e326b73`), STEP 3 (this report)
LEFT: STEPS 4 to 7 — the types patch, Part B's rule with MGR-22 to MGR-24, Part C (lint and park census, MGR-25 and MGR-26), Part D (one remover, its callers, the census SMR-1 to SMR-4, FB-14), Part E's gateway (AIG-45 to AIG-48), Part F, Part G (the GO item and CF-BRIEF-29), the documents, SRA-1, the checks, the owed browser run, the self-review, the report
CI: the first six lines of ci-status.md for the base `a3510dc29` (the last COMPLETED run, read from `origin/ci-evidence`):
```
# CI Status (auto-generated — do not edit by hand)

- Commit: `a3510dc29897e2c4672d301333efd3dd01c2460f` (short `a3510dc`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-07T22:04:01Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47924073310
```
FILES: `git diff --name-only a3510dc29` at this stop:
```
docs/governance/briefs/cursor-stage2-b4.md
docs/governance/reports/cursor-stage2-b4.stop-1.md
roadmap.md
supabase/migrations/20261208025000_bc181d3a-0e4c-48ef-948c-9a902cfae127.sql
supabase/migrations/20261208025100_6cca3e54-1443-49f9-a16a-91ac2a4b25a1.sql
supabase/migrations/20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql
supabase/migrations/20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql
```
`scripts/conformance/briefs-allowlist.txt` holds comment lines only (it is empty at birth), so STEP 0 had no line to remove. STEP 0's GO check, run again on the saved brief at this stop: `[check-go] no finding`. The unit tests of the migration guards and of the conformance wiring (`bunx vitest run scripts/conformance/migration-guards.test.ts scripts/conformance/wired.test.ts`) pass on this tree: 17 tests.

## The migrations

Marks, chosen at the commit (03:03 UTC rounds up to 04:00, plus one hour, then +100 per further part), all above the ledger's newest `20261207130000`, chained: each file's pre-check reads the previous mark. Scratch-only proofs under a sentinel rollback, every one followed by a no-scratch-row check. Every redeclared body is written out whole, its live md5 pre-checked and its new md5 checked in the file, both `replace(…, chr(13), '')`-stripped (carrier law).

DECIDE-AND-NAME (§10 of the report): the split of STEP 2 into FOUR files, not three — the lock order is two functions with two concerns' proofs (the claim, then the apply; each file one function and its proofs), the log's word is one file, the seller's result one file. Law: rule 30 (one concern per file) and the brief's own "the split of the files of STEP 2".

| # | file (sha256) | mark | objects | md5 before → after |
|---|---|---|---|---|
| 1 | `20261208025000_bc181d3a-0e4c-48ef-948c-9a902cfae127.sql` (`c78665bde8b0ae57a5e6904afc8f0dc4038c8d21a8fd78d409784e4f277c7017`) | `20261208050000` | `screening_claim(integer, text, uuid, uuid)` whole | `bc52e907f1c59a2ddaa4fcda59005cb8` → `1a7f1ce43d8f7a8d3e03aef77bc4d526` |
| 2 | `20261208025100_6cca3e54-1443-49f9-a16a-91ac2a4b25a1.sql` (`06cc71fc2adf74aff503b0fe993e3e778d5b3686a4f19baea41a48c24dd3401a`) | `20261208050100` | `screening_apply(uuid)` whole | `e954aa5acd6558ee42cb9234a7f2365b` → `0ce8488601ba014c78128b2727028222` |
| 3 | `20261208025200_d5c5a2db-1d93-480a-b05e-25872d07ac6a.sql` (`9ba87f10031110aaf03deb98627eed50a2a5931b510a6ce84bbb022c6f5f3f51`) | `20261208050200` | `ai_calls`' check on `outcome` (replaced, found by catalog, NOT VALID then VALIDATE, name kept), `admin_list_ai_calls(text, text, timestamptz, uuid, integer)` whole | `dd2ed5cc4271ef93395cbe7818f50ba0` → `dc1fd247ff3d2c77c2a5e8343570417e` |
| 4 | `20261208025300_424dc872-ca30-44a9-9f0f-c6a771e005e2.sql` (`8c134d2866d2ac047e63084cc4ed703cf976a084cefc86598e2d1eb42cc19817`) | `20261208050300` | `my_listing_result(uuid)` whole | `110c58c265da93ce526c6dbd25c1a2b9` → `636ad836fc28e557c13a277f5289ec1d` |

What each changes (and nothing else of its body):

1. The claim: the branch that closes an open appeal whose ad left the refusal takes that appeal's row `FOR UPDATE SKIP LOCKED` before `screening_appeal_close_core`; a row someone else holds is not waited for (the job is left for the next round: nothing written, no try counted, not claimed). The claim holds its job row first and never waits on an appeal after it.
2. The apply: reads the job unlocked, takes the ad `FOR UPDATE`, then the appeal (when the job names one) `FOR UPDATE`, then re-reads the job `FOR UPDATE` and runs the old staleness test on the locked row. A job that is gone answers `staleJob` as a stale job does. Status and country are read after the ad's lock.
3. The log's check lists `providerBlocked` after `unusableAnswer`; `admin_list_ai_calls` takes the word in its `outcome` filter. No row changes.
4. The seller's result: the appeal object is `{appeal_id, level, state}`; every other key, code and refusal as before.

Proofs (all in each file, scratch rows only — country `XZ` / `e2e-mig-` keys, `pg_temp` helpers, `RAISE EXCEPTION '<ok-marker>'` as the sentinel, then a check that no scratch row, role, factor, session or helper is left):
- file 1: (a) the object (grants, definer, search_path, md5); (b) the aim; (c) a job that names an appeal — open, not open, ad edited, ad not refused; (d) the ad's own jobs as they were; (e) the aimed read; (f) the lock statements read in order from `pg_get_functiondef` (the job, then the appeal with SKIP LOCKED; no wait on an appeal after a job).
- file 2: (a) the object; (b) the stages and refusals as they were (`badValue:stage`, `noVerdict`, `staleJob`); (c) the applied cases of the first task's proof; (d) the closed appeal; a job that does not exist answers `staleJob`; (e) the order of the three `FOR UPDATE` positions (ad, appeal, job) read from the live definition.
- file 3: (a) grants, flags, md5, exactly one validated check that names the word; (b) every word of the list kept, `providerBlocked` kept, an unknown word refused 23514, no row of the refused word; (c) the staff reader (a scratch role with `services:view`, a verified factor, an aal2 session) takes the word, refuses an unknown one `badValue:outcome`, refuses a caller without the permission `permissionDenied`; the list's core filters by the word on the scratch rows.
- file 4: (a) grants, flags, md5; (b) a refused ad with an upheld first appeal answers `appeal` with exactly `appeal_id`, `level`, `state`, `appeal_id` equal to that appeal's id, `may_ask_person` true; `appeal_to_person` with that id as the seller answers ok and writes the level 2 appeal; read again, the object names the level 2 row and `may_ask_person` is false; (c) a refusal with no appeal answers `appeal: null` with its keys as before, an approval its two keys, an ad in review `{decision: null}`; (d) a stranger and an unknown ad are refused `notYourListing`, a caller with no session `notSignedIn`.

Guard lines (`bash scripts/check-migrations.sh`, exit 0; the full log is in the scratch directory below): "Born-closed guard OK (floor 20261007143529).", "Definer guard OK.", "Self-marking guard OK (floor 20260817054246).", "Public-surface guard OK (floor 20261003215043).", "Real-row proof guard OK (floor 20261007000000).", "Spanning-literal guard OK (floor 20261109000000).", "Raw-md5 guard OK (floor 20261205090000).", "Random-text guard OK (floor 20261115000000).", "Migration guard OK." — no line names any of the four files.

pre-stop scan: 7 of 7, bc181d3a 6cca3e54 d5c5a2db 424dc872 (1 order: the claim's lock before its call; the check replaced after no row changes; 2 scratch keys are `e2e-mig-s2b4*` and `XZ`; 3 `2::smallint`/`1::smallint` literals into smallint parameters; 4 no real singleton read — the legal versions' published rows are read to write the scratch seller's acceptances, as the first task's proofs do; no `ai_features` or other real-row table is read except through a scratch feature; 5 one draw per proof (`v_hex`), the rest derived; 6 every pre-check reads the live md5 and the previous mark; 7 every compared literal and live body `replace(…, chr(13), '')`-stripped, no compared literal spans a line break).

```
apply bc181d3a-0e4c-48ef-948c-9a902cfae127 → expect mark 20261208050000
apply 6cca3e54-1443-49f9-a16a-91ac2a4b25a1 → expect mark 20261208050100
apply d5c5a2db-1d93-480a-b05e-25872d07ac6a → expect mark 20261208050200
apply 424dc872-ca30-44a9-9f0f-c6a771e005e2 → expect mark 20261208050300
```

`bun run db:proof --fresh` last line: `db:proof PASS (production-shaped) — applied 637/637, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (142 write doors), CLI 2.120.0, cold, 68 s` (the plain pass before it: `db:proof PASS — applied 637/637, acceptance check OK (142 write doors), CLI 2.120.0, cold, 67 s`). Two proof-writing slips were found by it and fixed before the commit: file 3's staff reader needs a verified factor and an aal2 session (the door's step-up), and a door's refusal reaches a caller of `admin_list_ai_calls` as the envelope's JSON text (the proofs read its `message`).

The constraint name: file 3 finds the log's one check on `outcome` by its catalog definition and replaces it under whatever name it holds; the local stack's name (the inline `CHECK` of `20261025005245_f5f6c8fb-4cf3-49f7-872f-43f50851aa9c.sql` :14, so Postgres's own `ai_calls_outcome_check`) is asserted by the file's proof only as "exactly one validated check names `providerBlocked`". I cannot read ethio-staging's or ethio-prod's constraint name (rule 50): the supervisor pastes it (`select conname from pg_constraint where conrelid = 'public.ai_calls'::regclass and contype = 'c'`) if it is not that one.

Scratch work (the operator's to remove; never committed): `/tmp/ethio-scratch/cursor-stage2-b4/` — `md5body.ts`, `lockgraph.ts` with its outputs, `schema-state-od.ts` and `fkcensus.ts` (the `onDelete` prototype of Part D), `redfirst-c.ts`, the claim/apply/result head fragments, `dbproof.log` and `checkmig.log`.

## RED-FIRST lines (scratch runs, never committed)

- INC-1521: the generalised lock-order reading (a prototype: the first lock of each of the three tables per function's LAST declaration, following calls into the last declarations of the functions called and the two AFTER UPDATE triggers on an ad's update, fired by name, a table already held counted as held, SKIP LOCKED and NOWAIT counted as no wait), run on the base tree `a3510dc29`, names `screening_apply` (job → ad, job → appeal; `20261207075540_05c5553e-4f36-4216-9f27-00f11bccf155.sql`) and `screening_claim` (job → appeal; `20261207075510_da8c1e6d-9ef2-4d84-adf1-93b1c6f84971.sql`) and no other function; on this tree it names none, and prints `screening_apply | listings > screening_appeals > screening_jobs` and `screening_claim | screening_jobs(no wait) > screening_appeals(no wait)`.
- INC-1475: the Part D census (the keys of `schemaState`'s replay with the delete action read, a DO block's keys replacing the replayed ones), run on the base with an empty allowlist and the removers' six steps (`locations`, `country_root_order`, `user_roles` in `destroyCountry` (`e2e/helpers/countries.ts` :306 to :317), `screening_appeals`, `screening_policy`, `screening_dials` in `removeScreeningRowsOf`), names 21 tables without a step: `alias_history`, `category_country_exclusions`, `contact_reveals`, `legal_acceptances`, `legal_documents`, `legal_notices`, `legal_reviews`, `level_overrides`, `listing_certifications`, `listing_reports`, `listing_revisions`, `listings`, `market_settings`, `package_prices`, `profiles`, `protected_names`, `reveal_flags`, `saved_listings`, `seller_notices`, `seller_places`, `user_directory`.
- INC-1522: the base's `realRowHeads` on a planted proof statement `SELECT enabled INTO v_on FROM public.ai_features WHERE feature = 'name_check';` answers `[]` (passes); the control statement reading `public.profiles` answers its head.
- CONTROL INC-1520: file 4's proof (b) asserts the key on the new body (the old body has no `appeal_id`); CONTROL INC-1477 is the gateway's expectation, changed in the second chat.

## Premises and corrections

- The brief's graph is right: on the base only `screening_apply` and `screening_claim` offend; the prototype lists 40 functions that take two or more of the three rows (the list is below), every other one in the order ad, appeal, job. `edit_listing`, `relist_listing` and `set_listing_price` are named in the brief's list of forty but their last declaration is a `DROP` (`20261120100300_819eeda3-bead-426b-b48e-7d9878ffcd2d.sql` :67 to :69), so the graph over last declarations does not contain them; no change.
- OPEN, answered: the migrations' `CREATE TRIGGER` statements DO name their functions (`EXECUTE FUNCTION public.<fn>()`; `schemaState` already reads each trigger's `fn`), so the rule can follow an ad's update from the text; the two AFTER UPDATE triggers on `public.listings` fire in name order, `screening_appeal_left` before `screening_entry`, and the prototype reads them so. No trigger it cannot place: no STOP.
- A design note for the second chat, DECIDE-AND-NAME (how the rule reads a trigger's function): `newRuleLines` (`scripts/conformance/migration-guards.ts` :330) reads only the files stamped `NEW_RULE_FLOOR` or later and records only THEIR declarations, so a rule that follows calls and triggers into functions declared in older files needs the whole tree's last declarations for the callees and judges an offender only when its own last declaration lies in a judged file; the whole tree's reading stays MGR-17's test. This is how the rule will be built unless the supervisor rules otherwise.
- The apply's refusal words are unchanged (`staleJob`, `badValue:stage`, `noVerdict`); the redeclared apply calls `door_refuse('staleJob')` at one more place (a job that no longer exists, found before any lock) — no new word. The claim's refusals are unchanged (`badValue` on `aim`, `limit`, `rulesVersion`).
- `src/features/my-listings/listing-result.ts` (`parseListingResult` :73, the appeal read at :103) reads `appeal.level` and `appeal.state` by key and ignores other keys: a new key is not refused by the only parser; no STOP. The type of `ListingResult.appeal` carries no id yet; adding it is Lovable's later part (the brief says so), not this task.
- `src/features/admin-safety/overview-words.ts` :31 to :38 (`FAILURE_KEY`) names the job's failure words, not the log's; not changed by Part E, as the brief says.
- The three screens/readers that check `outcome IN (…)` by text in older migration files are superseded by the last declaration this stop writes (`20261119031000_857229c6-49d4-404b-8d84-df0671d55333.sql` :167 for the staff reader; the older two `RAISE EXCEPTION 'badValue:outcome'` forms are earlier declarations of the same name).
- Constraint name: see above.

## THE CENSUS (STEP 1)

CENSUS-ITEM consumers: the command `rg -n "my_listing_result|screening_apply|screening_claim|admin_list_ai_calls|ai_record_call|removeScreeningRowsOf" supabase e2e scripts src` (excluding this stop's own four files) answers 281 lines; the 13 migration files hold 204 of them (list by file below), the other 77 lines are pasted whole. The consumers are as the brief says: `my_listing_result`'s one app caller `src/features/my-listings/listing-result.ts` :133, its browser reads `e2e/screening-pipeline.spec.ts` :978, :1068 to :1073, :1320; `screening_apply` and `screening_claim` through `src/server/jobs/screening-run.ts` :41 to :43, `e2e/helpers/screening-moves.ts` :159 and :277, `e2e/helpers/screening-judge.ts` :79 to :81; `admin_list_ai_calls` through `src/features/admin-ai/ai-service.ts` :403 and `e2e/admin-ai-calls.spec.ts` :20 and :40; `ai_record_call` through `src/server/ai/audit.ts` :25; `removeScreeningRowsOf` is defined at `e2e/helpers/scratch-market-rows.ts` :20 and called at `e2e/helpers/countries.ts` :320, `e2e/global-setup.ts` :850 and `e2e/screening-pipeline.spec.ts` :1597 (imported at :35) — the third caller is one the brief's three-caller reading ("`destroyCountry`, the reaper, the bench") does not name: the spec calls it on its own `market.code`; it moves to the one remover with the others (inside the scope's "every spec that imports `removeScreeningRowsOf`").

Migration files by hit count (first command, this stop's four files excluded):
```
     10 supabase/migrations/20261025005245_f5f6c8fb-4cf3-49f7-872f-43f50851aa9c.sql
      9 supabase/migrations/20261025011447_71ad0a58-9d87-4e98-a83e-8f4e07951230.sql
     18 supabase/migrations/20261029043847_4a7e258a-9b47-419b-8d1b-7910ab9cd56e.sql
     21 supabase/migrations/20261029044433_175bb84e-0bb9-4d2e-aa3c-40dd1045d387.sql
     20 supabase/migrations/20261119031000_857229c6-49d4-404b-8d84-df0671d55333.sql
     23 supabase/migrations/20261203150200_4fcfd50d-3b22-4f50-b677-ce38a2e53dc1.sql
     19 supabase/migrations/20261203150300_3f1e98c6-b77a-4541-86eb-90805b7b40a8.sql
      2 supabase/migrations/20261203150400_b2fd5828-6975-4bba-ab85-2dd495beb8d3.sql
     29 supabase/migrations/20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql
      1 supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql
     24 supabase/migrations/20261206150543_70081f04-270c-4d6c-8c18-bfdecbd2ee78.sql
     16 supabase/migrations/20261207075510_da8c1e6d-9ef2-4d84-adf1-93b1c6f84971.sql
     12 supabase/migrations/20261207075540_05c5553e-4f36-4216-9f27-00f11bccf155.sql
```
Non-migration hits, whole:
```
src/lib/door-codes.generated.ts:222:  readonly admin_list_ai_calls: "badValue";
src/lib/door-codes.generated.ts:733:  readonly my_listing_result: "badValue" | "notSignedIn" | "notYourListing" | "unknownDial";
e2e/helpers/countries.ts:6:import { removeScreeningRowsOf } from "./scratch-market-rows";
e2e/helpers/countries.ts:320:  await removeScreeningRowsOf(supabase, code);
e2e/helpers/scratch-market-rows.ts:20:export async function removeScreeningRowsOf(
e2e/helpers/screening-moves.ts:21: *   through `screening_claim`, `screening_record` and `screening_apply`, in a SCRATCH market (a
e2e/helpers/screening-moves.ts:159:  const answer = await adminClient().rpc("screening_claim", {
e2e/helpers/screening-moves.ts:164:  const body = doorAnswer(answer, "screening_claim");
e2e/helpers/screening-moves.ts:174:    fail("screening_claim", `answered ${JSON.stringify(body)} for job ${jobId}`);
e2e/helpers/screening-moves.ts:277:  const applied = await supabase.rpc("screening_apply", { p_job: jobId });
e2e/helpers/screening-moves.ts:282:      error: `screening_apply refused: ${JSON.stringify(applied.data)}`,
src/routes/api/listings/identity.test.ts:224:    expect(state.audits).toEqual(["ai_record_call"]);
src/routes/api/listings/identity.test.ts:233:    expect(state.audits).toEqual(["ai_record_call"]);
e2e/helpers/screening-judge.ts:79:      claim: (args) => admin.rpc("screening_claim", { ...args, p_job: jobId }),
e2e/helpers/screening-judge.ts:81:      apply: (args) => admin.rpc("screening_apply", args),
scripts/public-surface-allowlist.txt:143:admin_list_ai_calls | authenticated | Foundations turn A2: services:view checked before validation/read; 90-day keyset page, no hashes or actor IDs; profiles:view contro
scripts/public-surface-allowlist.txt:272:my_listing_result | authenticated | cursor-stage2-a4: owner-only read keyed by auth.uid() behind door_context(reader); the screening decision on the caller's own ad with
src/integrations/supabase/types.ts:5444:      admin_list_ai_calls: {
src/integrations/supabase/types.ts:5454:      admin_list_ai_calls_core: {
src/integrations/supabase/types.ts:6528:      ai_record_call: {
src/integrations/supabase/types.ts:7331:      my_listing_result: { Args: { p_listing: string }; Returns: Json }
src/integrations/supabase/types.ts:7579:      screening_apply: { Args: { p_job: string }; Returns: Json }
src/integrations/supabase/types.ts:7584:      screening_claim: {
scripts/doors/permission-register.txt:206:also | admin_list_ai_calls | profiles:view | enrich | the caller's identity columns are answered only to a holder
scripts/doors/manifest.txt:66:admin_list_ai_calls(text,text,timestamp with time zone,uuid,integer) | staff-reader | authenticated | services:view | - | - | - | global | - | badValue | census F1-1: no country ar
scripts/doors/manifest.txt:234:my_listing_result(uuid) | signed-in-reader | authenticated | - | - | - | - | - | - | badValue,notSignedIn,notYourListing,unknownDial | -
scripts/conformance/door-words-allowlist.txt:6:door admin_list_ai_calls | a reader that only fails: readFailed (ai-service.ts:409), drawn by the failure notice | permanent
scripts/conformance/screening-worker.test.ts:25:export const DOORS = ["screening_claim", "screening_record", "screening_apply"] as const;
scripts/conformance/screening-worker.test.ts:117:          "export const claim = (db: Db) => db.rpc('screening_claim', {});",
scripts/conformance/screening-worker.test.ts:119:          "export const apply = (db: Db) => db.rpc('screening_apply', {});",
src/server/screening/worker-types.ts:32:  /** `screening_claim`: up to `limit` due jobs, under the code's half of the rules version. */
src/server/screening/worker-types.ts:41:  /** `screening_apply`: whether the job closed (applied, or as a shadow), as the door answered. */
src/server/screening/doors.ts:7: * registry's own `screening_claim`, `screening_record` and `screening_apply`; the browser harness
e2e/screening-pipeline.spec.ts:35:import { removeScreeningRowsOf } from "./helpers/scratch-market-rows";
e2e/screening-pipeline.spec.ts:72:  ["screening_claim", { p_limit: 1, p_rules_version: "x" }],
e2e/screening-pipeline.spec.ts:77:  ["screening_apply", { p_job: NIL }],
e2e/screening-pipeline.spec.ts:978:      const answer = await me.rpc("my_listing_result", { p_listing: ad });
e2e/screening-pipeline.spec.ts:1068:    expect((await stranger.rpc("my_listing_result", { p_listing: needsEdits })).error).toBe(
e2e/screening-pipeline.spec.ts:1071:    expect((await me.rpc("my_listing_result", { p_listing: NIL })).error).toBe("notYourListing");
e2e/screening-pipeline.spec.ts:1073:      (await (await asAnonymous()).rpc("my_listing_result", { p_listing: needsEdits })).error,
e2e/screening-pipeline.spec.ts:1320:    const result = await turned.me.rpc("my_listing_result", { p_listing: turned.ad });
e2e/screening-pipeline.spec.ts:1597:    await removeScreeningRowsOf(adminClient(), market.code);
src/server/jobs/screening-run.test.ts:79:    if (name === "screening_claim") {
src/server/jobs/screening-run.test.ts:96:    if (name === "screening_apply") return { data: { ok: true, applied: true }, error: null };
src/server/jobs/screening-run.test.ts:144:      "screening_claim",
src/server/jobs/screening-run.test.ts:147:      "screening_apply",
src/server/jobs/screening-run.test.ts:165:    expect(state.rpc.find((call) => call.name === "screening_claim")?.args).toMatchObject({
src/server/jobs/screening-run.test.ts:198:    expect(names()).not.toContain("screening_claim");
src/server/jobs/screening-run.test.ts:207:        if (name === "screening_claim")
src/server/jobs/screening-run.ts:18: * (`screening_claim`, `screening_record`, `screening_apply`) and its judges to `aiCall`; the
src/server/jobs/screening-run.ts:41:    claim: (args) => admin.rpc("screening_claim", args),
src/server/jobs/screening-run.ts:43:    apply: (args) => admin.rpc("screening_apply", args),
e2e/admin-ai-calls.spec.ts:20:    client.rpc<{ rows: { id: string; feature: string }[]; next: unknown }>("admin_list_ai_calls", {
e2e/admin-ai-calls.spec.ts:40:      "admin_list_ai_calls",
e2e/global-setup.ts:12:import { removeScreeningRowsOf } from "./helpers/scratch-market-rows";
e2e/global-setup.ts:850:    await removeScreeningRowsOf(supabase, row.code);
src/server/ai/audit.ts:25:    const { error } = await supabaseAdmin.rpc("ai_record_call", {
src/features/admin-ai/ai-service.ts:350:    new ReaderError({ class: "malformed", message: "admin_list_ai_calls: answer out of shape" });
src/features/admin-ai/ai-service.ts:403:  const { data, error } = await supabase.rpc("admin_list_ai_calls", {
src/features/permissions/door-permissions.generated.ts:61:  admin_list_ai_calls: { permission: "services:view", stepUp: null },
src/features/my-listings/listing-result.ts:9: * `my_listing_result(id)`, through the one door call. `decision: null` while no decision for
src/features/my-listings/listing-result.ts:124:  doors: "my_listing_result";
src/features/my-listings/listing-result.ts:133:  const { data, error } = await rpc("my_listing_result", { p_listing: listingId });
src/features/my-listings/listing-result.ts:137:    throw new ReaderError({ class: "malformed", message: "my_listing_result malformed" });
src/features/my-listings/appeal-box.test.tsx:127:        door.answers["my_listing_result"] = [refusedAnswer({ may_appeal: false })];
src/features/my-listings/appeal-box.test.tsx:138:        door.answers["my_listing_result"] = [refusedAnswer()];
src/features/my-listings/appeal-box.test.tsx:164:        door.answers["my_listing_result"] = [refusedAnswer()];
src/features/my-listings/appeal-box.test.tsx:182:        door.answers["my_listing_result"] = [
src/features/my-listings/appeal-box.test.tsx:207:        expect(door.calls.filter((call) => call.name === "my_listing_result")).toHaveLength(2);
src/features/my-listings/appeal-box.test.tsx:216:          door.answers["my_listing_result"] = [
src/features/my-listings/appeal-box.test.tsx:235:          door.answers["my_listing_result"] = [refusedAnswer()];
src/features/my-listings/appeal-box.test.tsx:258:              expect(door.calls.filter((call) => call.name === "my_listing_result")).toHaveLength(
src/features/my-listings/appeal-box.test.tsx:272:        door.answers["my_listing_result"] = [refusedAnswer()];
src/features/my-listings/appeal-box.test.tsx:291:        door.answers["my_listing_result"] = [refusedAnswer()];
src/features/my-listings/listing-result.test.ts:19:describe("my_listing_result answer", () => {
src/features/my-listings/listing-result.test.ts:60:    expect(door.rpc).toHaveBeenLastCalledWith("my_listing_result", { p_listing: "id" });
src/features/my-listings/result-panel.tsx:15: * read of `my_listing_result`. Held: a person reviews the ad, with no code. Refused or reduced:
```

CENSUS-ITEM definition: Part B — the rule's own reading of the tree, line by line (`ORDER <fn> | <the order its statements take> | <file>`; no `OFFENDER` line on this tree; the base's two are in the RED-FIRST lines):
```
ORDER admin_commit_category_import | listings > screening_appeals > screening_jobs | 20261115021800_c4b183c2-9633-4e24-a19f-d804ba1c36af.sql
ORDER admin_decide_appeal | listings > screening_appeals > screening_jobs | 20261207075550_0421236e-ea25-47e8-ae53-d33ab5c9bea2.sql
ORDER admin_decide_exception | listings > screening_appeals > screening_jobs | 20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql
ORDER admin_edit_listing | listings > screening_appeals > screening_jobs | 20261118012400_64aca671-da4e-4957-9b60-d2507bbdec58.sql
ORDER admin_edit_listing_core | listings > screening_appeals > screening_jobs | 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql
ORDER admin_move_listing | listings > screening_appeals > screening_jobs | 20261118012400_64aca671-da4e-4957-9b60-d2507bbdec58.sql
ORDER admin_move_listing_core | listings > screening_appeals > screening_jobs | 20261118012100_bc29ea76-91c8-4bef-b10a-43631dce3928.sql
ORDER admin_retire_category | listings > screening_appeals > screening_jobs | 20261115021400_e6e74b07-1ee3-4c3d-b12f-9ad8684eead4.sql
ORDER admin_retire_category_core | listings > screening_appeals > screening_jobs | 20261115021400_e6e74b07-1ee3-4c3d-b12f-9ad8684eead4.sql
ORDER admin_review_listing | listings > screening_appeals > screening_jobs | 20261205050000_0bcd5b11-3fe5-4724-8ba6-320874ee455c.sql
ORDER admin_set_listing_tier | listings > screening_appeals > screening_jobs | 20261118012500_f28efa6b-af25-4885-a95e-c9651318213a.sql
ORDER admin_undo_category_import | listings > screening_appeals > screening_jobs | 20261115021900_be051beb-53e0-4b2e-8626-c8790cbc26f8.sql
ORDER admin_undo_listing_edit | listings > screening_appeals > screening_jobs | 20261118012200_8af8d6de-451a-42f7-9f4a-6d34dcd7cdc5.sql
ORDER appeal_listing | listings > screening_jobs | 20261207075550_0421236e-ea25-47e8-ae53-d33ab5c9bea2.sql
ORDER appeal_to_person | listings > screening_appeals | 20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql
ORDER attributes_type_lists | listings > screening_appeals > screening_jobs | 20261015083928_d735a9c0-4bb5-4db4-bece-7ef2155cce9f.sql
ORDER delete_draft | listings > screening_appeals > screening_jobs | 20260917112956_9add760c-9af2-469c-bd79-6919089794cc.sql
ORDER designation_sweep_core | listings > screening_appeals > screening_jobs | 20261115203200_097f9087-016b-4872-b29a-9b88fe076acb.sql
ORDER edit_my_listing | listings > screening_appeals > screening_jobs | 20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql
ORDER expire_stale_listings | listings > screening_appeals > screening_jobs | 20261105080107_8108db2c-002f-4aa5-bb84-9aecfdef6562.sql
ORDER mark_sold | listings > screening_appeals > screening_jobs | 20261115203600_538bb297-4aee-455b-b147-34a6188e261d.sql
ORDER move_listing_photo | listings > screening_appeals > screening_jobs | 20261115203300_8ab7c960-9744-4017-a6e9-208155eccc58.sql
ORDER publish_listing | listings > screening_appeals > screening_jobs | 20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql
ORDER register_listing_photo | listings > screening_appeals > screening_jobs | 20261117040300_e79b19f6-6059-4f30-93e5-7040e78f536e.sql
ORDER remove_listing_photo | listings > screening_appeals > screening_jobs | 20261115203300_8ab7c960-9744-4017-a6e9-208155eccc58.sql
ORDER renew_listing | listings > screening_appeals > screening_jobs | 20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql
ORDER replace_listing_photo | listings > screening_appeals > screening_jobs | 20261019140533_709c3922-984d-4e4d-a62a-a89543f08e83.sql
ORDER resume_listing | listings > screening_appeals > screening_jobs | 20261115203700_3e9620aa-fd11-40d9-9b50-7f766c838db9.sql
ORDER screening_apply | listings > screening_appeals > screening_jobs | 20261208025100_6cca3e54-1443-49f9-a16a-91ac2a4b25a1.sql
ORDER screening_claim | screening_jobs(no wait) > screening_appeals(no wait) | 20261208025000_bc181d3a-0e4c-48ef-948c-9a902cfae127.sql
ORDER set_cover_photo | listings > screening_appeals > screening_jobs | 20261115203300_8ab7c960-9744-4017-a6e9-208155eccc58.sql
ORDER set_listing_level | listings > screening_appeals > screening_jobs | 20261115204000_5cf2054f-b6e7-4140-a187-6d0ec7a419dd.sql
ORDER set_listing_photos_soon | listings > screening_appeals > screening_jobs | 20261115203800_c57c863c-b032-4ed8-a6a6-fd3e6ebab4c7.sql
ORDER set_listing_pin | listings > screening_appeals > screening_jobs | 20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql
ORDER set_listing_reach | listings > screening_appeals > screening_jobs | 20261115204000_5cf2054f-b6e7-4140-a187-6d0ec7a419dd.sql
ORDER set_listing_reserved | listings > screening_appeals > screening_jobs | 20261115203600_538bb297-4aee-455b-b147-34a6188e261d.sql
ORDER submit_listing | listings > screening_appeals > screening_jobs | 20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql
ORDER transition_listing | listings > screening_appeals > screening_jobs | 20261118012600_f4b5a77e-d92d-434c-b464-faed97296c53.sql
ORDER transition_listing_core | listings > screening_appeals > screening_jobs | 20261207075530_acfe28c5-9dc6-4b92-9d02-7d9be5cb0626.sql
triggers: feed_index_on_listing_update=>feed_index_on_listing_update, listing_photos_approved_with_ad=>listing_photos_approved_with_ad, screening_entry=>screening_listing_entry, screening_appeal_left=>screening_appeal_left_close
```
Part D — every foreign key to `countries` or `markets` read from the migrations' last declarations with its delete action (the prototype `onDelete`; `HOLDS` is `NO ACTION` or `RESTRICT`): 28 keys, 27 hold, and the 27 are exactly the brief's 17 to `countries` and 10 to `markets`; the one that frees is `markets.country_code` (`ON DELETE CASCADE`). The difference from the brief's list: none. Every one of the 27 is placed by the brief's reading (settings and texts; a scratch ad and what names its home; identity tables `profiles`, `user_directory`, `alias_history` → allowlist lines): no table the reading does not place, no STOP.
```
HOLDS	countries	alias_history.home_country_code	NO ACTION	20261004011235_18556a32-8f3e-4da5-a645-e73223e74e13.sql
HOLDS	countries	contact_reveals.home_country_code	NO ACTION	20261003215007_b9aa66a4-fa1e-4ef5-910b-31bbfc65b211.sql
HOLDS	countries	legal_acceptances.home_country_code	NO ACTION	20261019063500_1bb93282-5a6f-4557-b00b-781967b410c6.sql
HOLDS	countries	legal_notices.home_country_code	NO ACTION	20261019063500_1bb93282-5a6f-4557-b00b-781967b410c6.sql
HOLDS	countries	legal_reviews.home_country_code	NO ACTION	20261021092329_96f2e2c2-39d5-4af6-9917-ee87ec00a472.sql
HOLDS	countries	listing_certifications.home_country_code	NO ACTION	20261019115742_844b64b2-424a-47fe-97d5-5523663fdba3.sql
HOLDS	countries	listing_reports.home_country_code	NO ACTION	20261017115807_1c740888-9a8e-4b2f-9784-56d9cc879c99.sql
HOLDS	countries	listing_revisions.home_country_code	NO ACTION	20260917000149_7145d6e9-e17e-4e5b-9e55-3bc347de8f6a.sql
HOLDS	countries	listings.home_country_code	NO ACTION	20260804174739_0ce87c13-1bf0-4cc8-8d61-8dd8212d961c.sql
HOLDS	countries	locations.country_code	NO ACTION	20260804150657_2590f763-40da-4c2e-b27b-0682d8c1bbbd.sql
frees	countries	markets.country_code	CASCADE	20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
HOLDS	countries	profiles.home_country_code	NO ACTION	20260730015333_87dbf472-b8ca-4e8d-b9d9-d48fd13278e8.sql
HOLDS	countries	protected_names.country_code	NO ACTION	20261004011235_18556a32-8f3e-4da5-a645-e73223e74e13.sql
HOLDS	countries	reveal_flags.home_country_code	NO ACTION	20261017103843_8a66e174-f584-454e-8bc7-8e51f8c97cf3.sql
HOLDS	countries	saved_listings.home_country_code	NO ACTION	20261017105713_a18879b5-2c1e-4878-bb89-2644c6675be4.sql
HOLDS	countries	seller_notices.home_country_code	NO ACTION	20261011085637_3c0e90be-87cd-4103-9264-d4fcdc2beb99.sql
HOLDS	countries	seller_places.home_country_code	NO ACTION	20261004144146_923dd4cb-91bb-43a1-9c0d-e4b418c23c23.sql
HOLDS	countries	user_directory.home_country_code	NO ACTION	20260730015333_87dbf472-b8ca-4e8d-b9d9-d48fd13278e8.sql
HOLDS	markets	category_country_exclusions.country_code	RESTRICT	20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
HOLDS	markets	country_root_order.country_code	RESTRICT	20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
HOLDS	markets	legal_documents.country_code	RESTRICT	20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
HOLDS	markets	level_overrides.country_code	RESTRICT	20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
HOLDS	markets	market_settings.country_code	RESTRICT	20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
HOLDS	markets	package_prices.country_code	RESTRICT	20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
HOLDS	markets	screening_appeals.home_country_code	RESTRICT	20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql
HOLDS	markets	screening_dials.country_code	RESTRICT	20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql
HOLDS	markets	screening_policy.country_code	RESTRICT	20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql
HOLDS	markets	user_roles.scope_country	RESTRICT	20260809010130_05add65c-4963-4df2-95bd-b1cc855820c0.sql
TOTAL keys to countries|markets: 28; holding: 27
HOLDING TABLES: alias_history, category_country_exclusions, contact_reveals, country_root_order, legal_acceptances, legal_documents, legal_notices, legal_reviews, level_overrides, listing_certifications, listing_reports, listing_revisions, listings, locations, market_settings, package_prices, profiles, protected_names, reveal_flags, saved_listings, screening_appeals, screening_dials, screening_policy, seller_notices, seller_places, user_directory, user_roles
```
Part E — the places that name an AI call's outcome word (`rg -n -F "unusableAnswer" src scripts e2e supabase/migrations`, 45 lines outside this stop's files): the log's check (`20261025005245_f5f6c8fb-4cf3-49f7-872f-43f50851aa9c.sql` :14), the staff reader's filter (`20261119031000_857229c6-49d4-404b-8d84-df0671d55333.sql` :167, plus two earlier declarations `20261029043847_…` :49 and `20261029044433_…` :49), the job's `last_failure` check (`20261203150000_…` :331) and `screening_record`'s `failed` list (`20261207075520_…` :72, `20261203150300_…` :76; the screening never logs a block as a failure, INC-1270, so not changed), the gateway (`src/server/ai/gateway.ts` :24, :39 to :44, :280 to :377), `src/features/admin-ai/ai-service.ts` :331 (the list the AI page's parse reads: Lovable's part D), the labels `admin.ai.log.outcome.unusableAnswer` in `src/i18n/locales/en-admin.ts` :118 and `am-admin.ts` :117 (the two labels for the new word are Lovable's part D), `src/features/admin-safety/overview-words.ts` :37 (the job's failure words), readers of the gateway's answer `src/server/jobs/name-check-catchup.ts` :128, `src/server/translation-pipeline.ts` :170 and `src/server/media/policy.ts` :150 (the answer's reason, not the log: unchanged), and their tests.

CENSUS-ITEM tests: `rg -n "my_listing_result|lockOrderOffenders|realRowHeads|destroyCountry|removeScreeningRowsOf|unusableAnswer|FIXED_PAGES|e2e-select|CF-BRIEF" e2e src scripts --glob "*.test.*" --glob "*.spec.ts"`, hits per file:
```
      3 e2e/admin-countries.spec.ts
      2 e2e/admin-locations.spec.ts
      2 e2e/admin-monetisation.spec.ts
      2 e2e/door-refusals.spec.ts
      3 e2e/legal-certify.spec.ts
      3 e2e/legal-doors.spec.ts
      2 e2e/my-listings-levels.spec.ts
      2 e2e/my-listings-promote.spec.ts
      9 e2e/screening-pipeline.spec.ts
      4 e2e/shell.spec.ts
     84 scripts/conformance/briefs.test.ts
      6 scripts/conformance/lanes.test.ts
      6 scripts/conformance/migration-guards.test.ts
      4 scripts/conformance/repeat-lane.test.ts
     17 scripts/conformance/wired.test.ts
      3 scripts/e2e-select.test.ts
     10 src/features/my-listings/appeal-box.test.tsx
      2 src/features/my-listings/listing-result.test.ts
      1 src/routes/api/public/jobs.test.ts
      2 src/routes/api/translate.route.test.ts
     10 src/server/ai/gateway.test.ts
      1 src/server/jobs/name-check-catchup.test.ts
      1 src/server/media/policy.test.ts
      1 src/server/screening/judge-tasks.test.ts
      1 src/server/screening/worker.test.ts
      1 src/server/translation-test-step.test.ts
```
The ones this task touches: `e2e/screening-pipeline.spec.ts` (SRA-1; its `removeScreeningRowsOf` call at :1597), `src/features/my-listings/listing-result.test.ts` and `appeal-box.test.tsx` (read the result's `appeal` by `level` and `state`; unchanged), `scripts/conformance/migration-guards.test.ts` (MGR-9 to MGR-21 stay; MGR-22 to MGR-26 join), `src/server/ai/gateway.test.ts` (AIG-45 to AIG-48), `scripts/conformance/wired.test.ts` (names each guard's caller), `scripts/conformance/briefs.test.ts` (CF-BRIEF-29), `scripts/e2e-select.test.ts` (Part F's globs). `e2e/admin-countries.spec.ts`, `admin-locations.spec.ts`, `admin-monetisation.spec.ts`, `door-refusals.spec.ts`, `legal-certify.spec.ts`, `legal-doors.spec.ts`, `my-listings-levels.spec.ts`, `my-listings-promote.spec.ts` and `shell.spec.ts` call `destroyCountry` or `scratchMarket`: they take the one remover through `destroyCountry`, unchanged in their own text, and are in the OWED RUN.

CENSUS-ITEM lists: the door manifest (`scripts/doors/manifest.txt` :66 `admin_list_ai_calls(…)` staff-reader `services:view` badValue, :234 `my_listing_result(uuid)` signed-in-reader, codes `badValue,notSignedIn,notYourListing,unknownDial`; `screening_apply` and `screening_claim` are service-role doors and have their lines; none of the four redeclarations changes a cell: signature, kind, grants, permission and codes are the same, so no manifest line changes); the public-surface allowlist (`scripts/public-surface-allowlist.txt` :143 and :272, grants unchanged); the conformance wiring: `scripts/conformance/wired.test.ts` :246 to :263 names the migration guards' reader and :365 to :371 names `e2e-scratch-removal.test.ts` (the new census `scratch-market-removal.test.ts` gets its own line there, with the guard's caller); the allowlist census (`scripts/conformance/kit.ts`'s grammar: the new `scratch-market-removal-allowlist.txt` joins it); the GO checker's law list from `CF-BRIEF-3` at `scripts/brief/go-laws.ts` :1227 to :1238 (CF-BRIEF-29 joins; the last name there today is `CF-BRIEF-24` by the listing the census read, its list to be re-read before the law is written); the test ids: `rg -n "SRA-1\b|MGR-2[2-6]\b|SMR-[1-4]\b|FB-14\b" src e2e scripts` answers no line at `a3510dc29` (and none on this tree).

CENSUS-ITEM old-file-readers: readers of the appeal object's `level` and `state` by key: `src/features/my-listings/listing-result.ts` (:103, by key, not strict), its two tests, `e2e/screening-pipeline.spec.ts` :978 and :1320 — none refuses a new key. Readers of `unusableAnswer`: above. Readers of `removeScreeningRowsOf` by name: above (three callers, one definition).

CENSUS-ITEM second-readers: importers of `e2e/helpers/scratch-market-rows.ts` and of `e2e/helpers/countries.ts` (`rg -l` over `e2e/`, 17 files): `e2e/admin-countries.spec.ts`, `admin-locations.spec.ts`, `admin-monetisation.spec.ts`, `door-refusals.spec.ts`, `feed-bench-path.spec.ts`, `global-setup.ts`, `helpers/countries.ts`, `helpers/locations.ts`, `helpers/scratch-market-rows.ts`, `helpers/screening-moves.ts`, `helpers/screening-paths.ts`, `legal-certify.spec.ts`, `legal-doors.spec.ts`, `my-listings-levels.spec.ts`, `my-listings-promote.spec.ts`, `screening-pipeline.spec.ts`, `shell.spec.ts`; importers of `src/features/admin-ai/ai-service.ts` (`rg -l` over `src/`, 14 files): `ai-calls-states.test.tsx`, `ai-calls.tsx`, `ai-editor.tsx`, `ai-feature-form.test.tsx`, `ai-feature-form.tsx`, `ai-page-states.test.tsx`, `ai-page.test.tsx`, `ai-page.tsx`, `ai-service.test.ts`, `ai-spend-days-states.test.tsx`, `ai-spend-days.test.tsx`, `ai-spend-days.tsx`, `use-ai-calls.ts`, `use-ai-features.ts` (all under `src/features/admin-ai/`; none of this task's files is edited there).

CENSUS-ITEM chunk-graph: no file of this task is read by a page: the migrations, the e2e helpers, the scripts, the server modules (`src/server/ai/gateway.ts`, the sitemap's module) are on no page's first download. I did not run a build in this chat (no source file changed in it: four migrations and records); the chunk list from a lock-exact build is taken in the second chat at the gate, where the first source file changes.

CENSUS-ITEM environments: the four files apply on a fresh local stack (db:proof, above, cold, both the plain and the production-shaped pass) and are built into CI's temporary backends by the pull request's own run. ethio-staging and ethio-prod: I cannot read either (rule 50); the brief states both hold the first task's ten files after #180's production apply, so the four pre-checks (the previous mark `20261207130000` for file 1; each later file the one before it; the live md5s) hold as read by the supervisor on 7 Dec. The log's check name on both databases: the supervisor's read (above).

CENSUS-ITEM mechanisms: the lock-order rule `lockOrderOffenders` (`scripts/conformance/migration-guards.ts` :195, text-only over listings and appeals) and its last-declaration reader `lastDeclarations` / `declarationsOf` (`scripts/conformance/migration-reader.ts`); the triggers: `replayDdl`'s trigger statement reading (`scripts/conformance/schema-state.ts` :111, each `CREATE TRIGGER … EXECUTE FUNCTION public.<fn>`, kept in `state.triggers` with its `fn`) — the second chat reads the same from the migrations' text; the real-row lint `realRowHeads` (:223, `REAL_ROW_TABLE` at :49) and the park rule (`parkHeads`, `PARK_MARK`, `NEW_RULE_FLOOR = 20261204060000`); the removers: `destroyCountry` (`e2e/helpers/countries.ts` :283) and the reaper (`e2e/global-setup.ts` :851) with `removeScreeningRowsOf`, and the Feed bench's `deleteMarketRows` (`scripts/feed-bench-market.ts` :172) then `deletePlacesAndCountries` (:182) via `removeBench` (`scripts/feed-bench.ts` :345); their guards: `scripts/conformance/e2e-scratch-removal.test.ts` (a different concern: a removal in a test's `finally`), `schemaState` (`scripts/conformance/schema-state.ts` :447, `Key` :17, `dynamicKeys` :456); the gateway's log write `outcomeWord` (`src/server/ai/gateway.ts` :39 to :44) and the writer `src/server/ai/audit.ts` :25; the sitemap's and the selector's lists and the GO checker's laws (`scripts/brief/go-laws.ts`) — read in the second chat before Parts F and G.

CENSUS-ITEM first-download: not measured in this chat (no build; see chunk-graph). No page's first download is expected to change by this stop's files, which no page reads; the table "before and after" is taken in the second chat from a lock-exact build on the base and on the final tree.

CENSUS-ITEM premises: above, under "Premises and corrections".

CENSUS-ITEM callee-codes: the redeclared apply and claim answer the same refusals as the live ones. Apply: `badValue:stage`, `noVerdict:apply`, `staleJob` (the last at one more place, no new word). Claim: `badValue` on `aim`, `limit`, `rulesVersion`. The apply's callees (`transition_listing_core`, `screening_appeal_close_core`) are untouched. `appeal_to_person`'s refusals as SRA-1 meets them: `notYourListing` (a stranger, or an unknown ad), the ask check's codes (`screening_ask_check`) and the dial's (`unknownDial`, the `appeal` dial), unchanged.

CENSUS-ITEM whole-app-calls: the tests that enumerate functions, grants, doors, constraints, routes, removers or laws, and what each reads of this stop's files: the door judge and the manifest check (`scripts/check-doors`, static) — the four redeclarations keep signature, flags and grants, so no cell moves (db:proof's acceptance check read 142 write doors: OK); the public-surface guard (`check-migrations.sh`: grants restated, no new browser grant); the migration guards' own tree reading (MGR-17 reads the tree's last declarations: the claim and the apply now take the ad before the appeal and job, the rule's current text-only reading is not widened by these files — the new proofs' statements, none of which locks the ad first in a way the rule reads, pass it, as `check-migrations.sh` showed); the born-closed, definer, self-marking, real-row, spanning-literal, raw-md5 and random-text guards (`check-migrations.sh`, all OK above); the conformance wiring `wired.test.ts` (the second chat's new census joins it); the GO checker's tests (`scripts/conformance/briefs.test.ts`; CF-BRIEF-29 in the second chat); `scripts/conformance/e2e-scratch-removal.test.ts` (unchanged); the generated door-codes (`src/lib/door-codes.generated.ts` :222 and :733: codes unchanged by these files) and `src/integrations/supabase/types.ts` (the supervisor's types patch).

CENSUS-ITEM findings: (1) `e2e/screening-pipeline.spec.ts` :1597 calls `removeScreeningRowsOf` directly (a third caller), above. (2) The Feed bench removes its own market without any screening-row step (`scripts/feed-bench-market.ts` :172 to :182): Part D covers it. (3) `screening_claim` and `screening_apply` appear in `src/server/jobs/screening-run.ts` :41 to :43 as `admin.rpc` calls: a lock wait that Postgres broke by aborting one transaction would have surfaced there as an RPC error; with the order held it cannot. (4) Three older declarations of `admin_list_ai_calls`' outcome list (`20261029043847_…` :49, `20261029044433_…` :49 as `RAISE EXCEPTION 'badValue:outcome'`; the last, `20261119031000_…` :167, as the door) are superseded; no other reader of the outcome list exists in SQL.

CENSUS-ITEM gate-reach: no model is called in this stop. Every path that writes an ad's status or an appeal's state in the four files is the first task's, unchanged apart from the order of the locks: the apply through `transition_listing_core` and `screening_appeal_close_core`, the claim through `screening_appeal_close_core`; the seller's result and the staff reader are reads; the log's check writes no row.

CENSUS-ITEM user-cases: the seller's result carries `appeal.appeal_id` (no control changes; Lovable's later **Ask a person** reads it); the AI page's log can show a block as its own word once the gateway logs it (Lovable's two labels); a seller who edits an ad while the worker applies its verdict is no longer in a lock circle with it (the apply takes the ad before the job and the appeal); a scratch market's removal leaves no row (Part D, second chat).

CENSUS-ITEM permission-owner: no new door and no new permission: `my_listing_result` the owner's read (`auth.uid()` behind `door_context`), `admin_list_ai_calls` `services:view` (`profiles:view` for the identity columns, as before), the worker's doors the service role's.

CENSUS-ITEM queued: `rg "stage2-b4|INC-1520|INC-1521|INC-1522|INC-1475|INC-1477|why-refused|seeded-gates" docs/governance/briefs docs/governance/reports docs/features roadmap.md` — answered in the second chat with the final report (this stop built migrations only: INC-1520, INC-1521 (the order), INC-1477 (the check and the filter) have their database half here; the rest of each item and INC-1522, INC-1475, `/why-refused` and `seeded-gates` are built in the second chat).

CENSUS-ITEM seeded-gates: SRA-1's gates as the brief's line SEEDED GATES states them, confirmed against the proofs of file 4 (a refused scratch ad whose first appeal the second AI upheld, in a scratch market, seller-owned; the ask round trip through `appeal_to_person` with the result's id; a second seller refused `notYourListing`); no correction from the seeds at `a3510dc29` except that file 4's proof builds the upheld answer through `screening_appeal_close_core`, while the browser test uses the helpers' `plantUpheldAnswer`.

The supervisor reads each file, applies them on ethio-staging (or names the operator's paste, DEC-384), reads back, delivers the client-types patch and answers `continue`.
