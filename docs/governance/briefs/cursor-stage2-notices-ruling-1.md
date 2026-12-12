RULING — cursor-stage2-notices, stop 1: findings A, B and C answered; finish the task in this chat. Base: cursor/stage2-notices 3a89fcdab

**MODEL — the same chat (DEC-628 E): go on in it after this ruling.**

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage2-notices-ruling-1.md` (new; scripted copy, saved bare). FLAGS (the task's, unchanged): no-migration, no-package-change, no-agents-change.

DECISIONS ONLY (DEC-628 A): I answer with decisions and the exact text below; you build, run the brief's gate, and CI judges the one push. Your three findings are right. A and B are defects in my patch.

1. FINDING A — answer (a). The door answers a notice with no country, and the service must take it.
   - `src/features/notices/notices-service.ts`: `StaffNotice.country` becomes `string | null`; `staffRow` reads a null `country` as null and passes any other value through `text()` unchanged, so a value that is neither null nor a string is still `malformed`.
   - The row stays as built and draws no market.
   - `src/features/notices/notice-fixture.ts`: the staff fixture gains one row with `country: null`, in the shape your stop captured (event `staff.setting_changed`, facts `{"action": "screening.stop"}`, `seen: false`).
   - In NSV-2, as it stands, add that row: its `country` reads null, and every other row's reads its market.
   - SNPG-1: reads a list that holds that row.
   - `scripts/conformance/user-facing-manifest.txt` (read by `scripts/conformance/user-facing.test.ts`), row A40.3, becomes exactly:
     `A40.3 | SNLS-1,SNLS-2,SNLS-3 | Each row: the sentence as its link to its safety page, the action's word, the date and the unseen dot; Show more; a setting with no word draws the sentence alone`

2. FINDING B — answer (a). The seen mark is met by design with no notice (NPS-5). Do this after item 1, so the staff page asks the mark: add two lines to `scripts/conformance/failure-crawl-allowlist.txt` (read by `scripts/conformance/failure-crawl.test.ts`), after the line for `/l/$slug` as member (the precedent your stop names), exactly:
   `read /account/notifications as member rpc my_notices_seen | the seen mark (src/features/notices/notifications-page.tsx): a failed mark changes nothing on the page — the rows are already drawn and the next visit marks again (NPS-5) | permanent`
   `read /admin/safety/notices as staff rpc my_notices_seen | the seen mark (src/features/admin-safety/notices-page.tsx): a failed mark changes nothing on the page — the rows are already drawn and the next visit marks again (NPS-5) | permanent`
   Then run FCR-94 and FCR-95 alone again and paste their count lines. FCR-95 now proves the staff page: its ordinary load draws the list, and the mark is asked.

3. FINDING C — fixed here. It is a defect in this task's own new file, so it does not go to a later lane. In `src/features/notices/use-notice-pages.ts`, the further pages are held with the first page's `dataUpdatedAt` at the time they were read. When the first page answers again (a refetch), the held further pages are dropped. The list then shows the fresh first page and its own Show more, and no row can fall between pages.
   - One test, NPS-6 (id free on this branch), in `src/features/notices/notifications-page-states.test.tsx`: after Show more, a refetch of the first page that answers a new notice draws the new first page, with no held further page, and Show more reads from the new first page's `next`.

SEEDED GATES: none — the two notice pages and their service read no dial or feature switch; the tests' rows come from the fixture, and the crawl forces its own failures.

4. THEN step 4's self-review, `gh pr ready`, the one push of the finished tree, `gh pr checks`, and step 5's report. Your report's Records section carries this line word for word (my two slips, S1192 and S1193, are in my own record):
   - "INC-1592 FIXED (cursor-stage2-notices stop 1, 12 Dec): a refetch of a notice list's first page after Show more could leave a row out until the page was reopened (lines 17 and 18 of src/features/notices/use-notice-pages.ts). Fixed in this task by ruling 1 item 3; NPS-6."

Your Departures 1 to 3 are accepted.

CHECKED (cursor, base 3a89fcdab): the stop report `docs/governance/reports/cursor-stage2-notices.stop-1.md` read whole at 3a89fcdab; lines 45 to 52 and 128 to 140 of `src/features/notices/notices-service.ts`, `src/features/notices/use-notice-pages.ts` whole, lines 835 to 838 of `scripts/conformance/user-facing-manifest.txt` and `scripts/conformance/failure-crawl-allowlist.txt`'s grammar lines and its `/l/$slug` line, all at 3a89fcdab; `git grep NPS-6` at 3a89fcdab: no line. Not run: the tests and the gate, by DEC-628 A (your gate and CI judge the one push).
