# LS2H Part 2 — notice pages, bell, staff tab (plan, A0)

Base lovable/next baafe15b3 (= dev). Nothing changed this turn except this plan.

## Files

Service (decision 4)
- NEW src/features/notices/notices-service.ts — `readMyNotices(limit, before)`, `readUnseen()`, `markSeen(audience)`, `readStaffNotices(limit, before)`; each through `rpc` (src/lib/supabase-door.ts:337); every failure `readFailed(error)` → `ReaderError` (src/lib/reader-failure.ts:249/268); answers parsed strictly (a row missing a field is a malformed answer). Owns the `MemberNotice`/`StaffNotice` types; notice-fixture.ts re-exports them (fixture stays authored, decision 9).
- NEW src/features/notices/notices-service.test.ts — each door's arguments, the parsed answer, malformed answer, refusal (`notSignedIn`, `badValue`) reaching a `ReaderError` read by src/lib/refusal.ts.

Member page (A, decision 5)
- NEW src/routes/account_.notifications.tsx — form of account_.saved.tsx: `ssr:false`, `requireSignedIn("/account/notifications")`, `pageHead("head.site.pattern.title","head.notifications.description","nav.notifications",…)`, robots noindex, `staticData.strings: ["member"]`. head/search import only page-head (no search options).
- NEW src/features/notices/notifications-page.tsx — `NoticeList`, Show more with `next`, `markSeen("member")` once after the first successful read (ref guard).
- NEW src/features/notices/notifications-page-states.test.tsx — loading, rows, empty, failure + Retry, Show more passes `next`, seen called once (not on failure, not again on Show more), EN/AM, 360/768/1280.
- src/lib/signed-in-pages.ts — NO line: "/account" already covers /account/notifications (sendsToSignIn prefix). CF-SIR-4 holds.
- src/config/panels.ts:108 — `ac-notifications` gains `path: "/account/notifications"`.

Account card (D, decision 6)
- src/features/account/account-overview.tsx:263 — card draws `NoticeList` items from `readMyNotices(3)`, no Show more, empty line `NOTICE_LABELS.empty`. `account.overview.noNotifications` is NOT retired: notice-words.ts:35 (`NOTICE_LABELS.empty`) reads it.
- src/features/account/account-overview-states.test.tsx — its two empty-line assertions stay; add three-rows and failure cases with the service mocked.

Bell (B, decisions 2, 7)
- NEW src/components/shell/notice-bell.tsx — Link to /account/notifications, accessible name `nav.notifications`, visible count (1–99, "99+" from formatLocale on 100), nothing at 0 or on failure; reads `readUnseen()` once per page load (module-level once holder via `loadOnce`).
- NEW src/components/shell/notice-bell.test.tsx — 0, 7, 100 → "99+", failed read (link, no count, no error), AM name.
- src/components/shell/app-header.tsx — `resilientLazy(() => import("./notice-bell"))`, mounted only when the session is signed in and after first paint (`useMounted`-style effect). No signed-out entry imports notice-bell or notices-service; the chunk is notice-bell.js (+ notices-service.js shared with the pages). Its on-demand failure goes through `reportOnDemandFailure` (INC-911) — the census caller list gains it (see Conflicts).

Staff tab (C, decision 8)
- src/features/admin-safety/safety-tabs.tsx — the `notices` entry; the tab draws `RowMark` with the staff count from `readUnseen().staff` (null → no mark).
- NEW src/routes/admin.safety_.notices.tsx — form of admin.safety_.log.tsx, no validateSearch; head `head.admin.pattern.*` with `nav.notifications`.
- NEW src/features/admin-safety/notices-page.tsx — `StaffNoticeList`, Show more, `markSeen("staff")` once.
- NEW src/features/admin-safety/notices-page-states.test.tsx — as the member page's.
- src/features/admin/sections.ts — a `safetyNotices` record (path, door, navKey `nav.notifications`); needs titleKey/bodyKey (see Strings).
- safety tab census test (existing) — confirm it reads the new entry.

## Records keyed by new routes (A8)
- /account/notifications: route-budgets line, crawl row (yours), member layer, panels path; no guide.
- /admin/safety/notices: route-budgets line, crawl row (yours), admin layer (admin.tsx), sections.ts record, rail icon (Bell, already imported in panels; admin rail icon to add in the sections' icon map).

## New English strings
- member/base: `head.notifications.description` — "Your notices on ethio.com."
- admin: `admin.section.safetyNotices.title` — "Notices"; `admin.section.safetyNotices.body` — "Screening notices for staff." (only if the register requires both keys; otherwise none).

## Test ids (new)
`notice-bell`, `notice-bell-count`, `notifications-page`, `staff-notices-page`, `safety-tab-notices`, `account-notifications-more` (none if the card has no link). Existing `account-notifications-card` kept.

## Layout reads
- ASF-5: a tenth tab adds one more wrapped/scrolled item in the safety tab row at 360 px; the row already scrolls horizontally, so width per tab is unchanged.
- LY-1/PS-9/LY-5/PW-151: the card grows by up to three rows (~3×56 px) in the account column; the shell and profile card are untouched.
- Header tests (BAR-E1, CL-E*, FF-1, LB-1, SB-1, SGS-*, SO-*, SP-8, SR-1, TB-1, shell.spec lines): the bell appears only signed in, after paint, one 44 px target beside the account control; signed-out header unchanged. Measured header widths at 360 px must be checked against the bell's 44 px.
- e2e readers: none.

## User cases → tests
works: page/card/bell/tab tests · refusals notSignedIn, badValue: service test · empty: page + card · signed out: route requireSignedIn (CF-SIR) + bell not mounted (header test) · sign-in ending: NONE (browser test) · both languages: each states test · 360/768/1280: page states tests · slow/failed network: loading + failure states; bell failure silent.

## Conflicts with Knowledge
1. Bell's lazy import needs a line in the on-demand-failure census allowlist or a `LoadFailedHere`; a silent bell (decision 7) conflicts with INC-911 unless the failure is reported quietly — your ruling.
2. route-budgets lines and crawl rows: your exact text.
3. sections.ts may require two new admin keys (above).

## Turns
One build turn for all of Part 2; a second only if the bundle measure or the census allowance needs a ruling.

## K2
- account-overview.tsx:258 `account-saved-card` draws a fixed line with no reader (same pattern the card leaves).
- notice-fixture.ts types until moved into the service.
