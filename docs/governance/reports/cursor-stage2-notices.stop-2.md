STOP — cursor-stage2-notices ruling 1: the ruling's text is not on my disk and states no sha256 (rule 00), so I cannot save it byte for byte
DONE: ruling 1's items 1, 2 and 3 built and committed; step 4 up to the self-review (typecheck, lint, the laws, `bun run checks`, FCR-94 and FCR-95 alone, `check-go`, the self-review read); one fact of the feature guide corrected (Departure 8).
LEFT: save ruling 1 as `docs/governance/briefs/cursor-stage2-notices-ruling-1.md` by a copy checked against its sha256 (then the laws again), `gh pr ready 206`, the one push of the finished tree, `gh pr checks 206 --watch --interval 60`, step 5's report (with the INC-1592 line of the ruling).
CI: dev at the base: SUCCESS, run 48964272488 (commit `baafe15b3`). This branch: run 48989270493 on `3a89fcdab` (stop 1's push, judged a docs-only push by DEC-365): every job that ran passed; the browser lanes and the bundle job skipped. Not yet run on the commits of this stop.
FILES: `git diff --name-only baafe15b3` at the commit before this file (43 paths), then this file:
docs/features/notifications-core.md
docs/governance/briefs/cursor-stage2-notices.md
docs/governance/reports/cursor-stage2-notices.stop-1.md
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
docs/governance/reports/cursor-stage2-notices.stop-2.md

## Why I stopped

The ruling arrived as chat text, with no attached file and no stated sha256. Rule 00: "a ruling with no stated sha256 is a STOP", and "never retype a ruling". Worse, this chat's earlier context was compacted before the ruling's turn, so I no longer hold its exact bytes: I hold the decisions, and the three texts the ruling gives character for character (the manifest row A40.3, the two allowlist lines and the INC-1592 line), which I used as they stand. I began to write a ruling file from that record, saw that parts of it were my own wording, and deleted it before it was staged or committed. Nothing of it is in any commit. A scripted copy needs the original and its hash; I have neither.

## What the tree holds (HEAD before this file: `2cdda7498`)

- `d6125df90` item 1 (Finding A): `StaffNotice.country` is `string | null`; `staffRow` reads a null as null and passes anything else through `text()`. The staff fixture gains one setting row with `country: null` (`seen: false`, facts `{"action": "screening.stop"}`); NSV-2 reads it as null and the others as their market, and proves a number or a missing `country` is still `malformed`; SNPG-1 asserts its list holds that row; manifest row A40.3 is the ruling's text.
- `d6ead0cab` item 3 (Finding C): `useNoticePages` holds each further page with the first page's `dataUpdatedAt` at the time Show more asked for it and draws it only while the first page carries that stamp; a refetch drops the held pages (a Show more in flight across it is dropped on arrival). NPS-6 added.
- `58a0e0f92` item 2 (Finding B): the two `my_notices_seen` lines in `scripts/conformance/failure-crawl-allowlist.txt`, after the `/l/$slug` as-member line, as the ruling gives them.
- `2cdda7498` the feature guide's one stale fact (Departure 8).

## Results, from commands run on this tree

- Red first. NSV-2 against the old parser: `ReaderError: admin_screening_notices: answer out of shape` (`notices-service.ts:62`). NPS-6 against the old hook (restored from `3a89fcdab` by `git show`, my file put back and its sha256 compared): `expected [ <li …(3)>…(2)</li>, …(5) ] to have a length of 5 but got 6`. Both green on the fix.
- `bun run typecheck` clean; `bun run lint` (`eslint . --max-warnings 0`) clean.
- Touched folders (`src/features/notices`, `src/features/admin-safety`, `src/features/account`, `scripts/test-ids.test.ts`): 33 files, 641 tests passed.
- `bunx vitest run scripts --maxWorkers=2`, run after item 1 and again after the guide edit: 198 files, 1177 passed, 1 skipped (NH-6, skipped on macOS: no GNU date), 0 failed.
- `bun run checks`, final code tree: `checks (fast): 27 PASS · 0 FAIL · 965s` and `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1071s`; `bundle-budget › Check the first-paint budget` PASS, `the NEAR band (R4)` 0 NEAR. The NOT RUN lines are the same 28 as stop 1's (Actions-API jobs, linux/x64 binaries, install steps, the staging preflight, promote, the SARIF upload).
- Browser runs by id, `bun run e2e:local`, retries 0, each alone (the crawl runs in the phone project; the desktop project skips it by design):
  - FCR-94: run 1 RED on `mobile-360` — `[e2e:crawl] http://127.0.0.1:4173/dev/tall never settled (reads in flight)` (the member crawl's entry page, 20 s settle cap, 28.7 s); no notices read is on that page. Run 2, same command: `1 skipped`, `1 passed (26.8s)`.
  - FCR-95: `1 skipped`, `1 passed (25.7s)`. The judge fails an allowed read its page never asked (`staleReads`), so this pass also proves the staff page now draws its list and asks the mark.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-notices.md --at baafe15b3`: `[check-go] no finding`.
- Self-review (rule 80), read over `git diff baafe15b3..HEAD`: 0 BLOCKER · 0 MAJOR · 2 MINOR on `2cdda74` (the guide's stale fact, found by heading 7, is fixed in `2cdda7498`). The two MINOR: a failed seen mark is swallowed without a log (`src/features/notices/notifications-page.tsx` and `src/features/admin-safety/notices-page.tsx`, the `() => undefined` after `markSeen`; by design and now allowlisted, but not logged); the fixture's `country: "ET"` literal (`src/features/notices/notice-fixture.ts`, K4; imported by tests only). The final review line is rerun on the final HEAD.

## Departures so far (for the report)

1 to 3: the stop-1 Departures, accepted by the ruling.
4. The ruling file is not saved (this stop).
5. `src/features/notices/staff-notice-list-states.test.tsx` SNLS-1 (a file the brief's list does not name; the notices folder's own test) changed mechanically by the ruling's fixture row: two setting rows now share one sentence, so each link is read inside its own row (`within(row)`) and the unseen dots are counted from the fixture (the ruling's row is `seen: false`, so there are two). Both stricter than before, not looser.
6. `notice-fixture.ts`: the new row's event comes from `WORDED_EVENTS` (NWC-1 refuses a quoted event key outside `notice-words.ts`, as the first attempt showed), and the page's `unseen` is 2 to match its two unseen rows.
7. NSV-2 also proves a number and a missing `country` are `malformed` (the ruling says "still `malformed`"); SNPG-1 carries one premise line that its list holds a null-country row.
8. `docs/features/notifications-core.md`: line 5 said "no screen draws it (LS2H's)", false once this merges; rule 10 (Documentation) has the guide change in the same change. One sentence and a short section "The screens", under the standing allowance.

## What I need

1. Ruling 1 as an attached file with its sha256 (as the earlier rulings came), or its text pasted again with its sha256: I save it by script, require the hash, run the laws again, mark the pull request ready, make the one push, and write the report.
2. One thing to confirm: my record of the ruling lists FLAGS "no-new-string, no-package-change, no-agents-change", while the brief's FLAGS are "no-migration, no-package-change, no-agents-change" and the patch carries nine new keys (3 in `en-base`/`am-base`, 1 in `en-member`/`am-member`, 5 in `en-guide`/`am-guide`) and moves eleven. The ruling's own items add no key. I read the brief's flags as binding; tell me if the ruling means otherwise.
