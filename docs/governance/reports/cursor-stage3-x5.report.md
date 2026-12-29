# Stage 3, Cursor's task x5: the help writer corrected, and four repairs — report

Base: 529c0a312 (the lane branched from dev `0282dd852`) · Final commit: 47ba550 · Brief: docs/governance/briefs/cursor-stage3-x5.md (sha256 bace83157db18d2ebc1d83f793d8325c1f9054a8a7fe55f683632e133a8f2109) · Ruling 1: docs/governance/briefs/cursor-stage3-x5-ruling-1.md (sha256 a6cb476abe967a61634f1a52af3e7f7ab73ce03389f7461607aa07b643dd1973)
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on 47ba550 · tree 2302409698f047255752f81e24f0128e4b4730e2

The three MINOR, all listed below: a practice draft `left` with no stamp waits again only when the stamp changes (Departures 1); DWB-4 against a database whose minute job runs (Limits); one stale sentence in the person's-side section of the feature document (Findings 1).

## 1. Done / not done, by part and step

| Part | State |
| --- | --- |
| Contract 1, the two tasks at version 2 | done |
| Contract 2, a practice question drafted again | done (migration 1, applied to ethio-staging) |
| Contract 3, `auto_sent` | done (migration 2, applied to ethio-staging) |
| Contract 4, the Help answers' retired words | done (migration 3, applied to ethio-staging) |
| Contract 5, the confirmation mail's address | done |
| Contract 6, the document | done |
| Contract 7, the answer already read | done |
| CF-DWR-5 | done |
| Steps 0 to 3 | done; stop report `cursor-stage3-x5.stop-1.md` |
| Steps 4 to 6 | done, under ruling 1 |

Not done: nothing in the brief.

## 2. Files changed

`git diff --name-only 0282dd852` (the branch point; Departures 7), with this report:

```
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x5-ruling-1.md
docs/governance/briefs/cursor-stage3-x5.md
docs/governance/reports/cursor-stage3-x5.report.md
docs/governance/reports/cursor-stage3-x5.stop-1.md
roadmap.md
scripts/conformance/ai-task-versions.txt
scripts/conformance/desk-writer.test.ts
scripts/conformance/desk-writer.ts
src/features/admin-inbox/case-keys.census.test.ts
src/features/admin-inbox/inbox-fixture.ts
src/integrations/supabase/types.ts
src/routes/api/public/contact.test.ts
src/server/ai/tasks.ts
src/server/desk/assistant.test.ts
src/server/desk/assistant.ts
src/server/desk/case-mail.ts
src/server/desk/desk-tasks.ts
src/server/desk/writer-sources.test.ts
src/server/desk/writer-sources.ts
src/server/desk/writer.test.ts
src/server/desk/writer.ts
supabase/migrations/20261229160000_1bb317fa-2659-4c71-926c-6f4aa69e17a8.sql
supabase/migrations/20261229160100_1a8f1321-3305-4973-a45c-e8111c3e98b2.sql
supabase/migrations/20261229160200_aaf19cf0-f44b-487a-9e3d-57406a5d8813.sql
```

## 3. Behaviour contract — before → after

| Function or door | Before | After |
| --- | --- | --- |
| `desk_write`, `desk_write_check` | version 1 | version 2, the brief's words |
| the check's answer | `supported`, `harm` | `supported`, `responds`, `harm`, each `yes` or `no` |
| writer, `harm` not `no` | handed, `harm` | unchanged |
| writer, `supported` not `yes` | handed, `unsupported` | unchanged |
| writer, `responds` not `yes` | no such answer | handed, `unsupported` |
| writer, a check with a fourth value or a key missing | handed, `unusable` (two keys) | handed, `unusable` (three keys) |
| writer, a request's draft | reads no case | reads the case's `question` and leaves that Help answer out of its sources; a failed read throws, as the other source reads do |
| writer, a practice question | reads no case | unchanged |
| the writer's stamp | tasks at version 1 | tasks at version 2: the bar counts from none |
| assistant, `desk_answer` choices | every approved answer placed for the market | the same without the answer the case was written from; with none left, the case is sorted and left to a person |
| confirmation mail's link | `/contact/confirm?token=…` | `/help/confirm?token=…` |
| `GET /api/public/contact/confirm` | 303 to `/contact/confirm` | 303 to `/help/confirm` (it reads the same constant); `POST` unchanged |
| `desk_write_claim` | claims | first sends unmarked `ready`, `handed` or `left` practice drafts of another stamp back to `waiting`; name, arguments, answer and grants unchanged |
| `admin_case`'s `draft`, `admin_desk_drafts`' rows | no `auto_sent` | `auto_sent`: the time the server sent it alone, else null |
| `desk_answers`, `desk_answer_places` | the seeded words and `/contact` steps | contract 4's words and `/help/contact`; a row staff changed stays |

## 4. Censuses

The census of STEP 1 is in `cursor-stage3-x5.stop-1.md`, §Census. Added in steps 4 to 6:

- `git grep -nE "DWR-17|DWR-18|DWR-19|DSA-11|CF-DWR-5" 0282dd852 -- src scripts e2e`: no match; the ids were free.
- `rg "desk_answers|desk_answer_places|placed\(|caseAsked|staff_cases\"" src` without tests and generated files: the model-facing readers of Help answers are `src/server/desk/assistant.ts:117` and `src/server/desk/writer-sources.ts:162`, both behind `placed`.
- `rg "CONFIRM_PAGE|contact/confirm" src docs/features`, without tests and generated files: `case-mail.ts:21,23,76` and `contact.confirm.ts` (the constant and its one reader), `contact-service.ts:220` (the API route, unchanged), `help_.confirm.tsx:9` and `contact-search.ts:104` (the moved page address, kept for mails already sent), and the document's lines 46 (corrected) and 329 (Findings 1).
- `rg "deskWriteCheckStandIn|admin_desk_drafts|desk_write_record|desk_write_claim|/help/confirm" e2e`: `desk-writer.spec.ts` alone reads a draft or the check's stand-in; `crawl-pages.ts:51` already lists `/help/confirm`.
- The claim's answer holds `request` (`20261227130400`, and the redeclaration in `20261229160000`), which the writer now reads.

## 5. Tests

Added:

- DWR-17 (`writer.test.ts`): `responds` no is handed `unsupported`; a fourth value or a missing key is `unusable`.
- DWR-18 (`writer-sources.test.ts`): the read answer is left out in the letter's language and in the base one; every other source stays.
- DWR-19 (`writer.test.ts`): a request's draft leaves out the case's answer; with none named it is there; a practice question reads no case.
- DSA-11 (`assistant.test.ts`): the read answer's key does not travel and is refused if named; with no other answer the case waits for a person.
- CF-DWR-5 (`desk-writer.test.ts`): the real writer passes; a planted writer reading two keys, one wanting both noes, and a two-key shape are found.

Changed, with the reason:

- CTI-4 and CCN-1 (`contact.test.ts`): the expected address is `/help/confirm` (contract 5).
- `writer.test.ts`'s `checked()` helper and `writer-sources.test.ts`'s `ask` gained the new field; `assistant.test.ts`'s case read answers `question`.
- `inbox-fixture.ts`: `caseDraft` and `draftRow` take `auto_sent: null`.
- `case-keys.census.test.ts`: `auto_sent` in `NOT_DRAWN` (Departures 3).

Red-first: with the read-answer filter and the `responds` condition taken out, DWR-17, DWR-18, DWR-19 and DSA-11 failed (4 failed, 33 passed); both were then restored.

Totals: `src/server/desk` and `src/features/admin-inbox`, 22 files, 170 tests passed. `bunx vitest run scripts --maxWorkers=2` on the final code tree: 236 files, 1368 passed, 1 skipped. `bun run typecheck` and `bun run lint`: clean.

`bun run checks`, on the tree of `e7eaa2c07` (the one later commit changes one sentence of the feature document; it had the format check and the laws after it):

```
checks (fast): 28 PASS · 0 FAIL · 1224s
checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1322s
```

NOT RUN: the steps that need a GitHub run or the Actions API (scope, lovable-guard-ran, red-law, the e2e merge steps, the SARIF upload and its warning); every dependency install (already installed); actionlint and gitleaks (Linux binaries, this machine is darwin/arm64); dev's job times (would make the clone shallow); the staging preflight (needs the credentials the script never holds); promotion (CI's alone).

Browser, by id (`bun run e2e:local -- e2e/desk-writer.spec.ts --grep "DWB-" --retries=0`, against ethio-staging): DWB-1 to DWB-4 in `mobile-360` and `desktop-1280`, `8 passed (50.8s)` on the run whose whole log was kept, with 0 `[ssr-error]` lines; an earlier run of the same command also passed 8. No file under `e2e/` changed. CI on the pull request proves the rest.

## 6. K2 — siblings that bypass the mechanism

- Help answers given to a model: `assistant.ts` and `writer-sources.ts`, both through `placed`. `src/server/desk/learn.ts:44` reads approved answers to propose new ones; it replies to nobody and contract 7 does not cover it. Left as it is.
- The case's market and read answer: `caseAsked` is the one reader in the desk's server code. `src/server/messages/report-review.ts:110` reads `staff_cases` for reports, another concern.
- The check's three words: `deskWriteCheckOk` and the writer's hand-over; no other reader (`rg "supported" src/server`).

## 7. Allowlists and guards

No allowlist changed (`git diff --stat 0282dd852` over `scripts/conformance/*-allowlist.txt`, `scripts/doors/**` and `scripts/*allowlist*`: empty). One guard added: CF-DWR-5 in `scripts/conformance/desk-writer.ts`, with its planted cases in `desk-writer.test.ts`; no allowlist. `ai-task-versions.txt`: `desk_write` and `desk_write_check` at 2.

## 8. Strings

No key of `src/i18n` changed (`git diff 0282dd852 -- src/i18n`: empty). Migration 3 changes the words of Help answer rows, only where a row holds its seeded text:

| Row | EN | AM |
| --- | --- | --- |
| the button's words, any key (was `Write to us` / `ይጻፉልን`) | Contact us | ያግኙን |
| `ad_category` | Choose the closest one. If something is really missing, contact us and say which. | በጣም የሚቀርበውን ይምረጡ። በእርግጥ የጎደለ ነገር ካለ ያግኙንና የትኛው እንደሆነ ይንገሩን። |
| `data_copy` | Contact us and choose My personal data. We answer in My requests. | ያግኙንና «የግል መረጃዬ» የሚለውን ይምረጡ። በ«ጥያቄዎቼ» ውስጥ እንመልስልዎታለን። |
| `else_place` | Contact us with the country and the name of the place. | የአገሩንና የቦታውን ስም ይዘው ያግኙን። |
| `else_broken` | Load it again. If it still fails, contact us: which page, and what you pressed. | ገጹን እንደገና ይክፈቱ። አሁንም ካልሠራ ያግኙን፤ የትኛው ገጽ እንደሆነና ምን እንደተጫኑ ይንገሩን። |
| `else_idea` | We read every one. Contact us. | እያንዳንዱን እናነባለን። ያግኙን። |
| `acc_password` | Open My settings, then Sign-in and security. | በእኔ ቅንብሮች ውስጥ መግቢያ እና ደህንነት የሚለውን ይክፈቱ። |

## 9. Migrations

Landed at the migration stop, applied to ethio-staging by the operator's run 52463172065 (ruling 1), not edited since.

| File | sha256 | Mark | Pairing |
| --- | --- | --- | --- |
| `20261229160000_1bb317fa-2659-4c71-926c-6f4aa69e17a8.sql` | `8281381395e6625226e347e594eee44e340ac409269d738914ec595d128ccf9e` | `20261229170000` | apply 1bb317fa → expect mark 20261229170000 |
| `20261229160100_1a8f1321-3305-4973-a45c-e8111c3e98b2.sql` | `82cb8ea2e0a0fbc68d6189327b77f8558b0b3099570c9fd36a4b30d9f59a6554` | `20261229170100` | apply 1a8f1321 → expect mark 20261229170100 |
| `20261229160200_aaf19cf0-f44b-487a-9e3d-57406a5d8813.sql` | `ab70c05a76709c90d4a11abffd6e606fb4b0de25e623dfbef9c5f76e8a78d014` | `20261229170200` | apply aaf19cf0 → expect mark 20261229170200 |

`bun run db:proof --fresh` on the final tree, last line:

```
db:proof PASS (production-shaped) — applied 811/811, the turn's 3 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 218 s
```

## 10. Departures

1 to 6 are the stop report's, accepted by ruling 1 §2: (1) a `left` practice draft with no stamp waits again only for the call that changes the stamp; (2) contract 2's work is in the service-only `desk_write_redraft_core`; (3) `case-keys.census.test.ts` names `auto_sent` in `NOT_DRAWN`; (4) the file stamps are ahead of the clock to follow dev's newest file; (5) the branch starts at dev `0282dd852`; (6) the live bodies are pinned by the md5 pre-check, not read on the proof stack.

7. Section 2 reads from the branch point `0282dd852`: from `529c0a312` the diff also carries the lanes dev merged in between.
8. Files outside SCOPE's areas, each asked for by name: `inbox-fixture.ts` (the census's second readers), `contact.test.ts` (contract 5's unit test), `types.ts` (ruling 1 §1's patch), `case-keys.census.test.ts` (Departures 3).
9. The census item says the check's third key joins what `ai-response-schema.test.ts` and `response-schema.test.ts` expect. They name task ids and read each shape from the task itself; neither changed.
10. `marketOf` became the exported `caseAsked`, which answers the market and the read answer in one query. The exclusion is inside `placed`, which now takes the read answer, so neither caller can leave it out.
11. The document: besides the assistant's and the writer's sections, one sentence of "The contact route" (line 46) now gives the mail's new address.
12. No browser spec changed: DWB-1 to DWB-4 read drafts with `toMatchObject`, and `auto_sent`'s value and keys are proven in migration 2.

Stops and rulings: stop 1 (migration), ruling 1 (continue, with the types patch).

## 11. CI

The base's run, from `origin/ci-evidence:docs/tracking/ci-status.md`; its commit is `origin/dev`'s head:

```
# CI Status (auto-generated — do not edit by hand)
- Commit: `0282dd852f8b48fd50d7efc6cad4f3bcb39127ff` (short `0282dd8`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-29T04:58:44Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52451312890
- Lanes: skipped — the code tree was proven by run 52438446397 (pull_request, cursor/wider-market-files, head cf211cd)
```

No red of an earlier turn was fixed here. Run 52460205251 (head `01ff7b60b`, the stop's push) failed in one job, `E2E preflight (migration parity, staging)`: class — staging behind, by the three files, the stop's expected red; applied since.

Runs after the final push, on `0fd7c7d22` (the report commit, whose code tree is that of `47ba550`): no red, no fix push, no re-run. `gh pr checks 286`:

```
pass     Analyze (actions)
pass     Analyze (javascript-typescript)
pass     Analyze (python)
pass     Browse-path guard (no RBAC seam on the marketplace path, with self-test)
pass     Build, typecheck, lint
pass     Changed test files, each alone
pass     CodeQL
pass     Component tests
pass     Dependency vulnerability audit (enforcing on high/critical)
pass     E2E (Playwright, ethio-staging)
pass     E2E lanes / Backend images (DEC-309)
pass     E2E lanes / Lane 1 on temporary Supabase
pass     E2E lanes / Lane 10 on temporary Supabase
pass     E2E lanes / Lane 11 on temporary Supabase
pass     E2E lanes / Lane 12 on temporary Supabase
pass     E2E lanes / Lane 13 on temporary Supabase
pass     E2E lanes / Lane 14 on temporary Supabase
pass     E2E lanes / Lane 15 on temporary Supabase
pass     E2E lanes / Lane 16 on temporary Supabase
pass     E2E lanes / Lane 2 on temporary Supabase
pass     E2E lanes / Lane 3 on temporary Supabase
pass     E2E lanes / Lane 4 on temporary Supabase
pass     E2E lanes / Lane 5 on temporary Supabase
pass     E2E lanes / Lane 6 on temporary Supabase
pass     E2E lanes / Lane 7 on temporary Supabase
pass     E2E lanes / Lane 8 on temporary Supabase
pass     E2E lanes / Lane 9 on temporary Supabase
pass     E2E lanes / Lane email on temporary Supabase
pass     E2E lanes / Lane repeat on temporary Supabase
pass     E2E lanes / Lane smoke on temporary Supabase
pass     E2E lanes / Lane webkit on temporary Supabase
pass     E2E lanes / Summarize temporary backend lanes
pass     E2E preflight (migration parity, staging)
pass     First-paint bundle budget (gzipped ceiling)
pass     Gitleaks secrets scan
pass     Hardcoded string scan (enforcing)
pass     Import gate guard (with self-test)
pass     Listing-write seam guard (with self-test)
skipping Lovable branch guard (DEC-413)
pass     Lovable branch guard ran (INC-1460)
pass     Marketplace weight guard (no heavy deps on the first-paint path)
pass     Migration linter (with self-test)
skipping Promote to main (fast-forward on green)
pass     Red law: no third push after two reds (INC-1681)
pass     Scope (docs-only push, DEC-365)
pass     Semgrep (enforcing on ERROR)
pass     Semgrep OSS
pass     i18n used-on map is fresh (U4i ②)
```

46 pass, 2 skipping (Lovable branch guard (DEC-413); Promote to main (fast-forward on green)).

`branches/cursor/stage3-x5/ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)
- Commit: `0fd7c7d22f67e6c3c16b58dc3c5e2c7072a20fe8` (short `0fd7c7d`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-29T07:42:12Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52471889616
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-6955d94500c8… (0 read)
```

Run 52471871652 (head `01ff7b60b`, started by `gh pr ready`) was superseded by the push: every job cancelled and no lane run; its one `failure` is the E2E verdict job finding the lanes skipped (class d).

## 12. Limits

- DWB-4 records its trial draft under its own stamp and then marks it. A server whose minute job runs between the two would send the draft back to waiting. CI's temporary backend holds the scheduled jobs and no lane runs against ethio-staging (ruling 1 §3); it passed here.
- No screen in this task.
- One flaky pass in run 52471889616, in the flake ledger: SRCH-7 (`search.spec.ts`, `desktop-1280`, shard 15). The task changes nothing in search; it is the only SRCH-7 line in the ledger.
- The quality of a real model's answers under version 2 is not proven here: local runs and CI use the stand-ins. The supervisor reads the re-drafted practice set on production, then people judge at the level's page.
- The live function bodies were not read on the proof stack (Departures 6).
- The `bun run checks` NOT RUN items of section 5.

## 13. Findings

1. `docs/features/staff-desks.md:329`, in the person's-side section: it still says `/contact/confirm` is "the address the mail's link reaches". The mail now links `/help/confirm`. The brief reserves that section for lovable-lx9, so it is left; one clause to change.

## 14. Records

INC — INC-1771 closed by cursor-stage3-x5: the Help answers' rows no longer say the retired button words; their steps open `/help/contact`.

INC — INC-1772 closed by cursor-stage3-x5: `admin_case`'s draft and `admin_desk_drafts` say when an answer was sent alone (`auto_sent`); the screens' words are Lovable's.

INC — INC-1775, its sentence closed by cursor-stage3-x5: `acc_password` no longer promises a password or a code first.

INC — INC-1779 closed by cursor-stage3-x5: a request written from a Help answer is never answered with that answer, by the assistant or among the writer's sources.

DEC — under DEC-738: the writer's tasks are at version 2 (the answer must respond to the very question; yes or no first; an approved answer's own sentences). A change of either task sends the unmarked practice questions back to be answered again and starts a new count.

register row — a drafted answer: add cursor-stage3-x5; guard CF-DWR-5 (`scripts/conformance/desk-writer.ts`): the check's three keys, each `no` handed over. The one reader of Help answers a model may be given, `placed`, leaves out the answer the case was written from.

changelog — cursor-stage3-x5: the help writer at version 2; unmarked practice questions re-drafted when the tasks change; staff see when an answer was sent alone; the Help answers' button words and password sentence corrected; the confirmation mail links `/help/confirm`; an answer already read is not sent back.

slip — a command of this turn named the E2E values file to test whether it exists; the shell hook refused it before anything ran, and nothing was read. The set-check was then made on the variable's name alone.

## What the operator sets

1. Nothing at the merge.
2. Apply the three files to production before Publish.
3. After the apply and Publish, the practice questions you have not marked are answered again by themselves within about two hours.
4. The 13 you marked keep their marks under the old stamp and no longer count.
5. Mark again only after the supervisor has read the new answers.
