# LS3B turn 4: where each setting lives (DEC-702), and CI's three findings

Branch `lovable/next`, head `dd9187369caa052e87dc5e4912152ecd2daf263f`. CI's last completed run on it: 50208307985, FAILURE (FCR-99, FCR-100, FCR-94, ASF-6 on the repeat lane). Nothing is changed by this plan.

## What a person sees after the build

- Account menu: the row reads "My settings"; the page's title, trail and browser tab say the same. Its Notifications section appears only when it has rows: the Account kinds (none today) and, for a staff member, a group "Staff work" with the switch "Email for staff notices" above the staff kinds.
- Seller Centre: the row, title and trail read "Seller settings"; the section is as today.
- Admin: the menu's last row is "Admin settings"; it lists Notification control. The trail on that page reads Home › Admin › Admin settings › Notification control. Nothing personal is left in Admin.
- Each Notifications page keeps one link "Notification settings"; a failed read is said in its place with Retry.

## 1. Admin settings: the mechanism (two builds, one advised)

Read: `noticeControl` is the last entry of `ADMIN_SECTIONS` with `group: "system"`; a group's row sits at its first member's place, holds no permission and vanishes when no child is offered (`visibleItems`); the trail draws a group's crumb from `ADMIN_GROUPS` already.

- ADVISED, a group like System. `ADMIN_GROUPS` gains `settings` ("Admin settings", no page of its own); `noticeControl` moves to it, address `/admin/notices` unchanged, members and order of `ADMIN_SECTIONS` unchanged. The row is last by itself, opens its panel from 768 px and lists its rows in place below it. The trail comes free. `ADMIN_SETTINGS_ITEM` goes, so no Admin row is drawn before the permissions are read: ASF-6's cause is removed and no constant is needed outside the permissions folder. Cost: `/admin/settings` loses all content and is deleted (four files, its crawl row, its ceiling line, screen A43).
- ALTERNATIVE, a hub page. The group gets `path: "/admin/settings"` (as Locations has) and the page becomes cards of the areas the person may open. Cost: a page that is one card today, a gate for the page itself (`admin_panel:access` through the new `src/config/admin-permission.ts` and its equality test), FCR-100 and its ceiling kept, A43 rewritten. More code for the same single destination.

Either way `adminMenuRow` and `railOffers` follow `sectionGroupId`, so the browser tests read the row in its new group by themselves.

## 2. My settings' Notifications section

- One door read (`my_notice_prefs`), one rule of what a page's section holds, in a new plain file `notice-settings-rows.ts`: Account = the door's Account events plus, when `staff` is not null, the Staff work group (the staff switch's channels and `STAFF_NOTICE_KINDS`); Seller Centre = the door's Seller events. The section and the link both read this rule.
- `NoticeSettings` takes `page: "account" | "selling"`; the Admin branch, the `intro` prop, the scope line and the "no staff notifications" line go.
- Staff work is a sub-heading (h3, `notice-settings-staff-work`) under the Account rows, the switch row `notice-settings-staff` first, then the kinds.
- Empty: no Account kind and `staff` null draws no section at all; nothing while the read is out (`quiet`). A failed read: the section with the failure notice and Retry, as today.
- INC-1665: the `<li>` keeps no role; its one child is the `role="group"` with the kind's name and keeps `notice-setting-<event>`.
- The link: Account's page while the door answers an Account kind, Admin's page while `staff` is not null, both to `/settings#notifications`; Seller's always to `/my-listings/settings#notifications`. INC-1666: a failed read draws `FailureNotice` size "line" with Retry (`notice-settings-link-failed`) in the link's place; nothing while the read is out.

## 3. The words

New English keys (Amharic by the placeholder rule until your script):

| Key | Layer | English | Read by |
| --- | --- | --- | --- |
| `settings.my` | base | My settings | row `ac-settings`, the account menu's item, the trail, the page title |
| `settings.seller` | base | Seller settings | row `ml-settings`, the trail, the page title |
| `admin.nav.group.settings` | base | Admin settings | the group's row and crumb |
| `notices.settings.staffWork` | member | Staff work | the group's heading |
| `head.mySettings.title` | member | My settings | /settings head |
| `head.sellerSettings.name` | member | Seller settings | /my-listings/settings head |

Retired (readers outside the locales listed in section 4): `settings.navLabel`, `settings.title`, `head.settings.title` ("Account settings"), `head.sellerSettings.title` ("Seller Centre settings"), `notices.settings.scope`, `notices.settings.openControl`, `notices.settings.noStaff`.

Every other `en-*.ts` text naming "Settings" in these places: `accountNotifications.guide.next` "Open Settings" (question 4); `admin.listings.settings.open` "Settings" is the listings console's own button and stays. `sellerSettings.guide.*` and `settings.guide.*` name no page title.

## 4. What reads what moves

Browser tests (closed to me; yours to rewrite):

- breaks, reads `en["settings.navLabel"]` (retired): `e2e/shell.spec.ts:1512`, `:1840`, `:1875`; `e2e/breadcrumbs.spec.ts:196` (the trail now reads "My settings"); `e2e/auth-signout.spec.ts:794`, `:803`.
- breaks, reads `en["settings.title"]` (retired): `e2e/shell.spec.ts:1869`; `e2e/settings.spec.ts:76`, `:103`, `:178`, `:203`; `e2e/auth-signout.spec.ts:96`.
- unchanged: `e2e/user-guides.spec.ts:279` (the word is the test's own label); `e2e/submenu.spec.ts:333`, `e2e/press.spec.ts:299`, `:337` (by test id); `e2e/admin-shell.spec.ts` A-7 `:205` and A-5 `:322` (order held, rows read through the group); `e2e/admin-guides.spec.ts` AG-1; `e2e/phone-frame.spec.ts:64`; `e2e/helpers/ui.ts:515`.
- `e2e/helpers/crawl-pages.ts:97` FCR-99 unchanged (goes green with INC-1665); `:160` FCR-98 unchanged; `:161` FCR-100 leaves with the page (advised build) or stays (hub).
- ASF-6 `e2e/admin-services.spec.ts:1606`: unchanged, goes green once no row is drawn early.

Lists:

- `scripts/route-budgets.mjs:118` `/admin/settings`: leaves with the page (your text).
- Manifest: S18.28, S21.8, A40.4, A42.1 rewritten; S23.2 "Seller settings"; S6b.9's "Settings" row; screen A43 and A43.1 to A43.6 removed, their staff rows re-homed as new S18 rows (ids from you); a new row for the link's failed read.
- `docs/tracking/intentional-deletions.txt`: four lines, your text.

## 5. One build turn: files and their tests

| File | Change | Tests |
| --- | --- | --- |
| `src/features/admin/sections.ts` | group `settings`; `noticeControl` joins it | `sections.test.ts` (:99-100 rewritten) |
| `src/features/admin/rail-items.ts` | group glyph; `ADMIN_SETTINGS_ITEM` removed | `rail-items.test.ts` AMR-1, AMR-7 |
| `src/config/panels.ts`, `src/components/shell/app-header.tsx`, `breadcrumbs.tsx` | new names; the Admin "Settings" crumb removed | `panels.test.ts`, `breadcrumbs-trails.test.tsx` BRC-6, `app-rail-notices.test.tsx` |
| `src/features/notices/notice-settings-rows.ts` (new) | the one rule | `notice-settings-rows.test.ts` (new) |
| `notice-settings.tsx`, `notice-settings-link.tsx`, `notice-words.ts` | sections 2 and 3 | `notice-settings.test.tsx`, `notice-settings-link.test.tsx` (the failed read, per panel), `notice-words.test.ts`, `notice-settings.census.test.ts` |
| `src/routes/settings.tsx`, `seller-settings-page.tsx`, `my-listings_.settings.tsx` | titles and heads | `settings-states.test.tsx`, `seller-settings-page-states.test.tsx`, `my-listings_.settings.test.tsx`, `settings-messages.test.tsx` |
| `admin-settings-page.tsx`, its states test, `admin.settings.tsx`, its test | deleted (advised build) | none left |
| `src/components/ui/list-items.census.test.ts` (new) | LIR-1, proven on a planted `<li role="group">` | itself |
| `en-base.ts`, `en-member.ts`, the Amharic files by the placeholder rule | section 3 | the locale and layer censuses |
| the manifest; `admin-shell.md`, `notifications-core.md`, `settings-surface.md`, `panels.md` | rows and documents | `user-facing.test.ts` |

The checks are the ones your message lists, each its own command.

## Questions

1. The group (advised, deleting `/admin/settings`) or the hub page? If the group: the four deletion lines, FCR-100's removal and the ceiling line's removal by your script.
2. LIR-1 has a second site today: `src/features/posting/step-category.tsx:382`, an `<li role="status">`. Fix it in this turn (the status moves to the item's child) or carry it as an allowance line with a date?
3. The account menu's item (`account-menu-settings`) reads "My settings" too, so `settings.navLabel` retires and six browser-test lines move. Agreed, or keep "Settings" there?
4. `accountNotifications.guide.next` "Open Settings": a Guide's key is fixed by its prefix, so the name cannot move to a new key. Leave the text, or change it in place to "Open My settings"?
5. The heads: new keys `head.mySettings.title` and `head.sellerSettings.name` with the old ones retired, or keep "Account settings" and "Seller Centre settings" in the browser tab?
6. My settings' Guide: add a part for the Notifications section (it is drawn for staff alone today), or none until an Account kind exists?
7. The Admin Notifications page's link is drawn while `staff` is not null, the Account page's while an Account kind exists. Is that your reading of "while My settings has rows for them"?
8. Manifest ids for the re-homed staff rows on screen S18 and for the link's failed read.

## K2

- `step-category.tsx:382` (question 2).
- The home card of Notification control stays on Admin's home; only the menu group moves.
- A person with no site-wide area sees no "Admin settings" row at all.
- `/admin/settings` was never on `dev`, so its removal needs no redirect.
- First download: the entry loses the Settings row and its icon and gains one group record; `/settings` loses nothing; your measurement decides the lines.
