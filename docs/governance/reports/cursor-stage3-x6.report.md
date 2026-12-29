# Stage 3, Cursor's task x6: a Help answer is sent in its own words — report

Base: 5eb856c3d (the lane branched from dev `8b26a2b10`) · Final commit: c3a7f09 · Brief: docs/governance/briefs/cursor-stage3-x6.md (sha256 2320b9b0edfb1b4d3865afd1837d3b5ab431348428aa4aab882f8c2c975f9efe)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on c3a7f09 · tree df75ab777312f5b092d4673f48628f3da0d87b26

The two MINOR, both listed below: the later piece of a Help answer cut in two carries no `Help question:` label (Departures 6); the answer shape's 900-character bound still holds for a model's answer that is not used (Departures 7).

## 1. Done / not done, by part and step

| Part | State |
| --- | --- |
| Contract 1, a whole Help answer | done |
| Contract 2, the writer sends it as it stands | done |
| Contract 3, the two tasks at version 3 | done; both instructions copied from the brief by script and compared equal |
| Contract 4, the document | done |
| CF-DWR-6 | done |
| Steps 0 to 5 | done; no stop |

Not done: nothing in the brief.

## 2. Files changed

`git diff --name-only 8b26a2b10` (the branch point; Departures 1), with this report:

```
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x6.md
docs/governance/reports/cursor-stage3-x6.report.md
roadmap.md
scripts/conformance/ai-task-versions.txt
scripts/conformance/desk-writer.test.ts
scripts/conformance/desk-writer.ts
src/server/ai/tasks.ts
src/server/desk/desk-tasks.ts
src/server/desk/writer-sources.test.ts
src/server/desk/writer-sources.ts
src/server/desk/writer.test.ts
src/server/desk/writer.ts
```

New files: the brief and this report.

## 3. Behaviour contract — before → after

| Function | Before | After |
| --- | --- | --- |
| `writerSources`, an answer in the letter's own language | `text` = question, line break, answer, links masked | `text` = `Help question: …`, line break, `Help answer: …`, links masked as before; `ownWords` = question, line break, answer as stored, or the answer alone past 2000 characters; on every piece |
| `writerSources`, a base answer for a letter of another language | question, line break, answer | unchanged; no `ownWords` |
| `writerSources`, every other kind, the order, the ceilings, the reads | — | unchanged |
| `desk_write` | version 2 | version 3, the brief's words; same model |
| `desk_write_check` | version 2, `GEMINI_TEXT_MODEL`, `answer` up to 900 | version 3, the brief's words, `REVIEWER_MODEL`, `answer` up to 2000 |
| answer shapes, deadlines | — | unchanged |
| `deskWriteOk`, a whole Help answer named | the model's answer judged | only the source numbers judged; the model's answer may be empty |
| `deskWriteOk`, none named | three judgements of the model's answer | unchanged |
| writer, a whole Help answer named | records the model's answer and every named source | records the own words of the first whole answer in the model's order, and that source alone |
| writer, the check of a whole Help answer | the model's answer against the named sources; `harm`, `supported`, `responds` | those words as Answer and as the one source; `responds` other than `yes` hands over as `unsupported`; `supported` and `harm` are not read |
| writer, every other reply | three judgements | unchanged |
| writer, `cannot`, `language`, a failed call, an unusable answer or check | — | unchanged |
| the writer's stamp | version 2, the text model twice | version 3, the text model and the reviewer's model: the bar counts from none |

Screen feeds: none changed. The line break is kept on the request's card (`src/features/admin-inbox/draft-card.tsx:49`), in an opened row of the list (`draft-opened.tsx:49`) and in the letters staff and the person read (`case-view.tsx:301`, `src/features/contact/request-view.tsx:248`), all `whitespace-pre-wrap`. It is not kept in the list's row cell (`drafts-page.tsx:209`), where `CutText` draws one line (`src/components/ui/cut-text.tsx:30`, `whitespace-nowrap`). The level's page (`writer-levels.tsx`) draws no draft text.

## 4. Censuses

Line numbers of the census are at the branch point `8b26a2b10` unless marked "now".

- consumers: `git grep -nE "WriterSource|writerSources|guideSources|withinCeilings|deskWriteOk|writerStamp|\"desk_write(_check)?\"" 8b26a2b10 -- src e2e scripts`. A `WriterSource` is read by `src/server/desk/writer.ts:63,67,75`, `writer-sources.test.ts:60` and, for Guide sources alone, `scripts/conformance/desk-writer.ts:41`. `deskWriteOk` has one reader, `src/server/ai/tasks.ts:1235`. Either task's version or model is read by `writerStamp` (`writer.ts:45`, used at `:134` and by `writer.test.ts:149`) and by the version record (`ai-task-versions.txt:14,15`, GWC-16). Named by id alone: `gateway.test.ts:659,660`, `response-schema.test.ts:48,49`, `desk-writer.ts:113`, and the deadlines at `writer.ts:122`. The censuses over the whole registry are under lists. Nothing under `e2e/` reads any of them.
- definition: confirmed. A row of `desk_answers` that is on and in the letter's language (`answersIn`, `writer-sources.ts:181` now), placed under a topic for the market or every market (`placed`, `assistant.ts:77`), without the answer the request was written from. For a letter in the base language the base rows are its own.
- tests: `writer.test.ts` reads what is sent to both models and what is recorded, now with DWR-20 to DWR-25. `writer-sources.test.ts` reads the sources, now with their labels and `ownWords`. `scripts/conformance/desk-writer.test.ts` reads the writer's file, now with CF-DWR-6. `case-minute.test.ts` mocks `deskWriteWork` and reads the order of the steps and the counts; unchanged. `e2e/desk-writer.spec.ts` reads the two stand-ins' replies and the claim and record functions; unchanged.
- lists: `ai-task-versions.txt` takes both lines at 3; `gateway.census.test.ts` needed no change. `ai-providers.test.ts`, `ai-tools.test.ts`, `ai-response-schema.test.ts`, `response-schema.test.ts` and `wired.test.ts` pass unchanged.
- old-file-readers: the instructions are read only by `tasks.ts:1220,1248` and, as a hash, by GWC-16. The exact form of an answer source's text is read only by DWR-1 (`writer-sources.test.ts:99`) and DWR-4 (`:176,177`). DWR-19 reads a substring and is unchanged.
- second-readers: `deskWriteStandIn` and `deskWriteCheckStandIn` (`desk-tasks.ts:167,173` now) read the letter alone and are unchanged, so the reply from source 1 is what the spec expects. `writer-fixture.ts` (read by `writer.test.ts`, `writer-sources.test.ts`, `learn.test.ts`) is unchanged.
- environments: `GEMINI_REVIEW_MODEL` (`tasks.ts:388` now) is read by one more task, `desk_write_check`. No new name.
- mechanisms: `deskAnswerOk`'s unrendered `keys` (`desk-tasks.ts:61`) is the pattern for `whole`; `render` (`template.ts:62`) writes declared fields only. The re-draft is `desk_write_redraft_core`, called by `desk_write_claim`.
- premises, INC-1783: confirmed. The model's answer is chosen at `writer.ts:91` and returned at `:102`; the brief's `:105` is `record`, which writes it. DWR-20 is red on the base (section 5).
- premises, masked links: confirmed, with the line corrected. `markLinks` is called at `writer-sources.ts:64` of the base `5eb856c3d`; the brief's `:59` is a comment over `LEGAL_KINDS`. `markLinks` (`assistant.ts:133`) masks our own host too, and `deskWriteOk` refuses both a link and its mark.
- premises, a new stamp: confirmed. `20261229160000_…sql:44` and `:70`.
- premises, 2000 characters: confirmed. `20261227130400_…sql:118`, `case_text(p_text, 2000, true)`. `admin_desk_answer_set` stores both texts through the same `case_text` (`20261223230500_…sql:230,231`), so an answer alone always fits.
- CENSUS-ITEM callee-codes: not applicable — no door changes.
- CENSUS-ITEM whole-app-calls: not applicable — no shared hook, component or helper of the app changes.
- CENSUS-ITEM chunk-graph, first-download: not applicable — only server modules change; the bundle budget passed inside `bun run checks`.
- findings: section 13.
- CENSUS-ITEM gate-reach: not applicable — no gate is added.
- CENSUS-ITEM seeded-gates: none — `desk_assistant` and the writer's level stay as each database has them.
- CENSUS-ITEM user-cases: not applicable — no screen changes.
- CENSUS-ITEM permission-owner: not applicable — no door is added or moved.
- queued: INC-1783 is closed here; INC-1781, INC-1782, INC-1727, INC-1765 and INC-1760's older cores are not touched.

## 5. Tests

`git grep -nE "DWR-2[0-5]|CF-DWR-6" 8b26a2b10 -- src scripts e2e`: no match; the ids were free.

Added, in `writer.test.ts`:

- DWR-20: the own words under the question, whatever the model wrote (its own wording, nothing, or text `deskWriteOk` would refuse), that source alone, and what the check reads. A source number that does not exist beside it, and an empty answer with no whole answer named, are `unusable` with one call.
- DWR-21: the site's own name, masked in what the writer reads, is recorded as stored.
- DWR-22: the first whole answer in the model's order, of several and beside a note.
- DWR-23: `responds` no hands over; `supported` no and `harm` yes do not; a check out of shape is `unusable`; both tasks at version 3 and the check on the reviewer's model.
- DWR-24: a base answer for another language is written by the model and judged on all three words.
- DWR-25: at 2000 characters both are sent; past it the answer alone, from either piece.

Added, in `desk-writer.test.ts`: CF-DWR-6, the real writer passes and six planted writers are found, the first recording `written.value.answer` in that branch.

Changed, with the reason (contract 1):

- DWR-1: the expected text of the answer source gains the two labels, and the assertion now reads the whole source with `ownWords` and that no other kind carries any.
- DWR-4: the same for the letter's own answer; the base answer keeps its old text and has no `ownWords`.

Red-first: with `writer.ts`, `writer-sources.ts`, `desk-tasks.ts` and `tasks.ts` written from `8b26a2b10`, `bunx vitest run src/server/desk/writer.test.ts -t DWR-20` failed (1 failed, 17 skipped): expected `p_text` "How do I renew my ad?\nOpen your ad and press Renew.", received the model's "Yes. Open your ad." The four files were then put back.

Totals on the final tree: `src/server/desk`, `src/server/ai`, the two `case-minute` tests and the five named guards, 16 files, 162 tests passed. `bunx vitest run scripts --maxWorkers=2`: 236 files, 1369 passed, 1 skipped. `bun run typecheck` and `bun run lint`: exit 0.

`bun run checks`, on the tree of `c3a7f09e6`:

```
checks (fast): 28 PASS · 0 FAIL · 1068s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1167s
```

NOT RUN: the steps that need a GitHub run or the Actions API (scope, lovable-guard-ran, red-law, the e2e merge steps, the SARIF upload and its warning); every dependency install (already installed); actionlint and gitleaks (Linux binaries, this machine is darwin/arm64); dev's job times (would make the clone shallow); the staging preflight (needs the credentials the script never holds); promotion (CI's alone).

Browser, by id (`bun run e2e:local -- e2e/desk-writer.spec.ts --grep "DWB-[1-4]" --retries=0`, against ethio-staging): DWB-1 to DWB-4 in `mobile-360` and `desktop-1280`, `8 passed (55.7s)`, 0 `[ssr-error]` lines in its log. No file under `e2e/` changed. CI on the pull request proves the rest.

## 6. K2 — siblings that bypass the mechanism

`rg "\"desk_answers\"|desk_write_record|p_answer" src`, without tests and generated files:

- `src/server/desk/assistant.ts:227` names an approved answer and `desk_assist_record` (`20261223230500_…sql:141`) sends its own text, without the question above it. The brief leaves it unchanged.
- `src/server/desk/learn.ts:105` records a proposal for staff to read; it replies to nobody.
- `src/server/messages/starter.ts:151` composes an answer from catalogue words and public facts, with no model.
- `desk_write_record` has one caller, `writer.ts:141`.

## 7. Allowlists and guards

No allowlist changed (`git diff --stat 8b26a2b10` over the allowlists and `scripts/doors`: empty). One guard added: CF-DWR-6, `wholeFindings` in `scripts/conformance/desk-writer.ts`, with its planted cases; no allowlist. CF-DWR-5 is unchanged. `ai-task-versions.txt`: `desk_write` and `desk_write_check` at 3.

## 8. Strings

None (`git diff --stat 8b26a2b10 -- src/i18n`: empty). `Help question: ` and `Help answer: ` are read by the model alone.

## 9. Migrations

None (`git diff --stat 8b26a2b10 -- supabase`: empty).

## 10. Departures

1. The base moved before the lane began. `git diff --name-only 5eb856c3d..8b26a2b10` lists 55 files of pull request #288 (`lovable/next`). In scope: `src/server/desk/writer-sources.ts`, which gained `"compare",` in `GUIDE_PAGES_ALLOWED`, and four unrelated files under `scripts/conformance/`. Rule 00 step 1 makes that a STOP. It was put to the operator in the chat before anything was written, and the operator chose to continue from `8b26a2b10`. Section 2 reads from that commit.
2. Steps 2 and 3 are one commit: GWC-16 wants the version record in the same commit as the raised versions.
3. Decided here: the shape is an optional field `ownWords` on `WriterSource`, absent on every other source; the unrendered material is `whole`, the source numbers as strings; the limit is one constant, `WRITE_RECORD_MAX`, counted in characters as the database counts them.
4. Decided here: CF-DWR-6 reads the writer's syntax tree, as CF-DWR-4 and CF-DWR-5 do. The branch `if (whole !== null)` must take `ownWords` from the source `firstWhole` chose, record only that, always return, and come before any other recorded text.
5. The check in that branch is named `asked`. CF-DWR-5's planted case removes `checked.value.responds !== "yes"` and expects a finding, so a second copy of that exact term would have broken it.
6. A row cut in pieces keeps today's cutting. Each piece carries the own words; only the first shows the labels to the model. This touches rows whose labelled text passes 2000 characters.
7. "The answer shapes do not change" (contract 3), so a model's answer over 900 characters is still `unusable` even beside a whole Help answer. The provider is not told that bound.
8. All six new tests are in `writer.test.ts`, because each is about what is recorded; the sources' own shape is asserted in DWR-1 and DWR-4.
9. STEP 5 names `gh pr ready`. No draft was open, so the pull request was created ready after the one push.
10. This report is pushed while run 52546907082 is red. Rule 00 step 10 and rule 60 commit the report when every check is green, and THE RED LAW (3) makes a red in a test of the base a STOP. The brief's TOLERANCES says "any other red is named under Limits". I followed the brief, the narrower text: the tests are not edited, skipped or given a longer wait, and this push is the one THE RED LAW (2) leaves after a red run. The operator had re-run the failed jobs in GitHub and asked for the report to be finished after them.

Stops and rulings: none.

## 11. CI

The branch point's run, from `origin/ci-evidence:docs/tracking/ci-status.md`; conclusion SUCCESS and its commit equals `8b26a2b10`. At the start of the turn that file still held the base `5eb856c3d`, SUCCESS, run 52500637524.

```
# CI Status (auto-generated — do not edit by hand)
- Commit: `8b26a2b108748f0b7afcdc4c9c136c59ce7445d8` (short `8b26a2b`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-29T14:06:15Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52534673942
- Lanes: skipped — the code tree was proven by run 52525579741 (pull_request, lovable/next, head a26d65f)
```

No red of an earlier turn was fixed here.

This pull request's run, on `1959aa35d` (the first report commit, whose code tree is that of `c3a7f09`): https://github.com/tesfayekb/ethio-marketplace/actions/runs/52546907082. `e2e-last-failure.md` names `cf5dcb8acedaf15b608a41f73bff463826ec8b88`, the merge of `1959aa35d` into `8b26a2b10`.

**Attempt 1: FAILURE**, completed 2026-12-29T15:21:43Z. `Passed: 3429 · Skipped: 478 · Failed: 1`. The gating failure, `shell.spec.ts › HM-3 the strip mirrors the menu's level; its back item returns it one level up`, `mobile-360`, shard 1:

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   0
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   0

  4291 |     const { back: backBox, strip: stripBox } = await layoutBoxes({ back, strip });
  4292 |     expect(backBox.y - stripBox.y).toBeLessThanOrEqual(1);
> 4293 |     if (dir === "rtl") expect(stripBox.x).toBeGreaterThan(300);
       |                                           ^
  4294 |     else expect(stripBox.x).toBeLessThanOrEqual(1);
  4295 |     // The menu shows the same level.
  4296 |     let menu = await openRailScope(page);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:4293:43
```

Its one flaky pass: HM-2, `mobile-360`, shard 1, `e2e/shell.spec.ts:4263`, expected > 300, received 256.

**Re-run:** none by me. Rule 40 lets me re-run only (b) or (d), so I put the red to the operator in the chat; the operator re-ran the failed jobs in GitHub.

**Attempt 2: FAILURE**, completed 2026-12-29T15:44:52Z. `Passed: 3429 · Skipped: 478 · Failed: 1`. The gating failure, `shell.spec.ts › HM-2 from a sub-category page, ‹ Main Menu then Home lands on / with the menu closed and the strip at the main level`, `mobile-360`, shard 1:

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   256
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 300
Received:   256

  4261 |     await expect(home).toBeVisible();
  4262 |     const { menu: menuBox } = await layoutBoxes({ home, menu });
> 4263 |     if (dir === "rtl") expect(menuBox.x + menuBox.width).toBeGreaterThan(300);
       |                                                          ^
  4264 |     else expect(menuBox.x).toBeLessThanOrEqual(1);
  4265 |     await home.click();
  4266 |     await expect(page).toHaveURL(/\/$/);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/shell.spec.ts:4263:58
```

Its one flaky pass: HM-3, `mobile-360`, shard 1, `e2e/shell.spec.ts:4293`, expected > 300, received 0.

**Class and cause.** Neither red is (a), (b), (c) or (d). I read both bodies and searched both failed logs before deciding. Each test sets the page's direction itself (`e2e/shell.spec.ts:4252`, `:4280`) while the language provider's effect owns it (`src/i18n/provider.tsx:800`); the values received are those of a left-to-right page. This matches the open incident INC-1118. Both tests flaked with the same error, in the same shard, on run 52525579741 (`lovable/next`), the run that proved the branch point before this lane began. No commit here fixes it: neither file is in scope.

**Why it is outside this task.** `rg "desk/writer|desk-tasks|writer-sources|ai/tasks|desk_write|desk-writer|case-minute"` over both failed logs (4940 and 4937 lines) finds only the `LANE_WEIGHTS` lines. The two `e2e-last-failure.md` files name none of those but `desk-writer.spec.ts`, whose 8 tests ran in shard 8 and are neither failed nor flaky. `git diff --stat 8b26a2b10 -- e2e src/i18n src/components src/features src/routes` is empty. The changed words are in the server build alone (`rg -l "Help question: " dist`). Shard 1 has no `[ssr-error]` and no `[client-error]` line. The census of both attempts reads "77 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted."; the four are `screening-start … refused transport` lines in shards 9, 13 and 14, the kind earlier turns met (INC-1654, `cursor-stage3-x1.report.md` §11).

By the brief's TOLERANCES ("any other red is named under Limits") the red stands in section 12. This report's push changes records only; with no proven tree its run includes the lanes, and its verdict is on the pull request.

`origin/ci-evidence:docs/tracking/branches/cursor/stage3-x6/ci-status.md`, attempt 2; its commit equals the pushed `1959aa35d`:

```
# CI Status (auto-generated — do not edit by hand)
- Commit: `1959aa35df8ca2eadfe27244c57584f5c7aff393` (short `1959aa3`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-29T15:44:52Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52546907082
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-670cc21ccbdf… (0 read)
```

`gh pr checks 289`, attempt 2 (44 pass, 2 fail, 2 skipping; attempt 1 had the same verdicts):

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
fail     E2E (Playwright, ethio-staging)
pass     E2E lanes / Backend images (DEC-309)
fail     E2E lanes / Lane 1 on temporary Supabase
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
pass     Lovable branch guard ran (INC-1460)
pass     Marketplace weight guard (no heavy deps on the first-paint path)
pass     Migration linter (with self-test)
pass     Red law: no third push after two reds (INC-1681)
pass     Scope (docs-only push, DEC-365)
pass     Semgrep (enforcing on ERROR)
pass     Semgrep OSS
pass     i18n used-on map is fresh (U4i ②)
skipping Lovable branch guard (DEC-413)
skipping Promote to main (fast-forward on green)
```

## 12. Limits

- No green CI run exists as this is written. Run 52546907082 failed twice on one browser test each time, HM-3 and then HM-2 (`e2e/shell.spec.ts:4293`, `:4263`, `mobile-360`), outside every path this task changed (section 11). The other 3429 tests passed in both attempts, the 8 of `e2e/desk-writer.spec.ts` among them.
- A real model's choices under version 3 are judged by the supervisor's reading of the practice set on production; local runs use the stand-ins. The unit tests use scripted replies.
- The check keeps its 20-second deadline on the reviewer's model; whether that is enough is seen on production only.
- `e2e/desk-writer.spec.ts` does the writer's step itself over the stand-ins, so the new branch is proven by the unit tests and the guard alone.
- Flake ledger, read whole (1630 lines): 20 lines from 23 to 29 December; only OFF-1 (`e2e/offline.spec.ts:15`) has three or more (4), and it has an incident (INC-1601). HM-2 and HM-3 have 2 each. None names DWB.
- Read: the root `ci-status.md`, `e2e-last-failure.md`, `guards-last-failure.md`, `flake-ledger.md` and `local-backend-proof.md` (its commit `42fa03d27`, non-gating); this branch's `ci-status.md` and `e2e-last-failure.md` for both attempts, its `guards-last-failure.md`, and both failed logs. The logs of passing CI jobs were not read.
- The `bun run checks` NOT RUN items of section 5. This turn's logs are under `/tmp/ethio-scratch/cursor-stage3-x6/`.

## 13. Findings

1. `src/server/desk/assistant.ts:85`: `placed` reads a place's topic and markets but not the topic's own switch and markets, which `help_page` applies (`20261227111000_…sql:120`). An answer that is on under a topic staff switched off, or limited to other markets, is hidden on the Help page and can still be sent by the assistant and the writer. `placed` follows `cursor-stage3-x3-ruling-1` point 5 as written, and this brief keeps the offer "as today", so it is left for a ruling.
2. `docs/features/staff-desks.md:344` still calls `/contact/confirm` "the address the mail's link reaches" (x5's finding 1); outside the writer's section.
3. `e2e/shell.spec.ts:4252` and `:4280` against `src/i18n/provider.tsx:800`: INC-1118 recorded HM-2 and HM-3 as red locally and green on CI. On 29 December both flaked on CI's temporary backend in run 52525579741, and one of the two failed each attempt of run 52546907082. Outside scope; what made the race more frequent that day was not traced.
4. `.cursor/rules/00-protocol.mdc`, THE RED LAW (3), and the briefs' TOLERANCES line meet on a red in a base test outside the lane's paths (Departures 10; raised before in `cursor-rules-4.report.md` §13).

## 14. Records

INC — INC-1783 closed by cursor-stage3-x6: a Help answer the writer names in the letter's language is sent in its own words under its question; the model no longer rewrites it.

INC — under INC-1118: HM-2 and HM-3 (`e2e/shell.spec.ts:4252`, `:4280`) now also lose the race on CI's temporary backend: both flaked in run 52525579741 on 29 December, and one failed each of the two attempts of run 52546907082.

DEC — under DEC-738: the writer's tasks are at version 3. The model names one whole Help answer or writes from the other sources; the check runs on the reviewer's model and, for a whole Help answer, is asked only whether it responds.

register row — a drafted answer: add cursor-stage3-x6; guard CF-DWR-6 (`scripts/conformance/desk-writer.ts`): the text recorded for a named whole Help answer is that source's own words.

changelog — cursor-stage3-x6: the help writer at version 3; a Help answer that answers a letter is sent as staff approved it, with its question above it, and the check runs on the reviewer's model.

slip — two commands of this turn were refused by the shell hook before anything ran (an indirect read of the E2E variables' names, and a process listing); nothing was read.

## What the operator sets

1. Nothing.
2. After Publish, the practice questions you have not marked are answered again by themselves within about two hours.
3. Mark them only after the supervisor has read them.
