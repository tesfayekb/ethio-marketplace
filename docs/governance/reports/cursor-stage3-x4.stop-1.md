MIGRATION — cursor-stage3-x4 STEPS 0 to 3: the desk writer's six migrations (notes, drafts and proposals; the level and its bar; the facts and the assistant's switch by market; the claim and its record; what staff see; what a person answered) and the lists they join
DONE: STEP 0, STEP 1 (the census, below), STEP 2 (the six files and their lists), STEP 3 (this report)
LEFT: STEPS 4 to 7 (the types patch; the server's sources, tasks, job steps and the daily route; the guards CF-DWR-1 to 4; contract 11's five repairs; the feature guide; the browser tests; the gate, the review, the report)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `609ebbace50b5968f4920462f9348475ebb18820` (short `609ebba`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T05:02:49Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52059193399
FILES:
docs/governance/briefs/cursor-stage3-x4.md
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/messages-callers-allowlist.txt
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/admin-operations/job-names.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261227111500_0fd4fb15-6e96-4f71-b11b-4abc95abec58.sql
supabase/migrations/20261227111600_31251cfa-f53c-46d2-80bc-9c733924abc8.sql
supabase/migrations/20261227111700_fd137776-e8ed-4673-9c1a-16c69e0559d2.sql
supabase/migrations/20261227111800_3d9ac726-b6f6-42e7-994e-3c4f1bee1747.sql
supabase/migrations/20261227111900_f798135f-e070-404d-9a0f-2ffbad7a1f34.sql
supabase/migrations/20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql

Review: READY · 0 BLOCKER · 1 MAJOR · 4 MINOR · on 7b8bcc9 · tree f741a260960aed3a2674307553a4125cf18b6a85

Base `dev 609ebbace`, which is still dev's head. This chat ran on Claude Sonnet 5.6 where the brief's MODEL line names
Sonnet 5.5.

## Apply order and pairing lines

The files chain: file 1 checks dev's newest mark, 20261227131400, each later file the mark before it, and each file the
live md5 of every body it redeclares. Apply in this order, one at a time, each followed by its mark's read-back:

apply 0fd4fb15 → expect mark 20261227150100
apply 31251cfa → expect mark 20261227150200
apply fd137776 → expect mark 20261227150300
apply 3d9ac726 → expect mark 20261227150400
apply f798135f → expect mark 20261227150500
apply 393474e9 → expect mark 20261227150600

Until ethio-staging holds 20261227150600 the preflight job reports "STAGING BEHIND": the one expected red (STOP REDS).

## The guards and the proofs

- `bun run db:proof --fresh`, exit 0, both passes PASS; its last line: `db:proof PASS (production-shaped) — applied 779/779, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (220 write doors), CLI 2.120.0, cold, 186 s`
- `bunx vitest run scripts --maxWorkers=2` on the tree of 7b8bcc9, its last lines:

```
 Test Files  232 passed (232)
      Tests  1349 passed | 1 skipped (1350)
   Duration  234.86s (transform 2.66s, setup 784ms, import 60.48s, tests 392.04s, environment 471ms)
```

- `bash scripts/check-migrations.sh`, exit 0: Born-closed OK, Definer OK, Self-marking guard OK (floor 20260817054246),
  Public-surface OK, Real-row proof OK, Spanning-literal OK, Raw-md5 OK, CF-SQLC-1, 2 and 3 OK, Random-text OK, Mark
  guard OK, EXPLAIN-text OK; last line `Migration guard OK.`
- `bun scripts/doors/check-doors.ts`: `check-doors static OK: 397 manifest lines reconcile with the migrations' catalogue`
- `bun run typecheck`, `bun run lint`: clean. `bunx vitest run census`: 60 files, 191 tests passed.
- `bun run checks`, whole, on 2ce52a691: `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1085s`. Three commits of the
  self-review follow it (one proof case in file 4, the six `-- e2e-areas:` headers, five allowlist lines); after them
  ran what they can affect (rule 00, step 8): every line above this one.
- NOT RUN, each with its reason: the scope, lovable-guard-ran and red-law steps (they read the GitHub Actions API);
  actionlint and gitleaks (pinned linux/x64 binaries, this Mac is arm64); the install steps (dependencies already
  installed); the e2e-preflight steps (staging credentials); the e2e merge and verdict steps (the lanes' artifacts);
  the promote steps (only CI promotes); the semgrep SARIF upload (GitHub only).
- pre-stop scan: 8 of 8, 0fd4fb15 31251cfa fd137776 3d9ac726 f798135f 393474e9
- Not run at this stop: any browser test. The new ones are STEP 6's.

## QUESTIONS for the ruling

1. **Premise (3) is wrong, and it changes what the model is given.** `legal_in_force` (20261119150300) matches the
   country exactly, with no general document behind it, in SQL and in `legalPageData`
   (`src/features/legal/legal-page-data.ts:33`). Acceptance (`my_legal_status`, the same migration) asks for the general
   document AND the home country's: a market's document adds to the general one. `legal_in_force` also refuses
   `publishing` without a signed-in caller, so the service-role job cannot read that kind through it. Proposed: the
   writer's sources hold the general terms, privacy and publishing documents, plus the letter's market's own when they
   exist, read by the job itself. The other reading of the brief's words (the market's document in place of the general
   one) would hide the general terms from the model wherever a market has its own. No SQL in this stop depends on it.
2. **The Amharic of one job name.** I write no Amharic, so `src/i18n/locales/am-admin.ts` holds the English words until
   the supervisor's file comes: `admin.operations.jobs.name.desk_learn` "Help answer proposals".

## The files

### File 1: the stores (contracts 2, 4, 7): notes for the assistant, the drafted answers, the proposed Help answers, and the notes' three doors.

- `supabase/migrations/20261227111500_0fd4fb15-6e96-4f71-b11b-4abc95abec58.sql`, 22547 bytes
- sha256 `52716d7bfcbaf528bedd6f0a17362cae531839aee203e42634b5957a5d8fffe9`
- mark 20261227150100; tables: `desk_notes`, `desk_drafts`, `desk_proposals`; jobs: none
- functions made: `admin_desk_notes`, `admin_desk_note_set`, `admin_desk_note_delete`
- functions redeclared: none
- proofs, in the file's own words: (a) the three tables closed to a browser; (b) a note set, read, unchanged, refused a
  foreign link and an unknown market, refused a member, deleted; (c) a draft goes with its request, and its own checks
  hold

### File 2: contract 5, the writer's level and its bar, and the marks.

- `supabase/migrations/20261227111600_31251cfa-f53c-46d2-80bc-9c733924abc8.sql`, 27380 bytes
- sha256 `bea96ede124417fa6d8f6e747d4de2e958909b713e1c0b151320169aa2489d55`
- mark 20261227150200; tables: `desk_writer_levels` (one row seeded, no country, `off`); jobs: none
- functions made: `desk_writer_level`, `desk_writer_since`, `desk_writer_bar`, `desk_writer_runs`,
  `desk_writer_fall_back`, `admin_desk_writer`, `admin_desk_writer_set`, `admin_desk_draft_mark`
- functions redeclared: none
- proofs, in the file's own words: (a) the level closed and shipped off; (b) the bar one review short, one day short, at
  96 in 100, with one harmful, met, and met by another stamp; (c) alone refused, taken, a market's own row taken away;
  (d) the marks' refusals, and a harmful mark sets alone back

### File 3: contract 6, the person's own facts; and the assistant's claim reads its switch by the request's market.

- `supabase/migrations/20261227111700_fd137776-e8ed-4673-9c1a-16c69e0559d2.sql`, 21320 bytes
- sha256 `7f04d5803933e96daa6d18d5b01304bc4f37c409e20df32ed7d38a215b474a2e`
- mark 20261227150300; tables: none (`ai_feature_markets`'s feature check gains `desk_assistant`); jobs: none
- functions made: `listing_decision_told`, `desk_writer_closed`, `desk_writer_facts`
- functions redeclared: `desk_assist_claim_core`, `my_listing_result`
- proofs, in the file's own words: (a) the cores closed to browsers; (b) the assistant claims by the request's market:
  nothing while the market is off, the request once its row is on; (c) the facts: a severe reason as the general entry,
  the seller's own door unchanged, another person's ad and an old one absent; a suspended person's answer empty

### File 4: contracts 4, 6 and 8: a letter is claimed and its answer kept; trial questions.

- `supabase/migrations/20261227111800_3d9ac726-b6f6-42e7-994e-3c4f1bee1747.sql`, 27891 bytes
- sha256 `72eee45cad570b2631c6e82c63c6d10ae361b27e0bf5a56f5b5e8ab3630ec2d5`
- mark 20261227150400; tables: none; jobs: none (a step of the minute job)
- functions made: `desk_write_claim_core`, `desk_write_claim`, `desk_write_record`, `admin_desk_trials_add`
- functions redeclared: none
- proofs, in the file's own words: (a) closed; (b) never at off, never older than the level, taken, of two letters, not
  help; a language the site lacks is handed over; a letter is claimed once; (c) a trial after a letter; (d) ready at
  draft sends nothing, at alone one letter, one notice and one audit row; a changed request is not answered; (e) failed
  tries leave it; (f) a draft gone with its request; (g) the trials' refusals

### File 5: contract 9, what staff see.

- `supabase/migrations/20261227111900_f798135f-e070-404d-9a0f-2ffbad7a1f34.sql`, 20149 bytes
- sha256 `cff5d4907f7e197bf7e138fb8542244b513d458a4bd5b9028ea65033c6ac617e`
- mark 20261227150500; tables: none; jobs: none
- functions made: `admin_desk_drafts`
- functions redeclared: `admin_case` (the key `draft`), `admin_case_reply` (what happened to a ready draft)
- proofs, in the file's own words: (a) a request shows the draft of its newest letter alone; (b) a reply records sent
  word for word, or edited, and leaves an auto-sent one; (c) no member's door answers a draft; (d) the list by mark and
  trial, a page at a time, and another country's rows absent; refused without the permission

### File 6: contract 7, what a person answered.

- `supabase/migrations/20261227112000_393474e9-8113-46ad-ae54-625b7f868025.sql`, 20340 bytes
- sha256 `52f487eda215d6ecaa67dda898de4eb27d22648914c02f15be064a120431bc73`
- mark 20261227150600; tables: none (`staff_cases` gains `learned_at`, `learn_tries` and an index); jobs: `desk-learn`
  (route, daily, 02:40 UTC)
- functions made: `desk_learn_claim_core`, `desk_learn_claim`, `desk_learn_record`, `admin_desk_proposals`,
  `admin_desk_proposal_close`
- functions redeclared: none
- proofs, in the file's own words: (a) closed; the job is daily by its route; (b) a staff-answered help request is read
  once, an unanswered one and one with a note alone never; a new question, the same one again, and nothing; (c) the
  list, a page at a time; (d) closing refused and taken; refused without the permission and for one country

Files 2 and 4 are over the guide's "about 25 KB"; each is one concern, and the bulk is its proofs.

## The md5 of every new and redeclared body

`md5(replace(prosrc, chr(13), ''))`, as each file declares it. 28 functions.

| file | function | md5 |
|---|---|---|
| 1 | `admin_desk_notes` | `e318a1f0631f5b421d10ee7a3c821747` |
| 1 | `admin_desk_note_set` | `97d1730e4351f3e00e599b56088553ea` |
| 1 | `admin_desk_note_delete` | `b9007eddff12818a28aa0bcff8d2bfe5` |
| 2 | `desk_writer_level` | `2d0cc128ac9028b403fab542eb83ee7c` |
| 2 | `desk_writer_since` | `547e47facd5f9ec13b4f45b7177ee160` |
| 2 | `desk_writer_bar` | `384c9e3b42263ccf4b18033a2733be8b` |
| 2 | `desk_writer_runs` | `73c8f79968be043df10389bfa8f8b34c` |
| 2 | `desk_writer_fall_back` | `82c93dd2d818e1f2717211c46e4d819e` |
| 2 | `admin_desk_writer` | `e74afa18e4704007adac154e0ef201d7` |
| 2 | `admin_desk_writer_set` | `56249da89e0794bf9834277bfb3bf77d` |
| 2 | `admin_desk_draft_mark` | `443c84ab00cf097f15bd09a1ef349567` |
| 3 | `desk_assist_claim_core` | `dfff4735481953264e88d4d7f592286f` |
| 3 | `listing_decision_told` | `f5aa4f981755f84f0d4f0d13f3be6cca` |
| 3 | `my_listing_result` | `af958227bcfbc2efa950e6e8fe718d3b` |
| 3 | `desk_writer_closed` | `f05d2e4c6cef21d838a3039f49b47f88` |
| 3 | `desk_writer_facts` | `5efef2887c5815224418794dd5d7a648` |
| 4 | `desk_write_claim_core` | `a688a89684f6df1164051f0f06ca108a` |
| 4 | `desk_write_claim` | `19895d6c296b6cb51121fa24d4ecfca5` |
| 4 | `desk_write_record` | `83027337b28e3116d9d250a50ce8fd48` |
| 4 | `admin_desk_trials_add` | `39379712ccd3afcacb75f2c17aca214b` |
| 5 | `admin_case` | `3b4aef3c883cd04d1afa416d33277c0d` |
| 5 | `admin_case_reply` | `26f50e020a3d5c89935da0e969783a7f` |
| 5 | `admin_desk_drafts` | `1148549659844ce1009b5a899c73c52e` |
| 6 | `desk_learn_claim_core` | `bc573c94661c146637db7578c0399013` |
| 6 | `desk_learn_claim` | `4f77a5e62211ec7999206ba859aab65f` |
| 6 | `desk_learn_record` | `6f4a96095c9ec17c36dbbfd55eb8fa81` |
| 6 | `admin_desk_proposals` | `cd6f75271183b3f80eb419e0e520eb8b` |
| 6 | `admin_desk_proposal_close` | `99f32ab3146f4e1f51d7cae4ed6681f7` |

The bodies replaced, as each pre-check reads them: `desk_assist_claim_core` `8440b0074568bdfa85654d93cad78f55`,
`my_listing_result` `162ad111ef3cbd5530f991dd7308ce17`, `admin_case` `5e8e6a69a7ec74b4290b93881da66c01`,
`admin_case_reply` `73f18422422a573f4c9692e23523a0c7`.

## STEP 1 — THE CENSUS

**consumers.**
- `admin_case`: `src/features/admin-inbox/inbox-service.ts:231` (read by `caseOf`, `:195`),
  `inbox-refusals.ts:73`, `inbox-fixture.ts:96`, `support-page.test.tsx`. `admin_case_reply`: `inbox-service.ts:266`,
  `e2e/staff-inbox.spec.ts`.
- `desk_answers`, `desk_answer_places`: SQL in 20261223230500, 20261227111000, 20261227111100 and 20261227112000; code in
  `src/server/desk/assistant.ts` and its test, `src/features/admin-inbox/` (fixture, refusals, service, tabs, answers
  page and their tests), `src/features/admin/sections.ts`, `e2e/help-page.spec.ts`,
  `e2e/helpers/pool-reset-map.ts`, the door lists and generated files.
- the assistant's state columns: `src/integrations/supabase/types.ts`, `assistant.ts` and its test,
  `src/server/jobs/case-minute-lease.test.ts`.
- `check-doors-allowlist`: `scripts/ci/lovable-branch-guard.sh` and its test, `scripts/doors/check-doors.ts`,
  `scripts/ci/allowance-expiry.test.ts`, `scripts/conformance/wired.test.ts`. `job-times.json`:
  `.github/workflows/ci.yml`, `.github/workflows/ci-status-report.yml`, `scripts/ci/job-times.ts`.
- a task of `desk_assistant`: `e2e/admin-services.spec.ts`; `scripts/conformance/` (`ai-task-versions.txt`,
  `ai-features-shipped-off.ts`, `ai-tools.test.ts`); `src/server/desk/` (`desk-tasks.ts`, `assistant.ts` and test);
  `src/server/ai/` (`tasks.ts`, `meter.ts` and test, `gateway.test.ts`, `response-schema.test.ts`);
  `case-minute-lease.test.ts`; `src/features/admin-ai/ai-service.ts`. The minute job: `src/server/jobs/case-minute.ts:22`.

**definition.** As the brief words it.

**tests.** Each changed function's proof stands in its file: `desk_assist_claim_core` (file 3, b; no browser spec names
it), `my_listing_result` (file 3, c; `e2e/screening-pipeline.spec.ts`), `admin_case` (file 5, a and c; no browser spec
names it), `admin_case_reply` (file 5, b; `e2e/staff-inbox.spec.ts`).

**lists.** See "The lists" below. The AI task record, the registry censuses and CF-AIT move with the tasks, STEP 5.

**old-file-readers.** A key is only added: `admin_case` gains `draft`; `caseOf` picks its keys by name, and no spec
asserts the answer's key list.

CENSUS-ITEM second-readers: not applicable — no export moves between modules.

**chunk-graph.** The server reader of the Guide layer is STEP 5's (`writerSources`). Today `assistant.ts` is imported by
the job alone (`case-minute.ts`); re-checked after STEP 5.

**environments.** None new.

**mechanisms.** `desk_assist_claim_core` (file 3; before it 20261227110500), `desk_assist_record` (20261223230500:111),
`taskStamp` (`src/server/ai/gateway.ts:64`), `readAllPages` (`src/lib/read-all-pages.ts:15`), `case_letter_write`
(20261223230400:357), `case_move` (20261227111200:58), `notify_emit` (20261227110100:63), the job core
(`src/server/jobs/job-core.ts:50`), `door_context` (20261124203800:50), `door_refuse` (20261120100000:138),
`door_refused` (20261129145000:44), `text_has_foreign_link` (20261227111300:108), `ai_feature_on` (20261227110800:72),
`shippedCatalogues` (`src/i18n/compiled-catalog.ts:105`), `findLinks` (`src/lib/links.ts:265`).

**callee-codes.** `admin_desk_note_set`: `badValue` (key, text, on, countries), `linkNotAllowed`, `nothingChanged`.
`admin_desk_note_delete`: `unknownKey`. `admin_desk_writer_set`: `badValue` (level, country), `nothingChanged`,
`barNotMet` (new, 400). `admin_desk_draft_mark`: `permissionDenied` (and `:own`), `unknownKey`, `notReady`,
`nothingChanged`, `badValue` (mark, note). `admin_desk_trials_add`: `badValue` (questions, question, language,
country). `admin_desk_drafts`: `badValue` (mark, limit, before). `admin_desk_proposals`: `badValue` (state, limit,
before). `admin_desk_proposal_close`: `badValue` (outcome, key), `unknownKey`, `nothingChanged`. The new doors' callers
are screens that do not exist yet. `admin_case`, `admin_case_reply` and `my_listing_result` answer the codes they
answered before.

**cell-meaning.** Dials: `staff_config` rations staff writes of configuration (the notes, the level, the trials, closing
a proposal); `staff_moderation` a mark. Countries: a mark asks for the draft's own country (its request's or trial's);
`admin_desk_drafts` answers the caller's countries alone (`filter`); the notes, the level, the trials and the proposals
are every market's, so only a global grant passes.

**first-download.** The job's words in the admin's layer, and the eleven new lines of
`door-permissions.generated.ts`, which every staff page reads. Not measured at this stop; STEP 7 measures.

**premises.**
- (1) Confirmed: the claim takes a `new` request whose `assist_state` is empty or whose lease ran out; `case_reply`
  touches no assistant column, so a second letter never starts it again.
- (2) Confirmed. The codes now come from `listing_decision_told`, the one reader both doors use; they become words in
  `src/features/screening/seller-words.ts` (the `screening.reason.*` keys, the member layer), the states in
  `myListings.status.*`. A code with no words is left out.
- (3) **Wrong.** See question 1.
- (4) Confirmed. `numbered` in `src/server/ai/template.ts` takes the field's `maxItems` (20 unless set), each item within
  its `max`, so 300 items of 2,000 are a task's to declare. Gemini 3.5 Flash-Lite takes 1,048,576 input tokens and
  answers up to 65,536 (https://aistudio.google.com/docs/models/gemini-3.5-flash-lite and
  https://docs.cloud.google.com/gemini/platform/models/guides/gemini-3-5-flash-lite, read 27 Dec 2026).
- (5) SIB-6 in `e2e/staff-inbox.spec.ts` inserts an `ai_feature_markets` row for its scratch market, enabled, and removes
  it in `afterEach`.

**whole-app-calls.** At most two drafts a minute, two calls each; at most forty calls a day for `desk-learn`.

**findings.** See "Findings".

**gate-reach.** The proofs open each gate by their own scratch rows, inside blocks that roll back. The assistant's claim
now reads its switch by the request's market, so a test opens it for its scratch market alone.

**seeded-gates.** The feature `desk_assistant` is off and the level ships `off`; no note, draft or proposal is seeded.

CENSUS-ITEM user-cases: not applicable — no screen changes.

**permission-owner.** No permission is added or opened. `support:answers`: the three note doors, `admin_desk_writer`,
`admin_desk_writer_set`, `admin_desk_trials_add`, `admin_desk_proposals`, `admin_desk_proposal_close`. `support:work`:
`admin_desk_draft_mark`. `support:view`: `admin_desk_drafts`. The four tables are `support`'s in the register. All three
permissions have a help line (PL2 passes); see Findings for what the lines say.

**queued.** INC-1727, INC-1765 and INC-1760 are not touched.

## The lists

| list | what changed | read by |
|---|---|---|
| `scripts/doors/manifest.txt` | 10 new doors | `check-doors.ts` |
| `scripts/public-surface-allowlist.txt` | the 10 doors | `check-migrations.sh` |
| `scripts/acceptance-doors-allowlist.txt` | the 6 writing doors, `staff` | `check-acceptance-doors.ts` |
| `scripts/doors/permission-register.txt` | 4 tables, 3 reader lines, 1 verb line | `permission-register.test.ts` |
| `scripts/doors/check-doors-allowlist.txt` | 2 filter lines; 10 callers that come with screens, until 2027-03-31 | `check-doors.ts` |
| `scripts/conformance/messages-callers-allowlist.txt` | 5 functions STEP 5 calls, until 2027-02-28 | CF-MSG-11 |
| `scripts/conformance/market-columns.txt` | 3 country columns | `market-columns.test.ts` |
| `scripts/conformance/refusal-classes.txt` | `barNotMet` | `refusal-readers.test.ts` |
| `scheduled-jobs.test.ts`, `job-names.ts`, `en-admin.ts`, `am-admin.ts` | `desk-learn`: 29 jobs, 9 of them by their route | CF-JOB tests, the names' census |
| `e2e/helpers/pool-reset-map.ts` | the tables a pool person never fills | `src/test/pool-reset-map.test.ts` |
| `door-codes.generated.ts`, `door-permissions.generated.ts` | written by `door-types.ts` | the compiler, `check-doors.ts` |

## Departures and decisions (DECIDE-AND-NAME)

1. **Six files.** The facts and the assistant's switch (file 3) stand apart from the claim (file 4).
2. **Who is closed.** "Closed" is a track closed for good, "suspended" an account that is not active, "paused" the
   under-18 pause (`desk_writer_closed`). "The site has a language" is `languages.enabled_public`.
3. **One reader of a decision.** `listing_decision_told` is new and `my_listing_result` reads it; its door call moved
   from the declaration into the body's first line (CF-SQLC-3). Its answer is unchanged, and file 3 proves its keys.
4. **The market switch.** `ai_feature_markets` now takes `desk_assistant`; the assistant's claim reads it by the
   request's market. A trial waits on its own market's feature and level, as a letter does.
5. **Learning.** `staff_cases.learned_at` and `learn_tries`; the help requests staff had already answered are marked
   read, so the job starts from the apply (the backfill moves their `updated_at`). It reads the person's first letter
   and the first staff reply that is no internal note.
6. **Sending.** An internal note does not end a waiting draft, but it counts as a change: an automatic send needs the
   request's `last_seq` as it was when the draft was made, so that draft stays for staff. The stamp is written by
   `desk_write_claim`, the wrapper, not by the core the proofs call.
7. **The bar.** `met` also asks that the last 200 reviews are not under the share; a harmful mark is counted over all the
   stamp's reviews.
8. **Markets.** A note's markets are checked against `countries` (as the Help page's answers are), a level's and a
   trial's against `markets`.
9. **The list.** `admin_desk_drafts` takes `none` as a mark, for the unread ones. A refusal `barNotMet` is new.
10. **Proofs.** File 4 writes the site's stamp on the row file 2 seeded, inside its rolled-back block (the park census
    takes no mark for this table). The two index proofs read the catalogue, not a plan's text.
11. **Headers.** Every file's `-- e2e-areas:` names `messages`, where `src/server/desk/**`, `staff-inbox.spec.ts` and
    `help-page.spec.ts` stand; that area brings the messaging caller census, hence the five allowlist lines.
12. **File stamps** follow the newest landed file, not the clock, so file-name order stays mark order.
13. **Lists past the brief's names** (G60): the acceptance-doors allowlist, the messaging caller allowlist, the two
    generated files (outside SCOPE's folders, mechanical).
14. **One refused command.** The shell hook refused a compound command that held a `bun -e` no-op. The no-op was
    dropped and the other commands ran on their own; nothing was tried in its place.

## Tests that existed at the base and were edited

- `scripts/conformance/scheduled-jobs.test.ts`: `desk-learn` joins the exact list, and its title's two counts (contract
  12 names the job census). No assertion is loosened, no wait raised.

## Findings

- The help lines of `support:view`, `support:work` and `support:answers` (`src/i18n/locales/en-admin.ts:478`–`:480`) do
  not say that they now read drafted answers, mark them, or set the writer's level, notes and proposals. A changed line
  is a new key with Amharic, outside this task's words (the job's name alone).

## For the second half (STEP 5), found while the files were written

- `desk-learn` has no handler until STEP 5: the daily call is refused as an unknown job, and the Operations page shows
  it late.
- `desk_write_claim` answers each row's `id`, `claim`, `trial`, `request`, `subject`, `letter`, `language`, `country`
  and `person`; the facts are read by `desk_writer_facts(person)` and the codes become words on the server.
- The five allowlist lines of CF-MSG-11 leave as their callers land.

## The self-review (rule 80), what stands

Found and fixed before the push: the trials door's refusal of a one-country holder had no proof (file 4, g); no header
named the `messages` specs, so CI would not have run them for the redeclared desk functions.
- MAJOR: CF-DWR-1 to CF-DWR-4 do not stand yet: until STEP 5 only the files' proofs hold the rule that no member's door
  answers a draft.
- MINOR: files 2 and 4 over about 25 KB; `desk-learn` without a handler; one job name in English in the Amharic file;
  the three help lines (Findings).

## Limits

- No browser test ran. ethio-staging was not read or written.
- No model was called: the two tasks and their stand-ins are STEP 5's.
- Scratch, the operator's to remove: `/tmp/ethio-scratch/cursor-stage3-x4/`.

## Records (unnumbered; the final report repeats them)

- register row — a drafted answer: `desk_drafts`, `desk_write_claim`, `desk_write_record`; no row holds the letter.
- register row — a note for the assistant: `desk_notes`, written by `admin_desk_note_set` and `_delete` alone.
- register row — a proposed Help answer: `desk_proposals`, `desk_learn_claim`, `desk_learn_record`.
- register row — the writer's level and bar: `desk_writer_levels`, `desk_writer_level`, `desk_writer_bar` (DEC-497 (6)).
- register row — a decision as its seller is told it: `listing_decision_told`.
- changelog — Stage 3 x4: the help desk's drafted answers, their bar, notes and proposals; five repairs of the tests and
  CI.
- INC — the three Support permissions' help lines do not name the drafted answers' doors.
