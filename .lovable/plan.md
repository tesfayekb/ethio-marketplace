# Lane LWORDS — plan (nothing changed)

Branch `lovable/next`, head `5cd047230`. CI's last completed run for the branch: `87f1544` SUCCESS (older than this lane). Every line below was read at `5cd047230`.

## Premises
All hold, with four details that differ from the task:
1. `JobHealthLine` cannot draw the test-run job as it stands: its read (`useJobLine`, `use-name-checks.ts:156-170`), its Resume (`resumeJob`, :173) and its title (`admin.screening.job.title`, "Seller-name re-check") are fixed to `name-check-catchup`. It needs props (B3), so two files of `src/features/admin-screening/` join the lane.
2. JHC-1 (`src/lib/job-health.census.test.ts`) lets only `use-name-checks.ts` and `src/lib/jobs-health-query.ts` call `admin_job_health`; the read stays in the first.
3. The attack entry carries no proof (`proven` is null for kind attack, `safety-service.ts:989`), and the page cannot tell "passed under earlier rules" from "passed": only `last.state` of each kind is read.
4. `TableToolbar` has no action slot (scope, search, filters, columns, guide, chips); Policy draws Add as a `TableActionButton` above the table.

## Mechanisms used (docs/governance/mechanisms.md rows; none added)
5 (permission and step-up: `useMayCall`, `StepUpGate`), 14 (`Field` and its gate), 16 (`formatLocale`), 18 (`DataTable`), 20 (door records), 27 (`ReaderError`), 48 (overlay facades), 74 (the job's state for staff: `job-health.ts`, `JobHealthLine`). Also: `SafetyConfirm`, `SafetyTabs`/`TABS`, `readRefusal` + `badValueWords`, `refreshAfterWrite`, `stepUpAbortKey`, `FailureNotice`, `LoadingState`, `RowActions`, `ColumnsButton`, `useKeptPage`, `pageHead`.

## Item 1 — Words page (INC-1630)
- Route `src/routes/admin.safety_.words.tsx` (`/admin/safety_/words`): imports only the page and `pageHead`; head title key `admin.safety.words.title`, noindex, as Policy's route. No `validateSearch`.
- Records keyed by the section id `safetyWords`: `ADMIN_SECTIONS` (after `safetyPolicy`: path `/admin/safety/words`, door `admin_screening_words`, group services), `rail-items.ts` (icon `WholeWord`, lucide), `TABS` (id `words`, after policy; SAT-1 and the purpose census read it), the frame `admin-section-safetyWords` (section-frames census), base-layer words `admin.section.safetyWords.title/body`.
- Service (`safety-service.ts`): `ScreeningWord` {id, word, country, active, retiredAt, createdAt}; `screeningWordsOf` (malformed → `ReaderError`); `SAFETY_WORDS_KEY`; `useScreeningWords`; `setScreeningWord({word, country, active, reason})`; `WORD_REFUSALS` (a `DoorFamily` for the two doors) and `WORD_BAD_VALUES`.
- Page `words-page.tsx`: frame, `TableActions` title, `SafetyTabs active="words"`, permission failure line; one DataTable (table id `admin-safety-words`, guide prefix `admin.safety.words`, `cardUntil="lg"`): Word (primary, card title), Market ("All markets" or `formatCountryName`), State ("Active", or "Retired {date}"), Typed (date through the shared formatter). Loading through `loadingState`, failed or malformed read through the table's error slot with Retry, empty caption `safety-words-empty`. Toolbar: Columns only. Row key and row test id by the word's id, never the word.
- Add: `TableActionButton` `safety-words-add` above the table for `mayCall admin_set_screening_word`; `word-editor.tsx` is `SafetyConfirm` with two Fields above its reason (word, market) — the Policy editor's form. Under the word box a line `safety-word-editor-sent` shows the cleaned word that will be sent.
- Cleaning: `word-form.ts` (pure, with its test): trim → NFKC → lower case → trim. Before any call the form refuses only: blank (the gate), fewer than 2 or more than 64 characters, and a reason that holds the word; the door judges everything else.
- Row action: one `RowActions` menu item — Retire (active) or Bring back (retired) — opening `SafetyConfirm`; the write sends the row's own word, market and the new state.
- Writes run through the page's `guard`; `stepUpAbortKey` handled as Policy does (cancel: nothing drawn, dialog kept); `unknownMarket` and `unknownWord`/`nothingChanged` re-read the list.
- Private: the page writes no console line, no toast, no error report; success lines name the action only; test WRD-9 spies console and the notice for the word.
- Markets: the overview's markets (`useSafetyOverview`), as Policy and Dials; failure line with Retry, the select keeps "All markets".

## Item 2 — a held run is said (INC-1627)
- `use-name-checks.ts`: `fetchJobLine(job = NAME_JOB)`, `useJobLine(enabled, job = NAME_JOB)`, `resumeJob(job = NAME_JOB)`; `jobLineOf(data, job)` already takes the job.
- `job-line.tsx`: optional props `job`, `title`, `errorSubject`, `next` (a node drawn after the sentence), `refreshKey`; defaults keep the screening page byte for byte in what it draws (its tests unchanged).
- `languages-page.tsx`: when any entry has `running !== null` and the viewer may call `admin_job_health`, draw `JobHealthLine` (job `screening-test-run`, title "Test runs") above the table; `next` is a `Link` to `/admin/ai` (`safety-languages-job-next`) drawn when the line is held: kind `paused`, or `lastRun` with outcome `budget_spent`, `switch_off` or `paused`. No permission: no line, no read (the hook's `enabled`).
- The job read is re-read with the tests read (same refresh after a write; no timer added).

## Item 3 — the proof's words (INC-1622, INC-1625)
- Cell: Proven draws `provenBoth`; Not proven draws the first that holds: no closed test run / the test run failed / no closed attack run / the attack run failed / otherwise `provenStale`. Pure chooser `proofLine(row)` in `safety-service.ts` with its test. The `title` attribute takes the same line.
- New keys replace `intro`, `provenHelp`, `about.sealed`, guide `col.test`; the comment at `safety-service.ts:924` is corrected.

## New English strings
en-base.ts
- `admin.section.safetyWords.title`: "Forcing words"
- `admin.section.safetyWords.body`: "Words that always send an ad to the second judge, for every market or one."

en-admin.ts (page)
- `admin.safety.tabs.words`: "Words"
- `admin.safety.purpose.words`: "An ad whose text holds one of these words always goes to the second judge, in every market or in the one market the word names."
- `admin.safety.words.title`: "Words"
- `admin.safety.words.empty`: "No word has been added yet."
- `admin.safety.words.col.word` "Word"; `.col.market` "Market"; `.col.state` "State"; `.col.typed` "Added"
- `admin.safety.words.everyMarket`: "All markets"
- `admin.safety.words.active`: "Active"
- `admin.safety.words.retired`: "Retired {date}"
- `admin.safety.words.add`: "Add word"
- `admin.safety.words.addTitle`: "Add a word"
- `admin.safety.words.addBody`: "Ads that hold this word will always go to the second judge."
- `admin.safety.words.addAction`: "Add word"
- `admin.safety.words.wordHint`: "2 to 64 characters. Capital letters become small letters, and spaces at the ends are removed."
- `admin.safety.words.sent`: "Will be saved as: {word}"
- `admin.safety.words.reasonNote`: "The reason is kept in the log. It must not hold the word."
- `admin.safety.words.marketsLoading` / `.marketsUnavailable`: reuse of Policy's two keys instead, if you allow (question 6)
- `admin.safety.words.retireAction`: "Retire word"; `.retireTitle`: "Retire this word?"; `.retireBody`: "Ads that hold it will no longer be sent to the second judge for this reason."
- `admin.safety.words.restoreAction`: "Bring back"; `.restoreTitle`: "Bring this word back?"; `.restoreBody`: "Ads that hold it will go to the second judge again."
- `admin.safety.words.added`: "The word was added."; `.retiredDone`: "The word was retired."; `.restored`: "The word was brought back."
- `admin.safety.words.readOnly`: "You can read this list. Changing it needs another permission."
- `admin.safety.words.error.badWord`: "This word cannot be saved. Use 2 to 64 characters with no hidden characters, then try again."
- `admin.safety.words.error.tooShort`: "Type at least 2 characters."; `.error.tooLong`: "Use {max} characters or fewer."
- `admin.safety.words.error.reasonHoldsWord`: "The reason holds the word. Write the reason without it."
- `admin.safety.words.error.unknownMarket`: "This market is no longer on record. Choose another."
- `admin.safety.words.error.unknownWord`: "This word is no longer on the list. The list was read again."
- `admin.safety.words.error.nothingChanged`: "The word is already in that state. The list was read again."

en-admin.ts (languages page)
- `admin.safety.languages.job.title`: "Test runs"
- `admin.safety.languages.job.error`: "The test runs' status could not be loaded."
- `admin.safety.languages.job.next`: "Open AI features"
- `admin.safety.languages.introBoth`: "A language is proven for a market only when its newest test run and its newest attack run both passed under the market's present policy."
- `admin.safety.languages.provenBoth`: "The newest test run and the newest attack run both passed under the market's present policy."
- `admin.safety.languages.notProven.noTest`: "No test run has finished yet."
- `admin.safety.languages.notProven.testFailed`: "The newest test run failed."
- `admin.safety.languages.notProven.noAttack`: "No attack run has finished yet."
- `admin.safety.languages.notProven.attackFailed`: "The newest attack run failed."
- `admin.safety.languages.notProven.stale`: "A newest run was judged under an earlier policy. Run both sets again."
- `admin.safety.about.sealedBoth`: "Sealed means the set is locked, so its score can be trusted and compared; a language must be proven, by its newest test run and its newest attack run, before its market's automatic decisions can be turned on."

en-guide.ts
- `admin.safety.words.guide.what`, `.col.word`, `.col.market`, `.col.state`, `.col.typed`, `.how`, `.next` (next: the Overview, `{ section: "safety" }`); English drafted in the build to the guide census's key set.
- `admin.safety.languages.guide.col.testBoth`: "Proven only when the newest test run and the newest attack run both passed; then the sealed items by expected answer, the draft's size, a run asked for or running, and the newest test run with its score and judges."

Retired keys and their readers outside the locales:
- `admin.safety.languages.intro`: `languages-page.tsx:287`
- `admin.safety.languages.provenHelp`: `languages-page.tsx:136,141`; `languages-page-states.test.tsx:242`
- `admin.safety.about.sealed`: `about-testing.tsx:24`; `quality-page-states.test.tsx:297`; `languages-page-states.test.tsx:430`
- `admin.safety.languages.guide.col.test`: read through the guide prefix only (the column key `test` becomes the reader of `col.testBoth` — see question 5)
No file under `e2e/` reads any of them (`rg` on `e2e`: 0 hits).

## Files and tests
New: `src/routes/admin.safety_.words.tsx`; `src/features/admin-safety/words-page.tsx`, `word-editor.tsx`, `word-form.ts`, `word-form.test.ts` (WDF-1…4), `words-page-states.test.tsx` (WRD-1…10), `words-answer.fixture.ts` (captured by script from the migration's proof answer shape — question 7).
Changed: `safety-service.ts` + `safety-service.test.ts`; `safety-tabs.tsx` + `safety-tabs.test.tsx`; `languages-page.tsx` + `languages-page-states.test.tsx` (LJH-1…4, LPR-1…3); `about-testing.tsx`; `quality-page-states.test.tsx`; `src/features/admin-screening/job-line.tsx`, `use-name-checks.ts` and their existing tests (one new case: another job's line); `src/features/admin/sections.ts`, `rail-items.ts`, `rail-items.test.ts`; `en-base.ts`, `en-admin.ts`, `en-guide.ts`, the three Amharic files (your text only); `scripts/conformance/admin-guides.test.ts` (CFG-3 gains `admin.safety.words`); `scripts/conformance/user-facing-manifest.txt`; `src/routeTree.gen.ts` (generated); `docs/features/admin-safety.md`; your lines in `scripts/route-budgets.mjs` and `e2e/helpers/crawl-pages.ts`.

## What a person meets (for your rows)
Words: the tab; purpose line; loading; failed read with Retry; malformed read; empty caption; table with Columns, page size, pagination, Guide; each row (word, market, state, added); Add word (shown result line, blank word, too short, too long, reason blank, reason too long, reason holds the word, market list loading/failed); the call's success line; each door refusal (badValue:word, badValue:reason, unknownMarket, unknownWord, nothingChanged, noteRequired, noteTooLong, hourly limit, gate refusals); cancelled second factor; no second factor set up; Retire; Bring back; read-only line for a viewer without the writer.
Languages: the job line while a run is running (last run, held with its link, paused with Resume if you rule it, not set up, no answer, failed read with Retry); no line with no run or no permission; the proof line in each of its six states; the intro; the About line.
New test ids (free in src, e2e, scripts): `admin-section-safetyWords`, `safety-tab-words`, `safety-words*` (header, loading, error, empty, toolbar, columns, pagination, add, notice, read-only, markets-error), `safety-word-<id>`, `safety-word-actions-<id>`, `safety-word-editor*`, `safety-word-retire*`, `safety-word-restore*`, `safety-languages-job`, `safety-languages-job-next`.

## First download
`/admin/safety_/words`: a new page whose chunks are those of Policy's page (no new package). `/admin/safety_/languages` gains `job-line.tsx` and `use-name-checks.ts` (which brings the name queue's reader) — ESTIMATE; you measure.

## Conflicts and K2
- C8/"in the table's toolbar": the toolbar has no action slot; Add sits where Policy's does.
- E3: `safetyRefusalOf` reads `SAFETY_REFUSALS`, whose `unknownMarket` says "Refresh the dials" and which has no `unknownWord`/`nothingChanged`; every later writer has its own family (Policy, Meaning, Stop, Mark, test sets).
- K2: `policy-page.tsx:121-136,152-169` and `dials-page.tsx` each repeat the abort-then-refusal block by hand (no shared helper); `job-line.tsx:8` imports `fill` from posting for nothing the line needs (not touched).

## Questions
1. Refusals: a `WORD_REFUSALS` family read by `readRefusal` + `badValueWords` (as Policy), or widen `SAFETY_REFUSALS`/`safetyRefusalOf`? I recommend the family.
2. `badValue:active` cannot be reached (the screen always sends true or false): declared `unreachable` in the family, or its own words?
3. Resume on the languages page for a person who may call `admin_job_resume` when the test-run job is paused: offered (my recommendation), or the line only?
4. The Not proven line: the five lines above, including the "earlier policy" line the page infers when both newest runs passed?
5. Guide: a renamed guide sentence needs a new key, but the guide reads `col.<column key>`; rename the column key `test` → `testBoth` (hidden-column memory for that column resets), or keep `col.test` and change its text as an exception to D5?
6. Reuse Policy's `marketsLoading`/`marketsUnavailable` keys in the word editor, or new keys?
7. Fixture (I1): no real answer exists (the list is empty). May the fixture be built by script from the reader door's field list, or do you supply a captured one?
8. Section title in the menu and head: "Forcing words", tab "Words" — yes?

## Turns
ESTIMATE: build turn 1 (items 1–3, English), turn 2 (your Amharic, rows, crawl and ceiling lines, checks).
