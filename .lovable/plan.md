# LS3B — plan (nothing changed)

Branch `lovable/next`, head `014db15a2`. CI's last completed run: `49036e3` SUCCESS (2026-12-17 09:38Z, run 50018532853); nothing red.

## Premises

Every cited line holds at `014db15a2`, except:

- P1. Every member kind is in the panel `selling` (the captured matrix; `notice-settings.tsx:38` filters by `event.panel`). The Account panel has no kind today, so its section has no row to draw and NSS-2 cannot hold for it (Q1).
- P2. "No staff scope never reaches the page": `/admin`'s gate asks the admin panel permission only (`admin.tsx:94`, a path with no section passes `:108`). A staff member with `staff: null` reaches `/admin/settings` (Q3).
- P3. The client holds no audience or per-kind permission of a staff kind; only the matrix door does, behind its own permission (Q2).
- P4. Below 768 px two panel-level dots are drawn: the ☰ (`app-header.tsx:151`, `md:hidden`) and the bottom bar's item (`bottom-bar.tsx`, `md:hidden`, on every page). From 768: the tab (`panel-tabs.tsx`, `hidden md:flex`), the band and, open, the switcher's options.
- INC-1660, read in code, not measured in a browser: confirmed. `Field`'s inline layout is `flex … justify-between` (`field.tsx:152`); with a hidden label the label is an empty first item and the control goes to the cell's end. Same class: `CellSelect` (`notice-control-cells.tsx:47`), and three cells outside this lane's areas: `languages-page.tsx:584` and `:647`, `language-ai-cell.tsx:114`. The other switches (`rg -n "<Switch|CellSwitch" src --glob '!*.test.*'`, 20 hits) are form rows with a visible label, not table cells.

## Mechanisms read

- Settings page: `Section` (`layout/section.tsx`), an `h2` each; anchor by `id` (`settings.tsx:888`) and a row's `hash` (`panels.ts:128-133`); one-current rule `isCurrentAt` (`menu-current.ts:11`).
- `panelRowAt` (`panels.ts:164`, top rows only) and PRW-1.
- `usePanelDots` and `PanelDot`; the row's count in `markOf` (`app-rail.tsx:867-898`), which already gathers a closed group's alerts (`all(item)`), not its `unseen`.
- Admin menu: `ADMIN_SECTIONS` order is the menu's order; `rail-items.ts:138` already places a section with no group as a top row. SAT-1 ties every `services` section to a safety tab.
- `Field` layouts `stack | inline | choice`.

## What a person sees

- A (360: one column, each way on its own line under the kind; 768 and 1280: the ways in a row at the end). Section "Notifications" (`nav.notifications`), id `notifications`. Each kind: name (`noticeKindLabel`), one line of what it tells, "In the app" with a lock and "Required"; one more cell per channel the door lists: a switch (`may_mute`) or lock and "Required". A2: rows with the in-app cell alone, no sentence. A form of `Field`s, not a `DataTable` (Q8). A3: the staff switch row "Email for staff notices" above the staff kinds, the scope line and the link to `/admin/notices` for a holder of `admin_notice_matrix`. A4: `LoadingState` rows, `FailureNotice` with Retry, the refusal through `readRefusal`, switches disabled while one saves.
- B. Under each list, in every state: the link "Notification settings" to the panel's section.
- C. Tab and bottom-bar dots stay; band, switcher options and (Q4) ☰ lose theirs. The Notifications row draws the dot on its icon at every width beside its count. Admin: Notifications is a top row. A closed group, and its fly-out row, take the dot of an unseen row inside.
- D. The cell's switch sits under its heading, start-aligned.
- E. Seller Centre's Settings row opens `/my-listings/settings`; the panel stays Seller Centre; trail Home › Seller Centre › Settings.

## Turns

Turn 1 (A, B, E; English)
- `src/features/notices/notice-settings.tsx` + `notice-settings.test.tsx` (NSET rewritten for A1-A4, both languages where words change); `notice-words.ts` + tests (the per-kind line, the in-app name, the kinds of a panel); `panel-notices.tsx`, new `notice-settings-link.tsx` + test; `notifications-page.tsx`, `seller-notifications-page.tsx` (guide part) + their state tests.
- `src/features/admin-safety/notices-page.tsx` + `notices-page-states.test.tsx`.
- `src/routes/settings.tsx` + `settings-states.test.tsx`; new `src/routes/my-listings_.settings.tsx`, `src/routes/admin.settings.tsx`, each holding its page, with a states test and a route test.
- `src/config/panels.ts` + `panels.test.ts`; `breadcrumbs-trails.test.tsx` (the new fixed page).
- New census `src/features/notices/notice-settings.census.test.ts`: NSS-1 (importers of `notice-settings` are the three settings route files; planted bypass), NSS-2.
- English keys; `docs/features/notifications-core.md`, `settings-surface.md`, `panels.md`.
- From you: crawl rows, ceiling lines, manifest rows (S18, S21.8, S22.5, A40.4, two new screens).

Turn 2 (C, D)
- `panel-header.tsx`, `app-header.tsx` (Q4), `app-rail.tsx`, the submenu level builder, with `panel-dot.test.tsx`, `app-header-notices.test.tsx`, `app-rail-notices.test.tsx`.
- `src/features/admin/sections.ts`, `rail-items.ts` + their tests; `safety-tabs.tsx` + tests (the Notices tab leaves with the group, SAT-1).
- `src/components/forms/field.tsx` + test (a layout for a control alone in a cell); `notice-control-cells.tsx` + `notice-control-page-states.test.tsx`.
- New censuses: `src/components/shell/panel-dot.census.test.ts` (DOT-1) and `src/components/forms/cell-controls.census.test.ts` (CSW-1), each on a planted bypass.
- `docs/features/admin-shell.md`.

Turn 3: your Amharic script. Turn 4, if needed: ceilings.

Each build turn: write-back from `014db15a2` first, then the checks you listed.

## Words

New, English (layer by the census; expected member unless noted):

| Key | English | Shown on |
| --- | --- | --- |
| `notices.channel.inApp` | In the app | each row's first cell |
| `notices.settings.staffEmail` | Email for staff notices | Admin's switch row |
| `notices.settings.scope` | These choices apply to you. What the whole site sends is set in Notification control. | Admin, under the heading |
| `notices.settings.openControl` | Open Notification control | the link beside it (Q7) |
| `notices.tells.needsEdits` | Your ad needs changes before it can go live. | kind row |
| `notices.tells.refused` | Your ad was not accepted. | kind row |
| `notices.tells.held` | Your ad is waiting for a review. | kind row |
| `notices.tells.personDecision` | A reviewer decided on your ad. | kind row |
| `notices.tells.appealResult` | Your appeal has an answer. | kind row |
| `notices.tells.itemFailed` | An item could not be screened. | kind row |
| `notices.tells.settingChanged` | A screening setting was changed. | kind row |
| `notices.tells.severeHold` | An ad was held for an urgent review. | kind row |
| `head.sellerSettings.title` | Seller Centre settings | tab title |
| `head.sellerSettings.description` | Your Seller Centre settings on ethio.com. | page description |
| `settings.guide.part.notifications` (guide) | Which notifications reach you, and how. | Settings guide |
| `notifications.guide.part.settingsLink`, `accountNotifications.guide.part.settingsLink` (guide) | Under the list, a link to this panel's notification settings. | the two guides |
| `sellerSettings.guide.what` / `.part.notifications` / `.how` / `.next`, `adminSettings.guide.*` (guide) | proposed with the build if Q9 is yes | new pages' guides |

The guide holds no line per kind (`admin.notices.kinds.guide.*` describe columns), so the `notices.tells.*` keys are new. Reused: `nav.notifications` (heading), `notices.settings.title` "Notification settings" (the link), `notices.settings.required`, `settings.title`, `admin.section.noticeControl.title`.

Retired, with readers outside the locales:
- `notices.settings.none`: `notice-words.ts:51`, `notice-settings.tsx:99`, `notice-settings.test.tsx:86,96,194`, manifest `:418`, `:872`.
- `notices.settings.staff`: `notice-words.ts:53` (through `NOTICE_SETTINGS.staff`, `notice-settings.tsx:37`).
- `notifications.guide.part.settings`, `accountNotifications.guide.part.settings`: the two pages' `GUIDE_PARTS`.
- `admin.safety.tabs.notices`, `admin.safety.purpose.notices`: `safety-tabs.tsx:50-51`, `notices-page-states.test.tsx:94`.
- `navSection.manage`: `panels.ts:99` (if Q6 is the top row).
- `admin.section.safetyNotices.title` "Notices" (if Q5 names the page by `nav.notifications`): `sections.ts`, `admin.safety_.notices.tsx`, `notices-page.tsx:36`.

## Browser tests this lane would break (none edited)

`rg -n "notice-setting|panel-dot|rail-item-ml-settings|rail-item-ac-settings|admin-group-services|safetyNotices" e2e`: 11 hits.
- `e2e/submenu.spec.ts:309-324` (SMN-E12): hovers `rail-item-ml-manage`, clicks `rail-item-ml-settings`, expects `/settings` and `rail-item-ac-settings` current. Breaks under E either way.
- `e2e/admin-shell.spec.ts:205-224` (A-7): the moderator's sections in `ADMIN_SECTIONS` order and one home card each. Breaks if `safetyNotices` moves in the list, or if `/admin/settings` becomes a section.
- `e2e/admin-guides.spec.ts:49` (`TABLELESS_SECTIONS`): a new table-less section would fail AG-1.
- Unchanged: `press.spec.ts:299,337`, `admin-services.spec.ts:1838,1846`, `admin-shell.spec.ts:202,217` (ids kept), `crawl-pages.ts:158`, `failure-crawl-admin-system-records.spec.ts:17`. No reader of the settings ids or of `panel-dot`.

Ids free: `rg -n "NSS-[0-9]|DOT-[0-9]|CSW-[0-9]" src e2e scripts` printed nothing. New test ids, free in src, e2e and scripts: `notice-settings-link`, `seller-settings-page`, `admin-settings-page`, `notice-settings-staff`, `notice-settings-scope`, `notice-settings-control-link`, `rail-group-dot`, `notice-setting-<event>-app`.

## Lists a new page or id joins

`e2e/helpers/crawl-pages.ts` (two rows, after FCR-98), `scripts/route-budgets.mjs` (two lines), `scripts/conformance/user-facing-manifest.txt` (two screens, changed rows), `SIGNED_IN_PAGES` (covered by `/my-listings`), PRW-1 (the Seller page needs its row), the usage maps (built), the generated route tree.

## First download (by import path, not measured: no build in a plan)

- Entry: `panels.ts` loses the Manage group (top row) or gains a few lines in `panelRowAt` (children); `panel-header.tsx` and `app-header.tsx` drop `PanelDot` and `usePanelDots` (both stay in the entry through `panel-tabs.tsx`, `bottom-bar.tsx`); `app-rail.tsx` gains the group's unseen gather and loses a condition; `en-base` loses `navSection.manage`. Expected net: under 0.3 KiB either way.
- `/account/notifications`, `/my-listings/notifications`, `/admin/safety/notices`: lose `notice-settings.tsx` with `switch`, `refresh-after-write`, `notice-refusals`; gain the link.
- `/settings`: gains `notice-settings.tsx`, `notices-service.ts`, `notice-words.ts`, `notice-refusals.ts`. The two new pages carry the same.
- Admin layer: `sections.ts`, `rail-items.ts`; `/admin/notices`: `field.tsx`'s new layout.

## Questions

1. Account has no kind today (P1). Draw the section with one line (new words, yours), or no section and no link on `/account/notifications` until a kind exists? NSS-2 then holds for panels with a kind.
2. Staff kinds on Admin: list all three from the client's list (a moderator may see a kind they never receive), or wait for a door that answers them? My lean: list all three, each "In the app: Required", audience kept beside each kind's name in `notice-words.ts`.
3. `staff: null` on `/admin/settings`: the kinds without the switch row, or nothing but a line?
4. The ☰'s dot: remove it, so the bottom bar's item is the one below 768? My lean: yes.
5. Admin's Notifications at the top: move the section first in `ADMIN_SECTIONS` (A-7 breaks, the home card moves first), or keep the list's order and let the menu place a row with `unseen` first (A-7 holds)? And is the page's heading "Notifications"?
6. E: top row (my lean; SMN-E12 needs your edit) or `panelRowAt` learns children?
7. `/admin/settings`: a section with a menu row and home card (it needs a permissioned door, and A-7 and AG-1 break), or a page with no section, reached by the link, with a "Settings" crumb added in `breadcrumbs.tsx`? My lean: no section.
8. A's rows as a `Field` form, not a `DataTable`: agreed?
9. Do the two new pages get a Guide?
10. D: bring `languages-page.tsx` and `language-ai-cell.tsx` into scope, or does CSW-1 land with those three cells reported and counted?

## Findings outside the lane (K2)

- `menu-current.ts:16`: a row is current on any page beneath its path, so on `/account/notifications` and `/account/saved` Overview is current too, and on `/my-listings/notifications` My listings too. Read in code, not run. `/my-listings/settings` would join it.
- The three translation cells of INC-1660's class (above).
- `src/routes/settings.tsx` is 1,121 lines before this lane adds a section.
