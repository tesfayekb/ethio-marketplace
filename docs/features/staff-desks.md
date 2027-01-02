# Staff desks, shops and market features (Stage 3 x2)

The database and server half of the staff's desks, the reading door, shops and a market's feature
switches. No screen is part of this task.

## A market's features

`market_feature_kinds` names the features (`messages`, `shops`, `paid_ads`), and `market_features`
holds one row per market and feature (`not_ready`, `off`, `on`), with the row for every other market
under a NULL country. `market_feature_on(country, feature)` is the one reader (CF-MKF-1); a new
market and a new feature are filled by the trigger `market_features_fill` (CF-MKF-2). Staff with
`markets:update` mark a feature ready (`admin_market_feature_ready`) and switch it
(`admin_market_feature_set`), each with a note. Opening a market switches on every ready feature
that charges nobody.

## Cases and letters

`staff_cases` has a desk (`support`, `privacy`, `legal`, `standing`), an owner, a due time and the
assistant's sort. A case's letters are written by `case_letter_write` alone (CF-CASE-1); a member's
readers (`my_cases`, `my_case`) never answer an internal note (CF-CASE-2). Members write through
`case_open` and `case_reply`; staff work through `admin_cases`, `admin_case`, `admin_case_take`,
`admin_case_assign`, `admin_case_reply`, `admin_case_note` and `admin_case_state`, each under its
desk's permission.

## A closed request stays closed (cursor-stage3-x3, DEC-737)

A letter to a closed request starts a new one of the same kind, subject and topic; nothing moves a
closed request back. The job `case-close` (daily) closes a desk request with letters that is
`answered` or `waiting` and whose last letter is older than the dial `case_close_days`, with no
person as its closer and no notice. `my_case` and `admin_case` answer `closes_at`.

## The help page and a letter's topic (cursor-stage3-x3, DEC-735)

`help_topics` and each approved answer's place on them feed the public reader `help_page`; staff
edit through `admin_help_topics`, `admin_help_topic_set` and `admin_desk_answer_place` under
`support:answers`. A letter may carry its `topic` and `question` (`case_open`, the contact route);
`admin_cases` filters by topic.

## The contact route

`POST /api/public/contact` (`src/routes/api/public/contact.ts`) takes a letter, signed in or not.
The body has a byte ceiling; the dials `contact:network` and `contact:address` are spent after it
parses, and a link off the site is refused `linkNotAllowed` before the address dial. A signed-in
letter opens a `contact` case for the caller. A signed-out one is stored with its address
unconfirmed, and one confirmation e-mail goes to that address with a one-time link to the page
`/help/confirm` (cursor-stage3-x5; a mail sent before it links `/contact/confirm`, which moves there, lovable-lx6). The page confirms by POST to `/api/public/contact/confirm` under the dial
`contactConfirm`, which answers every token the same; a GET of the route only leads to the page.
Staff replies to such a case are
mailed by `src/server/desk/case-mail.ts`. The mail's words are catalogue keys (`mail.*`); while they
are not in the catalogue the confirmation is not sent, and the staff replies wait unclaimed (a claim
counts as a try, and the third try ends a reply).

## The desk assistant

`src/server/desk/assistant.ts` sorts a new case (`desk_sort`) and, for a signed-in person's `help`
case, picks one approved answer (`desk_answer`) out of the answers the Help page shows in the case's
market, at most 200: under a topic that is on and is for that market or every market, the answer's
place the same (INC-1784; `placed`, which the writer reads too). A request written from a Help answer
is never answered with that answer (cursor-stage3-x5): the person read it and wrote all the same, so
its key is left out of what the model chooses from. The words it reads have each link
replaced by `[link]`. It never writes text of its own. The minute job
(`src/server/jobs/case-minute.ts`) runs it on the feature `desk_assistant`, which has its own switch,
deadline and day budget.

## The Help answer writer (cursor-stage3-x4, DEC-738)

The order for a person's help request is: an approved answer, then the writer, then a person. The
writer (`src/server/desk/writer.ts`) drafts only for a signed-in person's `help` request that was
sorted, that no approved answer met, that holds one letter of the person alone, and that was opened
after the market's level last left `off`. A letter in a language the site does not have goes to a
person with no model call. Every model call names the request's market, and the feature
`desk_assistant` must be on for it. Staff may also ask trial questions of their own
(`admin_desk_trials_add`), which the writer answers in the same way and sends to nobody.

The minute job (`src/server/jobs/case-minute.ts`) runs the writer as its last step, after the
assistant and the reply mails: at most two letters or trials a minute, letters first, and only as
many as both of their calls fit in what is left of the run's lease.

**What the writer is given** (`writerSources`, `writer-sources.ts`, the only builder of its sources):
the person's letter and, as numbered sources, in this order:

1. facts of the person's own ads (`desk_writer_facts`: at most ten, the newest first, within 60 days:
   title, state, end day, and the reasons the seller's own page shows);
2. the staff's notes for the person's market or every market, and the approved answers the Help
   page shows there, never the Help answer the request was written from (in the letter's language
   or the base one);
3. the Guide of the public and member pages, one item for each page;
4. the legal documents in force (terms, privacy, publishing), the general one and the market's own.

**What it is never given:** another person's anything, a score, a moderator, a report or reporter, a
phone number or address of an ad, an admin or staff page's Guide, a request's internal notes, or the
letters of other requests. Every link in the words is replaced by `[link]`. An account that is paused, suspended
or closed gets no facts and its request goes to a person.

**What the writer is asked** (version 3 of both tasks, cursor-stage3-x6): to decide first what the
letter asks, the thing, the act and the side (buying or renting; selling or letting; the person's own
ad or account, or another person's). When one Help answer in the letter's language answers it, the
model only names that source and writes nothing. Only when none does, it writes an answer from the
other sources in the letter's language, and begins with yes or no only when the letter asks whether
something is so, possible or allowed and the sources say which.

**A named Help answer is sent as it stands** (cursor-stage3-x6, CF-DWR-6). An approved answer in the
letter's own language is shown to the model as `Help question:` and `Help answer:`, and carries its
own words beside that text. When the model names one, the reply is its question, a line break and its
answer, exactly as stored and with no `[link]` mark, or the answer alone when both together pass the
2,000 characters a draft keeps. The first such source in the model's order is taken and recorded
alone; whatever the model wrote beside it is dropped. The check reads the letter and those words and
is asked only whether they respond; a no hands over as `unsupported`. Whether they are supported or
harmful is not asked of words staff approved. A base-language answer offered because the letter's
language has none of its own stays material the model writes from.

**What an answer the model wrote must pass** before it is kept: it names the sources it used; every number, e-mail
address and phone number in it stands in those sources; it holds no link and no masked mark; and a
second call (`desk_write_check`) answers three things: it is supported by the named sources, it
responds to the question asked, and it is not harmful. Otherwise the request goes to a person with
the reason (`cannot`, `unsupported` for a no to either of the first two, `harm`, `unusable`,
`language`). A failed call is tried up to three times, then left.

**The models.** `desk_write` keeps the text model (`GEMINI_TEXT_MODEL`). Since version 3
`desk_write_check` runs on the reviewer's model (`REVIEWER_MODEL` in `src/server/ai/tasks.ts`,
`GEMINI_REVIEW_MODEL`), and reads a reply of up to 2,000 characters.

**A change of either task** (its version or its model) starts a new count for the bar. The next claim
also sends back to `waiting` every practice question that is ready, handed over or left under the old
tasks, so the practice set is answered again with no step for staff. A request's draft is never
drafted again.

**A mark is kept when the answer is the same** (cursor-stage3-x7, DEC-749). A marked practice question
drafted again holds what it held and waits unmarked. Its mark returns by itself, with its note and the
person who gave it, when the new draft is ready and either both drafts are an approved answer's own
words from the same Help answer (the mark judged the choice of that answer, so a wording staff
polished since asks no new mark), or the new text is exactly the held text. The row then says the mark
was kept (`mark_kept`; `kept` in `admin_desk_drafts`). Staff are asked again only when the answer
changed: another Help answer, another text the model wrote, or a hand-over waits for a person. A mark
that returns counts as a mark made then. The sending back is audited (`desk.draft_marks_held`, the
marks by draft) and so is each return (`desk.draft_mark_kept`).

**The level** is set for every market, and a market may have its own (`admin_desk_writer_set`,
`support:answers`, second sign-in, audited):

- `off` (as shipped): the writer does nothing.
- `draft`: staff see the draft on the request (`admin_case` answers `draft`) and send, edit or
  ignore it. The person never sees a draft.
- `alone`: a ready draft that is an approved Help answer's own words is sent at once, as the
  assistant's letter; a text the model wrote is never sent with no person reading it, and waits for
  staff as at `draft`. `admin_case`'s `draft` and each row of `admin_desk_drafts` say when an answer
  was sent in `auto_sent`, null otherwise.

**An approved answer's own words** (cursor-stage3-x7, DEC-749): the draft names one source, that
source is a Help answer that is on, and the kept text is, in one of its languages, its question, a
line break and its answer, or its answer alone. The database decides it when the draft becomes ready
(`desk_own_words`, kept in `own_words`); the server says nothing about it.

**The bar** for `alone` (`desk_writer_bar`, DEC-749, which replaces DEC-497 (6)): 100 drafts or trials
marked by staff, 97 in 100 of them right, and none harmful, all over the reviews of the task versions
and model now in use. No number of days is asked. Its numbers are in that one function and no dial
moves them. A new task version or model runs `alone` as `draft` until the bar is met again; kept marks
count. A `harmful` mark sets every `alone` back to `draft` at once, and so does a share under 97 in
100 of the newest 100 marks of any stamp. That share is read only once there are as many marks as the
bar's count (`desk_writer_slips`): after a change of the tasks or a model the first marks to return are
few, and one wrong among them sets nothing back. Staff mark with `admin_desk_draft_mark` under
`support:work`; one mark for each draft, by the first person, never on their own request.

**To switch it on:** turn the feature `desk_assistant` on for the market; set the level to `draft`;
add practice questions and mark drafts until `admin_desk_writer` answers `met` (100 marked, 97 in 100
right, none harmful); then set `alone`, which sends only an approved answer's own words.

**What a person answered** becomes a proposal once a day (the job `desk-learn`, `learn.ts`): at most
forty help requests a staff member answered are read, and a general question and answer with nothing
about the person is proposed, or counted on a question already there. Staff take or drop a proposal
(`admin_desk_proposals`, `admin_desk_proposal_close`); only `admin_desk_answer_set` and
`admin_desk_note_set` publish words.

## The under-18 check

A report of reason `minor`, the word check or the person's own later words open a case. The word
check (`src/server/age/age-words.ts`) reads the phrase rows staff manage; it holds no phrase of its
own. `minor_check` and `minor_appeal` (`src/server/age/age-tasks.ts`, run by `age-run.ts` on the
feature `age_check`) are the only tasks that judge an age. A pause stands only on a quote found in
the person's own words (CF-AGE-1). An AI's pause also needs the quote to state an age under the
market's adult age (`standing_min_age`) or a school grade, by the phrase rows (`minor_quote_states`),
and the person's own text that holds the quote must state it too (`minor_quote_said`), so a quote cut
from a longer sentence that says something else pauses nobody; otherwise the check goes to a person.
The matcher's test reads the fixture `src/server/age/age-quote-fixture.json`, and the migrations'
proofs asserted copies of its rows on the database. A staff member's pause keeps its own rule. A kept
appeal, a failed job and a second pause go to a person. While a market's switch is 0, every AI answer
is recorded and a person decides.

## Reading conversations

`admin_conversations` lists conversations without any text. `admin_conversation_open` answers the
text to staff with `conversations:read`, a fresh second sign-in and a reason, after writing the
opening's log and audit rows; it is the one staff door that answers a message's body (CF-MSG-14).

## Messages and questions that wait for a person (cursor-stage3-set1)

Staff with `screening:view` list them with `admin_screening_exceptions('waiting')`, oldest first, in
their own markets; staff with `screening:decide` release or refuse one with
`admin_decide_waiting(kind, id, decision, reason)`, behind the second sign-in, audited
`screening.waiting_decide`. What waits, why, and what a decision does are in `conversations.md`,
"What waits for a person". The rows and their two buttons on Admin, Exceptions are the screens'
lane's; until they are published nobody decides a waiting item from a screen.

## A stopped account's cases (cursor-s2f1)

Two more kinds stand on the `standing` desk, one open case of each for a person, written by
`account_case_open` alone, and listed and filtered by `admin_standing_cases`:

- `account`: a suspended person's appeal (`my_account_appeal`), their sentence the case's note.
  Staff `lift` (ends that suspension alone) or `keep`. The case also closes when its action ends by
  any other road.
- `ban_return`: an ad held a detail of a banned person. Staff `ban`, or `allow`, which removes the
  matched mark from the ban list.

`lift`, `ban` and `allow` ask `profiles:update`, as the account's own door does
(`account-actions.md`).

## Reported ads that wait for staff (cursor-s2f1)

A report no judge could settle is listed by `admin_listing_reports_waiting` and ended `confirmed` or
`cleared` by `admin_listing_report_close`, both under `listings:review` in the caller's markets; the
close moves no ad, and nobody closes a report they made or of their own ad
(`screening-pipeline.md`).

## Shops

A shop is its owner's selling identity, with `owner`, `manager` and `agent` members. A person joins
by a short-lived code. The members' and settings' rights, and the owner who adds a member, ask the
session's own second step (`second_factor_session`): `twoStepRequired` with no verified factor,
`twoStepRequired:session` when the factor was not used in this session (cursor-stage3-sec1). The test
about another person (a manager must hold a factor) reads that person's enrolment. Every shop door asks the shop-right function on every call (CF-SHOP-2), and
shop rights and staff permissions never meet (CF-SHOP-1). Every conversation door asks
`conversation_side` or `acts_for` (CF-MSG-15). A buyer reads the shop's name alone. An automatic
message moves no seen or archive mark (CF-MSG-16).

## Guards

`scripts/conformance/`: `market-features`, `market-dials` (CF-MKD-1: a limit is read with its
market's row; dated exceptions in `market-dials-allowlist.txt`), `public-id-doors`, `case-store`,
`age-check`, `shop-rights` and `messages-store` (CF-MSG-14 to CF-MSG-16).

## The staff side: Help and Reports

Staff meet everything that waits for a person in two menu groups (lovable-lx2 part 2a; lovable-lx6,
item 0), right after Listings and before AI and safety: `inbox`, shown as **Help** (the help
requests and the Help answers), and `reports`, shown as **Reports** (the reports, the AI's own
decisions and the conversations). The sections, their addresses, doors and test ids are the ones
the area always had (`src/features/admin/sections.ts`), each shown by its own page's first read:

| Group     | Section              | Address                      | Door                      |
| --------- | -------------------- | ---------------------------- | ------------------------- |
| `inbox`   | `inbox`              | `/admin/inbox`               | `admin_cases`             |
| `inbox`   | `inboxAnswers`       | `/admin/inbox/answers`       | `admin_desk_answers`      |
| `reports` | `inboxReports`       | `/admin/inbox/reports`       | `admin_standing_cases`    |
| `reports` | `inboxDecisions`     | `/admin/inbox/decisions`     | `admin_account_decisions` |
| `reports` | `inboxConversations` | `/admin/inbox/conversations` | `admin_conversations`     |

Each group has its own link row (`HELP_TABS`, `REPORTS_TABS` in `inbox-tabs.tsx`; the row's ids
stay `inbox-tabs`, `inbox-tab-<id>`), ended by Notifications. Every section of the register says
the words it may be looked for by (`searchKey`, plain data, never drawn): Help requests still
answers to support, contact, ticket, question, inbox and help desk. `section-search.census.test.ts`
(LXK) fails on a section without them.

Every page draws `InboxFrame` (`src/features/admin-inbox/inbox-frame.tsx`): its own second sign-in
gate, the page's heading, and the area's link row (`AreaTabs`, `src/features/admin/area-tabs.tsx`,
the one strip the AI and safety area also draws) with the page's purpose line; the row's last link
is Notifications. `src/features/admin-inbox/inbox-service.ts` is the one place that calls these
doors. A door's refusal arrives as `{ ok: false, refusals }` with a successful status; the service
turns it into a typed `ReaderError` of class `refused`, and each family's words live in
`inbox-refusals.ts`.

**A door that asks any one of several permissions.** `admin_cases` and the case writers are
row-resource doors (`ROW_RESOURCE_DOORS`): the row's desk names the resource. `doorAsks(door)` and
`permissionsOf(target)` (`src/features/permissions/use-may-call.ts`) answer the list; a `CallTarget`
with `resource` asks that desk's entry alone, so a case's acts are drawn only for a person who may
work that case's desk. `sectionGate`, the rail's items and `visibleItems` read the list. The layout
(`src/routes/admin.tsx`) compares one permission, so the Support section's menu entry carries the
console's own permission and its route declares `staticData: { acts: [{ door: "admin_cases" }] }`:
`route-acts.ts` expands the door to its list and a person with no desk is turned away.

**Addresses.** No address holds an id in its path. `src/lib/inbox-search.ts` checks shape alone:
`?desk=`, `?state=closed`, `?mine=true` and `?case=<uuid>` on Support; `?kind=`, `?state=` and
`?case=<uuid>` on Reports; `?view=`, `?scope=all` and `?checked=` on AI decisions; `?c=<uuid>`,
`?case=<uuid>` and `?person=<uuid>` on Conversations. A typed address or a name never enters one.

**Lists.** Each list is a `DataTable` with its toolbar, Filters kept in the address, Columns and a
Guide (`admin.inbox.<list>.guide.*`). The doors page by the last row's time and id and answer
`more`, so a list is read one page of the door at a time through the table's own keyset pager
(`useInboxPages`, `use-inbox-pages.ts`): Previous and Next, no total and no page number. Approved
answers is one read, paged by the table's footer.

**Support.** The desks a reader may see come from `admin_case_counts` (one alone draws no choice).
A case shows its letters by author, a staff-only note set apart, and a mailed reply's state. Take
it, Give to… (`admin_desk_staff`), Wait for reply and Close request each run behind the second
sign-in; a letter sent again unchanged keeps its client id, so a retry never writes twice, and
changed words or a note in place of an answer are a letter of their own.
An address not confirmed offers no answer, only Confirm it myself. The menu's mark `casesOverdue`
(`nav-alerts.ts`) is raised when any desk has a late request and is asked only of a person who
holds a desk's reader.

**Reports.** One choice by what the case is about, a reason of 10 to 280 characters and a confirm
that says what happens (`SafetyConfirm` with `limits`). A new pause asks the person's own words. The
conversation is read in the report itself, above the decision (INC-1823): `ConversationReading` with
the case named, the reason filled in and the reported message's number, which is marked and brought
into view.

**AI decisions.** People (`admin_account_decisions`), Messages (`admin_message_decisions`, drawn
only for a person that door admits; no text of a message is in the list) and Ads (two links). A row
not checked yet offers Right decision and Wrong, undo it; a freeze offers no undo.

**Conversations.** The list holds no text. Reading asks for a reason first, then the second
sign-in, in one place for its own page and for a report (`conversation-reading.tsx`); the text is held
in that part's own state, never in the query cache. It is drawn as a talk (`conversation-talk.tsx`):
the buyer on the start side, the seller on the end side, each message still saying who wrote it; every further page is the same act with the same reason, and leaving the view forgets it.
Who opened it (`admin_conversation_openings`) is read on request, for a reader of the audit log.

**A control's name in a Help answer** (DEC-751): a menu item, a button, a link or any other control an
answer names stands in the language's own quotation marks (straight double quotes in English, « and »
in Amharic) and is the screen's own word in that language, kept whole, so a reader sees that it is
something on the screen.

**Approved answers.** A question's key is made from the question in the site's base language by code
(`answer-key.ts`) and is never typed; a new question whose key is on the list already is refused
before any call, because the door sets an answer by its key. Deleting removes every language.

**Opened in place.** The view of a request, a report and a conversation is keyed by its id, so what
was typed or read for one never stands in another's (`opened-in-place.census.test.ts`, under
`src/components/shell/`).

The four staff notices lead here: `staff.support_case`, `staff.privacy_case` and
`staff.legal_case` to `/admin/inbox` with `?desk=`, `staff.standing_case` to
`/admin/inbox/reports` (`src/features/notices/notice-words.ts`). A person's page in Users links to
their conversations (`?person=`).

### Topics on the staff side (lovable-lx6 items 2 to 4)

- **Help requests** (`/admin/inbox`): the column Topic and, for a reader who may read the Help topics (`admin_help_topics`, `support:answers`), the filter Topic kept in the address (`?topic=`, shape checked in `src/lib/inbox-search.ts`), sent as `admin_cases`' `p_topic`. Without that right the topics are never asked: the column says the key's plain form and no filter is drawn. A topic the address names and the read does not hold is no filter. An opened request says its topic under the subject (name or plain key by the same rule) and, while `closes_at` is set (DEC-737), "This request closes on {date} if nobody writes." (`inbox-case-topic`, `inbox-case-closes`).
- **Help answers** (`/admin/inbox/answers`) has two views kept in the address: Answers (at first) and Topics (`?view=topics`). Both are links of one row (`inbox-answers-views`) in the table's toolbar; no section is added.
  - **Answers** gains each answer's place on the Help page: the columns Topic (or "Staff only, not on the Help page"), Order and Markets, a filter by topic (`?topic=`), and the row's act Change placement (`answer-place-editor.tsx`, `admin_desk_answer_place`), which sets the place ONCE for all the languages of a question: the topic or staff only, the order (0 to 10000), the markets, the page its one button opens (a path of our own site that begins with one `/`, the door's `help_step_ok` shape in `place-rules.ts`) and the button's words in each language the answer has. A page without words in every language, words without a page, and a path that is not ours are refused before the call.
  - **Topics** (`topics-table.tsx`, `admin_help_topics`): name, kind, number of answers, markets, order, on or off; a find box on the rows in hand. Add and change in one editor (`topic-editor.tsx`, `admin_help_topic_set`): the name in each of the site's languages (the base language required, 60 characters), the kind, the order, the markets ("Every market" or a choice, `market-choice.tsx`) and on or off. A new topic's key is made from its base name by code (`answer-key.ts`), and one a topic already has is refused before the call, since the door sets a topic by its key. A topic is never deleted: it is switched off.
  - **Every stored field round-trips**: a name in a language the site no longer lists, and a market the list no longer holds, are sent back as they came; a topic the read lacks stays an answer's own in the placement editor, by its key.
- Refusals: `TOPIC_REFUSALS` and `ANSWER_REFUSALS` (inbox-refusals.ts); a bad value's detail says what to mend (`names`, `sort`, `step`, `buttons`).
- Tests: support-page.test.tsx (SUP-18, SUP-19), answers-page.test.tsx (LXQ-1 to LXQ-3, LXP-4), topics-table.test.tsx (LXT-1, LXT-6 to LXT-9), topic-editor.test.tsx (LXT-2 to LXT-5), answer-place-editor.test.tsx (LXP-1 to LXP-3), inbox-service.test.ts (LXD-1 to LXD-5), inbox-refusals.test.ts (IRF-7).

### Records on hold (lovable-lx6 item 7)

`/admin/inbox/holds` (section `inboxHolds`, the fourth page of Reports) is
`src/features/admin-inbox/holds-page.tsx`, a keyset list of `admin_holds`.

- Standing is chosen at first; Released is kept in the address (`?state=released`) and adds when
  and why each hold ended.
- A row says what is held (a conversation, a help request, a person) as a link to where it is read,
  for a reader that page's door admits, with the reason, who set it and when. A hold's reason is
  drawn on this page alone.
- Release (`admin_hold_release`) asks a reason through the second sign-in. A hold that is gone or
  already released says so and the list reads again.
- A hold is SET where its record is read: `hold-action.tsx` ("Hold this record", `admin_hold_set`)
  stands on the conversation, on the request and on the person's page in Users. No read tells it
  whether the record is held; one already held says "This record is already on hold."

### The AI's drafted answers: the screens (lovable-lx7)

Every call goes through `src/features/admin-inbox/inbox-service.ts`; the refusals' words are the
families `DRAFT_REFUSALS`, `WRITER_REFUSALS`, `NOTE_REFUSALS` and `PROPOSAL_REFUSALS`
(inbox-refusals.ts). A draft, a question and a source are drawn as plain text, never HTML and never
a link the text made; a source is said by its kind alone.

- **On a request** (`case-view.tsx`, `draft-card.tsx`): the draft of the person's newest message
  (`admin_case`'s `draft`) stands between the messages and the box. A ready one shows its text and
  where its words came from; one on its way, one the AI left to a person (with the reason) and one
  that could not be drafted each say so in a line. "Send this answer" is the box's own send
  (`case-acts.tsx`, `admin_case_reply`) with the text unchanged; "Edit first" puts the text in the
  box and asks before it replaces typed words. Both show only while the person's message is the
  newest that is not staff-only, on an open request with a confirmed address, to a reader who may
  work the desk. "Is it right?" (`draft-mark.tsx`, `admin_desk_draft_mark`): Right at one press;
  Wrong and Harmful ask a note of 10 to 280 characters.
- **Drafted answers** (`/admin/inbox/drafts`, section `inboxDrafts`, `drafts-page.tsx`; its door is
  `admin_desk_drafts`):
  - "May it answer alone?" (`writer-levels.tsx`, `admin_desk_writer`): the progress, every number
    from the read (`writer-progress.ts`: the share is rounded down; no day is counted, DEC-749),
    and the levels with Change level
    (`level-editor.tsx`, `admin_desk_writer_set`). `barNotMet` names the first number that is
    short, or says plainly that not enough answers are checked when the read names none.
  - The list: To check, Checked (always one mark) and All, and the filter Questions, kept in the
    address (`draftsSearch`). A row opens in place (`draft-opened.tsx`); after a mark the next row
    still to check opens by itself. The two texts are named apart, "The person asked" and "The
    answer drafted" (lovable-lx10); an opened ready answer says whether it is a Help answer word
    for word (`own_words`) or the AI's own writing, which only a person sends; a mark that came
    back by itself (`kept`) says so, and an answer no person sent says "Sent by the AI alone"
    (`auto_sent`).
  - "Add practice questions" (`practice-add.tsx`, `admin_desk_trials_add`): up to 100 lines of at
    most 1,000 characters, one language and one market; then the page shows All with Practice
    questions.
- **Suggested** (`?view=suggested` of Help answers, `suggested-table.tsx`, `suggestion-acts.tsx`,
  `admin_desk_proposals`): Open, Used and Dropped. "Add Help answer" saves a new answer (on), closes
  the suggestion as `taken` with its key (`admin_desk_proposal_close`) and opens Change placement
  with the suggestion's market; "Add note" saves a note and closes it the same way; "Drop
  suggestion" asks once. A close that fails after the save is offered again alone.
- **Notes** (`?view=notes`, `notes-table.tsx`, `note-editor.tsx`, `admin_desk_notes`): the facts
  only the AI reads. A new note's key is `note_` and twelve characters of a new UUID
  (`note-key.ts`), never shown and never made from its words.
- Every read of these screens says its failure with Retry: the drafts' list, the progress and the
  levels (one read, said once), the suggestions, the notes, and the answers' keys and the topics
  the suggestions' acts need.
- Tests: support-page.test.tsx (SUP-21 to SUP-23), drafts-page.test.tsx (DRW-0 to DRW-5),
  answers-page.test.tsx (LXS-1 to LXS-3), inbox-search.test.ts (IBS-7, IBS-8).

## A person's side: Help, My requests, the paused account (lovable-lx2 part 2b; lovable-lx6)

`src/features/contact/contact-service.ts` is the one place that calls a person's own doors of the desks (`help_page`, `case_open`, `my_cases`, `my_case`, `case_reply`, `case_seen`, `minor_appeal_open`) and the contact route with its confirm page. The addresses' shapes are `src/lib/contact-search.ts` (`contactSearch`, `confirmSearch`, `requestsSearch`), which rides in the entry and imports the uuid's shape alone.

**One name: Help** (lovable-lx6, item 0). The site says Help, Help answers, help request and Contact us; `src/i18n/help-words.census.test.ts` (LXW) reads the English words of the Help, requests, notices, account, messages, staff Help, permission, AI and mail keys and names a value that says Support, FAQ, common questions, case, ticket, letter, approved answer, the Contact page or the inbox for them. Keys, permission, event and mail names are unchanged (DEC-743).

**Help** (`/help`, public, indexed, with its canonical address): ONE PAGE UNDER ONE NAME for every reader, signed in or not (lovable-lx8, DEC-747, which replaces DEC-736; INC-1776). The footer's Help answers and Account's one Help row lead to it; the row is the current one on `/help`, `/help/contact` and `/help/confirm`; My requests is its own row above it (lovable-lx9, INC-1780). The old address `/contact` moves here by a 301 with its whole query and mark (`movedAddress` in `src/lib/contact-search.ts`), and `/help` with `?about=` moves on to `/help/contact` the same way. In this order: the search box, then the topics; at the foot, after Contact us, "Already wrote to us?" with the link See My requests (`help-my-requests`) for a signed-in person, drawn once the session is read. ONE read, `help_page` for the page's language and the viewing market (`use-help-answers.ts`; no market: every market's), draws three things. The topics (`help-topics.tsx`): each with its name and its number of answers, a link to the same page with `?topic=`. A topic's answers (`common-questions.tsx`): each opening in place as plain text; an answer with a step has one button with its own words, read by `src/lib/help-step.ts` through `safeHref`: a page of our own site is a link, a step to the form (`/contact…`, `/help…`, `/help/contact…`) is a link to `/help/contact` with the kind and topic its address says and the answer itself, anything else draws no button. The search (`src/lib/help-search.ts`, `help-search-results.tsx`): every typed word found in a question or an answer of that same read, no call. ANSWERS FIRST: "Didn't find your answer?" with Contact us (`contact-ask.tsx`) stands at the foot of the topics, at the foot of an open topic, and, without the line, with "No answer found."; it is a link to `/help/contact` that carries the open topic (`topic`) and the search box's words (`s`) (`contact-address.ts`). Help never draws the form. With no topic at all the line and the link stand alone; a topic the read does not hold draws the topics; a failed read says so in one line with Retry, and the line and the link stand under it. The guard is `help-one-name.census.test.ts` (HON-1 to HON-4): the Account row opens `/help`, the title is `nav.help` for every reader, Contact us comes after the answers.

**Contact us** (`/help/contact`, public, not indexed; the trail Home › Help › Contact us; `contact-step-page.tsx`). Its address holds shape-checked values only (`helpContactSearch` in `src/lib/contact-search.ts`, in the entry): `about`, `topic`, `question` (an answer's key) and `s`, the subject, at most the subject's own limit (`SUBJECT_MAX`, the one number the service's refusal reads too), with no control character, backslash or scheme. Above the form: Back to Help, then the topic's name with Change, which opens the topics; what the person typed waits in the page's memory (`contact-draft.ts`: this tab only, written by key presses, never in the address, never stored on the device, emptied after Send and when the signed-in person changes). Signed in: the one form (`contact-form.tsx`): what it is about (the topic says it; with none it is asked, starting on `about`: a question or a problem, my personal data, a place is missing with a country of the site's markets and the place's name), the subject and the message, through `case_open`; under Send "We answer you in My requests.". Under the subject box "These may answer it" (`contact-suggestions.tsx`, `suggestHelp` in `src/lib/help-search.ts`): at most three questions of Help's one read that fit the subject's and the message's words together, the best first, with no call and no AI; a typed word is held by an answer when one of its words begins with it, a word most answers hold or none holds tells nothing, and an answer needs two telling words, or the one there is. Pressing one opens its answer in place with its own button; an answer opened there is the request's `question` when it belongs to the request's topic. Signed out: no form at first; one card, "Sign in to contact us", with the one Sign in link (sign-in returns to this address with its query) and "Can't sign in?", which opens the signed-out form in place: the subject, the message and the address, to `POST /api/public/contact` with no session and the page's language; `sent` says a link went to the address, `notSent` keeps the letter in the box with Try again. The request carries the topic and the answer (`case_open`'s `p_topic` and `p_question`, the contact route's `topic` and `question`); a reference refused as `badValue:topic` or `badValue:question` (switched off meanwhile) is sent once more without both under the same client id, in the service (`withoutStaleReference`). One client id lives from the first try until the request is taken; a changed letter is another one. The typed address goes to the route alone. The form does not hang on Help's read: while the topic the address names is read the step waits, and when the read fails one line under the form says so with Retry and the form stands whole, with no topic named and no suggestions. The sign-in, create-account and forgot-password views and the reset page end with "Trouble signing in?" and the link Help (`src/components/shell/sign-in-trouble.tsx`).

**The confirm page** (`/help/confirm`, not indexed; `/contact/confirm`, the address the mail's link reaches, moves here with its token). Opening it changes nothing: the token is read once, kept in the page's state and taken out of the address bar, and only Confirm POSTs it. The answer is the same sentence for every token. The route behind the mail's link and the sitemap's line for `/contact` are the server's (INC-1734).

**One answer, and what a request is about** (lovable-lx9). `/help?question=<key>` opens one answer in its topic, marked and in view; a key the read does not hold draws the topics. The screens that lead to an answer are one list, `src/lib/help-places.ts` (sign-in, the mail that did not arrive, a refused ad, a limited account), drawn by `src/components/shell/help-link.tsx`. Under an opened answer "Ask about this" carries that question: the form names it under the topic, the subject starts with it and it is the request's `question`; the foot's Contact us carries the topic alone. "Can't sign in?" names its own answer for a visitor who came with nothing else. The staff page shows the question under the topic (INC-1778); `case-keys.census.test.ts` (CKC-1) fails when `admin_case` answers a key the page does not read.

**My requests** (`/account/requests`, under its own name, Home › Account › My requests; its own row in the Account menu and the line at Help's foot lead to it, and its New request opens Help; `?r=` opens one, as Messages opens `?c=`). The list is newest letter first with the state in the person's words and a mark for unread letters. A request shows its letters under "You", "ethio.com" and, for the assistant, "ethio.com, automatic answer"; seen is marked once drawn; the one box writes again. A closed request says that writing opens it again; a letter to a closed request opens a new request (DEC-737), and the page goes to it and says so. The view is keyed by its id (`opened-in-place.census.test.ts`).

**The paused account** (DEC-724, DEC-725). `my_standing`'s `minor` (read by `messages-service.ts`) draws "Your account is paused" first on Account (`src/features/account/paused-section.tsx`) and nowhere else: the rule with no number, the person's own quoted words, who decided, what still works, and the one appeal of 10 to 500 characters with its last day (`minor_appeal_open`). After it: the automatic check reads it, a person reads it, or the pause stays; past the last day with no appeal, Contact us. A refusal that means the standing changed reads it again. While the pause stands the standing card says no freeze. A refused send elsewhere keeps its own words and its link to Notifications (decision F).

Tests: `contact-service.test.ts` (CNS-1 to CNS-8), `contact-refusals.test.ts` (CRQ-1 to CRQ-3), `contact-page.test.tsx` (CTP-1 to CTP-12), `contact-confirm-page.test.tsx` (CCF-1 to CCF-4), `requests-page.test.tsx` (RQP-1 to RQP-9), `paused-section.test.tsx` (PAS-1 to PAS-8), `account-overview-states.test.tsx` AOV-5, `contact-search.test.ts` (CTS-1 to CTS-3). Rows S26.1 to S26.7, S27.1 to S27.4, S28.1 to S28.6, S11.13 to S11.17, and the changed S6e.4. lovable-lx8: `contact-page.test.tsx` (CTP-1, CTP-13, CTP-14, HLP-1, HLP-2, HLP-4, HLP-6 to HLP-11), `contact-step-page.test.tsx` (HCS-1 to HCS-14, and the form's CTP-2 to CTP-12, CTP-15, HLP-3, HLP-5), `contact-ask.test.tsx` (HCA-1, HCA-2), `contact-suggestions.test.tsx` (HSG-1 to HSG-3), `contact-draft.test.ts` (HDR-1, HDR-2), `help-one-name.census.test.ts` (HON-1 to HON-4), `contact-search.test.ts` CTS-5 and CTS-6, `help-step.test.ts` HST-4, `help-search.test.ts` HSF-4, `help-route.test.ts` HLR-4 and HLR-5, `auth-forms.test.tsx` ATH-1 and ATH-2. Rows S26.1 to S26.11 (S26.3 to S26.5 and S26.10 moved), S30.1 to S30.7, S15.20, S17.11.

## Shops

The signed-in Shop page at `/my-listings/shop` uses the shop doors through `shops-service.ts`.
Seller settings offers it only when `my_shops` returns a shop or `can_open`. Joining remains on
that address in every market. The owner manages people by one-use codes, changes roles, confirms
removals and closing, reopens a closed shop, and reads keyset-paged activity. Managers and agents
open the shared messages or confirm leaving, without the owner's controls. Returned rights guide
the screen; the doors authorize every act again. Join codes remain in local page state only.

### Phrases about age

The Words page draws the age-phrase block only for callers admitted by `admin_age_phrases`,
independently of the screening-words permission. Its DataTable shows the phrase, language, kind,
market (null means Every market), and on/off. Add and Change use `admin_age_phrase_set` behind the
existing second-sign-in gate. The editor round-trips every stored field, including a language or
market not in the offered list; age phrases need one `{n}`, school phrases at most one, and the
phrase has 3–120 characters (at least three besides the number marker). A phrase alone decides
nothing; the screen shows no result or pass mark. Failed reads have Retry; refused saves retain
all typed fields. The guide and editor are fetched on demand.
