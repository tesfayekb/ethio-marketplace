# Lane LW, part 1 — the AI and safety tab row, and "Start here" on the Overview

Branch lovable/next, base 35b99753c (read at that commit; the sandbox reports edit/<id>, never a stop).

## Item 1 — INC-1603, the tab row (`src/features/admin-safety/safety-tabs.tsx`)

- The list becomes one line that scrolls sideways: `flex min-w-0 flex-nowrap gap-2 overflow-x-auto scrollbar-none` (each `li` `shrink-0`, each link `whitespace-nowrap`), inside a `relative` wrapper.
- The ends are shown by the shared `StripArrows` (`src/components/ui/strip-arrows.tsx`, the mechanism `mobile-step-strip.tsx` already uses), test id prefix `safety-tabs-strip` (gives `safety-tabs-strip-back` / `safety-tabs-strip-more`, both free across src, e2e and scripts). Its two names reuse existing keys if a census finds them (question Q1).
- On load the open link is brought into view by scrolling the strip itself (`strip.scrollLeft`, from the link's `offsetLeft`), never `scrollIntoView`, so the page does not move (StripArrows' own rule). Runs once per `active`.
- Touch targets: links keep `min-h-11` (44 px). The open link's look: `BAND_SEGMENT_CURRENT` from `src/components/shell/band-row.ts:42` added through `cn`, replacing `bg-sidebar-accent text-primary`; no copy of the style. Idle stays as today. `aria-current="page"` kept.
- Test ids kept unchanged: `safety-tabs`, `safety-tab-<id>` (all eleven). The nav's `aria-label` unchanged.

Tests (`src/features/admin-safety/safety-tabs.test.tsx`, new; the existing census `safety-tabs.census.test.ts` unchanged):
- STB-1 the list is one row that scrolls (`flex-nowrap`, `overflow-x-auto`) and every link is at least `min-h-11`.
- STB-2 the open link has `aria-current="page"` and the classes of `BAND_SEGMENT_CURRENT`; the others have neither.
- STB-3 on load the strip's `scrollLeft` reaches the open link (jsdom: measured offsets stubbed), and `scrollIntoView` is never called.
- STB-4 every test id `safety-tab-<id>` that the admin may call is drawn, by role `link` and name, in EN and AM.
- Widths checked in the browser at 360, 768, 1024 and 1280 px (one line, open link visible).

## Item 2 — INC-1604, "Start here" and the waiting tile (`src/features/admin-safety/overview-page.tsx`)

New component file `src/features/admin-safety/start-here.tsx` (one component a file, B4); the page draws it first inside `OverviewBody`.

States, all from reads that exist:
1. Languages proven — `useScreeningTests(mayCall({door: "admin_screening_tests"}))` (`safety-service.ts:1032`, door `admin_screening_tests`, the same query key `SAFETY_TESTS_KEY` the Models and languages page uses, so one cache), grouped by `languageRowsOf` (line 1101). Done when there is at least one language row and every row's `test?.proven === true`. Link `/admin/safety/languages`.
2. Pass marks sealed — `overview.passMarksSet`. Link `/admin/safety/dials` (door `admin_screening_dials`).
3. A market on — `overview.markets.some((m) => m.on)`. Link `/admin/safety-stop` (door `admin_stop_screening`).
- Each link is drawn only when `useMayCall` allows its door; otherwise the step's words alone.
- Step 1 while its read loads: "Checking…" state; on a failed read: the step says it could not be checked (existing `NAV_ALERT_FAILED_LABEL`, "Could not be checked") and its link stays — never "not done" (F4). If the admin may not call `admin_screening_tests`, step 1 is not known: it draws "Could not be checked" without a link (question Q2).
- All three done: one line "Screening is set up" with a disclosure button "Show steps" (`aria-expanded`), through the existing `Collapsible` (`src/components/ui/collapsible.tsx`); open shows the three steps.
- Layout: an ordered list (`ol`) in a `CARD_SURFACE` card; each step: number, words, state word, link (`min-h-11`).

The waiting-jobs section (`WaitingCards`): when no market is on (`markets.every(!on)`) and any job waits, a line under its header says the ads wait for a person, with a link to `/admin/screening` named "Screening queue", drawn only when `mayCall({door: "admin_screening_queue"})`; otherwise the sentence alone. With a market on, the line is not drawn. Needs `markets` passed in (prop).

No new door call or argument (E2): only `useScreeningTests` / `fetchScreeningTests` (existing), the overview read, and `useMayCall`.

New test ids (free across src, e2e and scripts — `rg "safety-overview-start|safety-tabs-strip"` finds none):
- `safety-overview-start` (the card), `safety-overview-start-<step>` with step `languages | pass-marks | market` (each with `data-done="1|0"`), `safety-overview-start-<step>-link`, `safety-overview-start-done` (folded line), `safety-overview-start-toggle`, `safety-overview-waiting-person`, `safety-overview-queue-link`.

Existing Overview test ids kept unchanged: `admin-section-safety`, `safety-header`, `safety-overview-loading`, `safety-overview-error`, `safety-overview-switch-site`, `safety-overview-pass-marks`, `safety-overview-held`, `safety-overview-appeals`, `safety-overview-decided-1d`, `safety-overview-decided-7d`, `safety-overview-decision-<d>`, `safety-overview-share`, `safety-overview-blocked`, `safety-overview-spend`, `safety-overview-ai-link`, `safety-overview-markets`, `safety-overview-market-<c>`, `safety-overview-waiting`, `safety-overview-waiting-header`, `safety-overview-waiting-empty`, `safety-overview-waiting-stage-<s>`, `safety-overview-waiting-<s>-<b>`, `safety-overview-failed*`.

Tests (`src/features/admin-safety/start-here.test.tsx` new; `overview-page-states.test.tsx` extended), by role and name, EN and AM:
- SH-1 each step not done: its words, "Not done", its link by name.
- SH-2 each step done: "Done".
- SH-3 step 1 needs every language proven: one proven and one not proven gives not done; no rows gives not done.
- SH-4 all done: only "Screening is set up" and "Show steps"; pressing it shows the three steps.
- SH-5 an admin who may not call a step's door sees the words without a link (per step).
- SH-6 step 1 loading and failed read: "Checking…" / "Could not be checked", never "Not done".
- SAF-O10 waiting tile with no market on: the sentence and the "Screening queue" link; with a market on: neither; without the queue door: the sentence, no link.

`uf:` rows (supervisor supplies the text): the Start here list and its three steps; the folded line and its Show steps control; the waiting line's Screening queue link; the tab row's sideways strip and its two arrows.

## New English strings (`src/i18n/locales/en-admin.ts`; Amharic from the supervisor)

- `admin.safety.start.title` — "Start here"
- `admin.safety.start.languages` — "Seal, run and prove each language's test set"
- `admin.safety.start.languagesLink` — "Models and languages"
- `admin.safety.start.passMarks` — "Seal the pass marks"
- `admin.safety.start.passMarksLink` — "Dials"
- `admin.safety.start.market` — "Turn on a market"
- `admin.safety.start.marketLink` — "Emergency stop"
- `admin.safety.start.done` — "Done"
- `admin.safety.start.notDone` — "Not done"
- `admin.safety.start.checking` — "Checking…"
- `admin.safety.start.allDone` — "Screening is set up"
- `admin.safety.start.show` — "Show steps"
- `admin.safety.start.hide` — "Hide steps"
- `admin.safety.overview.waitingPerson` — "No market has automatic decisions on, so these ads wait for a person in the Screening queue."
- `admin.safety.overview.queueLink` — "Screening queue"
- `admin.safety.tabs.back` — "Earlier pages" / `admin.safety.tabs.more` — "More pages" (only if Q1 finds no existing pair)

The link words "Models and languages", "Dials", "Emergency stop" may instead reuse the tab keys `admin.safety.tabs.languages|dials|stop` (Q3) — then three keys fewer.

## Files

- `src/features/admin-safety/safety-tabs.tsx`, `safety-tabs.test.tsx` (new)
- `src/features/admin-safety/start-here.tsx` (new), `start-here.test.tsx` (new)
- `src/features/admin-safety/overview-page.tsx`, `overview-page-states.test.tsx`
- `src/i18n/locales/en-admin.ts`, `am-admin.ts` (Amharic pasted byte for byte)
- `scripts/conformance/user-facing-manifest.txt` (rows given by the supervisor)
- `docs/features/<admin-safety doc>.md` (H1, if the supervisor names it)
- The i18n usage maps regenerated by the build, never committed.

## Questions and conflicts

- Q1 StripArrows needs two names; reuse an existing back/more key pair if one exists, or the two new keys above.
- Q2 Step 1 for an admin who may not call `admin_screening_tests`: "Could not be checked" without a link (proposed), or the step hidden.
- Q3 Link words: reuse the tab keys (proposed) or new keys.
- C1 "every language proven": done needs at least one language row; an empty test-set list is not done.
- C2 First paint: the Overview is an admin page, not public; `start-here.tsx` and StripArrows ride in the admin chunk. Growth to be measured after the build; any ceiling line is the supervisor's.
- C3 The browser spec `e2e/admin-services.spec.ts` (`safety-tabs` at :1540, 15 `safety-overview-` reads) is not edited; no id changes.

## Estimate

One build turn after the ruling and the Amharic; a second only if a census asks for a line outside scope.
