# Stage 2, Cursor's task "notices": the notice screens on b10's doors — report
Base: baafe15b3 · Final commit: 58a0e0f92 (the last code commit; every later commit is a record: the guide's one fact 2cdda7498, stop 2, ruling 1; the head pushed is 718b21913) · Brief: docs/governance/briefs/cursor-stage2-notices.md (sha256 0a2f6b6656f91c4878f794a207a7c45c5db2b98def899558c9745cfeeb9da9e3) · Ruling 1: docs/governance/briefs/cursor-stage2-notices-ruling-1.md (sha256 1f1c3939efc1c3d22586c5f3c0a0ae1646b2ac530c902286e61fb3244e36d791)
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 718b219

## 1. Done / not done, by part and step

The task has no lettered parts; the steps of the brief, then ruling 1.

- STEP 0 done. Branch `cursor/stage2-notices` from `origin/dev` at `baafe15b3`; the brief saved byte for byte (commit `4c05823ed`, sha256 equal to the one the package states); roadmap line 3 names it, in the form of b9's and b10's lines (Departure 2).
- STEP 1 done: the census is §4.
- STEP 2 done (`a9982a441`): the supervisor's patch applied by `git apply`, nothing rewritten: 37 files (27 modified, 10 new), each file's git blob hash equal to the blob hash on the patch's own `index` line (37 of 37; Departure 1).
- STEP 3 done: the first download, §3 (my build asked for no different ceiling line).
- STEP 4 done: typecheck, lint, the laws, `bun run checks`, the owed browser runs by id, `check-go`, the self-review (the line above), `gh pr ready 206` before the one push, `gh pr checks` (§11).
- Ruling 1 done: item 1 (Finding A, `d6125df90`), item 3 (Finding C, `d6ead0cab`), item 2 (Finding B, `58a0e0f92`), in that order; the ruling saved by scripted copy with its sha256 verified (`718b21913`).
- Two stops in the turn (§10): stop 1 (three findings), stop 2 (the ruling file could not be verified).
- NOT in this task, by the brief: the header's bell, a phone's dot and the staff tab's unseen mark (a later small lane; `readUnseen` has no caller).
- The operator's steps after the merge: Publish, then Admin → Translations → Sync keys, for the new strings (§8). No migration.

## 2. Files changed

`git diff --name-only baafe15b3` at the commit before this report (718b21913), then this report:

```
docs/features/notifications-core.md
docs/governance/briefs/cursor-stage2-notices-ruling-1.md
docs/governance/briefs/cursor-stage2-notices.md
docs/governance/reports/cursor-stage2-notices.stop-1.md
docs/governance/reports/cursor-stage2-notices.stop-2.md
e2e/admin-guides.spec.ts
e2e/admin-shell.spec.ts
e2e/helpers/crawl-pages.ts
roadmap.md
scripts/conformance/admin-guides.test.ts
scripts/conformance/failure-crawl-allowlist.txt
scripts/conformance/user-facing-manifest.txt
scripts/route-budgets.mjs
src/config/panels.ts
src/features/account/account-overview-states.test.tsx
src/features/account/account-overview.tsx
src/features/admin-safety/notices-page-states.test.tsx
src/features/admin-safety/notices-page.tsx
src/features/admin-safety/safety-tabs.tsx
src/features/admin/rail-items.test.ts
src/features/admin/rail-items.ts
src/features/admin/sections.ts
src/features/notices/notice-fixture.ts
src/features/notices/notice-list.tsx
src/features/notices/notice-row.tsx
src/features/notices/notices-service.test.ts
src/features/notices/notices-service.ts
src/features/notices/notifications-page-states.test.tsx
src/features/notices/notifications-page.tsx
src/features/notices/notifications-route.test.ts
src/features/notices/staff-notice-list-states.test.tsx
src/features/notices/staff-notice-list.tsx
src/features/notices/staff-notice-row.tsx
src/features/notices/use-notice-pages.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/am-base.ts
src/i18n/locales/am-guide.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-admin.ts
src/i18n/locales/en-base.ts
src/i18n/locales/en-guide.ts
src/i18n/locales/en-member.ts
src/routeTree.gen.ts
src/routes/account_.notifications.tsx
src/routes/admin.safety_.notices.tsx
docs/governance/reports/cursor-stage2-notices.report.md
```

New files, by `git ls-files` (every path is tracked at the head):

```
docs/governance/briefs/cursor-stage2-notices-ruling-1.md
docs/governance/briefs/cursor-stage2-notices.md
docs/governance/reports/cursor-stage2-notices.stop-1.md
docs/governance/reports/cursor-stage2-notices.stop-2.md
src/features/admin-safety/notices-page-states.test.tsx
src/features/admin-safety/notices-page.tsx
src/features/notices/notices-service.test.ts
src/features/notices/notices-service.ts
src/features/notices/notifications-page-states.test.tsx
src/features/notices/notifications-page.tsx
src/features/notices/notifications-route.test.ts
src/features/notices/use-notice-pages.ts
src/routes/account_.notifications.tsx
src/routes/admin.safety_.notices.tsx
```

Every path is in the brief's patch list, the standing allowance (`docs/governance/briefs/**`, `docs/governance/reports/**`, line 3 of `roadmap.md`, `docs/features/**`, `scripts/conformance/*-allowlist.txt`), or a Departure (5 to 8): `src/features/notices/staff-notice-list-states.test.tsx` and `docs/features/notifications-core.md`.

## 3. Behaviour contract — answer tables before → after

No door, grant, permission, dial or SQL changes (b10's four doors answer exactly as before). Everything below is the brief's own numbered change, or ruling 1's.

| Screen / function | At `baafe15b3` | After |
| --- | --- | --- |
| `/account/notifications` | no such page | the member's Notifications page: `requireSignedIn("/account/notifications")`, `ssr: false`, `noindex`, member strings layer; the caller's notices newest first (`my_notices`, 20 a page), Show more, loading / empty / failed-with-Retry; the member notices marked seen once after the first successful read (`my_notices_seen`), never on a failed read, never again on Show more |
| `/account` Notifications card | the static line `account.overview.noNotifications` | the three newest (`readMyNotices(3)`, key `CARD_NOTICES_KEY`) through `NoticeList`, with its loading / empty / failed states and a link to the page |
| menu item `ac-notifications` | no `path` | `path: "/account/notifications"` |
| `/admin/safety/notices` | no such page | the staff Notices page: a tab after Readings and a section (`safetyNotices`, group `services`, door `admin_screening_notices`); the list is read only when `mayCall({ door: "admin_screening_notices" })`; the staff notices marked seen once after the first successful read |
| `readStaffNotices` (ruling 1, item 1) | as first built by the patch, a staff row's `country` had to be a non-empty string, so an answer of `"country": null` was `malformed` and the page drew its failure | `StaffNotice.country` is `string \| null`; a null reads as null, anything else goes through `text()` (a number, an empty text or a missing key is still `malformed`); the row draws no market |
| `useNoticePages` (ruling 1, item 3) | after Show more, a refetch of the first page left the further pages held from the old first page | each further page is held with the first page's `dataUpdatedAt` at the time Show more asked for it and drawn only while the first page carries that stamp; a refetch drops the held pages, and the list shows the fresh first page and its own Show more |
| `scripts/conformance/failure-crawl-allowlist.txt` | 72 data lines | 74 (§7) |

First download (STEP 3), measured on stop 1's tree (the patch, `3a89fcdab`), a base build of `baafe15b3` beside it:

- `node scripts/check-bundle-size.mjs`: "Bundle budget OK."; my build asks for no different line than the patch carries.
- Premise 1 of the brief, TRUE: on a scratch copy of the patched `dist` with only the two patch entries removed from `ENTRY_CLOSURE`, the check names exactly `shell-context` and `useRouterState`. The chunk-modules record: `shell-context-C-720NdQ.js` holds `src/components/shell-context.ts`; `useRouterState-D9RhJL_n.js` holds `node_modules/@tanstack/react-router/dist/esm/useRouterState.js`; on the base build both sat inside the entry chunk `index`.
- Every existing page grows 0.7 to 0.9 KiB; `/account` grows 3.2 KiB; the new pages are 219.1 KiB (ceiling 220) and 231.5 KiB (ceiling 233).
- Chunk by chunk: `/offline` +755 B = `index` +293, `shared-shell` +71, `page-shell` +1, `shell-context` +211 (new chunk), `useRouterState` +179 (new chunk). `/account` +3303 B = the same, plus `account` +179, `notice-list` +891, `notices-service` +1450, `page-guide` +29, `guide-spec` −3, `client` −1, and +1 each on `content-grid`, `page-header`, `seller-review`. `/admin/safety_/log` +848 B.
- Not re-measured chunk by chunk after ruling 1 (its edits are small and sit in `notices-service` and `use-notice-pages`); the final tree's `bun run checks` passed `bundle-budget › Check the first-paint budget` with `the NEAR band (R4)`: 0 NEAR.

## 4. Censuses

- consumers — `rg -n "notices-service" src --glob '!*.test.*'` on the final tree, 10 hits: `src/features/notices/notice-fixture.ts:1`, `:10`; `use-notice-pages.ts:4`; `src/features/account/account-overview.tsx:30`; `staff-notice-list.tsx:6`; `notifications-page.tsx:18`; `notice-list.tsx:6`; `notice-row.tsx:7`; `staff-notice-row.tsx:7`; `src/features/admin-safety/notices-page.tsx:13`.
- definition — the screens are the files that import the service: the two pages, the account card, the paging hook, the four list/row components, the fixture (types only). The doors they call are `my_notices` (`notices-service.ts:147`), `admin_screening_notices` (`:161`), `my_notices_seen` (`:185`); the service also has `my_notices_unseen` (`:172`), whose reader `readUnseen` has no caller (`rg -n readUnseen src --glob '!*.test.*'`: the definition only).
- tests — every existing test the patch edits: AMR-1 (`src/features/admin/rail-items.test.ts`) gains `/admin/safety/notices`; `src/features/account/account-overview-states.test.tsx` gains a `draw()` helper with a `QueryClientProvider`, ANC-1 and ANC-2, and mocks `readMyNotices`; `scripts/conformance/admin-guides.test.ts` gains the prefix `notifications` and its route count 13 → 14.
- lists — the crawl's page table (rows FCR-94, FCR-95; read by `failure-crawl.test.ts`, CFC-1); the user-facing list (S21.1 to S21.7, A40.1 to A40.3; `user-facing.test.ts`, CF-UF-3 and CF-UF-4); the Guide census's prefix list (`admin-guides.test.ts`, CFG-3); AMR-1's paths; the sections list (`safetyNotices`, `src/features/admin/sections.test.ts`); the safety tabs (`notices`, `safety-tabs.census.test.ts`). All of them ran green in the laws and the touched-folder runs (§5).
- old-file-readers — not applicable: no name moves and no answer's shape changes; eleven message keys change their layer file and are read by key (§8).
- second-readers — the notices' types moved from `notice-fixture.ts` into the service; the fixture re-exports them; every importer is in the list above (`rg -n "notice-fixture" src e2e scripts --glob '!*.test.*'`: no hit; only tests import the fixture).
- chunk-graph — §3.
- environments — none: no new secret, no new setting.
- mechanisms — used, not forked: `rpc` (`src/lib/supabase-door.ts`) and `readFailed` / `ReaderError` (`src/lib/reader-failure.ts`) in the service; `refreshAfterWrite` (`src/lib/refresh-after-write.ts`) after each mark (`notifications-page.tsx:42`, `notices-page.tsx:41`); `requireSignedIn` (`src/routes/account_.notifications.tsx`); `useMayCall` (`notices-page.tsx`); `PageGuide` (`notifications-page.tsx`); `FailureNotice` through the lists.
- first-download — §3.
- premises — (1) TRUE, §3; (2) no other standing guard refuses the patched tree: `bunx vitest run scripts --maxWorkers=2` and `bun run checks` on the final tree (§5).
- callee-codes — the three doors answer `notSignedIn`, `badValue`, the shell's permission refusal and, for the mark, the dial's refusal; the service makes each a `ReaderError` (NSV-3, NSV-4, NSV-6); the pages draw a failed read through the one failure notice (NPS-3, SNPG-2) and a refused mark draws nothing (NPS-5).
- whole-app-calls — the crawl gains two rows (FCR-94, FCR-95). The per-address dials, the door manifest (`scripts/doors/manifest.txt:131`, `:244` to `:246`), the public-surface and acceptance allowlists (`scripts/public-surface-allowlist.txt:295` to `:298`, `scripts/acceptance-doors-allowlist.txt:118`) and the permission register (`scripts/doors/permission-register.txt:278`) name the doors: NOT affected, this diff changes none of those files. The server-error census is CI's `e2e` verdict job; not run locally (§12).
- gate-reach — `requireSignedIn("/account/notifications")` is reached by NRT-1 (a signed-out visit) and by FCR-94 signed in as a member; the staff page's `mayCall` gate by SNPG-4 (refused) and FCR-95 (a staff account).
- seeded-gates — none: the two pages and their service read no dial or feature switch; the crawl forces its own failures.
- user-cases — screens S21 and A40, each row with its test ids, read against the two pages as built (the manifest rows are in `scripts/conformance/user-facing-manifest.txt`; A40.3 is ruling 1's text).
- permission-owner — not applicable: no door, permission or register line changes; `admin_screening_notices` keeps `screening:view` from b10.
- queued — C3 of the Stage 2 plan; b10's report §13 queued nothing for these screens (its findings concern the scratch-market reaper).
- findings — §13.

## 5. Tests

Ids added by the patch: NSV-1 to NSV-6 (`notices-service.test.ts`), NPS-1 to NPS-5 (`notifications-page-states.test.tsx`), NRT-1 and NRT-2 (`notifications-route.test.ts`), ANC-1 and ANC-2, SNPG-1, SNPG-2 and SNPG-4. Added by ruling 1: NPS-6.

Changed by me (ruling 1 and its fallout, Departures 5 to 7):

- NSV-2: the fixture's last row (a setting changed, written for no market) reads `country` null and every other row its market; a number and a missing `country` are `malformed`.
- SNPG-1: one premise line, its list holds a row whose country is null.
- SNLS-1 (`staff-notice-list-states.test.tsx`): each row's link is read inside its own row (`within(row)`), and the unseen dots are counted from the fixture (two). Both stricter than before.
- NPS-6: only the clock is held (`vi.useFakeTimers({ toFake: ["Date"] })`, restored in a `finally`) so the first page's two answers carry different `dataUpdatedAt` stamps; `draw()` in that file now returns its query client.

Red first:

- NSV-2 against the old parser (the one line put back, then restored): `ReaderError: admin_screening_notices: answer out of shape` at `src/features/notices/notices-service.ts:62`. Green on the fix.
- NPS-6 against the old hook (`git show 3a89fcdab:src/features/notices/use-notice-pages.ts`, my file kept in scratch and put back, sha256 compared before and after): `AssertionError: expected [ <li …(3)>…(2)</li>, …(5) ] to have a length of 5 but got 6`. Green on the fix.

Totals, from commands run on the final code tree:

- `bun run typecheck` clean. `bun run lint` (`eslint . --max-warnings 0`) clean.
- Touched folders and the id law (`src/features/notices`, `src/features/admin-safety`, `src/features/account`, `scripts/test-ids.test.ts`): 33 files, 641 tests passed.
- `bunx vitest run scripts --maxWorkers=2`, run after item 1, after the guide edit and after the ruling file was saved: 198 files, 1177 passed, 1 skipped (NH-6 in `scripts/ci/nightly-hour.test.ts`, skipped on macOS: no GNU date), 0 failed.
- `bun run checks` on the final code tree: `checks (fast): 27 PASS · 0 FAIL · 965s`, then `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1071s`. The 28 NOT RUN lines, by job (each line names its reason in the log, kept at `/tmp/ethio-scratch/cursor-stage2-notices/checks-final.log`): build-and-check 2, bundle-budget 1, changed-tests 1, component-tests 1, dependency-audit 2, e2e 6, e2e-preflight 4, i18n-usage-map 1, lovable-guard-ran 1, promote 4, scope 2, secrets-scan 1, semgrep 2 (the same count as stop 1's run).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-notices.md --at baafe15b3`: `[check-go] no finding` (twice, the second with ruling 1 in the tree).
- Browser runs by id, `bun run e2e:local -- <spec> --grep "<id>"`, ethio-staging, retries 0, each alone (the crawl runs in the phone project only; the desktop project skips it by design):
  - FCR-94, run 1: RED on `mobile-360`: `[e2e:crawl] http://127.0.0.1:4173/dev/tall never settled (reads in flight)` (the member crawl's entry page, 20 s settle cap, 28.7 s; no notices read is on that page); count lines `1 failed`, `1 skipped`. Run 2, same command: `1 skipped`, `1 passed (26.8s)`. Both runs are reported; the pass is not offered as proof of the first.
  - FCR-95: `1 skipped`, `1 passed (25.7s)`. The judge fails an allowed read its page never asked (`staleReads`, `e2e/helpers/failure-crawl-judge.ts:276`), so this pass also proves the staff page draws its list and asks the mark.
  - Before ruling 1 (stop 1's tree): FCR-94 RED on the seen mark (Finding B); FCR-95 passed without a list or a mark (Finding A); AG-1 (part 2 of 5) passed on both projects; OLS-6 (part 3 of 9) passed on `mobile-360` only (its id is 360 px); A-7 passed on both projects. Those three were not run again: ruling 1 touches none of the files they read.
- `[ssr-error]` and `[slow-rpc]` counts in the three kept FCR logs (the runner's output): 0 and 0 in each; the preview server's own log was not read separately.
- J-audit: no such command exists in `package.json`. The e2e files in the diff are the patch's three (`e2e/admin-guides.spec.ts`, `e2e/admin-shell.spec.ts`, `e2e/helpers/crawl-pages.ts`, +8 −4); the e2e conformance laws (`e2e-helpers`, `e2e-waits`, `e2e-spec-size`, `e2e-scratch-removal`) ran green in the laws above.
- What CI proves instead: every other spec that reads the changed lists (the other crawl specs, `legal-admin`, `phone-frame`, the six account-page specs the brief names) and the repeat lane.

## 6. K2 — siblings that bypass the mechanism

Greps run on the final tree: `rg -n "markSeen\(" src --glob '!*.test.*'`; `rg -n "useInfiniteQuery|NOTICE_LABELS.more|\"notices.more\"" src --glob '!*.test.*'`; `rg -n "\"my_notices\"|\"admin_screening_notices\"|\"my_notices_seen\"|\"my_notices_unseen\"" src --glob '!*.test.*'`.

- The mark-once effect is written twice: `src/features/notices/notifications-page.tsx:36-45` and `src/features/admin-safety/notices-page.tsx:35-44` (a `useRef`, then `markSeen(audience).then(refresh, () => undefined)`). One audience word apart; left, as the patch built it and the brief names both pages. A shared `useMarkSeen` hook is the follow-up (§13).
- Another paging implementation: `src/features/account/saved-page.tsx:37` (`useInfiniteQuery`, the saved ads' own feed). Out of scope; not a notices reader.
- No other reader of the four doors: the door names outside the service are the tab's, the section's and the staff page's permission gate (`src/features/admin-safety/safety-tabs.tsx:41`, `src/features/admin/sections.ts:146`, `src/features/admin-safety/notices-page.tsx:33`), none a call.

## 7. Allowlists and guards

- `scripts/conformance/failure-crawl-allowlist.txt`: 72 → 74 data lines. New, both from ruling 1 item 2, after the `/l/$slug` as-member line, `until` = `permanent`: `read /account/notifications as member rpc my_notices_seen` and `read /admin/safety/notices as staff rpc my_notices_seen` (reason: a failed mark changes nothing on the page, the next visit marks again, NPS-5). Both lines are met: FCR-94 and FCR-95 passed, and the crawl fails a stale line.
- `scripts/conformance/user-facing-manifest.txt`: 808 → 820 data lines (2 screen headings, S21.1 to S21.7, A40.1 to A40.3); A40.3 is ruling 1's text (it no longer names the market).
- `scripts/route-budgets.mjs`: the patch's lines (two `ENTRY_CLOSURE` lines, the new pages' ceilings, the lifted pages' ceilings, each in DEC-296's form); none changed by me.
- No guard added; no new mechanism, so no K3 guard owed. Self-tests: the laws' own, in the 198 files.

## 8. Strings

No key is added or changed by ruling 1. The patch carries 9 new keys and moves 11 from the admin layer to the member layer (CF-SL-1 places them); both languages are in the same change. The table is generated from `git diff baafe15b3..HEAD -- src/i18n/locales/*.ts` by script (the Amharic text is the supervisor's, never retyped):

| Key (kind, files) | EN | AM |
| --- | --- | --- |
| `admin.safety.tabs.notices` (new, en-base / am-base) | Notices | ማሳወቂያዎች |
| `admin.section.safetyNotices.title` (new, en-base / am-base) | Notices | ማሳወቂያዎች |
| `admin.section.safetyNotices.body` (new, en-base / am-base) | Screening notices for staff. | ለሰራተኞች የምርመራ ማሳወቂያዎች። |
| `head.notifications.description` (new, en-member / am-member) | Your notices on ethio.com. | በ ethio.com ላይ ያሉ ማሳወቂያዎችዎ። |
| `admin.safety.notices.event.severeHold` (moved from the admin layer, en-member / am-member) | An ad is held for a person's decision. | አንድ ማስታወቂያ ለሰው ውሳኔ ተይዟል። |
| `admin.safety.notices.event.itemFailed` (moved from the admin layer, en-member / am-member) | An item could not be checked after three tries. | አንድ ንጥል ከሦስት ሙከራዎች በኋላ ሊመረመር አልቻለም። |
| `admin.safety.notices.event.settingChanged` (moved from the admin layer, en-member / am-member) | A screening setting was changed. | የምርመራ ቅንብር ተቀይሯል። |
| `admin.safety.notices.action.dialSet` (moved from the admin layer, en-member / am-member) | A dial's value | የቅንብር እሴት |
| `admin.safety.notices.action.dialSeal` (moved from the admin layer, en-member / am-member) | A dial's bounds | የቅንብር ወሰኖች |
| `admin.safety.notices.action.policySet` (moved from the admin layer, en-member / am-member) | A policy code | የፖሊሲ ኮድ |
| `admin.safety.notices.action.policyMeaning` (moved from the admin layer, en-member / am-member) | A policy code's meaning | የፖሊሲ ኮድ ትርጉም |
| `admin.safety.notices.action.wordSet` (moved from the admin layer, en-member / am-member) | The word list | የቃላት ዝርዝር |
| `admin.safety.notices.action.marketOpen` (moved from the admin layer, en-member / am-member) | Automatic decisions in a market | በአንድ ገበያ በራስ-ሰር የሚሰጡ ውሳኔዎች |
| `admin.safety.notices.action.stop` (moved from the admin layer, en-member / am-member) | The emergency stop | አስቸኳይ ማቆሚያ |
| `admin.safety.notices.action.testSetSeal` (moved from the admin layer, en-member / am-member) | A test set | የሙከራ ስብስብ |
| `notifications.guide.what` (new, en-guide / am-guide) | Notices about your ads and appeals, newest first. | ስለ ማስታወቂያዎችዎና ይግባኞችዎ የደረሱ ማሳወቂያዎች፣ አዳዲሶቹ መጀመሪያ። |
| `notifications.guide.part.item` (new, en-guide / am-guide) | Each line says what happened; tap the ad's title to open it. | እያንዳንዱ መስመር የሆነውን ይናገራል፤ ማስታወቂያውን ለመክፈት ርዕሱን ይንኩ። |
| `notifications.guide.part.unseen` (new, en-guide / am-guide) | A dot marks a notice you had not seen. | ነጥብ ያላዩትን ማሳወቂያ ያመለክታል። |
| `notifications.guide.how` (new, en-guide / am-guide) | Opening this page marks every notice seen. | ይህን ገጽ መክፈት ሁሉንም ማሳወቂያዎች እንደታዩ ያደርጋል። |
| `notifications.guide.next` (new, en-guide / am-guide) | Open My listings | የእኔ ማስታወቂያዎችን ክፈት |

`bun run i18n:usage` changed nothing (the `i18n-usage-map` job passed inside `bun run checks`).

## 9. Migrations

None. `git diff --name-only baafe15b3 | rg "^supabase/"`: no line.

## 10. Departures

Every STOP and ruling of the turn: stop 1 (`docs/governance/reports/cursor-stage2-notices.stop-1.md`), the supervisor's ruling 1 on it (`docs/governance/briefs/cursor-stage2-notices-ruling-1.md`), stop 2 (`docs/governance/reports/cursor-stage2-notices.stop-2.md`), and the supervisor's answer to it (the ruling's file and sha256, and "Your four extra edits are accepted").

1. (accepted by ruling 1) The package held no per-file sha256 list; the 37 files were checked against the blob hashes on the patch's own `index` lines (37 of 37 equal).
2. (accepted) Roadmap line 3 follows b9's and b10's form: "Previous: " is followed by the whole earlier line, "The brief in force: " included.
3. (accepted) The brief says to mark the pull request ready before the one push; no draft existed, so stop 1's push opened it as a draft. It was marked ready before the final push.
4. Ruling 1 first arrived as chat text with no file and no sha256, and my context had been compacted, so I could not save it byte for byte; I stopped (stop 2) instead of retyping it. The supervisor then sent the file's sha256; the ruling was saved by scripted copy and `shasum -a 256` of the saved file equals it (`1f1c3939efc1c3d22586c5f3c0a0ae1646b2ac530c902286e61fb3244e36d791`). The supervisor's FLAGS line was corrected to the brief's (no-migration, no-package-change, no-agents-change).
5. (accepted) `src/features/notices/staff-notice-list-states.test.tsx`, SNLS-1, a file the brief's list does not name, changed mechanically by ruling 1's fixture row (§5).
6. (accepted) `src/features/notices/notice-fixture.ts`: the new row's event comes from `WORDED_EVENTS` (NWC-1 refuses a quoted event key outside `notice-words.ts`, as my first attempt showed), and the page's `unseen` is 2 to match its two unseen rows.
7. (accepted) NSV-2 also proves a number and a missing `country` are `malformed`; SNPG-1 carries one premise line.
8. (accepted) `docs/features/notifications-core.md`: its line 5 said "no screen draws it (LS2H's)", false once this merges (rule 10, Documentation): that sentence, and a short section "The screens".

## 11. CI

**The base (dev at `baafe15b3`)**, the first lines of the root `ci-status.md` as read at the start of the turn and quoted in stop 1 (the two-step check held then: the commit equals the base). The root file has since moved on: dev is now `9bb6d55ec` (Lovable's pull request #207; its `ci-status.md` reads SUCCESS, run 49000887243), so the base's own lines can no longer be re-read there.

```
# CI Status (auto-generated — do not edit by hand)
- Commit: `baafe15b323d1c02fbdc3d6a102dbe6aa12dc253` (short `baafe15`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-12T10:50:25Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48964272488
```

**This pull request**, `branches/cursor/stage2-notices/ci-status.md` on `ci-evidence` (two-step check: the conclusion is SUCCESS and the commit `718b219` equals the head I pushed; its code tree is the one of my last code commit `58a0e0f92`, the commits after it being records):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `718b21913051a6ef53724aea05a7c05c168242da` (short `718b219`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-12T17:38:51Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49002906372
```

`branches/cursor/stage2-notices/e2e-last-failure.md`: "last E2E run 49002906372 passed".

**The pull request's check list** (`gh pr checks 206`, state · time · name; the run is 49002906372 on `718b21913`):

```
pass · 11m24s · E2E lanes / Lane smoke on temporary Supabase
pass · 11m25s · E2E lanes / Lane 13 on temporary Supabase
pass · 11m39s · Component tests
pass · 12m16s · E2E lanes / Lane 10 on temporary Supabase
pass · 12m2s · E2E lanes / Lane 11 on temporary Supabase
pass · 12m44s · E2E lanes / Lane 2 on temporary Supabase
pass · 12m49s · E2E lanes / Lane 15 on temporary Supabase
pass · 12m53s · E2E lanes / Lane 9 on temporary Supabase
pass · 12m8s · E2E lanes / Lane 6 on temporary Supabase
pass · 12s · Import gate guard (with self-test)
pass · 13m20s · E2E lanes / Lane 4 on temporary Supabase
pass · 13m21s · E2E lanes / Lane 5 on temporary Supabase
pass · 13m22s · E2E lanes / Lane 12 on temporary Supabase
pass · 13s · Browse-path guard (no RBAC seam on the marketplace path, with self-test)
pass · 13s · Scope (docs-only push, DEC-365)
pass · 14m48s · E2E lanes / Lane 3 on temporary Supabase
pass · 14m48s · E2E lanes / Lane 7 on temporary Supabase
pass · 14m59s · E2E lanes / Lane 1 on temporary Supabase
pass · 14s · E2E preflight (migration parity, staging)
pass · 15m11s · E2E lanes / Lane 16 on temporary Supabase
pass · 15m25s · E2E lanes / Lane 14 on temporary Supabase
pass · 15m35s · E2E lanes / Lane webkit on temporary Supabase
pass · 15m56s · E2E lanes / Lane 8 on temporary Supabase
pass · 15s · Gitleaks secrets scan
pass · 17s · E2E (Playwright, ethio-staging)
pass · 18m41s · E2E lanes / Lane repeat on temporary Supabase
pass · 18s · First-paint bundle budget (gzipped ceiling)
pass · 19s · E2E lanes / Summarize temporary backend lanes
pass · 22s · Dependency vulnerability audit (enforcing on high/critical)
pass · 23s · Changed test files, each alone
pass · 23s · E2E lanes / Backend images (DEC-309)
pass · 29s · i18n used-on map is fresh (U4i ②)
pass · 2m52s · Build, typecheck, lint
pass · 32s · Analyze (actions)
pass · 3m0s · Analyze (javascript-typescript)
pass · 3m11s · Semgrep (enforcing on ERROR)
pass · 3s · CodeQL
pass · 46s · Analyze (python)
pass · 4m8s · E2E lanes / Lane email on temporary Supabase
pass · 4s · Semgrep OSS
pass · 52s · Migration linter (with self-test)
pass · 6s · Hardcoded string scan (enforcing)
pass · 7s · Listing-write seam guard (with self-test)
pass · 8s · Lovable branch guard ran (INC-1460)
pass · 8s · Marketplace weight guard (no heavy deps on the first-paint path)
skipping · 0 · Lovable branch guard (DEC-413)
skipping · 0 · Promote to main (fast-forward on green)
```

- Reds of earlier turns fixed: none (dev at the base was SUCCESS).
- Reds of this pull request's own runs: none on the final head. The runs on the branch: stop 1's push (`3a89fcdab`, run 48989270493) and stop 2's push (`7f7f3d106`, run 48997708094) were draft pull requests, whose runs skip the lanes and the bundle budget by design (`scope` answers "skipped: draft pull request"); both succeeded. Marking the pull request ready started a run on `7f7f3d106` (49002894665) that my push superseded: cancelled, class (d), no verdict. The run on `718b21913` (49002906372) is the one whose lanes ran: SUCCESS.
- The two `skipping` entries in the list: `Promote to main` (it runs only on `dev`) and `Lovable branch guard (DEC-413)` (its own scope; the `Lovable branch guard ran` check passed).
- No re-run was needed or made.
- The flake ledger (`flake-ledger.md`) read by script: 10 entries for 6 to 12 Dec, at most 2 for any one test, none of them a spec of this change; no test has three entries in the window.
- The final "every check green" line goes in the pull request's description (a comment), not here.

## 12. Limits

- Browser runs were local, against ethio-staging through `bun run e2e:local` (the three E2E values were tested by name only); the crawl rows were run in the phone project (the desktop project skips them). AG-1, OLS-6 and A-7 were run on stop 1's tree, not after ruling 1 (§5).
- `[ssr-error]` and `[slow-rpc]` were counted only in the runner output of the three FCR logs I kept (0 each); the preview server's own log was not read separately.
- The first-download chunk table is stop 1's measurement; after ruling 1 only the final `bun run checks` budget line (PASS, 0 NEAR) was read.
- The 28 NOT RUN lines of `bun run checks` (§5) were not run here; CI runs the jobs they name.
- The server-error census and the accessibility roster run in CI's `e2e` verdict; not run here.
- No browser test walks a notice from its event to the page in this task (b10's NTC tests prove the doors); the pages are proven by unit tests and the failure crawl.
- A focus-refetch of the first page (§13, finding 4) is established by reading the query client's defaults, not observed in a browser.
- Dev moved while I worked: `origin/dev` is `9bb6d55ec` (Lovable's pull request #207), ten files, none of them mine (`scripts/conformance/read-numbers.test.ts`, `scripts/conformance/read-numbers.ts`, `src/features/admin/translations/{ai-bulk-bar,data-scope,strings-page}` and their tests, `src/lib/error-stack.census.test.ts`, `src/lib/lovable-error-reporting.ts`). I did not merge or rebase (rule 00).

## 13. Findings

1. (fixed here, ruling 1 item 1) The patch's service refused a staff notice written for no market: the door answers `"country": null` and `text()` made it `malformed`, so the staff page drew its failure notice, and FCR-95 had passed without ever drawing a list or asking the mark. `src/features/notices/notices-service.ts` (`staffRow`).
2. (fixed here, ruling 1 item 2) The seen mark's failure is met by design with no notice (NPS-5); the crawl said so only after the two allowlist lines (§7).
3. (fixed here, ruling 1 item 3) INC-1592, §14.
4. A refetch on window focus now collapses a list to its first page: the app's query client is `new SessionQueryClient()` with no options (`src/features/auth/session-query-client.ts:84`), so `useNoticePages`' first-page query has `staleTime` 0 and refetches on focus; with ruling 1's drop of the held pages, a person who pressed Show more and comes back to the tab sees the first page and its Show more again. That is the ruling's chosen behaviour (no row can be lost); a `staleTime` or `refetchOnWindowFocus: false` on that one query would keep the list across a focus. Raised for planning.
5. A failed seen mark is swallowed without a log: `src/features/notices/notifications-page.tsx:43` and `src/features/admin-safety/notices-page.tsx:42` (`() => undefined`). By design and allowlisted permanent (§7), but rule 10's "No phantom success" has failures logged; a log line (not a notice) would fit the design.
6. The mark-once effect is written twice (§6): `notifications-page.tsx:36-45`, `notices-page.tsx:35-44`.
7. `country: "ET"` in `src/features/notices/notice-fixture.ts:42` is a country literal outside the constants module (K4). Test data only: no non-test file imports the fixture (`rg -n "notice-fixture" src e2e scripts --glob '!*.test.*'`: no hit), and no census flags it.
8. `readUnseen` (`src/features/notices/notices-service.ts:171`) has no caller, as the brief states; the bell, a phone's dot and the staff tab's mark follow.
9. The one flaky-looking red of the turn, FCR-94 run 1 (`/dev/tall never settled`, §5), has no line in `flake-ledger.md` (`git show origin/ci-evidence:docs/tracking/flake-ledger.md | rg "FCR-94|FCR-95|dev/tall"`: no hit); it is reported, not explained.

## 14. Records

INC — INC-1592 FIXED (cursor-stage2-notices stop 1, 12 Dec): a refetch of a notice list's first page after Show more could leave a row out until the page was reopened (lines 17 and 18 of src/features/notices/use-notice-pages.ts). Fixed in this task by ruling 1 item 3; NPS-6.

changelog — Stage 2: the notice screens (the Notifications page, the account card, the staff Notices page; the bell follows)

roadmap — Stage 2, the notice screens (LS2H part 2): done; the bell, a phone's dot and the tab's mark follow as a small lane

register row — none: the brief's REGISTER line says this task adds no row.

DEC — none.

slip — none.
