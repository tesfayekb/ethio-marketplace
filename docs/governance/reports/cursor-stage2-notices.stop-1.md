STOP — cursor-stage2-notices part B: the browser runs found two defects in the patch's own files (a staff answer the service refuses, and a failure-crawl red on the member page)
DONE: steps 0, 1 (the census is read and kept for the report), 2, 3; step 4 up to and including the browser runs and `check-go`. The task has no lettered parts.
LEFT: step 4's self-review, `gh pr ready`, the one push of the finished tree and `gh pr checks`; step 5 (the report). Both findings below must be ruled first.
CI: dev at the base — read from `origin/ci-evidence` (two-step check: the commit equals the base, `baafe15b3`):
  # CI Status (auto-generated — do not edit by hand)
  - Commit: `baafe15b323d1c02fbdc3d6a102dbe6aa12dc253` (short `baafe15`)
  - Conclusion: **SUCCESS**
  - Completed (UTC): 2026-12-12T10:50:25Z
  - Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48964272488
  This branch: not yet run (its first push is this stop's).
FILES: `git diff --name-only baafe15b3` at the commit before this file (39 paths: the brief, `roadmap.md` line 3 and the patch's 37 files), then this file:
docs/governance/briefs/cursor-stage2-notices.md
roadmap.md
e2e/admin-guides.spec.ts
e2e/admin-shell.spec.ts
e2e/helpers/crawl-pages.ts
scripts/conformance/admin-guides.test.ts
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
docs/governance/reports/cursor-stage2-notices.stop-1.md

Commits on the branch: `4c05823ed` cursor-stage2-notices: task saved · `a9982a441` cursor-stage2-notices: the supervisor's patch, applied unchanged. Nothing of the patch is rewritten; no file outside the brief and the patch is changed.

THE STOP. The brief's TOLERANCES: "a red whose failure or server log names a path this task changed is a STOP", and STEP 2: "a defect you find in it is a STOP with file and line". Both apply. I changed nothing in the patch.

## FINDING A — the staff Notices page cannot draw the list the door answers (a defect; blocks the staff page)

The door `admin_screening_notices` builds each item with `'country', x.country_code` (`supabase/migrations/20261212010900_ef4b15a2-a3b3-4d37-b9e2-864ca97fcb40.sql` :191), and its own comment says a notice may have no country ("a notice with no country: holders with no country scope", :211). The table allows it (`notices_one_audience CHECK (user_id IS NULL OR country_code IS NULL)`, `supabase/migrations/20261212010600_97faa70d-9b13-4da9-9d59-35e744568455.sql` :147). The service types the field as a required string and parses it with `text()`:

- `src/features/notices/notices-service.ts` :49 `country: string;`
- `src/features/notices/notices-service.ts` :135 `country: text(raw["country"], door),` — `text()` (:70) throws `malformed` (:61) on null.

One row with no country makes `readStaffNotices` throw for the whole page. Live answer (ethio-staging, the crawl's staff account, 12 Dec, captured from the response, ids omitted here): items of event `staff.setting_changed` with facts `{"action": "screening.stop"}` and `{"action": "screening.test_set_seal"}`, each `"country": null`, `"seen": false`. So on the page as patched the staff see the failure notice with Retry instead of their list, and the staff notices are never marked seen (the mark runs only after a successful first read).

Proof, three ways:
1. A scratch unit test (not committed; deleted) fed the captured item to `readStaffNotices`: `ReaderError: admin_screening_notices: answer out of shape` at `notices-service.ts:61`, from `text` :70, `staffRow` :135, `page` :102, `readStaffNotices` :166.
2. The crawl's own diagnostic (temporary `console.log` lines in `e2e/helpers/failure-crawl.ts`, restored from `HEAD` afterwards; `git diff` of that file is empty), four runs of FCR-95 alone: on the staff load the door's answer is 200 with rows; the crawl's list of the page's reads holds `rpc admin_screening_notices` as its only own read and no `my_notices_seen`; no `my_notices_seen` response was logged; and with request and request-failed listeners on, no `my_notices_seen` request was sent and none failed. The page code (`notices-page.tsx` :37 to :44) sends the mark after a successful first read, so the page never reached success.
3. The unit tests are green because the fixture only ever carries a market: `src/features/notices/notice-fixture.ts` :39 `country: "ET"`; NSV-2 asserts `"ET"` for every row. No test reaches a row with no country.

Consequence for the brief's own checks: FCR-95 PASSED, but not as a proof of the staff page: it passes because the page already shows its failure notice on the ordinary load, so every forced failure shows a notice too. SNPG-1 to SNPG-4 and S/A40 in the manifest read the page with market-bearing rows only.

Two more facts about the same field: nothing on screen uses it. `staff-notice-row.tsx` draws the sentence, the action's word, the date and the unseen dot, and no market (`rg -n "country|market" src/features/notices/staff-notice-row.tsx src/features/notices/staff-notice-list.tsx` answers no line); `scripts/conformance/user-facing-manifest.txt` row A40.3 says each row draws "the market".

Question A (the supervisor's, because these are the patch's files and the row's words are the supervisor's, G43): which fix?
 (a) `StaffNotice.country: string | null` and `:135` reads null as null (any other value still through `text()`); the row stays as built (no market drawn); NSV-2 and the staff fixture gain one row with no country (shape captured above); and manifest row A40.3 loses "the market". No new string.
 (b) as (a), and the row draws the market or an "all markets" word: a new key in EN and AM, whose Amharic is the supervisor's.
 (c) another.

## FINDING B — FCR-94 is red on `mobile-360`: a failed seen mark draws nothing, and the crawl demands a notice or an allowlist line

`bun run e2e:local -- e2e/failure-crawl-member-account.spec.ts --grep "FCR-94"` (both projects, retries 0, alone): `desktop-1280` skipped (the crawl runs once, in a phone's project: `e2e/helpers/failure-crawl-tests.ts` :28 to :31), `mobile-360` failed:
```
/account/notifications rpc my_notices_seen (network): the read failed and the screen said nothing (no failure notice)
/account/notifications rpc my_notices_seen (server): the read failed and the screen said nothing (no failure notice)
```
(`e2e/helpers/failure-crawl-judge.ts` :271; the rows were drawn and `my_notices` itself is met with the failure notice, as the brief says.) This is the design the brief wants ("a refused seen mark draws nothing (NPS-5)") against the crawl's rule that every failed read says something. The crawl has one recorded way for a page that meets a read by design with no notice: a line in `scripts/conformance/failure-crawl-allowlist.txt` (`read <route> as <audience> <read key> | reason | until`; precedent, line 59: `read /l/$slug as member rpc my_seller_line | … a failed read is logged and the notice is not drawn | permanent`). That file is in the standing allowance, but the reason and the `until` are policy, and the red names a path this task changed, so I did not add it.

Order matters, so the ruling should cover both pages together: once Finding A is fixed the staff page will ask `my_notices_seen` too, and FCR-95 will turn red in the same way; and a `read` line for a read the page never asks is itself a failure ("the crawl fails a `read` line its page never asked", the allowlist's own header). So an allowlist line for the staff page added today would fail, and one added after the fix is needed.

Question B: which?
 (a) after the Finding A fix, two lines in `scripts/conformance/failure-crawl-allowlist.txt`, in the standing allowance, with the supervisor's reason text and `until` (my proposal: reason "the seen mark (notifications-page.tsx, notices-page.tsx): a failed mark changes nothing on the page — the rows are already drawn and the next visit marks again (NPS-5)", `until` `permanent`):
     `read /account/notifications as member rpc my_notices_seen | … | …`
     `read /admin/safety/notices as staff rpc my_notices_seen | … | …`
   I then run FCR-94 and FCR-95 alone again and paste their count lines.
 (b) the pages say something when the mark fails (contradicts NPS-5 and the brief's FAILURE MODES line).

## FINDING C — minor, reasoned and not run: a refetch of the first page can drop rows after Show more

`src/features/notices/use-notice-pages.ts` :17 reads the first page through `useQuery` with TanStack's defaults (the app's client sets none: `src/features/auth/session-query-client.ts`, `src/router.tsx`; `staleTime` 0, refetch on window focus), while the further pages are held in local state (:18). If the first page refetches after a Show more and a new notice has arrived, the first page's oldest row moves to position 21, which the held further pages (read from the old position 20) do not contain, so that row is not drawn until the page is reopened. Not a security matter; named so it is planned. Not touched.

## What passed (all from commands run in this turn)

- STEP 2: `git apply` of the patch (sha256 6987322026c7636c019f74d8cf25574b26f5da5f0dca08c3e0ac184a6ab4b2e6, equal to `expected.txt`): 37 files, 27 modified and 10 new. Every file's git blob hash equals the new hash on the patch's own `index` line (37 of 37).
- `bun run typecheck` clean; `bun run lint` clean (`--max-warnings 0`); touched folders: 34 files, 648 tests passed; `bunx vitest run scripts --maxWorkers=2`: 198 files, 1177 passed, 1 skipped, 0 failed (the brief's census run says 1178 passed: the one skip is NH-6 of `scripts/ci/nightly-hour.test.ts`, which skips on a machine without GNU date, this macOS machine; CI's Ubuntu runs it).
- `bun run checks`: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 992s`. The NOT RUN lines are the Actions-API jobs (scope, lovable-guard-ran, e2e downloads/verdict), the linux/x64 binaries (actionlint, gitleaks), the install steps, dependency-audit (advisory service unreachable), the staging preflight (no staging credentials), promote and the SARIF upload. `bun run i18n:usage` changes no file (the committed maps equal a fresh generation).
- STEP 3, `node scripts/check-bundle-size.mjs` on my build of the patched tree: "Bundle budget OK." (exit 0), JS 212.3 / 213 KiB, CSS 22.3 / 24 KiB, `bundle-budget › the NEAR band (R4)`: 0 NEAR. My build asks for no different line, so no ceiling line changes and nothing goes under Departures for it.
  - Premise 1: on a scratch copy of the patched `dist` with ONLY the two patch entries removed from `ENTRY_CLOSURE`, the check names exactly: `shell-context: 1 in the entry's closure, ENTRY_CLOSURE lists 0 (a chunk joined the first download, DEC-362)` and `useRouterState: 1 in the entry's closure, ENTRY_CLOSURE lists 0 (a chunk joined the first download, DEC-362)`; nothing else.
  - The build's chunk-modules record (`dist/.chunk-modules.json`): `shell-context-C-720NdQ.js` holds `src/components/shell-context.ts`; `useRouterState-D9RhJL_n.js` holds `node_modules/@tanstack/react-router/dist/esm/useRouterState.js`; on the base build both modules sit inside the entry chunk `index`.
  - Base build of `baafe15b3` (a scratch copy, same `package.json`) against the patched build, 64 pages of the base: every existing page grows by 0.7 to 0.9 KiB, `/account` by 3.2 KiB; new: `/account_/notifications` 219.1 KiB (ceiling 220) and `/admin/safety_/notices` 231.5 KiB (ceiling 233). `/offline` (+755 B): `index` +293, `shared-shell` +71, `page-shell` +1, new chunks `shell-context` +211 and `useRouterState` +179. `/account` (+3303 B = 3.226 KiB): the same, plus `account` +179, new chunks `notice-list` +891 and `notices-service` +1450, `page-guide` +29, `guide-spec` −3, `client` −1, and +1 B each on `content-grid`, `page-header`, `seller-review`. `/admin/safety_/log` (+848 B): `index` +293, `shared-shell` +71, `shell-context` +211, `useRouterState` +179, `safety-tabs` +17, `sections` +27, `admin` +49, and small moves of the rest. No growth is unexplained.
- Browser runs by id against ethio-staging through `bun run e2e:local` (the three E2E values tested by name only), retries 0, 2 workers, each alone with its output kept: FCR-94 RED (Finding B); FCR-95 passed on `mobile-360` (desktop skipped; see Finding A for what that pass proves); AG-1 part 2 of 5: 2 passed (both projects); OLS-6 part 3 of 9: 1 passed on `mobile-360`, desktop skipped by the spec's own `test.skip`; A-7: 2 passed (both projects). `[ssr-error]` was not counted by path (limit).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-notices.md --at baafe15b3`: `[check-go] no finding`.

## Departures so far (for the report)

1. The package holds no `cursor-stage2-notices-files.sha256` (only `expected.txt`, for the brief and the patch). The per-file check was done against the new blob hash on each of the patch's 37 `index` lines instead (37 of 37 equal).
2. Roadmap line 3 follows the form of b9's and b10's lines: "Previous: " is followed by the whole earlier line, "The brief in force: " included.
3. The brief says to mark the pull request ready before the one push; no draft exists (no earlier stop), so this stop's push opens it as a draft and the finished tree will be marked ready and pushed once, after the rulings.

## What I touched that is not in the commits

`e2e/helpers/failure-crawl.ts` was instrumented for diagnostics and restored from `HEAD` (`git diff` empty); one scratch unit test was created and deleted. Scratch copies under `/tmp/ethio-scratch/` (the base tree and its build, the closure probe, the logs) are the operator's to remove.

## What I need

A numbered ruling answering A (a, b or c) and B (a or b), and whether Finding C is a follow-up or to be fixed here. With "A(a), B(a)" and the reason text and `until` for B, I make exactly: the three edits of A(a) in `notices-service.ts` :49 and :135, `notice-fixture.ts`, NSV-2 and the manifest row; the two allowlist lines; then re-run FCR-94, FCR-95, the touched unit tests and the laws, the gate, the self-review, `gh pr ready`, one push and CI.
