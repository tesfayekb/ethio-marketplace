MIGRATION — cursor-c1 part A to C: the seven migration files (STEP 2), with the STEP 1 census
DONE: STEP 0, STEP 1 (the census, below), STEP 2 (seven migration files, with their door manifest, door codes, allowlist and register lines), STEP 3 (this report)
LEFT: STEPS 4 to 7 — the types patch, the worker and the claim's parser (SCT-1 to SCT-4), the e2e helpers, the two routes (SST-8, SST-11, TLR-3, TLR-7), the staff edit's words map and the held-words key (copied by script from `c1-held-words.json`), HWM-1 and HWM-2, `screening_secret` into the real-row lint's `REAL_ROW_TABLE`, the document's paragraphs, the checks, the self-review, the report
CI: the first six lines of ci-status.md for the base `a92067b2c` (the last COMPLETED run, read from `origin/ci-evidence`):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `a92067b2c5282188bbc9a90a76d6a52092f4843b` (short `a92067b`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-09T02:26:45Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48211638517
```

(The lanes were skipped there: the code tree was proven by run 48200739761. `e2e-last-failure.md`, `guards-last-failure.md` and `local-backend-proof.md` were not read in this chat; named, not claimed.)

FILES: `git diff --name-only a92067b2c` at this stop (before this report):

```
docs/governance/briefs/cursor-c1.md
roadmap.md
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
src/lib/door-codes.generated.ts
supabase/migrations/20261209050100_c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51.sql
supabase/migrations/20261209050200_c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62.sql
supabase/migrations/20261209050300_c1a10003-7f50-4d3c-9e99-2c3d4e5f6073.sql
supabase/migrations/20261209050400_c1a10004-8061-4e4d-8faa-3d4e5f607184.sql
supabase/migrations/20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql
supabase/migrations/20261209050600_c1a10006-a283-405f-81cc-5f60718293a6.sql
supabase/migrations/20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql
```

STEP 0: `origin/dev` is `a92067b2c` (the brief's base; no drift at this stop). The brief was saved by scripted copy, `sha256sum` `48be0636add99d0adb0534182261cca8201c7f7183c702e5ba66efdd9b2227f7`, equal to the carrier's; line 3 of `roadmap.md` names it.

## Two corrections to the brief that the supervisor should read first

1. SEVEN files, not six. The census found a hold writer the brief's list does not name: `transition_listing_core(uuid, text)` (newest body, premise md5 `e3f2f824…`) writes `status = 'held'` for every hold of the service role without writing the severe mark. File 7 redeclares it whole; the generic branch now writes `screening = coalesce(screening, '{}') || {severe: <the caller is the service role>}` when the new status is `held`, and leaves `screening` alone for any other status. This is the HWM-1 census's input (every hold writer writes the mark).
2. `pinnedCode` is NOT a new door code. The meaning door refuses an emptied pinned text as `badValue:refuses` (an existing code and class); the floor function raises the plain `pinnedCode` as it did before for the other pinned changes, and the meaning door catches the one new case before the floor. The manifest therefore gains only `postingHeld`.

## Findings that change what STEP 4 must do (all in the migrations already)

- `bun run typecheck` is RED on this tree, by design, with three errors: `src/features/admin-listings/listing-refusals.ts`, `photo-remove.ts` and `undo-edit.ts` each hold an exhaustive map over the door's codes, and `postingHeld` (generated into `src/lib/door-codes.generated.ts`, in this stop's commits as the brief asks) has no words in any of them. STEP 4's words map and its key close all three. Named limit: nothing else on the tree was typechecked green after the generated file changed.
- `screening_secret` joins `REAL_ROW_TABLE` in STEP 4 (not before: no migration of this task reads a real row of it; file 2's proof parks the real table under a scratch name inside its rollback and reads only its own scratch table).
- The record and apply doors are DROPPED and created (a new argument): the staging apply is the operator's paste (DEC-384). The e2e helpers (`e2e/helpers/screening-moves.ts`, `screening-judge.ts`) and the worker call the old signatures until STEP 4.
- `severe_since` backfill touches `updated_at` of the severe policy rows (the existing trigger sets it).
- The three readers' step-up is in a `BEGIN … EXCEPTION WHEN SQLSTATE 'P0009'` block that answers the viewer's shape; `admin_screening_readings` gets it too (the brief names the dials and the log).
- The three `chain-asks-further` allowlist lines (`admin_screening_dials`, `_log`, `_readings`, until 2027-05-31) and the register line for `screening_secret` are the door check's own demands for what the readers now do.
- Proofs use scratch markets `XZ`, `XY`, `XW` and a scratch language code (`zq…`), recorded as K4's proof exception in each file's header.

## STEP 1 — THE CENSUS

CENSUS-ITEM consumers: the brief's command, run on this tree after the seven files (`rg -n "screening_claim|screening_record|screening_apply|my_listing_result|admin_screening_dials|admin_screening_log|admin_screening_readings|admin_set_screening_meaning|admin_edit_listing|admin_upsert_language|admin_upsert_country" src e2e scripts`, generated door files excluded). Its full output is in the scratch directory (`consumers-counts.txt` holds the per-file counts); grouped here, each group marked:
- the three service doors: `src/server/jobs/screening-run.ts:41-43` (the run's `admin.rpc` for claim, record, apply) — uses, and the one place the arguments are built; `src/server/screening/doors.ts:21-30,69-79` (the typed door wrappers; `record` sends `p_job`, `p_fingerprint`, the answer; `apply` sends `p_job`) — uses, and both gain `p_claim` in STEP 4; `src/server/screening/worker-types.ts:33`, `src/server/screening/worker.ts:25,38` (reads `staleJob`) — uses; `src/server/jobs/screening-run.test.ts` — tests; `e2e/helpers/screening-moves.ts:159,190,277` and `e2e/helpers/screening-judge.ts:79-81` (claim, record, apply by name) — uses (they call the old signatures; STEP 4); `e2e/screening-pipeline.spec.ts:74-79,1933-1938` (the refusal table of the three doors by name, and a claim) — uses; `scripts/conformance/screening-worker.test.ts:25,117-119` (the census of who may name the doors) — uses; `src/integrations/supabase/types.ts` (platform types, patched by STEP 4's `git apply`). Bypasses: none found (no other file names the three doors).
- the readers: `src/features/admin-safety/safety-service.ts:109-113,287-292,655,709-710,776,802,854` (dials, log, readings, meaning) — uses, through `rpc`; their tests `safety-service.test.ts`, `dials-page-states.test.tsx`, `dials-private.test.tsx`, `log-page-states.test.tsx`, `readings-page-states.test.tsx`, `sections.test.ts`, `rail-items.test.ts`, `nav-layer.test.ts` — uses (mocked doors); `src/features/admin/sections.ts:127,136,146`, `safety-tabs.tsx:23-35` — uses (door names only); `src/features/admin-safety/policy-page.tsx:62` — uses; `e2e/admin-services.spec.ts:979,1320-1322,1626,1663`, `e2e/screening-readings.spec.ts:56,255-283,352-449`, `e2e/screening-pipeline.spec.ts:424-498,691,727,980-1362` — uses (the browser specs the tests item reads); `src/features/my-listings/*` reads `my_listing_result`'s answer (`listing-result.ts`, `my-listing.ts`) — uses.
- the edit door and the upserts: `src/features/admin-listings/use-admin-listing.ts:233`, `edit-listing.ts`, `photo-remove.ts`, `listing-refusals.ts:66-76`, `undo-edit.ts`, `listing-page.tsx:141`, `src/features/admin-screening/screening-page.tsx:156` — uses; `src/features/admin/translations/translations-service.ts:314-322,494` and `src/features/admin-countries/countries-service.ts:82`, `country-refusals.ts:42` — uses; `e2e/admin-listings.spec.ts`, `e2e/my-listings-doors.spec.ts:651`, `e2e/admin-screening.spec.ts:176` — uses; `src/routes/admin.listings_.$listingId_.edit.tsx:73` (`acts`) — uses.
- lists naming the doors: `scripts/public-surface-allowlist.txt` (lines 54, 57, 140, 142, 261, 264, 272, 284, 286), `scripts/acceptance-doors-allowlist.txt:26,78`, `scripts/doors/check-doors.test.ts:1428-1429`, `scripts/conformance/user-facing-manifest.txt:460` — lists (no line changes: no door is added, the dropped and created pair keeps its public-surface lines, restated in file 4).

CENSUS-ITEM definition: every function whose newest body moves a listing to `held` — `listings.status` is written only inside `transition_listing_core` (the state machine; `scripts/check-listing-writes.sh` is the guard), and every hold reaches it through `transition_listing`, `screening_apply` (service role; its newest body is the one file 4 recreates), and the staff doors that call the core. The core's newest body is the one file 7 redeclares; it was the only writer of the mark missing a branch (the finding above). Every function that reads `pass = 'person'` or reuses a decided verdict: `screening_claim` (newest: file 3's premise `34b0ce73…`; file 3 redeclares it) and `screening_apply` (file 4); the migrations that mention the person pass or `lease_until` at an older declaration are superseded by those two newest ones (`20261205050000_0bcd5b11…`, `20261207075510_da8c1e6d…`, `20261207075610_e6d73de0…` among them; the full `rg -l` list is in the scratch directory). Every reader of `lease_until`: `screening_claim` (sets it), `screening_record` and `screening_apply` (file 4 reads it for the lapsed-lease refusal), the job lease functions (untouched).

CENSUS-ITEM tests: the tests that assert the answers this task changes, by key, each with what it reads after this task: `e2e/screening-pipeline.spec.ts` (:980-1362 the seller's codes — after: one `{code:'severe',kind:'severe',box:null}` entry for a severe reason; :424-498, :691, :727 the dials' and log's numbers — after: a holder with a fresh factor reads them, a stale one reads the viewer's shape; :74-79 the doors' refusal table and :1933-1938 — after: `record`/`apply` take `p_claim`); `e2e/screening-readings.spec.ts:56` (the readings' keys — after: plus `marked_by_name`); `e2e/screening-readings.spec.ts:352-449` (the meaning door — after: an emptied pinned text refuses `badValue:refuses`); `e2e/admin-listings.spec.ts` edit specs and `e2e/my-listings-doors.spec.ts:651` (the staff edit — after: a held ad answers `postingHeld`); `e2e/admin-services.spec.ts:979,1320-1322,1626-1663` (readings, dials, log readers — after: the step-up read side); `src/server/jobs/screening-run.test.ts`, `src/server/screening/worker.test.ts`, `scripts/conformance/screening-worker.test.ts` (the worker's record and apply arguments — STEP 4's SCT-1 to SCT-4); the unit tests of the safety service (`safety-service.test.ts`) read the readings' shape (the key is read by name; it gains `marked_by_name`, not exact-listed there). SST-8 (the publish route) and TLR-3 (the translation test route) are STEP 4 tests: their routes are not in this chat.

CENSUS-ITEM lists: `scripts/doors/manifest.txt` — `postingHeld` joins `admin_edit_listing(uuid,jsonb,text,text)` (line 39) and `admin_undo_listing_edit(uuid,timestamp with time zone,text)` (line 176), the two doors that run the edit core; `src/lib/door-codes.generated.ts` regenerated by `bun scripts/doors/door-types.ts` (two union members gain `| "postingHeld"`); `scripts/doors/check-doors-allowlist.txt` (three lines, above); `scripts/doors/permission-register.txt` (`screening_secret | none | …`); `scripts/public-surface-allowlist.txt` — the new table joins none (born closed; no browser grant), the dropped and created doors keep their lines; `scripts/conformance/migration-guards.ts:57` `REAL_ROW_TABLE` — `screening_secret` joins it in STEP 4; the security lints' baseline `scripts/security-lints-baseline.json:10` (`translation_ai_mark_writers: 0`) — unchanged by this task (the lint now counts bodies naming the note column; the live count on both databases is read at the staging apply, the proof shows 0 → 1 for a scratch body only).

CENSUS-ITEM old-file-readers: not applicable — no message or sentence is folded to a code and no file moves.

CENSUS-ITEM second-readers: `rg -n "claimShape|ClaimAnswer|WorkerDoors" src e2e` — hits: `src/server/screening/claim-shape.ts:50` (`ClaimAnswer`), `:147` (`parseClaim`), `src/server/screening/worker-types.ts:2,33` (the door types); `WorkerDoors` and `claimShape` have no other hit. The claim's answer gains `claim` on each job: `parseClaim` (STEP 4) reads it, and nothing else reads the answer's keys.

CENSUS-ITEM chunk-graph: not applicable — no client module moves; the one client change is a words map and a key.

CENSUS-ITEM environments: no new secret and no new setting; the salt lives in the database only (`screening_secret`, made by file 1 with `extensions.gen_random_bytes(32)`, read only by `screening_policy_version`).

CENSUS-ITEM mechanisms: `require_step_up_if_needed` raises SQLSTATE `P0009`; its existing callers either let it propagate to the door shell or, as the three readers now do, catch it and answer as a viewer; `door_context` / `door_refuse` (SQLSTATE `P0D01`, message `code[:detail]`) / `door_refused` give the refusal envelope `{ok:false, message}`; `doorCall` gives a succeeded answer by the door's own body (the shell adds no key). The audit reader's join for an actor's name is `LEFT JOIN public.profiles … ON user_id` reading `display_name` (file 5's `marked_by_name` uses it). The floor trigger's refusal code for a pinned row is the plain `pinnedCode` (the meaning door answers the emptied-text case as `badValue:refuses`, finding 2).

CENSUS-ITEM first-download: the staff edit's family map gains one line (STEP 4); no page's chunk grows by this stop (no `src/` file other than the generated door codes changed, and that one is a type). `scripts/route-budgets.mjs` is not touched here; STEP 4 names any ceiling chunk by chunk.

CENSUS-ITEM premises: (1) the md5 of every redeclared body's live text is pre-checked in its file against the brief's value: `screening_claim` 34b0ce73…, `screening_record` b8d03555…, `screening_apply` 0ce84886…, `my_listing_result` 636ad836…, `admin_screening_dials` 2a166193…, `admin_screening_log` 2069d590…, `admin_screening_readings` e3708981…, `screening_policy_version` a8fdbb92…, `screening_policy_floor` 5b29dc4b…, `admin_set_screening_meaning` 1d9314f8…, `admin_edit_listing_core` e374b8bb…, `admin_upsert_language` e533427c…, `admin_upsert_country` f5484646…, `security_lints` 4786ac7a…, and (new, file 7) `transition_listing_core` e3f2f824…; the proofs executed on the local stack's own base (the migrations at `a92067b2c`), where each pre-check passed. (2) the newest mark is `20261208160300` — file 1's pre-check requires it. (3) neither database holds a word, a fit or a person's verdict: not re-read in this chat (no database is read here); the apply's own checks stand on it (file 2's digest raises only when words exist).

The RED-FIRST and CONTROL lines, shown on the BASE: one uncommitted scratch migration, run by `bun run db:proof --fresh` on the tree with all seven files moved out, then removed and the files written back from `HEAD` (`git status` clean after; the harness and its log are in the scratch directory, `build_base.py`, `redbase.py`, `redbase.log`). It raised one message with each item's observation:

- RED-FIRST INC-1542: base `screening_record` answered `ok=true` and wrote its verdict after the job's lease had been set past — red.
- RED-FIRST INC-1543: base stored a fit holding a key other than `category` — red (the stored fit carried both keys).
- RED-FIRST INC-1547: base `screening_claim` answered stage `apply` for a person's earlier pass after a scratch severe row of the market was made active — red.
- RED-FIRST INC-1539: base `my_listing_result` answered the scratch severe code by its own name in the seller's codes — red.
- RED-FIRST INC-1540: base `admin_screening_dials` answered the sealed number to a holder whose second factor was thirty minutes old — red.
- CONTROL INC-1529: base readings keys were `applied_at, at, codes, country, decision, listing_id, mark, marked_at, marked_by, pass, reason, risk, title, verdict_id` — no `marked_by_name`; file 5's proof shows it present for a scratch marker.
- RED-FIRST INC-1538: base digest equalled the one a script computes from the policy rows and the words alone — red (file 2's proof shows the new digest differs from it and equals the salted computation).
- RED-FIRST INC-1541: base meaning door emptied a scratch pinned row's text (`ok=true`, `refuses` after: empty) — red.
- RED-FIRST INC-1545: base edit core edited a scratch held ad (`answered`, title changed) — red.
- CONTROL INC-1549: base upsert left no advisory lock in `pg_locks` for the language's key (`locked=false`); file 6's proof reads it present (and before the existence read).
- RED-FIRST INC-1550: base lint counted 0 for a scratch body naming the note column — red.
- Not on the base here: INC-1551 (HWM-2's census file is absent on the base; a STEP 4 test), INC-1537 (SST-11, the route; STEP 4), INC-1548 (TLR-7, the route; STEP 4).

Each file's own proof was also shown red on its own: the harness `red.py N` moved the committed file out and ran an uncommitted file asserting the new behaviour on the base — file 1 (new column missing), 2 (function flags differ), 3 (the claim's body is not the declared one), 4 (an old signature stands), 5 (the seller's codes name a severe code), 6 (lock not before the read; plus per section: raw `pinnedCode` leak, held ad edited, language made with no lock, lint counts nothing), 7 (a hand hold leaves `severe:true`).

CENSUS-ITEM callee-codes: the dropped and created doors answer `staleJob` (a job not claimed, a wrong or missing token, a lapsed lease — the code both doors already answered), `badValue:fingerprint`, `badValue:fit` (a fit outside the closed shape), `badValue:answer` and the existing refusals; the worker reads `staleJob` as "changed under the run" (`worker.ts:25,38`: it drops the job, no retry loop) and any other code as a failure of the job. The claim answers `badValue:limit|rulesVersion|aim` as before, and each job carries `claim` (a uuid) — a worker that ignores it records nothing (a missing token is `staleJob`). The edit core answers `postingHeld` for a held ad, after `listingRemoved` and before `ownListing`, through `admin_edit_listing` and `admin_undo_listing_edit`; today no screen has words for it (the three typecheck errors); the held-words key supplies them in STEP 4. The meaning door's new refusal is `badValue:refuses`, which the screen already shows as a field error. The readers' new answer for a stale factor is the viewer's shape, not an error, so no screen needs a branch.

CENSUS-ITEM whole-app-calls: not applicable — no shared client hook or helper gains a side effect.

CENSUS-ITEM findings: (1) the seventh file (above); (2) `src/features/admin-listings/listing-refusals.ts`, `photo-remove.ts`, `undo-edit.ts` carry exhaustive code maps that fail to compile on a new door code — expected, listed as STEP 4's; (3) `e2e/helpers/screening-moves.ts:190` and `screening-judge.ts:80` call `screening_record` without a claim and will be refused after the apply (STEP 4); (4) nothing else major outside the task found.

CENSUS-ITEM gate-reach: the specs and helpers that sign a staff account in and read the dials' or the log's numbers — `e2e/screening-pipeline.spec.ts:450,492,691,727` (`holder.staff` / `who.staff`), `e2e/admin-services.spec.ts:1320-1322` (a viewer reader and a holder reader) and `:1626-1663` (the log through a page), `e2e/screening-readings.spec.ts:56,255-283`. Their second factor at that moment was not read per spec in this chat: the census names the specs; STEP 4 reads each one's factor at the call and, where a spec reads a number without a fresh one, steps it up through the existing helper first.

CENSUS-ITEM seeded-gates: the line `SEEDED GATES:` holds; no test is added in this stop; a test STEP 4 adds that asserts an outcome names its switch and its seed.

CENSUS-ITEM user-cases: the staff edit of a held ad (refused with its words, at 360, 768 and 1280): test id NONE yet — STEP 4's key and test close it; the seller's refused ad with a severe reason (the general sentence, already drawn): covered by `e2e/screening-pipeline.spec.ts:980-1362` after the answer change; every other case of this task is server-only.

CENSUS-ITEM permission-owner: no door is added; `screening:dials` keeps its owner and its step-up; the two upserts keep theirs (the lock is inside the existing body, after the door shell's gate).

CENSUS-ITEM queued: INC-1529's door key — landed in file 5 (`marked_by_name`); INC-1544 and INC-1546 are NOT here, as the brief says.

## The migrations

Marks: the UTC commit hour at the commit (05:xx) rounded up to 06:00, plus one hour (07:00), then +100 per further part; all above the ledger's newest `20261208160300`, chained: file 1's pre-check reads the ledger's newest mark, each later file's reads the previous file's. Stamps `20261209050100` to `20261209050700` (file-name order is mark order). Every proof is one `DO $proof$` block with its scratch rows (`XZ`, `XY`, `XW`, `e2e-mig-` / `e2e_mig_` keys, random text from `gen_random_uuid()`), a sentinel rollback and a no-scratch-row check after it. Every redeclared body is written out whole, its live md5 pre-checked and its new md5 checked in the file, both `replace(…, chr(13), '')`-stripped.

### File 1 — `20261209050100_c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51.sql`
- sha256: `c30ad681cff104040264058ecb6a302323c53e01eaa892d72949b11b3d4a69c4`
- mark: `20261209070000`
- objects: `screening_jobs.claim_token` and its clear trigger (a backstop: a job leaving `claimed` loses its token); `screening_policy.severe_since` with its trigger (set when a severe row becomes active) and backfill; table `screening_secret` (singleton, 32-octet secret, RLS on with four deny policies, service role only, seeded once with `extensions.gen_random_bytes(32)`); `screening_fit_ok(jsonb)` and the CHECK `screening_verdicts_fit_shape`.
- proofs: (a) the objects (columns, grants, flags, the table closed to the browser roles, both secret CHECKs probed by a `check_violation`); (b) `severe_since` on scratch rows of the scratch market (a row made inactive with an old value written, then active again: the old value gives way to now()); (c) the token's backstop on a scratch ad's job; (d) the fit: the closed shape accepted, each outside shape refused `23514`.
- `apply c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51 → expect mark 20261209070000`

### File 2 — `20261209050200_c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62.sql`
- sha256: `3ae0bdf1a89548e5b8862aa7a062373fa8f332593e7504ef39f8c308ff078e8b`
- mark: `20261209070100`
- objects: `screening_policy_floor()` whole (premise `5b29dc4b82d2507889c1c5f1f7bd5540`; a pinned row whose text is emptied is refused); `screening_policy_version(text)` whole (premise `a8fdbb926b232d7cf191965a7d57e946`; the words part is hashed with the secret, so the digest no longer equals the plain computation; it raises `screeningSecretMissing` only when a word exists and the secret does not).
- proofs: (a) objects, flags and md5; (b) the floor: thirteen statements, each read as the floor answers them; (c) the digest: a market with no active word keeps the old digest exactly; a word typed moves it and differs from the unsalted computation; another secret gives another digest; two words are joined in byte order; a retired word leaves; the secret removed fails closed only for a market with a word. The real-word premise is checked (no real word active) by reading nothing of its text.
- `apply c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62 → expect mark 20261209070100`

### File 3 — `20261209050300_c1a10003-7f50-4d3c-9e99-2c3d4e5f6073.sql`
- sha256: `b764aabae637f5c002bea8dbc2be7172a10e646ec5b87dfb96ca1ce08f3bc268`
- mark: `20261209070200`
- objects: `screening_claim(integer, text, uuid, uuid)` whole (premise `34b0ce73eabba02e5817f4534c30568a`): the claim writes a fresh `claim_token` and answers it as `claim` on each job; a person's pass is reused only while no severe rule of its market was made active after it (`severe_since`).
- proofs: (a) the object; (b) the refusals, each leaving the job as it was; (c) the token (fresh per claim, kept in the answer, written to the row); (d) the reuse on a third scratch ad: a person's decision stands while no severe row of its market is made active after it; an inactive severe row, or one of another market, changes nothing; a severe row for every market made active after the decision ends the reuse; retired again, the decision stands; a decision made after the severe row stands.
- `apply c1a10003-7f50-4d3c-9e99-2c3d4e5f6073 → expect mark 20261209070200`

### File 4 — `20261209050400_c1a10004-8061-4e4d-8faa-3d4e5f607184.sql`
- sha256: `d596baca71ce03c9ff2643b78ea9f74b5db011d1f4d252a1b862134a277523c3`
- mark: `20261209070300`
- objects: `screening_record(uuid, text, text, jsonb, uuid)` and `screening_apply(uuid, uuid)` — each old signature dropped and the new one created whole (premises `b8d03555c9bd8f8d95ee2d066c212a5b`, `0ce8488601ba014c78128b2727028222`), grants and revokes restated: a missing, wrong or superseded token, or a lapsed lease, answers `staleJob`; a NULL `p_claim` is refused; a fit outside the closed shape answers `badValue:fit`; the token is cleared at every release.
- proofs: (a) objects, signatures, flags, grants; (b) the record door (a non-object answer refused before the job is read; every stale refusal past the shape check; the lease past with the right token; a second claim of the same job, the first token refused and the second accepted; the fit refusals leaving the job as it was; a failed call releasing the job and clearing its token); (c) the apply door on a second scratch ad whose job reuses a person's decision (stage `apply`), a release by the door when the ad is not in review, and a job queued again with no token when the content changed after the claim.
- `apply c1a10004-8061-4e4d-8faa-3d4e5f607184 → expect mark 20261209070300` (a DROP: the operator's paste, DEC-384)

### File 5 — `20261209050500_c1a10005-9172-4f5e-90bb-4e5f60718295.sql`
- sha256: `122f60c6f8e94f2a44c223979ca4f5a4b584c2b5e7026c7ad0c403a595f8925c`
- mark: `20261209070400`
- objects: `my_listing_result` (premise `636ad836fc28e557c13a277f5289ec1d`): a severe reason is told once, first, as the general `severe` entry, its names never told; `admin_screening_dials`, `admin_screening_log`, `admin_screening_readings` (premises `2a166193…`, `2069d590…`, `e3708981…`): the private numbers ask the second factor of `screening:dials` on the read side and a stale factor answers the viewer's shape; the readings gain `marked_by_name` (join to `profiles`).
- proofs: (a) the objects; (b) the seller's result (two severe, a rule and a fixable scratch code of the scratch market); (c) the private numbers (a scratch private dial with a run-time number, its site row sealed; a holder with a fresh factor, the same holder with a session thirty minutes old, a viewer; the dials, the log and the readings); (d) the marker's name (one marked reading with its marker's name, one unmarked).
- `apply c1a10005-9172-4f5e-90bb-4e5f60718295 → expect mark 20261209070400`

### File 6 — `20261209050600_c1a10006-a283-405f-81cc-5f60718293a6.sql`
- sha256: `e074eb9f70e18cfddb6737a0cf6b2dc23f9c6f0f98c2d9dc4738dc505cfea667`
- mark: `20261209070500`
- objects: `admin_set_screening_meaning` (premise `1d9314f8…`: emptying a pinned code's text answers `badValue:refuses`); `admin_edit_listing_core` (premise `e374b8bb…`: a held ad answers `postingHeld`, after `listingRemoved`, before `ownListing`); `admin_upsert_country` (premise `f5484646…`) and `admin_upsert_language` (premise `e533427c…`) taking `pg_advisory_xact_lock(hashtextextended('<table>' || chr(31) || code, 0))` before the existence read and after `door_context`; `security_lints` (premise `4786ac7a…`: the lint `translation_ai_mark_writers` also counts bodies naming the note column, excluding the two list readers).
- proofs: (a) each function's grant state equals the one it had when the file began (saved in the pre-block) and the lock sits first; (b) the meaning door; (c) the edit core on a held scratch ad with two photos and on one that is not held; (d) the locks, read in `pg_locks` for a language and a country, created and then changed; (e) the lint with a scratch function that names the note column. Named limit: a refused call's lock goes with its subtransaction, so the order proof reads the lock inside the successful call only.
- `apply c1a10006-a283-405f-81cc-5f60718293a6 → expect mark 20261209070500`

### File 7 — `20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql`
- sha256: `78a515b6fa36e8ced5a829fb531218bc44ec39d49f28a2bd309a4dd3a643c9ef`
- mark: `20261209070600`
- objects: `transition_listing_core(uuid, text)` whole (premise `e3f2f8240…`, not on the brief's list): the generic move's UPDATE writes `screening.severe` when the new status is held: true when the caller is the service role, false for a hold placed by hand, other keys of the column kept; every other move leaves the column as it was. New md5 `a615c3c65ad81c855dc97017f164824d`.
- proofs: (a) the object; (b) a hand hold over an earlier `true` reads false and is released by a reviewer; a service hold writes true and is released by a decider alone; a move that is not a hold leaves the column as it was.
- `apply c1a10007-b394-4160-92dd-60718293a4b7 → expect mark 20261209070600`

## The door manifest's lines and the generated door codes (committed in `4da5f9434`, as their generators write them)

```
-admin_edit_listing(…) | … | accountDeactivated,badValue,categoryFixed,listingNotFound,listingRemoved,notSignedIn,noteRequired,noteTooLong,nothingChanged,ownListing,permissionDenied,photoNotFound | -
+admin_edit_listing(…) | … | accountDeactivated,badValue,categoryFixed,listingNotFound,listingRemoved,notSignedIn,noteRequired,noteTooLong,nothingChanged,ownListing,permissionDenied,photoNotFound,postingHeld | -
(admin_undo_listing_edit: the same `postingHeld` appended to its list)
src/lib/door-codes.generated.ts: two unions gain `| "postingHeld"`
```

`bun scripts/doors/check-doors.ts` — last line: `check-doors static OK: 266 manifest lines reconcile with the migrations' catalogue` (its self-test: `36 finding kinds fired on their planted fixtures, the clean pair fired nothing`).

## The proofs' last line

`bun run db:proof --fresh` on the final tree (the second of two PASS runs; the first was the warm pass): 

`db:proof PASS (production-shaped) — applied 648/648, the turn's 7 file(s) applied after the reference rows were planted, acceptance check OK (143 write doors), CLI 2.120.0, cold, 80 s`

`bunx vitest run scripts --maxWorkers=2` (foreground, on the final tree): `Test Files  192 passed (192)` / `Tests  1134 passed | 1 skipped (1135)`.

Guard lines (`bash scripts/check-migrations.sh`, exit 0 on the final tree): "Born-closed guard OK.", "Definer guard OK.", "Self-marking guard OK.", "Public-surface guard OK.", "Real-row proof guard OK (floor 20261007000000).", "Spanning-literal guard OK (floor 20261109000000).", "Raw-md5 guard OK (floor 20261205090000).", "Random-text guard OK (floor 20261115000000).", "Migration guard OK." — no line names any of the seven files.

`bun run lint`: exit 0. `bun run typecheck`: RED, three errors, all `postingHeld` words (named above, STEP 4).

pre-stop scan: 7 of 7, c1a10001 c1a10002 c1a10003 c1a10004 c1a10005 c1a10006 c1a10007 (1 order: columns and table before the cores that read them, cores before callers, callers before doors; 2 scratch keys are `e2e-mig-` / `e2e_mig_` text and `XZ`/`XY`/`XW`; 3 no bare literal into a typed parameter; 4 no real singleton read: the real secret is parked under a scratch name inside the rollback and never read, no real word's text is read; 5 one draw per proof, the rest derived; 6 every pre-check reads the live md5 and the previous mark; 7 every compared literal and live body `replace(…, chr(13), '')`-stripped, no compared literal spans a line break — spanning fragments are one-line literals joined by `chr(10)`).

```
apply c1a10001-5d3e-4b1a-9c77-0a1b2c3d4e51 → expect mark 20261209070000
apply c1a10002-6e4f-4c2b-8d88-1b2c3d4e5f62 → expect mark 20261209070100
apply c1a10003-7f50-4d3c-9e99-2c3d4e5f6073 → expect mark 20261209070200
apply c1a10004-8061-4e4d-8faa-3d4e5f607184 → expect mark 20261209070300
apply c1a10005-9172-4f5e-90bb-4e5f60718295 → expect mark 20261209070400
apply c1a10006-a283-405f-81cc-5f60718293a6 → expect mark 20261209070500
apply c1a10007-b394-4160-92dd-60718293a4b7 → expect mark 20261209070600
```

proofs executed by db:proof; the staging apply is their first run on a shared database.

## Departures

1. Seven files, not six (file 7, the hold writer's finding).
2. `badValue:refuses` instead of a new `pinnedCode` door code; the manifest gains `postingHeld` only.
3. `admin_screening_readings` also takes the read-side step-up (the brief names the dials and the log); with the three `chain-asks-further` allowlist lines it needs.
4. Four deny policies on `screening_secret` and a token-clearing trigger backstop on `screening_jobs` (beyond the brief's list; both small, both proven).
5. The lint's exclusion list holds two readers (`admin_list_translations`, `admin_list_entity_translations`) so their reads of the note column are not counted as writers.
6. Typecheck is red at this stop (three exhaustive maps lack `postingHeld`), as the brief's order puts the generated codes in this commit and the words in STEP 4.
7. The RED-FIRST lines for INC-1537, INC-1548 and INC-1551 are STEP 4's (routes and a census file that do not exist at this stop).
8. The gate-reach item names the specs that read a number and the factor each holds; the exact helper change per spec is STEP 4's to make, not made here.
9. The brief's real-row item list (`screening_secret` into `REAL_ROW_TABLE`) is STEP 4's by the brief's own order.
10. The three older ci-evidence files (`e2e-last-failure.md`, `guards-last-failure.md`, `local-backend-proof.md`) were not read in this chat.

Scratch directory (the operator's to remove; contains the build and red-first scripts, their logs and the census output): `/tmp/ethio-scratch/cursor-c1/`.
