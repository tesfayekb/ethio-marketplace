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

## Item decisions and mechanisms

1. Six primary report choices; rule/category choices require a subchoice, selecting the unchanged nine REPORT_REASONS. Keep code labels used by staff/style specimens. Parent changes clear the subchoice. Note explains staff-only reading. Success/refusal each names one working next step. Keep `report-ad-dialog-lazy.ts:8`, `report.ts:26` rpc and `ad-page-refusals.ts:31` family. Copyright target is one choice record, ready for Phase 2’s link; no removal page now.
2. Blocked: `my-listing-read.ts:36` and latest my_listing SQL have no open sold-question field. Cursor supplies the reader; build nothing for this item. Existing mark_sold is `my-listing.ts:375`; no notification inference.
3. One Account action Dialog, preview first. Read open/end, counts and last-20 history; offer permitted Suspend/Ban/Lift, required reason and existing StepUpGate (`user-detail.tsx:153`). Strictly parse `{ok,action,ads}`; refresh detail/activity/preview through existing invalidation (`use-admin-users.ts:91`). Replace the entire admin_set_account_status screen path. Preview’s under-18 closure date is missing: Cursor’s field, not statusChangedAt. Lift may leave under-18 closure standing.
4. New `listingReports` section, `/admin/listings/reports`, reports group, admin_listing_reports_waiting; registry and rail icon each get its record. Entry uses `staff-head.ts:11`, no heavy head/search imports; no filters proposed. Door returns `{ads,next}`: one ad row, nested reports with two acts per report. DataTable keyset (`data-table.tsx:544`) via `use-inbox-pages.ts:18`; columns/cells: ad/title link, reports/reasons+ages+acts, judge/returned decision+codes. Close targets the report UUID; required reason, step-up, own/stale refusals. No slicing or totals. Existing report counts remain. Menu alert is not implemented today; its reader is Cursor’s. Supervisor must approve grouped rows and supply route-budget/crawl lines.
5. Extend existing standing kind/decision lists with account/ban_return and lift/keep/allow. Reuse `inbox-service.ts:399,554,565`, `reports-page.tsx:133`, `report-decide.tsx:184`. Note is already plain text (`report-view.tsx:147`). Standing permission gates the desk; profiles:update also gates lift/ban/allow at the door. Explain Allow without showing matched details; no track-ban wording reused.
6. Independent on-demand block on Safety overview, gated by admin_ban_hits (profiles:view). Show last-30-day hit counts by returned detail kind, no values/people/unique-attempt claims. Sign-up/ad attribution is absent; that requested split waits for Cursor. Failure leaves other sections standing.
7. /account/paused: strict my_account_state, own pending/failure/Retry. Suspend shows end/reason/reference/hidden ads and appeal; ban shows closed/no appeal; active shows Account link. One sentence Field, 1–500 characters, no foreign link; successful appeal rereads state. Reuse existing under-18 words, not a new story. `closed` alone is ambiguous and has no minor details; full under-18 road needs Cursor’s stopped-safe payload. Do not call my_standing as a workaround. No incoming link/auth change. requireSignedIn as `routes/account.tsx:10`; member layer, noindex/pageHead, lazy page. Existing SIGNED_IN_PAGES /account prefix covers it; test the census. Budget/crawl lines come verbatim later.
8. dailyCap detail is the reset instant; use formatDate through formatLocale, pass `{time}` to refusalText, no client cap calculation. contactNotAccepted gets the same general words and Help link on publish/edit renderers (`step-review.tsx:948`, `wizard.tsx:1955`, mapper `refusal-text.ts:412`). Sign-up reader is protected features/auth; Cursor maps signupRefused and supplies Help.
9. One small state registry: active, paused+end, closed+authoritative cause. Member-layer words also available to staff; no public report import. Binary deactivated is neutral notActive, never guessed pause/ban. No per-row preview reads. Users/seller facts need richer Cursor readers for exact classification. Settings, messaging and auth consumers are disclosed/deferred in the accompanying census.
10. One on-demand user Edit window holds profile and role settings; preserve all fields/permissions. Account action is an act confirmation. Task-table census plants a settings-form-in-menu bypass. Existing `admin-listings/listings-page.tsx:351` tier menu is a reported sibling; consolidation needs extra ruling scope, never an unannounced migration.
11. Reword S2.14/15, A4.4, A44.1–6; add rows for every new control and pending/error/empty/result/refusal answer. Final ids come from ruling 1. Each component test names its uf row; browser-owed rows stay owed to Cursor. No e2e/allowlist edits.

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
- post.refusal.dailyCapUnknown = You have posted today's limit for a new account. Read this page again to check when you can post.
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
