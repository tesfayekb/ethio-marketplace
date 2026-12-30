# Stage 3, Cursor's task x7: when the help AI may answer a person alone — report

Base: 8cc4c06ea · Final commit: 33a658a · Brief: docs/governance/briefs/cursor-stage3-x7.md (sha256 25e0690468e0f95a8db2a5e6217539f0148b62bf378c1a6b4652108f13415a94) · Ruling: docs/governance/briefs/cursor-stage3-x7-ruling-1.md (sha256 61def5dcc26748ad8350ca13be30f4d2fafbfad1db274c5599100eedf94f28f7)

Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on 33a658a · tree 513c0e9153b3480432fb70b2630d117a682c5256

The three MINOR: (1) file 1 is over rule 30's size note (accepted by ruling 1); (2) a topic switched off between a claim and its record (Findings 1 and 2; INC-1786); (3) `scripts/conformance/desk-writer.ts` is 319 lines, over rule 10's "about 300" (282 at the base).

## 1. Done / not done, by part and step

- Contract 1, the bar (DEC-749): done (files 1 and 4).
- Contract 2, alone sends an approved answer's own words: done (file 1); guard CF-DWR-7 done.
- Contract 3, a mark is kept when the answer is the same: done (file 1).
- Contract 4, what staff see: done (file 2).
- Contract 5, a model is offered only what Help shows (INC-1784): done (`placed`).
- Contract 6, the stamp stays: done; `src/server/ai/tasks.ts` and `src/server/desk/desk-tasks.ts` are not in the diff.
- Contract 7, control names (DEC-751): done (file 3).
- Contract 8, the document: done.
- Ruling 1 point 1 (the types patch) and point 2 (the share over a full set): done.
- Steps 0 to 6: done. Not done: nothing.

## 2. Files changed

`git diff --name-only 8cc4c06ea`:

```
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x7-ruling-1.md
docs/governance/briefs/cursor-stage3-x7.md
docs/governance/reports/cursor-stage3-x7.report.md
docs/governance/reports/cursor-stage3-x7.stop-1.md
docs/governance/reports/cursor-stage3-x7.stop-2.md
roadmap.md
scripts/conformance/desk-writer.test.ts
scripts/conformance/desk-writer.ts
src/integrations/supabase/types.ts
src/server/desk/assistant.test.ts
src/server/desk/assistant.ts
src/server/desk/writer-sources.test.ts
src/server/desk/writer-sources.ts
src/server/desk/writer.test.ts
supabase/migrations/20261230110000_bc15879f-bd5e-4c27-9124-e97cee85130e.sql
supabase/migrations/20261230110100_7ec381d0-388b-4c9e-8e1c-ed7abd97994b.sql
supabase/migrations/20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql
supabase/migrations/20261230110300_181472a8-327f-4f01-9488-deae02267933.sql
```

New files, each listed by `git ls-files`: the two briefs, the three reports and the four migrations.

## 3. Behaviour contract — answer tables before → after

| What | At the base | Now |
| --- | --- | --- |
| `desk_writer_bar`: `met` | 200 marks, 97 in 100 right, none harmful, 14 days first mark to last, share not slipping | 100 marks, 97 in 100 right, none harmful, share not slipping; no days |
| `desk_writer_bar`: `slipping` | share of the newest marks under 97 in 100 | the same, read only once there are as many marks as the bar's count |
| `desk_writer_bar`: keys | `needs` with `reviews`, `right_percent`, `days` | the same keys; `days` is 0 |
| `desk_write_record`: a ready draft at `alone` | sent | sent only when the text is an approved answer's own words; else `ready` |
| `desk_write_record`: a practice question with a held mark | no held mark existed | the mark returns on the same answer or the exact text, and acts as a mark made then |
| `desk_write_redraft_core` | marked practice rows stay | a marked practice row of another stamp waits again and keeps what it held |
| `admin_desk_draft_mark` | writes the mark | the same, and `mark_kept` false |
| `admin_desk_drafts` rows | 15 keys | the same, plus `own_words` and `kept` |
| `desk_own_words`, `desk_writer_slips` | none | new, closed to browser roles |
| `desk_write_claim` | | comment only |
| `placed` | an answer whose place has a topic and is for the market | the same, and the topic is on and for the market |
| `forMarket` | private in `writer-sources.ts` | exported from `assistant.ts`, one rule for both |
| `desk_answers.answer` | the texts read on production on 30 December | 62 rows (31 keys, `en` and `am`) take the new text where the row still holds the old one |

No door's name, arguments, refusals or grants change. No screen changes.

## 4. Censuses

The STEP 1 census is in `cursor-stage3-x7.stop-1.md`. Read again on the final tree:

- `placed` is defined at `src/server/desk/assistant.ts:102`; its two callers are `assistant.ts:136` (the case's market and the answer read) and `writer-sources.ts:202` (the request's or the trial's market and the answer read). Neither changes what it passes.
- `forMarket`: `assistant.ts:74`, used at `assistant.ts:94`, `assistant.ts:124` and `writer-sources.ts:157`.
- Test ids `DSA-12`, `DSA-13` and `CF-DWR-7`: free in `src`, `scripts` and `e2e` before they were written.
- Specs that read a draft or the level: `e2e/desk-writer.spec.ts` alone (`rg` over `e2e/` for the drafts' doors, tables and ids; the hits in `legal-certify.spec.ts` are its own legal drafts).

## 5. Tests

Added:

- `DSA-12`: an answer under a switched-off topic is not offered, and naming it is refused with no record.
- `DSA-13`: an answer under another market's topic is not offered; one under the case's market's topic is; with no market, only a topic for every market counts.
- `CF-DWR-7`: the record writes the letter only past a refusal that reads `own_words`; four planted bodies are refused (no condition; joined by `AND`; inside another branch; the letter written first).

Changed:

- `DSA-1`: its exact list of filtered reads gains `["help_topics", "is_on", true]`.
- `writer-sources.test.ts` and `writer.test.ts`: the fixtures gain the topic row their places stand under.
- `CF-DWR-3`: the bar's two numbers (the brief's contract 1).

Red first: with `placed` as at the base, `DSA-1`, `DSA-12` and `DSA-13` failed (`3 failed | 10 passed (13)`); the model was handed `e2e_shut` and `e2e_there`.

Unit and guard totals: `bunx vitest run scripts --maxWorkers=2`: `Test Files  238 passed (238)` · `Tests  1374 passed | 1 skipped (1375)`.

Browser, by id, on ethio-staging's scratch rows, both projects, retries 0: `bun run e2e:local -- e2e/desk-writer.spec.ts --grep "DWB-" --retries=0` → `8 passed (50.9s)`; 0 `[ssr-error]` lines in the run's output. No spec file is changed, so no J-audit line.

`bun run typecheck` and `bun run lint`: clean. `bun run checks` on tree `513c0e9`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1119s`. Its fast line: `checks (fast): 28 PASS · 0 FAIL · 1028s`. NOT RUN: the steps that exist only in a GitHub run (scope, lovable-guard-ran, red-law, e2e, promote, the SARIF upload), the dependency installs, the job-times fetch, actionlint and gitleaks (linux binaries; this computer is darwin/arm64) and the staging preflight.

## 6. K2 — siblings that bypass the mechanism

Greps: `desk_answer_places|help_topics|help_page|forMarket|markets.length === 0|countries.length === 0` over `src/`; `desk_answers|desk_answer_places` over `src/server`.

- `desk_assist_record` (`supabase/migrations/20261223230500_9a2c5f37-08d1-4be6-a94f-6b73e0d5c806.sql:141`) re-reads the named answer's switch, not its place or topic. The choice is `placed`'s; Findings 2.
- `src/server/desk/learn.ts:44` reads approved questions without topics, so that a proposal does not repeat one. Nothing from it reaches a person. Left.
- `src/routes/api/categories.tree.ts:115` has its own `forMarket` for the category tree's market view, and `src/i18n/menu-languages.ts:26` picks languages by market. Other concerns. Left.

## 7. Allowlists and guards

No allowlist file is in the diff. `scripts/conformance/desk-writer.ts`: `CF-DWR-3` holds two numbers and sets aside `jsonb_array_length(…)` as a bound; `CF-DWR-7` is new, with no allowlist. Its test file runs 7 tests, all passing; it is discovered by `test:unit` and named in `wired.test.ts`.

## 8. Strings

No translation key is added or changed. The 62 new Help answer texts are data in `desk_answers`, the supervisor's own, copied by script from `help-answers-x7.tsv` into file 3, each with the sha256 of its text; none was typed here.

## 9. Migrations

| File | sha256 | Mark | Pairing line |
| --- | --- | --- | --- |
| `20261230110000_bc15879f-bd5e-4c27-9124-e97cee85130e.sql` | `dc0549d77cebc4d437c78d960cabb2da559e615e6b0085ccff9a8025a2170409` | `20261230130000` | apply bc15879f → expect mark 20261230130000 |
| `20261230110100_7ec381d0-388b-4c9e-8e1c-ed7abd97994b.sql` | `2376ce4646af0f1b91b0cfd2d443bcc01347af5c19291b6e6a709d346b91dcc6` | `20261230130100` | apply 7ec381d0 → expect mark 20261230130100 |
| `20261230110200_c3307b83-361c-4b09-b2b1-978bbaad5329.sql` | `cb8318fb5c619244c9ced5ace79d949155c5ad3b08b0f0282a7cbc1363ddbac4` | `20261230130200` | apply c3307b83 → expect mark 20261230130200 |
| `20261230110300_181472a8-327f-4f01-9488-deae02267933.sql` | `4ac6f71763e7c052806dd609f8a04f73d1d4db6557e61217503e8ad0d80bc236` | `20261230130300` | apply 181472a8 → expect mark 20261230130300 |

All four are on ethio-staging (the operator's runs, read back by the supervisor). Production's apply follows the merge.

`db:proof` on the final tree:

- `db:proof PASS — applied 819/819, acceptance check OK (230 write doors), CLI 2.120.0, cold, 221 s`
- `db:proof PASS (production-shaped) — applied 819/819, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 222 s`

## 10. Departures

1. The live function bodies were not read by a query (`db:proof` has no command for it): each was taken from its declaring file, and the file's pre-check holds its md5 against the live one. Accepted by ruling 1.
2. The migration file names are stamped `20261230110000` to `…110300`, after the clock, so that they sort after dev's newest file. Accepted by ruling 1.
3. File 1 is over rule 30's size note; splitting it would redeclare `desk_write_record` twice. Accepted by ruling 1.
4. `forMarket` moved from `writer-sources.ts` to `assistant.ts` and is exported, so `placed` and the writer's notes share one rule. `writer-sources.ts` changes by that import alone.
5. Assertions changed: section 5.
6. `CF-DWR-7` accepts the form the record uses (a refusal that returns before the letter, inside no other `IF`). A later body that wraps the letter in `IF … own_words` instead would be refused until the guard is widened.
7. Names decided here: the held columns, the audit actions `desk.draft_marks_held` and `desk.draft_mark_kept`, the test ids.
8. One shell command was refused by the hook (rule 50: code handed to an interpreter on standard input). Nothing ran; the same fixture edits were made with the editor tool.
9. `dev` moved during the task (to `861b6da38` at the push). None of its files is in this diff and a trial merge is clean; it was not brought in.

STOPs and rulings: stop 1 (the migration stop, three files); ruling 1; stop 2 (the fourth file); `continue`.

## 11. CI

The base's CI, read at stop 1 (the commit is the base's):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `8cc4c06eabcc747df634920e7c895fca4fd014f4` (short `8cc4c06`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T06:17:00Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52691443269
```

No red of an earlier turn was met.

This pull request's earlier reds:

- Run 52706362372 (`12643fffb`, stop 1): the staging preflight alone. Class (a): three files not yet applied.
- Run 52723635116 (`73ac38701`, stop 2): the staging preflight alone. Class (a): the fourth file not yet applied.
- Run 52733486249 (`73ac38701`, started by `gh pr ready`): cancelled by the final push. Class (d). Its verdict job reads as failed because the lanes were skipped (`lanes=skipped`); no test ran. Not re-run.

The final run, on `6bd0af815` (the last code commit `33a658a` and the report's header alone), for this branch:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `6bd0af8159de1785cbdf058253559b568b99c53d` (short `6bd0af8`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T11:11:54Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52733503707
```

`gh pr checks 294`: every check passes, the sixteen numbered lanes and the smoke, e-mail, webkit and repeat lanes, the staging preflight, the component tests, the red law and the page-size budget included; `Lovable branch guard (DEC-413)` and `Promote to main` are skipped on this pull request. No red on this run and no re-run. The flake ledger holds no line for it.

## 12. Limits

- No screen is in this task. The level's page still lists its line about days, now with 0 needed, and the list of drafted answers does not yet show `own_words` or `kept`: Lovable's task follows.
- Whether a practice answer is right is judged by staff at the level's page; no test judges it.
- Local runs use the stand-ins; no model or provider was called.
- A topic switched off between a claim and its record (a few minutes at most) can still be answered from (INC-1786).
- No browser test runs at the level `alone` or reads the two new keys; the migrations' own proofs cover both.
- Production was not read or applied here.
- The steps `bun run checks` names NOT RUN (section 5).

## 13. Findings

1. `desk_write_record` decides own words from the answer's switch and not from its topic's (contract 2 as written; `20261230110000_…sql:189`, through `desk_own_words`). Filed by the supervisor as INC-1786.
2. `desk_assist_record` re-reads the answer's switch and not its place or topic (`20261223230500_…sql:141`). The same window as Findings 1, for the assistant; it belongs with INC-1786.
3. The flake ledger held more than three lines in seven days for `shell.spec.ts` HM-2 and HM-3 (read at stop 1); INC-1118 (`docs/tracking/incidental-findings.md:6333`) names them.

## 14. Records

DEC — DEC-749 built (the bar without days, alone sends only an approved answer's own words, a mark kept when the answer is the same) and DEC-751 built (the Help answers name a control as the screen does).

INC — INC-1784 closed by cursor-stage3-x7: `placed` reads the topic's switch and markets, as `help_page` does (`DSA-12`, `DSA-13`).

INC — the supervisor's correction S1359 (ruling 1): a change of the stamp empties every practice mark, so the share of the newest marks is read only over a full set; the file `20261230110300_181472a8-327f-4f01-9488-deae02267933.sql` (`desk_writer_slips`).

INC — filed by the supervisor as INC-1786: a topic switched off between a claim and its record; `desk_assist_record` shares the window.

register row — under "a drafted answer": cursor-stage3-x7; the desk writer's guards are CF-DWR-1 to CF-DWR-7 (`scripts/conformance/desk-writer.ts`); which Help answers a model is offered is `placed` (`src/server/desk/assistant.ts`), with `forMarket` as the one market rule.

changelog — Stage 3 x7: the help AI's bar is 100 marked answers, 97 in 100 right and none harmful, with no count of days; alone it sends only an approved Help answer in its own words; a staff mark is kept when the answer is the same; a model is offered only what the Help page shows; the Help answers name controls as the screen does.

slip — an executor command that fed code to an interpreter on standard input was refused by the hook; nothing ran.

## WHAT THE OPERATOR SETS

1. At the merge: nothing.
2. After the production apply, the Help page shows the new answer texts at once.
3. Within minutes, the practice questions marked under an older stamp are answered again by themselves. Those whose text changed wait under **To check**.
4. Mark the practice answers in one sitting: **Admin**, **Help**, **Drafted answers**.
5. When the level's page says the bar is met, set **Answers alone**, for every market or one.
