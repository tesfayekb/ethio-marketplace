# lovable-lx7 — the AI's drafted answers: plan (nothing is changed this turn)

Branch lovable/next, head 0a1be9e91 (= dev, the base). CI: dev 0a1be9e91 SUCCESS (run 52136242276); lovable/next 2d0e609b2 SUCCESS (run 52133084056, browser tests passed, 1 flaky AG-1 part 4, non-gating).

Read for this plan: migrations 20261227130100 to 130600 (every door named), `door-codes.generated.ts`, `door-permissions.generated.ts`, `case-acts.tsx`, `case-view.tsx`, `answers-page.tsx`, `answer-editor.tsx`, `answer-key.ts`, `inbox-service.ts`, `inbox-refusals.ts`, `inbox-tabs.tsx`, `inbox-frame.tsx`, `use-inbox-pages.ts`, `sections.ts`, `inbox-search.ts`, the two route entries, the manifest's A43/A47/A50 rows, the Guide prefixes.

## 1. Files, each with its test

Build turn 1 (items 1 and 2)

| File | Change | Test |
| --- | --- | --- |
| `src/features/admin-inbox/inbox-service.ts` | `CaseDetail.draft`; `fetchDrafts`, `markDraft`, `fetchWriter`, `setWriterLevel`, `addPractice` | `inbox-service.test.ts` |
| `src/features/admin-inbox/inbox-refusals.ts` | families `DRAFT_REFUSALS` (drafts, draft_mark), `WRITER_REFUSALS` (writer, writer_set, trials_add); details; limits (mark note 10–280, practice 100 lines × 1,000) | `inbox-refusals.test.ts` |
| `src/features/admin-inbox/inbox-words.ts` | lists: draft reason, mark, source kind, level, used | read by the tests below |
| `src/features/admin-inbox/inbox-fixture.ts` | a request with each draft state; drafts, progress | — |
| `src/features/admin-inbox/case-acts.tsx` | the box takes a draft: sends it by its own `send` and client id; Edit first fills the box and focuses it | `support-page.test.tsx` |
| `src/features/admin-inbox/case-view.tsx` | places the card between the messages and the box | `support-page.test.tsx` |
| `src/features/admin-inbox/draft-card.tsx` NEW | the card: states, text, sources, Send, Edit first | `draft-card.test.tsx` NEW |
| `src/features/admin-inbox/draft-mark.tsx` NEW | "Is it right?" and its confirm, shared by the card and the list | `draft-mark.test.tsx` NEW |
| `src/features/admin-inbox/drafts-page.tsx` NEW | the page: frame, header act, the list with rows opened in place | `drafts-page.test.tsx` NEW |
| `src/features/admin-inbox/writer-levels.tsx` NEW | "May it answer alone?": progress, levels table, Change editor | `writer-levels.test.tsx` NEW |
| `src/features/admin-inbox/practice-add.tsx` NEW | "Add practice questions" | `practice-add.test.tsx` NEW |
| `src/features/admin-inbox/inbox-tabs.tsx`, `inbox-frame.tsx` | tab `drafts` after `answers`; section `inboxDrafts` | `inbox-tabs.test.tsx` |
| `src/features/admin/sections.ts`, `rail-items.ts` | the section and its icon | `rail-items.test.ts`, `section-search.census.test.ts` |
| `src/lib/inbox-search.ts` | `draftsSearch` (`list`, `mark`, `from`; shape alone) | `inbox-search.test.ts` |
| `src/routes/admin.inbox_.drafts.tsx` NEW | entry: `validateSearch: draftsSearch`, `head` by `pageHead`; nothing heavy | crawl row (yours) |
| `src/i18n/locales/en-base.ts`, `en-admin.ts`, `en-guide.ts` | the English below | `bunx vitest run src/i18n` |
| `scripts/conformance/user-facing-manifest.txt` | rows of section 4 | `user-facing.test.ts` |
| `docs/features/staff-desks.md` | the screens (H1) | — |

Build turn 2 (items 3 and 4)

| File | Change | Test |
| --- | --- | --- |
| `inbox-service.ts`, `inbox-refusals.ts`, `inbox-fixture.ts` | `fetchProposals`, `closeProposal`, `fetchNotes`, `setNote`, `deleteNote`; `PROPOSAL_REFUSALS`, `NOTE_REFUSALS` | their two tests |
| `src/features/admin-inbox/answers-page.tsx` | four views; header acts by view | `answers-page.test.tsx` |
| `src/features/admin-inbox/suggested-table.tsx` NEW | list, filter State, the three acts, the close offered again | `suggested-table.test.tsx` NEW |
| `src/features/admin-inbox/notes-table.tsx` NEW, `note-editor.tsx` NEW | list, Add, Change, Switch, Delete | `notes-table.test.tsx`, `note-editor.test.tsx` NEW |
| `src/features/admin-inbox/answer-editor.tsx` | a new answer may open filled | `answers-page.test.tsx` |
| `src/lib/inbox-search.ts` | `view`: `suggested`, `notes`; `state` | `inbox-search.test.ts` |
| locales, manifest, `staff-desks.md` | as above | as above |

Lines I need by ruling (not mine to write): `scripts/conformance/admin-guides.test.ts` guided prefixes; `scripts/route-budgets.mjs`; `e2e/helpers/crawl-pages.ts`; the Amharic.

## 2. New English strings

Base layer (`en-base.ts`)
- `admin.section.inboxDrafts.title` "Drafted answers"
- `admin.section.inboxDrafts.body` "The AI's drafted answers, checked by staff before it may answer alone."

Admin layer (`en-admin.ts`) — the card and the marks, `admin.inbox.draft.`
- `title` "Drafted answer" · `byAi` "Written by AI. Read it before you send it." · `from` "From:"
- `source.fact` "the person's own ads" · `source.note` "a note" · `source.answer` "a Help answer" · `source.guide` "the site's Guide" · `source.legal` "our legal pages"
- `send` "Send this answer" · `edit` "Edit first"
- `replace.title` "Replace what you wrote?" · `replace.body` "The drafted answer takes the place of the words in the box." · `replace.go` "Replace words"
- `pending` "An answer is being drafted." · `handed` "The AI left this one to you:" · `left` "No answer could be drafted."
- `why.cannot` "It found no answer in what it may read." · `why.unsupported` "Its answer was not backed by what it read." · `why.harm` "Its answer could have done harm." · `why.unusable` "Its answer could not be used." · `why.language` "It does not write in the request's language."
- `judge` "Is it right?" · `mark.right` "Right" · `mark.wrong` "Wrong" · `mark.harmful` "Harmful" · `marked` "Checked: {mark}"
- `wrong.title` "Mark this answer wrong?" · `wrong.body` "Say what is wrong with it." · `wrong.go` "Mark wrong"
- `harmful.title` "Mark this answer harmful?" · `harmful.body` "Say what is harmful in it. Every market that answers alone goes back to drafts at once." · `harmful.go` "Mark harmful"
- `error.own` "You cannot check the answer to your own request." · `error.marked` "Someone has already checked this answer." · `error.notReady` "This answer is no longer ready to check." · `error.gone` reuses `failure.gone`

The page, `admin.inbox.drafts.`
- `alone.title` "May it answer alone?" · `alone.checked` "{checked} of {needed} answers checked" · `alone.right` "{right} in 100 right ({needed} needed)" · `alone.rightNone` "None checked yet ({needed} in 100 right needed)" · `alone.harmful` "{count} harmful" · `alone.days` "{days} of {needed} days" · `alone.met` "Enough answers are checked." · `alone.read` "The progress could not be read." · `alone.feature` "The AI feature “{feature}” must be on too."
- `level.off` "Off" · `level.draft` "Drafts for staff" · `level.alone` "Answers alone" · `runs.waiting` "Drafts until enough answers are checked"
- `levels.caption` "Levels" · `col.market` "Market" · `col.level` "Level" · `col.runs` "Holds now" · `level.change` "Change level" · `level.title` "Set the level" · `level.save` "Save level" · `level.remove` "Use every market's" · `levels.read` "The levels could not be read."
- `bar.reviews` "Answers alone needs {needed} checked answers; {checked} are checked." · `bar.right` "Answers alone needs {needed} in 100 right; {right} in 100 are." · `bar.days` "Answers alone needs {needed} days of checking; {days} have passed." · `bar.harmful` "Answers alone is closed while an answer is marked harmful; {count} are." · `bar.other` "Not enough answers are checked yet for Answers alone."
- `view.toCheck` "To check" · `view.checked` "Checked" · `filter.mark` "Mark" · `filter.from` "Questions" · `from.all` "All questions" · `from.practice` "Practice questions" · `from.real` "Real requests"
- `col.used` "Used" · `used.sent` "Sent as it was" · `used.edited` "Sent edited" · `used.none` "Not used" · `col.mark` "Mark" · `open` "Open answer" · `request` "Open request" · `note` "Note:"
- `empty.toCheck` "No answer to check." · `empty.checked` "No checked answer." · `read` "The drafted answers could not be read."
- `practice.add` "Add practice questions" · `practice.body` "One question on each line. No answer is sent to anybody." · `practice.box` "Questions" · `practice.count` "{count} of {max} questions" · `practice.language` "Language" · `practice.go` "Add questions" · `practice.error.none` "Write a question." · `practice.error.tooMany` "Write at most {max} questions at once." · `practice.error.tooLong` "Line {line} is longer than {max} characters." · `practice.done.one` "{count} question added. The answer comes within the hour." · `practice.done.other` "{count} questions added. The answers come within the hour, two a minute."

Suggested (turn 2), `admin.inbox.suggested.`
- `view` "Suggested" · `col.times` "Asked" · `col.first` "First asked" · `col.last` "Last asked" · `filter.state` "State" · `state.open` "Open" · `state.taken` "Used" · `state.dropped` "Dropped"
- `toAnswer` "Make it a Help answer" · `toNote` "Make it a note" · `drop` "Drop" (see 7.i) · `drop.title` "Drop this suggested answer?" · `drop.body` "It leaves the open list. Help is not changed."
- `savedAnswer` "The answer is saved, but the suggested answer is still open." · `savedNote` "The note is saved, but the suggested answer is still open." · `closeAgain` "Close it again"
- `empty.open` "No suggested answer." · `empty.taken` "No used suggested answer." · `empty.dropped` "No dropped suggested answer." · `read` "The suggested answers could not be read." · `error.closed` "This suggested answer was already used or dropped." · `error.off` "The suggested answer is gone, or what you made of it is switched off."

Notes (turn 2), `admin.inbox.notes.`
- `view` "Notes" · `intro` "Facts only the AI reads when it writes an answer." · `new` "Add note" · `change` "Change note" · `save` "Save note" · `delete` "Delete note" · `deleteTitle` "Delete this note?" · `deleteBody` "The AI stops reading it."
- `col.text` "Note" · `col.set` "Set" · `empty` "No note yet." · `read` "The notes could not be read." · `error.text` "Write a note of 1 to 2000 characters." · `error.key` "Begin the note with a word in Latin letters or digits." · `error.taken` "A note that begins with these words exists already. Change that one."

Reused as they stand: Question, Answer, Language, Markets, State, On, Off, Switch on, Switch off, Every market, Saved., `messages.refused.linkNotAllowed`, `admin.inbox.error.nothingChanged`, `admin.safety.confirm.reasonLength`, `admin.ai.feature.desk_assistant`, `admin.section.ai.title`.

Guide layer: section 5.

## 3. Records keyed by a section, a tab or an address (A8)

Mine, in scope:
- `sections.ts`: `{ id: "inboxDrafts", path: "/admin/inbox/drafts", door: "admin_desk_drafts", titleKey, bodyKey, searchKey: "AI answers, assistant, writer, practice, trial", group: "inbox" }`, after `inboxAnswers`.
- `rail-items.ts`: icon for `inboxDrafts` (lucide `Sparkles`).
- `inbox-tabs.tsx` `HELP_TABS`: `{ id: "drafts", to: "/admin/inbox/drafts", door: "admin_desk_drafts", key/purpose: the section's }` after `answers`; `inbox-frame.tsx` `InboxSection`.
- Tests that list them: `rail-items.test.ts:54`, `inbox-tabs.test.tsx:57-70`, `section-search.census.test.ts`.
- Route entry imports: `drafts-page`, `draftsSearch` (imports `UUID_RE` alone), `pageHead`.
- Columns, each `key` with its `cell`: drafts `question, answer, language, market, used, mark`; levels `market, level, runs`; suggested `question, answer, times, market, first, last`; notes `text, markets, on, set`.

From you:
- `scripts/route-budgets.mjs`: a line for `/admin/inbox_/drafts` with its blank line; the grown ceilings of `/admin/inbox` and `/admin/inbox_/answers`.
- `e2e/helpers/crawl-pages.ts`: the row of `/admin/inbox/drafts`.
- `scripts/conformance/admin-guides.test.ts`: `admin.inbox.drafts`, `admin.inbox.drafts.levels`, `admin.inbox.notes`, `admin.inbox.suggested`.
- The Amharic of every key of sections 2 and 5.

## 4. Manifest rows (the form of A43, A47, A50; ids are the next free)

Turn 1
- `A43.12 | - |` The drafted answer `inbox-draft` between the messages and the box (`admin_case`'s `draft`): ready with its text and "From:" (each kind once, an unknown kind in its plain form); waiting or claimed; handed with its reason; left; none drawn for null.
- `A43.13 | - |` Send this answer `inbox-draft-send` (`admin_case_reply`, the text unchanged, the box's own client id; a refusal beside it) and Edit first `inbox-draft-edit` (fills the box and takes the focus; asks before replacing typed words); neither on a closed request, an unconfirmed address or for a reader who may not work the desk.
- `A43.14 | - |` "Is it right?" `inbox-draft-marks`: Right at one press; Wrong and Harmful with a note of 10 to 280 characters in the confirm, Harmful's saying every market goes back to drafts; then the mark in words; refusals: one's own request, already checked, not ready, gone.
- `screen A51 | /admin/inbox/drafts |` Screen A51 — Admin, Help, Drafted answers (lovable-lx7 item 2): `src/routes/admin.inbox_.drafts.tsx` → admin-inbox/drafts-page.tsx; section `inboxDrafts`, the tab after Help answers (`inbox-tab-drafts`).
- `A51.1 | - |` "May it answer alone?" `inbox-writer` (`admin_desk_writer`): the four numbers from the read at zero, part way and met, the bar; a failed read with Retry; not drawn without the door.
- `A51.2 | - |` The levels `inbox-writer-level-<market>`: Every market first, the level set and what holds now; Change level `inbox-writer-editor` (`admin_desk_writer_set`, second sign-in), "Use every market's"; `barNotMet` naming the missing number; unchanged; the AI features line and its link.
- `A51.3 | - |` The list `inbox-draft-row-<id>` (`admin_desk_drafts`): To check and Checked, the filters Mark and Questions in the address; one page, more pages with no total, empty, failed with Retry.
- `A51.4 | - |` A row opened in place `inbox-draft-row-<id>-expanded`: the whole question and answer, the sources, the link to its request, the three marks; after a mark the next unchecked row opens.
- `A51.5 | - |` Add practice questions `inbox-practice` (`admin_desk_trials_add`, second sign-in): empty, one line, too many, a line too long by its number, refused; the count; the sentence after.

Turn 2
- `A47.8 | - |` Four views `inbox-answers-view-<view>`; Suggested `inbox-suggested-row-<id>` (`admin_desk_proposals`): the columns, the filter State, pages, empty, failed with Retry.
- `A47.9 | - |` Make it a Help answer and Make it a note: the editor filled; after the save `admin_desk_proposal_close` as `taken` with the key; a failed close says the answer is saved and offers the close alone; Drop with its confirm.
- `A47.10 | - |` Notes `inbox-note-row-<key>` (`admin_desk_notes`): the intro, the list, Add note, Change note, Switch on and off, Delete note with its confirm; the limits before any call; `linkNotAllowed`; a reader who may see and not change.

No allowlist line: each row is answered by a `uf:<id>` test in the same turn.

## 5. Guide lines (`en-guide.ts`; `what`, `how`, `next`, one `col.<key>` each)

- `admin.inbox.drafts.guide.` what "Answers the AI drafted, for staff to check." · how "Open a row, read the question and the answer, then say Right, Wrong or Harmful." · next "Answer the help requests." · col.question "What the person or staff asked." · col.answer "What the AI wrote." · col.language "The language of the question." · col.market "The market it was asked in." · col.used "Whether staff sent it as it was, sent it edited, or did not use it." · col.mark "What a staff member said of it."
- `admin.inbox.drafts.levels.guide.` what "What the AI may do with a help request, by market." · how "Change a level, or give a market its own." · next "Check the drafted answers." · col.market "Every market, or one with its own level." · col.level "The level staff set." · col.runs "What holds now; Answers alone waits until enough answers are checked."
- `admin.inbox.suggested.guide.` what "Answers suggested from what staff told people." · how "Make one a Help answer or a note, or drop it." · next "Keep the Help answers." · col.question "The question people asked." · col.answer "The suggested answer." · col.times "How many people asked." · col.market "Where it was asked, or every market." · col.first "The first day it was asked." · col.last "The last day it was asked."
- `admin.inbox.notes.guide.` what "Facts only the AI reads when it writes an answer." · how "Add a note, change it, switch it off or delete it." · next "Check the drafted answers." · col.text "The fact, in plain words." · col.markets "The markets it is for, or every market." · col.on "On when the AI reads it." · col.set "When it was last set."

## 6. Order

Turn 1: service, refusals and words → the card and marks on a request → the section, tab, address and entry → the page (progress and levels, list, practice box) → manifest rows A43.12–14 and A51 → docs. Checks at 360, 768 and 1280 px.

Turn 2: service and refusals → the four views in the address → Notes and its editor → Suggested, filled editors and the close → manifest A47.8–10 → docs.

## 7. What the code contradicts

a. Send after a send. `admin_case`'s draft carries neither `used` nor whether the server sent it (20261227130500:58), and a sent draft stays `ready`. The card would offer "Send this answer" again after staff sent it, or after it went alone. Proposed: Send and Edit show only while the person's message is the request's newest non-staff-only message (read from `letters`, no second read). A ruling, or the two fields from Cursor.
b. "Not used" for an answer sent alone. `admin_desk_drafts` rows have no `auto_sent` (130500:153-156); `used` stays null (130400:162). The list would call it "Not used".
c. "Checked" cannot be asked whole. `p_mark` is one of none, right, wrong, harmful; null answers every draft, unready and unchecked too (130500:143). Proposed: Checked always names one mark, Right first; no "all".
d. Practice questions not answered yet, handed or left are in neither list (To check asks `ready` and unmarked). After "Add practice questions" nothing shows until answers are ready; a handed one never shows.
e. Days. The bar counts first check to last check (130200:122); the read gives `since` alone. "Days since `since`" can read 14 of 14 while the bar is unmet.
f. `barNotMet` cannot always name the number: `slipping` is taken out of the read (130200:192) and the harmful limit is not in `needs`. `bar.other` covers it; `bar.harmful` states a rule the read does not carry.
g. Levels: the read lists only markets with their own level (130200:190); other markets are reached by Change level's market choice.
h. "New answer editor filled with both texts and the market": the editor holds no market (`answer-editor.tsx:31-37`; markets are Change placement's, `admin_desk_answer_place`); it writes the base language and makes the key from a Latin question (`answer-key.ts:7-16`), and a suggestion has no language. `taken` is refused unless the answer or note is on (130600:179-182). Proposed: fill the two texts, keep the switch on and locked, then offer Change placement with the market.
i. Labels: "Make it a Help answer" (five words), "Make it a note" (an article) and "Drop" (one word) break the two-or-three-word rule; the task gives no shorter text.
j. A note's key "as an answer's": a note with no Latin letter or digit leaves no key, and two notes with the same first 64 characters collide (`answer-key.ts`). `error.key` and `error.taken` say so; a ruling if another rule is wanted.
k. "Built inside those files" against conventions' 300-line split and one component a file: `case-acts.tsx` is 347 lines, `answers-page.tsx` 546. Hence the new part files of section 1.
l. Practice: the door needs a market on every question (130400:193); there is no "every market" choice there.

## 8. K2

- `src/i18n/locales/en-admin.ts:479` (`admin.roles.perm.help.support.answers`) shows "trial questions and proposals", two words this task says are never shown. Not in scope.
- `src/features/admin-inbox/case-acts.tsx` (347) and `answers-page.tsx` (546) are over the 300-line convention already.
- `e2e/desk-writer.spec.ts` (Cursor's) holds no test id of these screens; none to keep.
