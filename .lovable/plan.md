# LS2H — the notice screens (PLAN, A0)

Base: lovable/next 99d8c65a9 (= dev). Plan only; nothing changed.

## Part 1 (now, no door call, no service)

Files (all new unless marked):
- `src/features/notices/notice-words.ts` — the one pure function `noticeLine({event, facts}) -> {key, second?: key, link?: {kind, …}}`. Keyed maps read through `ownValue` (src/lib/own-key.ts); unknown event or fact value -> `notices.general`. Link: member events -> `/my-listings/$listingId` (route exists: src/routes/my-listings_.$listingId.tsx); staff.severe_hold / item_failed -> `/admin/safety/exceptions`; staff.setting_changed -> the settings page its action names (map action -> `/admin/safety/dials|policy|…`).
- `src/features/notices/notice-words.test.ts` — NW-1..NW-8: one per event and each decision/state value; NW-9 unknown event, NW-10 unknown fact value -> general line, never the raw key.
- `src/features/notices/notice-row.tsx`, `notice-list.tsx` (member), `staff-notice-row.tsx`, `staff-notice-list.tsx` — data as props in the door's shape; list takes `items, next, onMore, loading, failure`.
- `src/features/notices/notice-list-states.test.tsx`, `staff-notice-list-states.test.tsx` — at 360/768/1280 px, EN and AM: rows, unseen mark, title link, date, Show more, empty, loading, failed.
- `src/features/notices/notice-fixture.ts` — door-shaped fixture (I1 caveat below).
- `src/features/notices/notice-words.census.test.ts` (NWC-1) — refuses any `notices.event.*` key read outside notice-words.ts.
- `src/i18n/locales/en-member.ts`, `am-member.ts` (member keys); `en-admin.ts`, `am-admin.ts` (staff keys). Amharic pasted from your file.

Mechanisms reused:
- List: a plain `<ul>` of rows (not a table; C7 applies to tables) with "Show more" the cursor `next`; DataTable keyset (`src/components/shell/data-table.tsx:251`) is the alternative if you rule the staff list a console.
- Date: `formatDate` (src/lib/format.ts:101) with `formatLocale` (src/lib/format-locale.ts:9).
- Failure: `FailureNotice` (src/components/shell/failure-notice.tsx:65).
- Empty: caption line as on the account card (account-overview.tsx:264).
- Count/unseen mark: `RowMark` (src/components/shell/row-mark.tsx:15) for the row; the header count is a new small badge in Part 2.
- Tab: `TABS` (src/features/admin-safety/safety-tabs.tsx:7) gains `notices`, door `admin_screening_notices` (Part 2).

New English keys (sentences as given):
- member: `notices.event.listingNeedsEdits`, `.listingRefused`, `.listingHeld`, `.decision.pass|reduce|refuse|hold`, `.appeal.overturned|upheld|left`, `notices.general`, `notices.title`, `notices.empty` ("No notifications yet" — or reuse `account.overview.noNotifications`, Q2), `notices.more` ("Show more"), `notices.unseen` (screen-reader "New"), `notices.bell` ("Notifications"), `notices.bellCount` ("{count} new").
- admin: `admin.safety.notices.event.severeHold`, `.itemFailed`, `.settingChanged`, `admin.safety.tabs.notices` ("Notices"), `admin.safety.notices.empty`, `admin.safety.notices.open` ("Open item").
- Brief's sentence for staff.setting_changed's second line: see Q1.

## Part 2 (after b10 on dev)

- `src/lib/notice-events.ts` (new, as you rule with Cursor's check).
- `src/features/notices/notices-service.ts` — four calls via `rpc` (src/lib/supabase-door.ts) with `ReaderError` and `readFailure`; refusals via src/lib/refusal.ts.
- `src/routes/account.notifications.tsx` + `src/features/notices/notices-page.tsx` (+ states test); `requireSignedIn`, `SIGNED_IN_PAGES` line; opening calls `my_notices_seen('member')`.
- `src/config/panels.ts:108` — `path: "/account/notifications"`.
- `src/features/account/account-overview.tsx:263` — newest three (`p_limit 3`) or the empty line (+ its states test).
- Bell: `src/features/notices/notice-bell.tsx`, loaded by `resilientLazy` (src/lib/resilient-lazy.ts:22) from `app-header.tsx` only when the session tier is signed in, after first paint; `my_notices_unseen` read once; "99+" over 99; staff mark when `staff !== null`, linking to C. No signed-out entry imports it (the header only references the lazy loader); you measure bytes on my head; route-budgets / bundle lines from you if needed.
- `src/routes/admin.safety.notices.tsx` + `staff-notices-page.tsx`; opening marks staff read.

## User cases -> tests
works: NW-1..10, list states | refusal notSignedIn/badValue: Part 2 page states (refusal reader) | empty: list states | signed out: bell absent, Part 2 header test | sign-in ending: NONE in Part 1; Part 2 page test on session end | both languages: list states EN/AM | 360/768/1280: list states | slow: loading state | failed: failure state; bell failure draws no count (Part 2) | data/cross-page: NONE (Cursor's browser tests).

## Layout reads
- ASF-5: a stop-only role sees no tabs; one more tab doesn't change it. For full staff at 360 px the row (flex-wrap) gains one wrapped line at most.
- LY-1 / PS-9: the card grows by up to two rows (three notices vs one line); shell width unchanged. LY-5, PW-151: profile card untouched.
- Browser tests reading these screens: ASF-5, LY-1, LY-5, PS-9, PW-151 (never edited).

## Answers
1. Part 1's components with no route: no known census refuses unused modules; but CF-UF manifest rows (J1) and i18n:usage may count unused keys as unread — keys are read by notice-words.ts so usage holds. Uncertain until run; I'll report.
2. Turns: Part 1 one turn; Part 2 one turn (two if the bell's budget needs a ruling).

## Conflicts with Knowledge / questions
- Q1: the safety log (log-page.tsx) draws no audit action words; the audit words live in src/features/admin/audit/audit-page.tsx. Reuse those keys (admin layer), or new ones?
- Q2: reuse `account.overview.noNotifications` for the page's empty line?
- Q3: new user-facing controls (bell, rows, Show more, tab) need J1 manifest rows from you.
- I1: the fixture is authored, not captured, since no door exists; it is replaced by captured output in Part 2.
- Header in Part 2 touches `app-header.tsx` (shell), and the new routes need ceiling/crawl lines from you (A8).

## K2
- `account-overview.tsx:265` fixed line (this lane replaces it).
- `panels.ts:108` item with no path; `ac-activity`, `ac-addresses`, `ac-profile` likewise (not touched).
