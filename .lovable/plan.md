# Lane LC8 — plan (base lovable/next 557e97099)

Branch lovable/next. Read at 557e97099: STOP_PRESS (e2e-helpers.test.ts:274) and its test CF-HELPERS-19 (line 1823); ASF-5 (admin-services.spec.ts:1513); the allowance line; CLIENT_LIST, clientEvents and clientListErrors (notice-events.ts:17, 97, 105); scripts/notices/events.txt (8 events); WORDED_EVENTS (notice-words.ts:133); migration-reader.ts and migration-guards.ts exports; every literal insert and update of ai_features.

## Item 1 — INC-1595, a press through the screen

Files: `scripts/conformance/e2e-helpers.test.ts` and `e2e/admin-services.spec.ts` (ASF-5's skip only).

- `stopPressFindings`: one pattern becomes three. A press is any of these:
  - `.rpc("admin_stop_screening"` (what it matches today);
  - a `getByTestId("safety-stop-confirm-go")` followed by `.click(`;
  - a quoted `/rpc/admin_stop_screening` inside a `waitForResponse(`.
- The file pre-filter still checks for `admin_stop_screening`. The click check also looks for `safety-stop-confirm-go`.
- The other parts stay: the comment strip (`codeOf`), the serial and one-layout checks, and the finding's text and key. The doc comment and the CF-HELPERS-19 block at line 97 gain one clause that names both screen forms.
- CF-HELPERS-19 keeps every planted line it has and every verdict. It gains four planted tests:
  - (a) a `@global-state` test that clicks `safety-stop-confirm-go` with no `projectLayoutOf` skip: refused;
  - (b) a test that waits for `/rpc/admin_stop_screening` with no skip: refused;
  - (c) test (a) with `test.skip(projectLayoutOf(testInfo) !== "desktop", …)`: passes;
  - (d) a test that only reads `safety-stop-open-confirm` and never confirms: passes, because it is no press.
- The live sweep over e2e/ finds one screen press, ASF-5. A search at the base finds no other spec with `safety-stop-confirm-go` or `/rpc/admin_stop_screening`.
- ASF-5: after its annotation, two lines in the form `screening-pipeline.spec.ts:717` uses:
  - `test.skip(projectLayoutOf(testInfo) !== "desktop", "the stop closes every market's switch: it runs once, in the desktop layout");`
  - `projectLayoutOf` is added to the file's import from `./helpers/layout`, if it is not already imported. This is the one import line this needs.

## Item 2 — INC-1596, the five AI features ship off

Files: new `scripts/conformance/ai-features-shipped-off.ts` and its test `scripts/conformance/ai-features-shipped-off.test.ts`, census CF-AIOFF-1/2.

- Where the five features are first inserted, all with `enabled` false and `off_reason` 'staff':
  - `screening_first` and `screening_second`: 20261206150443 (lines 50–51);
  - `screening_test_first` and `screening_test_second`: 20261210064500 (lines 342–343);
  - `ad_translation`: 20261211062100 (line 77).
- The reader: `readMigrationBytes` (migration-guards.ts:137) for the bytes, and `sqlCodeOf` and `doBlocksOf` (migration-reader.ts:52, 113) to strip comments and find proof blocks.
  - The tree's file list, `migrationFiles`, is not exported. The census lists `supabase/migrations/*.sql` itself in name order and reads only that folder, never `supabase/lane-seed/`.
- Rule (CF-AIOFF-1), on every migration:
  - an `INSERT INTO public.ai_features` row with one of the five literals, whose `enabled` value is `true`, is refused;
  - an `UPDATE public.ai_features SET … enabled = true … WHERE` that names one of the five literals (`=` or `IN (…)`) is refused;
  - an upsert's `DO UPDATE SET enabled = true` is refused the same way.
- The finding gives the file, the line and the feature.
- CF-AIOFF-2 plants five texts:
  - refused: an insert with `('ad_translation', …, true, …)`;
  - refused: `UPDATE public.ai_features SET enabled = true WHERE feature IN ('screening_first','x')`;
  - passes: a commented line;
  - passes: an update that sets `enabled = false`;
  - passes: an update with a variable feature (`WHERE feature = v_f`).
- CONFLICT C1, proofs: two proof lines at the base turn a feature on by literal inside a rolled-back DO block, marked `-- e2e-mig- … parked inside this rolled-back block (DEC-350)`. These are 20261210064800 lines 872 and 877 (`screening_test_first` and `screening_test_second`).
  - Proposed: a statement inside a DO block (`doBlocksOf`) whose preceding line carries that `e2e-mig-` park mark is a proof and passes. An unmarked one, inside or outside a block, is refused.
  - A planted marked proof line passes, and the same line without its mark is refused.
  - Your ruling needed. The alternative is to exempt every DO block, which is weaker.

## Item 3 — the notice screens draw from one list (CF-NTC-4)

Files: new `src/lib/notice-events.ts`, `src/features/notices/notice-words.ts` and `scripts/conformance/notice-events-allowlist.txt` (the line removed).

- The form of `src/lib/notice-events.ts`, in the order of events.txt:
  ```text
  /** The notice events, one per row of scripts/notices/events.txt (CF-NTC-4 holds the two equal). */
  export const NOTICE_EVENTS = [
    "appeal.result",
    "listing.held",
    "listing.needs_edits",
    "listing.person_decision",
    "listing.refused",
    "staff.item_failed",
    "staff.setting_changed",
    "staff.severe_hold",
  ] as const;
  export type NoticeEvent = (typeof NOTICE_EVENTS)[number];
  ```
  - `clientEvents` counts every quoted dotted word, so the file holds no other one (the comment's path is not quoted).
- `notice-words.ts:133`: `export const WORDED_EVENTS: readonly NoticeEvent[] = [...NOTICE_EVENTS];`.
  - The keys of `PLAIN` and `STAFF_ITEM` take the type `NoticeEvent`, so words for an unknown event do not compile. A test then proves every listed event has its own words.
- Every reader of `WORDED_EVENTS` (by `git grep -n "WORDED_EVENTS" -- src`) is unchanged:
  - `notice-fixture.ts:2, 19, 35, 48` (it filters by audience and setting);
  - `notice-words.census.test.ts:8, 74`, whose exact literal list stays as the check against drift;
  - `notice-words.test.ts:6, 117` (every event has a line).
- New test in `notice-words.test.ts`, "NWD-x every listed event has its own words, none falls to the general notice":
  - each event's `noticeLine` key is not `GENERAL_NOTICE`, except where events.txt marks that the general line is its words. No event does at the base.
- Allowance line removed. The allowlist then holds only its two comment lines. CF-NTC-4 passes because the list exists and equals events.txt.
- Deletions: none (a line removed, not a file), so `intentional-deletions.txt` is untouched.

## Conflicts with my Knowledge

- C1 above (the proof exemption).
- C2: the census lists the migrations itself, because `migrationFiles` is private and `migration-reader.ts` is outside scope. Or the ruling names that file so I can export it.
- C3: `src/features/notices/notice-words.ts` is not among the brief's named scripts, but item 3 names it. I read it as in scope.
- C4: item 3 under J1 adds no control, so no manifest row.
- C5: the two new census files under scripts/conformance/ need their `wired.test.ts` caller line, if the kit requires one for a new census. If so, `wired.test.ts` must be named.

## Checks (in the build turn)

- `bunx vitest run scripts/conformance/e2e-helpers.test.ts scripts/conformance/ai-features-shipped-off.test.ts scripts/conformance/notice-events.test.ts scripts/conformance/wired.test.ts`
- `bunx vitest related --run` on the changed sources
- `bunx vitest run src/features/notices`
- the tree's censuses
- the branch guard, run on a local diff shaped like CI's
- prettier and eslint on the changed files
- no browser test: CI runs ASF-5 in desktop-1280 and sees it skipped in mobile-360

## Turns (estimate)

One build turn, plus one if CI or your gate asks for a fix.
