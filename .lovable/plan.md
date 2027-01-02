# LS2F1 — reported ads, stopped accounts, new sellers

CI `6993295e6566021daf6c67505fb945a5c857a71a`: SUCCESS, completed 2027-01-02 12:43:27 UTC. Head equals base; app tree clean. Sandbox branch `edit/ast-YU2SIAQV` is permitted. No implementation or tests this turn. The accompanying chat contains the verified door/key-reader census and scope conflicts; those are part of this plan.

## Build order and proposed file scope

Three turns, only after ruling 1 supplies exact edits, final file list, Amharic and manifest rows. Paths below are relative to `src/`. New components/services get same-stem `.test.tsx`/`.test.ts`; their tests exercise lazy wrappers too. No extra files.

1. Member screens (items 1,7,8,9):
- `features/ad-page/{report-ad-dialog.tsx,report.ts,ad-page-refusals.ts}`; tests `{report-ad.test.tsx,report.test.ts,ad-page-refusals.test.ts,ad-page-words.test.ts}`.
- New `routes/account_.paused.tsx`; `features/account/{paused-page.tsx,account-state-service.ts,account-refusals.ts,account-appeal-dialog.tsx,account-appeal-dialog-lazy.ts}`. Edit `paused-section.tsx` and its `.test.tsx`/`.census.test.ts` only for shared under-18 presentation.
- New `lib/account-states.ts`, `.test.ts`, `.census.test.ts`.
- `features/posting/{refusal-text.ts,refusal-text.test.ts,refusal-words.test.ts,step-review.tsx,step-review.test.tsx,wizard.tsx,wizard-frame.test.tsx}`; new `posting-contact-help.tsx` and test; regression `routes/my-listing-edit-refusals.test.tsx`.
2. Staff accounts (items 3,6,9,10):
- `features/admin/users/{user-detail.tsx,admin-users-service.ts,use-admin-users.ts,access-refusals.ts,users-list.tsx}`; existing tests `{user-detail-states.test.tsx,user-detail-failure.test.tsx,staff-form-gates.test.tsx,access-refusals.test.ts,admin-users-service.typed-failure.test.ts,users-list-states.test.tsx}`.
- New same-folder `{account-action-dialog.tsx,account-action-history.tsx,account-action-refusals.ts,user-edit-dialog.tsx}` and tests.
- `features/admin-listings/listing-page.tsx`; new `listing-account-state.test.tsx`.
- `features/my-listings/{my-listing.ts,promote-service.ts}` and their existing `.test.ts`.
- New `features/admin-safety/{ban-hits.tsx,ban-hits-service.ts}` and tests; edit `overview-page.tsx`, `overview-page-states.test.tsx`.
3. Staff reports (items 4,5,10,11):
- New `routes/admin.listings_.reports.tsx`, `features/admin-listings/{waiting-reports-page.tsx,waiting-reports-service.ts,waiting-report-close.tsx}` and tests.
- `features/admin/{sections.ts,sections.test.ts,rail-items.ts,rail-items.test.ts}`.
- `features/admin-inbox/{reports-page.tsx,report-view.tsx,report-decide.tsx,inbox-service.ts,inbox-words.ts,inbox-refusals.ts}`; tests `{reports-page.test.tsx,inbox-service.test.ts,inbox-refusals.test.ts}`.
- `lib/{inbox-search.ts,inbox-search.test.ts}`; new `lib/phase-one-edit.census.test.ts`.
Each turn: relevant `i18n/locales/en-{base,member,admin}.ts` and supervisor-supplied Amharic counterparts; `scripts/conformance/user-facing-manifest.txt`; relevant screen documentation in `docs/features/{account-actions,screening-pipeline,staff-desks}.md`. Guide replacements are conditional: shared `components/shell/{block-guide.tsx,block-guide-sheet.tsx}` and tests need an approved per-part key override; then en/am-guide. No second Guide implementation.

## Acceptance and boundaries

The accompanying item-by-item decisions, door/key-reader census and refusal-order proofs are part of this plan. Item 2 is blocked. Cursor also owns the missing under-18 closure date, stopped-safe minor payload, precise states in binary-status readers, ban-hit sign-up/ad attribution, menu-wide reports alert, signupRefused mapping and auth landing. Waiting reports remain grouped by ad; approve nested per-report acts, never flatten server pages.

Use the existing rpc/refusal reader, Field/Dialog, step-up, DataTable keyset and formatLocale mechanisms; register rows 5/18/27/29/50/52/119/160/161/178. New state/edit censuses plant bypasses. One user Edit window includes profile/roles; account action is an act confirmation. Existing ad-tier menu consolidation needs separately approved files.

Every new read proves pending/failed/malformed/empty/answered states. Every act proves required fields, actual refusals, prevented success, exact-act step-up retry and refreshed data. Tests use captured contract outputs and ruled EN/AM, await effects and keep fallback assertions. Manifest rows name whole component proofs and owed browser tags. Check changed tests/censuses, conformance, IDs, i18n usage, format/lint, whole-tree checks and page weights; Cursor owns browser proofs. Verify 360/768/1024/1280 and neutral Kenya/United States wording.

No auth, SQL, server, notification-event, e2e, package or ledger edits. Supervisor supplies every new page's ceiling/crawl lines. Base report catalog growth conflicts with literal zero public-download growth: measure, never promise zero or raise a ceiling. Ruling settles two-word actions versus the brief's one-word labels, grouped report rows, missing readers and Guide override scope. No build before ruling 1.

## Proposed English inventory

Each line is `key suffix = exact English`; prefixes/layers below apply. Existing common.loading, common.retry, common.loadFailed, common.cancel, failure.noAccess/stepUp/gone, rate words and unchanged field/column labels are reused. New action labels use two words; ruling resolves the brief’s one-word alternatives.

Base, prefix `adPage.report.`:
- choice.rule = It breaks a rule
- choice.category = Wrong category or a duplicate
- choice.under18 = The seller may be under 18
- choice.rights = It uses my photo or my work, or it is about me
- whichRule = Which rule does it break?
- whichCategory = Which one is wrong?
- noteHelp = Staff read this note. The automatic check does not.
- sent = Thank you. We are checking this ad now. You will get a notification with the result.
- alreadyReported = You have already reported this ad. Check Notifications for the result.
- reportingPaused = Reporting is paused for now. Close this window.
- reasonUnavailable = This reason is not available. Choose another reason.
- chooseReason = Choose reason
- closeReport = Close report
- openNotifications = Open Notifications
Already sold/Something else and five subchoices reuse existing reason keys. thanks/already retire only when their censused readers are updated; nine reason keys remain.

Member, prefix `account.state.`:
- active = Active
- paused = Paused
- closed = Closed
- notActive = Not active
- until = Paused until {date}.
- yourUntil = Your account is paused until {date}.
- yourClosed = This account is closed.
- notActiveHelp = Your account is not active. Contact us if you think this is a mistake.
Member, prefix `account.paused.`:
- title = Account state
- hidden = Your ads are hidden until then.
- reference = Reference number: {number}
- active = Your account is active.
- back = Open Account
- appeal = Appeal pause
- sentence = Why should this pause be lifted?
- send = Send appeal
- reading = Your appeal is being read.
- failed = Your account state could not be read.
- appealFailed = Your appeal could not be sent. Try again.
- notAppealable = This pause cannot be appealed. Read your account state again.
- alreadyAppealed = You have already sent this appeal. Read your account state for its progress.
- sentenceInvalid = Write 1 to 500 characters.
- close = Close appeal
Reuse existing under-18 rule/help/link-error words; existing appeal rate words where applicable.
Member:
- post.refusal.dailyCap = You have posted today's limit for a new account. You can post again at {time}.
- post.refusal.contactNotAccepted = This contact detail cannot be used. Contact us if you think this is a mistake.
Help uses existing nav.contact. Cursor-only Base proposal:
- auth.signupRefused = We cannot create this account. Contact us if you think this is a mistake.

Admin, prefix `admin.users.action.`:
- open = Account action
- choice = Action
- suspend = Suspend account
- ban = Ban account
- lift = Lift action
- days = Days paused
- daysHelp = Choose 1 to 90 days.
- hidden = {count} ads will be hidden.
- removed = {count} ads will be removed.
- none = No account action is open.
- minorClosed = The under-18 rule closed this account.
- minorClosedWhen = The under-18 rule closed this account on {date}.
- minorStays = The under-18 closure still stands.
- previewFailed = The account action could not be read.
- failed = The account action was not completed. Try again.
- done = {count} ads moved.
- history = Account actions
- historyEmpty = No earlier account action.
- ended = Ended on {date}.
- own = You cannot take an account action on yourself. Ask another admin.
- superAdmin = You cannot take an account action on a super admin. Close this window.
- changed = The account action has changed. Read it again before deciding.
- banned = This account is banned and can only be lifted. Choose Lift action.
Reuse reason field/required words and existing edit labels; detail-specific badValue days/reason/action uses these field hints, not raw text. Date-bearing minorClosedWhen waits for Cursor.
Admin, prefix `admin.listings.waiting.`:
- title = Reported ads
- body = Reports that wait for staff.
- ad = Ad
- reports = Reports
- judge = Automatic check
- age = Age
- empty = No reported ad waits for staff.
- failed = The reported ads could not be read.
- confirm = Confirm report
- clear = Clear report
- confirmHelp = Confirm this report. This does not change the ad.
- clearHelp = Clear this report. This does not change the ad.
- own = You cannot decide a report you made or a report of your own ad. Ask another reviewer.
- closed = This report has already been decided. Read the list again.
Reuse reason code labels and existing screening decision/policy words; absent judge draws no invented result. Section title/body keys reuse these values through approved registry keys.
Admin, prefix `admin.inbox.reports.`:
- kind.account = Account appeal
- kind.banReturn = Ban-list case
- account.lift = Lift pause
- account.keep = Keep pause
- account.ban = Ban account
- account.allow = Allow detail
- account.doesLift = End this suspension. The case closes.
- account.doesKeep = Keep this suspension. The case closes.
- account.doesBan = Close this account. The case closes.
- account.doesAllow = Remove the matched detail from the ban list. The case closes.
- account.lifted = The suspension was lifted.
- account.kept = The suspension was kept.
- account.banned = The account was closed.
- account.allowed = The matched detail was removed from the ban list.
Reuse existing reason, step-up, case-closed, own and changed-case words.
Admin, prefix `admin.safety.banHits.`:
- title = Ban-list hits
- period = Hits in the last 30 days, by kind.
- empty = No ban-list hit was recorded in the last 30 days.
- failed = The ban-list hits could not be read.
- email = Email
- phone = Phone
- google = Google identity
- telegram = Telegram chat
- contact = Ad contact
Conditional Guide replacements:
- admin.users.guide.col.accountState = Active, paused or closed. Open the account for its reason and end date.
- admin.users.guide.accountActions = Open the person's page. Account action previews the change before you give a reason and confirm with your second factor. Edit profile and roles in the one Edit window. You cannot act on yourself or a super admin.
No Amharic is authored; ruling supplies it byte for byte. Unknown future codes remain data, never HTML or guessed cause.
