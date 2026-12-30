MIGRATION — cursor-stage3-x7 part 1: the bar, what alone sends, a kept mark, what staff see, and the Help answers' control names

DONE: parts contracts 1, 2, 3, 4, 7 (the three migration files), 8 (the writer's document) and CF-DWR-3; steps 0, 1, 2, 3
LEFT: parts contract 5 and the guard CF-DWR-7; steps 4, 5, 6

CI: the base's run, read at `origin/ci-evidence:docs/tracking/ci-status.md`; its commit is `origin/dev`'s head.

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `8cc4c06eabcc747df634920e7c895fca4fd014f4` (short `8cc4c06`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T06:17:00Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52691443269
```

FILES: `git diff --name-only 8cc4c06ea`, and this report:

```
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x7.md
roadmap.md
scripts/conformance/desk-writer.test.ts
scripts/conformance/desk-writer.ts
supabase/migrations/20261230110000_bc15879f-bd5e-4c27-9124-e97cee85130e.sql
supabase/migrations/20261230110100_7ec381d0-388b-4c9e-8e1c-ed7abd97994b.sql
supabase/migrations/20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql
docs/governance/reports/cursor-stage3-x7.stop-1.md
```

Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on e0754bf · tree 4f8ded373731927b7325b3b820411b31053d5e4a

The two MINOR: (1) file 1 is 39,878 bytes, over rule 30's "about 25 KB": it stays one file because the brief names contracts 1 to 3 as one (Departures 3); (2) Findings 1.

## The files

### 1. The bar, what is sent alone and a kept mark (contracts 1 to 3)

- File: `supabase/migrations/20261230110000_bc15879f-bd5e-4c27-9124-e97cee85130e.sql`
- sha256: `dc0549d77cebc4d437c78d960cabb2da559e615e6b0085ccff9a8025a2170409`
- Mark: `20261230130000`, chained after `20261230120300`
- `desk_drafts` gains `own_words`, `mark_kept`, `held_body`, `held_sources`, `held_own_words`, `held_mark` (CHECK right, wrong, harmful), `held_note`, `held_marked_by` (`profiles(user_id)`, indexed).
- Creates `desk_own_words(text, jsonb)` (service role only), the one comparison. `desk_own_words_fill_core(uuid[])` sets the ready drafts and is dropped in the file.
- Redeclares `desk_writer_bar`, `desk_write_record`, `desk_write_redraft_core`, `admin_desk_draft_mark`; names, arguments, answers and grants kept.
- Audit, new: `desk.draft_marks_held` (one row for a sending back, the marks by draft) and `desk.draft_mark_kept` (one for each returned mark).
- Proofs: (a) closed to browser roles, the staff door standing; (b) 99 marks not met, 100 within one minute met, 96 in 100 not, 97 met, one harmful not, `needs` 100, 97, 0; (c) at `alone`, both forms of an answer's own words are sent; one character more, an answer off, two sources and another kind are not, and no letter is written; (d) the fill takes the one matching ready draft, once; (e) marked practice drafts of another stamp wait and hold; a request's and the stamp in use's are untouched; a second call changes nothing; the mark returns on the same answer (its text changed meanwhile) and on the exact text, not on another answer, another text or a hand-over; a returned harmful sets the scratch market's `alone` back; what was held returns at the next change; (f) a mark by hand is not a kept one.
- apply bc15879f → expect mark 20261230130000

### 2. What staff see of a drafted answer (contract 4)

- File: `supabase/migrations/20261230110100_7ec381d0-388b-4c9e-8e1c-ed7abd97994b.sql`
- sha256: `2376ce4646af0f1b91b0cfd2d443bcc01347af5c19291b6e6a709d346b91dcc6`
- Mark: `20261230130100`, chained after `20261230130000`
- Redeclares `admin_desk_drafts(text, boolean, timestamptz, uuid, integer)` with the keys `own_words` and `kept`; grants restated.
- Proofs: (a) grants unchanged; (b) both keys on two scratch rows, and the row's keys listed exactly.
- apply 7ec381d0 → expect mark 20261230130100

### 3. The Help answers name a control as the screen does (contract 7)

- File: `supabase/migrations/20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql`
- sha256: `cb8318fb5c619244c9ced5ace79d949155c5ad3b08b0f0282a7cbc1363ddbac4`
- Mark: `20261230130200`, chained after `20261230130100`
- Data: 62 rows (31 keys, en and am), written by script from `help-answers-x7.tsv` and `help-answers-x7-old.tsv`. Each row carries the md5 of the text it replaces and the sha256 of the new one; the file refuses a text that differs from its sha256. A second script read the file back: 62 rows in the package, 62 in the file, 0 differing. `desk_help_names_core(jsonb, text[])` is created, used and dropped in the file.
- Proofs on scratch keys: (a) closed to browser roles; (b) the expected text changes, a staff-changed row and a key outside the list stay, and nothing but `answer` changes; (c) a second run changes 0; (d) a text that differs from its sha256 is refused.
- apply c3307b83 → expect mark 20261230130200

## Redeclared and new bodies, `md5(replace(prosrc, chr(13), ''))`

| Function | Old | New |
| --- | --- | --- |
| `desk_writer_bar(text)` | `384c9e3b42263ccf4b18033a2733be8b` | `e4b0966648a086218906ba32d2d29089` |
| `desk_write_record(uuid,uuid,text,text,text,jsonb,text)` | `83027337b28e3116d9d250a50ce8fd48` | `337f961c712ca8d65c7ad19488b28299` |
| `desk_write_redraft_core(text,boolean,uuid[])` | `e870378575b301ee9e54b54c6acce1e5` | `50f977c0467b4a37b31bd47577c1ea65` |
| `admin_desk_draft_mark(uuid,text,text)` | `443c84ab00cf097f15bd09a1ef349567` | `423475eecc1a22aa0728089bb5e27d54` |
| `admin_desk_drafts(text,boolean,timestamptz,uuid,integer)` | `47a225cb36b650ea63056f363a5c3ec0` | `d027656411e197df44e982aa5bbbf89a` |
| `desk_own_words(text,jsonb)` | new | `f5a51658602924a1ab1481156b229286` |

## Proof lines

- `db:proof PASS — applied 818/818, acceptance check OK (230 write doors), CLI 2.120.0, cold, 226 s`
- `db:proof PASS (production-shaped) — applied 818/818, the turn's 3 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 224 s`
- `bunx vitest run scripts`: `Test Files  238 passed (238)` · `Tests  1373 passed | 1 skipped (1374)`
- `bun run typecheck` and `bun run lint`: clean.
- `bun run checks`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1132s`. NOT RUN: the steps that exist only in a GitHub run (scope, lovable-guard-ran, red-law, e2e, promote, SARIF upload), the installs, actionlint and gitleaks (linux binaries; this computer is darwin/arm64), and the staging preflight. The diff was read by hand for secrets.
- `scripts/check-migrations.sh`: `Self-marking guard OK (floor 20260817054246).`, `Born-closed guard OK`, `Definer guard OK.`, `Public-surface guard OK`, `Real-row proof guard OK`, `Spanning-literal guard OK`, `Raw-md5 guard OK`, `Random-text guard OK`, `Mark guard OK`, `EXPLAIN-text guard OK`, `Migration guard OK.`
- pre-stop scan: 8 of 8, bc15879f, 7ec381d0, c3307b83

Expected red on the pull request until the apply: the staging preflight alone ("STAGING BEHIND"). No local check went red on the client types for the new columns.

## The census (STEP 1)

- consumers: `desk_writer_bar` — `desk_writer_runs`, `admin_desk_writer`, `admin_desk_writer_set` (20261227130200 lines 141, 192, 227), `admin_desk_draft_mark`, and now `desk_write_record` for a returned mark. `desk_writer_runs` — `admin_desk_writer`, `admin_desk_writer_set`, `desk_write_record`. `desk_write_record`'s answer — `record()` in `src/server/desk/writer.ts:141` (the same six answers) and `e2e/desk-writer.spec.ts:159`. `admin_desk_drafts` — `src/features/admin-inbox/inbox-service.ts:1124` (`fetchDrafts`), `sections.ts:152`, `inbox-tabs.tsx:36`, `drafts-page.tsx:57`, `e2e/desk-writer.spec.ts:180`, the manifest line 69. `placed` — `approved` in `assistant.ts:112` (passes the case's market and the answer read) and `answerSources` in `writer-sources.ts:206` (passes the request's or the trial's market and the answer read).
- definition: as the brief defines a practice question, a marked draft and the stamp in use; confirmed in the live files.
- tests: each redeclared function's proofs are in its file. Beside `placed`: `assistant.test.ts` (DSA), `writer-sources.test.ts` (DWR-1 to DWR-6, DWR-18), `writer.test.ts`. Browser: `e2e/desk-writer.spec.ts` — DWB-1 reads the request's draft and the trial list by `toMatchObject` at level `draft`; DWB-2 the handed draft; DWB-3 the refusal of `alone` before the bar and the level; DWB-4 the marked trial's row. None runs at `alone`; none reads the two new keys.
- lists: no exact list of a draft's keys in `src/` or `e2e/` and no strict zod on a draft row (`fetchDrafts` reads named keys); the exact lists are the applied migrations' own proofs. `scripts/doors/manifest.txt` lines 68, 69: cells unchanged. `e2e/helpers/pool-reset-map.ts:121`: `desk_drafts` is already EXEMPT, so `held_marked_by` asks nothing; `src/test/pool-reset-map.test.ts` passes (7). `scripts/conformance/market-columns.txt:14`: no country column is added. `ai-tools.test.ts` and `schema-template.ts`'s test pass in the whole run.
- old-file-readers: the bar's `needs` — `fetchWriter` (`inbox-service.ts`), `writer-progress.ts`, `writer-levels.tsx`; `days` 0 reads as a number and never short. No key is renamed or removed.
- second-readers: `src/server/desk/writer-fixture.ts` (tables and answers a test gives; no draft row of its own) and `inbox-fixture.ts` (Lovable's): left as they are.
- environments: nothing reads an environment value anew.
- mechanisms: the bar, the record, the re-draft and the mark were read in their declaring files; each file's pre-check proves the md5 of that text equals the live body on the `db:proof` stack (Departures 1).
- premises: the bar and its days in one function (20261227130200:90) — confirmed.
- premises: a ready draft is sent only in `desk_write_record` (20261227130400:149) — confirmed.
- premises: only a ready draft is marked, once (20261227130200:271) — confirmed.
- premises: the re-draft left a marked row (20261229160000:30) — confirmed.
- premises: a whole answer's own words are question, line break, answer, or the answer alone (`writer-sources.ts:171`) — confirmed.
- premises: Help shows an answer only under a topic on and for the market (20261227111000:120) — confirmed.
- premises: one row of `desk_answers` for a key and a language (20261223230500, `PRIMARY KEY (key, language)` at line 43) — confirmed.
- premises: `placed` reads no topic's switch (`assistant.ts:77`) — confirmed; the red-first test is step 4's.
- callee-codes: no door's refusals change.
- whole-app-calls: no new call from the app.
- chunk-graph, first-download: not applicable — no file of the browser's bundle changes.
- findings: Findings below.
- gate-reach, seeded-gates: as the brief writes them; every proof opens the feature and the level for its scratch market alone and meets the bar with its own marks.
- user-cases: not applicable — no screen changes.
- permission-owner: not applicable — no permission is added or moved.
- queued: INC-1784 is this task's; INC-1785, INC-1727, INC-1765 and INC-1760's older cores stay queued.

## Departures

1. The live bodies were not read off the stack with a query: `db:proof` has no command that reads one and no other way into its database is allowed. Each redeclared body was taken from its declaring file, and the file's pre-check holds its md5 against the live one.
2. The file names are stamped `20261230110000` to `…110200`, later than the clock, so that they sort after dev's newest file and name order equals mark order.
3. File 1 is over rule 30's size note; splitting it would redeclare `desk_write_record` twice and add a stop.

## Findings

1. `desk_write_record` decides own words from the answer's switch and not from its topic's (contract 2 as written). A topic switched off between the claim and the record, a few minutes at most, would still let `alone` send that answer. Contract 5 closes the choice itself at step 4.
2. The flake ledger holds more than three lines in seven days for `shell.spec.ts` HM-2 and HM-3; INC-1118 (`docs/tracking/incidental-findings.md:6333`) names them.
