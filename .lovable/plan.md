# LS3A plan (phase 0: notice screens on the panel doors)

Branch lovable/next, head 65a4d4e04. CI evidence for the lane: 236f34c SUCCESS (2026-12-15), older than this head. Nothing changed but this plan file.

## Premises at 65a4d4e04
Every TODAY line holds. Five things differ from the brief:
1. The staff page is `src/features/admin-safety/notices-page.tsx` (with `safety-tabs.tsx:48`), outside the named areas.
2. A third screen calls `my_notices`: the Account page's card (`src/features/account/account-overview.tsx:79-80`, `CARD_NOTICES_KEY`), also outside the areas.
3. `scripts/conformance/failure-crawl-allowlist.txt:60-61` name `my_notices_seen` on both pages; they go stale once the pages call `my_panel_seen`.
4. `SIGNED_IN_PAGES` and `pathPanel` (`menu-current.ts:70-72`) already cover any page under `/my-listings`.
5. `my_panel_notices` asks no permission, so it cannot be a section's door under PL1 as written.

## Mechanisms that serve each concern (read; all extended, none duplicated)
- Count: `use-unseen-notices.ts` (one query, one store, `unseenMark`, `setTitleMark`) + census UNR.
- Seen: `use-mark-seen-once.ts` + census MSC. Lists: `use-notice-pages.ts`, `notice-list.tsx`, `notice-row.tsx`, `staff-notice-list.tsx`, words in `notice-words.ts`.
- Marks: `row-mark.tsx`, `failed-mark.tsx`, `markOf` at `app-rail.tsx:836-855`, the phone's ☰ marks `features/admin/menu-button-marks.tsx` drawn at `app-header.tsx:145-150`, words `NAV_ALERT_LABELS` (`admin-nav-layer.ts:38-44`).
- Admin page: sections register, `StepUpGate` (`ai-page.tsx:276`), `useMayCall`, DataTable, `refusal.ts`, `DoorFamily`, `ui/switch.tsx`, `ui/native-select.tsx`, Field.

## Turns
Turn 1 (items 1 and 2), turn 2 (items 3 and 4), turn 3 the Amharic. English only in 1 and 2.

### Turn 1: panel notices and settings
- `notices-service.ts`: `readUnseen` reads `my_unseen` into `{account, selling, admin|null}`; `readPanelNotices(panel, limit, before)` on `my_panel_notices`; `markSeen(panel)` on `my_panel_seen`; `readNoticePrefs`, `setNoticePref`; refusal family gains the pref door (`notEditable`). `readMyNotices`, `readStaffNotices` leave.
- New `notice-panels.ts`: the one map panel id to door word (my-listings is `selling`), and the path of each panel's page.
- `use-unseen-notices.ts`: publishes the three counts or the failed reading; `usePanelUnseen(panelId)`; the title mark is the sum.
- `use-mark-seen-once.ts` takes a panel. `notice-keys.ts`: one key per panel; card key stays.
- New `panel-notices-page.tsx` (one page, panel prop: list, own empty line, settings under it); `notifications-page.tsx` becomes the Account use; new `seller-notifications-page.tsx` and route `src/routes/my-listings_.notifications.tsx` (path `/my-listings/notifications`, `requireSignedIn`, member strings); staff page reads the admin panel.
- New `notice-settings.tsx`: per event one row, per channel a Switch or "Required"; one line when no channel exists; staff switch on Admin.
- Shell: the bell and its import leave `app-header.tsx` (`UnseenNoticesRead` stays); new `panel-dot.tsx` (absolute, so boxes keep their size; name = panel + count; failed = FailedMark with words) drawn in `panel-tabs.tsx`, `panel-header.tsx` (title and each option), `bottom-bar.tsx:135,177,198` (the three panel items) and on the ☰ (`app-header.tsx:145`) for the panel shown.
- Rows: `panels.ts` gains `ml-notifications` after `ml-messages`; `NavItem` gains `unseen?: panel`; `app-rail.tsx` draws the count beside the row (99+ rule), in the collapsed strip as the dot.

States and tests (new ids, all free in src, e2e, scripts by rg):
- PND-1..6 `panel-dot.test.tsx`: none at 0/unread; dot with name; failed mark with words; en and am; tabs, band, bottom bar, ☰.
- UUN (updated): three counts, null admin, sum in title, failed.
- PNP-1..7 `panel-notices-page-states.test.tsx` per panel: loading, rows, empty words per panel, failed with Retry, seen once for its own panel only, refused mark changes nothing, Show more.
- NSET-1..7 `notice-settings.test.tsx`: loading, failed, none switchable line, Required row without switch, switch on/off, refusal words through refusal.ts, staff switch only when not null.
- NSV (updated), MSC, UNR (same judge; new case UNR-3: no source names `my_notices`, `my_notices_unseen`, `my_notices_seen`), `panels.test.ts` (new: both Notifications rows and their paths), `app-header-notices.test.tsx` rewritten to "no bell", `bottom-bar-notices.test.tsx`, `app-rail-states.test.tsx`.
- Widths: 360 (bottom bar dots, ☰ dot, drawer rows with counts), 768 and 1280 (tabs, band, rail).

### Turn 2: control page and menu marks
- New `src/features/admin-notices/`: `notice-control-service.ts` (matrix + three setters, typed, `DoorFamily`), `notice-control-page.tsx` (channels DataTable: switch, queued, failed in 24 h; kinds DataTable: label, group, panel, priority select, site switch or "Always on", one switch per channel; group filter in the toolbar with all five values; `StepUpGate`; each control enabled by `useMayCall` of its door), tests NCP-1..12 (loading, failed, empty, no permission, view-only, step-up asked and resumed, saved, `nothingChanged`, `notEditable`, locked row, every group/priority/panel value drawn, filter).
- Route `src/routes/admin.notices.tsx` (`/admin/notices`); section `noticeControl` in `sections.ts` (group services, door `admin_notice_matrix`), icon in `features/admin/rail-items.ts`, words in base.
- Item 4: `row-mark.tsx` and `menu-button-marks.tsx` draw the reason as visible text beside the mark, from `NAV_ALERT_LABELS` (existing words become visible; the ☰ at 360 keeps the mark and the drawer row carries the words); the Operations jobs table names the jobs the mark points at; census NAR-1..2 beside `nav-alerts.ts`: every `NavAlertId` has a label key present in en and am, and every drawer of a mark draws it.

## Lists a new thing joins
Route: `routeTree.gen.ts` (generated), `route-budgets.mjs` line, `crawl-pages.ts` row, the failure-crawl spec's page list (Cursor), manifest screen rows, `docs/features`. Section: `sections.ts`, `rail-items.ts` + `rail-items.test.ts`, `sections.test.ts`, landing grid and breadcrumbs (derived). Row: `panels.ts`, manifest. Keys: layer files + layer census. Test ids: manifest rows.

## Files
Turn 1: `src/features/notices/` (service, keys, panels map, unseen hook, mark hook, pages, settings, their tests and the two censuses), `src/components/shell/` (app-header, bottom-bar, panel-header, panel-tabs, app-rail, panel-dot + tests), `src/config/panels.ts`, `panels.types.ts`, `panels.test.ts`, `src/routes/my-listings_.notifications.tsx`, `account_.notifications.tsx`, `en-base.ts`, `en-member.ts`, `en-guide.ts`, manifest, `docs/features/notifications-core.md`; needing your word: `admin-safety/notices-page.tsx` + test, `account/account-overview.tsx` + test.
Turn 2: `src/features/admin-notices/**`, `src/routes/admin.notices.tsx`, `features/admin/` (sections, rail-items, nav-alerts census, menu-button-marks + tests), `shell/row-mark.tsx`, `en-base.ts`, `en-admin.ts`, `en-guide.ts`, manifest, docs; needing your word: `admin-operations/jobs-table.tsx` + test.

## New English (layer, key, text, control)
Base: `shell.panelUnseen` "{panel}: {count} unread" (dot name); `shell.panelUnseenFailed` "{panel}: notifications could not be checked"; `admin.section.noticeControl.title` "Notification control"; `.body` "Switch each notice and channel for the whole site."
Member: `notices.empty.account` "No account notifications yet. Notices about your ads are in Seller Centre."; `notices.empty.selling` "No seller notifications yet"; `notices.empty.admin` "No staff notifications yet"; `notices.settings.title` "Notification settings"; `.loading` "Loading settings"; `.error` "Settings could not be loaded"; `.none` "No notification can be switched off yet."; `.required` "Required"; `.staff` "Staff notifications"; `notices.channel.email` "Email"; `notices.kind.<event>` x8 (e.g. "Ad needs changes", "Ad not accepted", "Ad under review", "Review decision", "Appeal result", "Item failed", "Setting changed", "Urgent hold"); `notices.refusal.notEditable` "This notification is required."
Admin: `admin.notices.channels.caption` "Channels"; `.kinds.caption` "Notices"; `.col.channel|enabled|queued|failed|kind|group|panel|priority|site`; `.group.messages|ads|account|community|staff`; `.priority.urgent|important|routine`; `.panel.account|selling|admin`; `.locked` "Always on"; `.loading`, `.error`, `.empty`; `.refusal.nothingChanged` "Nothing changed."; `.refusal.notEditable` "This notice is always on."; `admin.operations.jobs.marked` "The menu mark points at: {jobs}"; guide lines for both new pages in the guide layer.
Retired: none. `nav.notifications` keeps its readers (panels.ts, the pages); `rg -n "header-notices" src` after the change must hit only the "no bell" test.

## First download
Every signed-in page: minus the bell's markup and the `Bell` icon in the header chunk; plus `panel-dot.tsx` and `notice-panels.ts` (no door, no service) in the shell; the unseen read stays on demand after first paint. `/my-listings/notifications` new: page, list, settings, service. `/account/notifications`, `/admin/safety/notices`: plus settings. `/account`: the card reads the panel reader. `/admin/notices` new. Admin layer chunk: plus mark words. Ceiling lines are yours.

## K2 (bypasses seen, not touched)
`menu-button-marks.tsx:20` and `app-rail.tsx:847,852` each join a mark's words themselves; `start-here.tsx:27` names `admin.nav.alert.failed` on its own; `bottom-bar.tsx:164` and `app-header.tsx:246` build the failed name by hand (both replaced by the dot in turn 1).

## Browser tests (none edited)
No spec reads `header-notices`, the Account dot, or a Notifications row. The two crawl rows (FCR-94, FCR-95) keep their routes but the pages now call `my_panel_notices`, `my_panel_seen`, `my_notice_prefs`: the failure crawl will see three new reads on each. `shell-bands.spec.ts:62-84` and `sage-bands.spec.ts` measure the tabs and band: the dot is absolute. `one-line-slots.spec.ts:74,111` counts cut texts in the bottom bar: the dot adds none. `i18n-coverage.spec.ts:87-89` reads the bars' words: dot names are keys.

## Questions
1. May I touch `admin-safety/notices-page.tsx`, `account/account-overview.tsx`, `admin-operations/jobs-table.tsx` and `config/panels.types.ts`, with their tests?
2. The staff section's door: keep `admin_screening_notices` as the gate while the list reads the panel door, or another door?
3. Is the Admin "Notifications" row the existing section renamed (`navKey` to `nav.notifications`), keeping its place in AI and safety?
4. The Account card: read `my_panel_notices('selling', 3)`, `'account'`, or leave the card to Cursor's phase 1?
5. Seller route `/my-listings/notifications` and control route `/admin/notices`, section id `noticeControl`: agreed?
6. Your exact lines for failure-crawl-allowlist 60-61, the two budget lines, the two crawl rows and the manifest rows.
7. Item 4 at 360 px: words on the drawer rows only, the ☰ keeping the mark alone?
8. The 99+ cap for a panel's count and for the summed title: keep both at 99+?
