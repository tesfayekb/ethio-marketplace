# Part B plan: Exceptions, Decision log, review decision placement, menu side panel (INC-1506)

Branch lovable/next (sandbox edit/ast-J5BANIGO), head 1886faf636117f36f146824a7d9b273b5114f0ee. Nothing has changed. CI: no new run has been read this turn. The supervisor recorded run 47581948103 at 1886faf63 as success.

## Limits to know first
- B4: the cause has NOT been confirmed. Plan mode lets me write no test file, so I have not run the reproduction yet. Turn 1 writes the test first and shows it failing on the base.
- First downloads: NOT measured. A build in plan mode would write build output. The table below is owed as the first step of turn 1, measured on a clean base build.
- I took the citations from three read-only source traces. I ran no command against a database.

## Premises
- Four doors are on the manifest at lines 31, 32, 124 and 126. They are in door-permissions.generated.ts (27, 28, 119, 121), door-codes.generated.ts (85, 102, 396, 398) and types.ts (4989, 4993, 5883, 5888). Today only e2e/screening-pipeline.spec.ts calls them. No file under src/ calls them.
- A DEC-396 allowance line names the doors in scripts/doors/check-doors-allowlist.txt at 100–108 (unreached codes) and 138–145 (chain-asks-further). Those lines are about refusal codes and chains, not about the doors being uncalled. I found no line that says "called by no screen" (Q1). public-surface-allowlist 263–271 and acceptance-doors-allowlist 18–19 are grants and stay.
- An appeal row carries no title. The link reads "Open ad" (a new key) with no id text. The parser reads only the fields it names, so a `title` that arrives later is ignored, and no census objects. Drawing it later is a one-line parser and cell change.
- B3, where a held or refused ad can be met:
  - Screening page. Its row (`ScreeningRow`, use-screening.ts:61–94) has NO status field, and its queue is `admin_screening_queue`. readScreeningRow (220–222) returns null for an ad that is no longer in the queue. So a row can meet held/refused only when its state changes after the read. The `illegalTransition` answer is the only signal (Q2).
  - Edit page. It does have the status: admin_listing_detail → use-admin-listing.ts:122 → use-edit-draft.ts:318 `setStatus`. The review controls in step-review.tsx:912–933 do not consult it. Gating goes in the route (admin.listings_.$listingId_.edit.tsx:85) through `onDecide`. step-review.tsx is outside scope (src/features/posting/), so the "decided on Exceptions" line has to be drawn by the route above the wizard (Q3).
- DataTable pages without a total through its `keyset` prop (data-table.tsx:248–265, 708–746). `hasNext` comes from `more` and needs no extension. The Exceptions lists also use keyset (Older/Newer), with the `total` shown as a caption.
- Dates: parseDay/isoDay/todayIso (src/components/shell/date-day.ts:7–25), the local calendar day, and DateCalendar (date-calendar.tsx). A moment is drawn through src/lib/format.ts:87–108 with formatLocale. No helper gives the next day's start. I propose `nextDayStart(iso)` inside date-day.ts, beside parseDay (Q4: date-day.ts is in src/components/shell/, which this part's scope covers only for B4). The "date-calendar stays off public pages" rule holds, because these are admin pages.
- Box name: summaryLabel(field, t) (src/features/posting/field-refusals.ts:156–165) gives the posting form's label, with the raw key as fallback. It is the one existing reader and is used as is.

## B1 Exceptions — /admin/safety/exceptions
- Section `safetyExceptions` in sections.ts, door `admin_screening_exceptions`, group services, placed after `safety`. Section `safetyLog` (`/admin/safety/log`, door `admin_screening_log`) comes next, then Dials, Policy and Stop. sectionAt is longest-match (admin-nav-layer.ts:81–90), so `/admin/safety/exceptions` never resolves to Overview. isCurrentAt (menu-current.ts:11–16) is descendant-based. Rail item current-ness is decided by sectionAt, so exactly one item is current on each page. The test goes in sections.test.ts.
- SafetyTabs (safety-tabs.tsx:7–32) gains both pages, each filtered by its own door.
- Two DataTables, one per kind, each with its own query key `[...SAFETY_KEY,"exceptions",kind,offset]` and keyset pager. They use the door's default limit, so no p_limit is sent. The total shows as a caption beside the heading. An empty list says so beside its heading.
- Held row: title, market (catalogText/entityName as on Policy), held since, "Held as severe" or "Held for review", and codes. Appeal row: "First appeal" or "Second appeal", market, asked since, the sentence as plain text, and codes.
- Codes come from a new `CodeList` piece in admin-safety. It shows the policy name with the raw code (the same lookup as policy-page.tsx:198–223), the box through summaryLabel, and the evidence as plain text. It is shared by Exceptions and the log.
- Links: the ad link shows only when mayCall admin_listing_detail. The log link always shows (same screening:view door).
- Decisions: Release and Refuse (admin_decide_exception), Uphold and Overturn (admin_decide_appeal). Each is gated by useMayCall and opens SafetyConfirm with the body sentence of B1 and a reason (REASON_MAX 500). The step-up follows the dials-page pattern (136–159): `stepUpAbortKey` returns null for a cancelled step-up (silent, row kept) and a key for an unavailable factor (hint), anything else is a refusal. On ok: refreshAfterWrite on the exceptions keys and SAFETY_OVERVIEW_KEY, plus one done line.
- Refusals join SAFETY_REFUSALS: notHeld and staleAppeal (each rereads its list), appealNotForPerson, ownListing, listingNotFound, illegalTransition, reasonMissing/reasonTooLong (existing), and the gate codes (existing). Codes check-doors lists as unreached (autoOff, noVerdict, personOnly, unknownDial) are declared unreachable with the allowlist's reason, unless Q1 rules otherwise.

## B2 Decision log — /admin/safety/log
- validateSearch takes: `ad` (uuid via src/lib/uuid.ts), `decision` ∈ {pass, reduce, refuse, hold}, `from`/`to` (YYYY-MM-DD via parseDay) and `offset` (an integer ≥ 0). Any other value is dropped. The pattern follows admin.users.tsx:27–30.
- The end is sent as nextDayStart(to). If from > to, the form refuses before any call. The door's badValue is still worded.
- The pager is keyset Newer/Older from `more`. With `ad` set, a caption says the verdicts are listed in the order they were made.
- Each row: time; the ad with its two links; pass and decision in words, with "No decision" when absent; codes; language or "No language"; blocked yes/no; rules version; model; job_outcome as Applied, Shadow or Neither.
- Risk: the parser keeps `risk` only when the key is present (`"risk" in row`). The column is defined only when at least one row on the page brings it, so a viewer without screening:dials gets no column.

## B3
- Screening page: the illegalTransition refusal uses new words ("no longer in review"), and the queue is reread (it already is, at 675–677). For a move from held/rejected it names Exceptions, with a link when mayCall admin_screening_exceptions. The state the move came from is unknown in the queue row (see Q2).
- Edit page: onDecide is set only when draft status is in review. For held/rejected, the route draws a "Decided on Exceptions" line with the link.
- DECISION_REFUSALS keeps STATE_REFUSAL_WORDS for the listings move. Screening gets its own word for illegalTransition, so admin.listings.move.error.illegal keeps its other readers (move-reasons.ts).

## B4
- Facts read: submenu-signal.ts:28–38 holds one `handler`. `take` overwrites it with no owner check. submenu-impl.tsx:568 `return () => take(null)` clears the slot even when another layer holds it. useIntent:117 keeps the open key with no check that the opener is still connected.
- What the trace could not show: which unmount follows the first page open. Candidate: MenuNav (app-rail.tsx:762–778) swaps the placeholder PanelMenuNav for AdminMenuNav when adminNav arrives. The new layer takes the slot, then the old layer's cleanup releases it (the effect order on swap makes the new effect run before the old cleanup, in the same commit). That matches reading 1.
- Turn 1 test (app-rail-states.test.tsx): render the admin rail with the nav layer arriving late, navigate, hover a group, and expect the panel to open. It must fail on the base.
- Proposed fix, at the mechanism: `take` returns a release that clears only when the slot still holds its own handler. The useIntent reset when the opener disconnects is added only if the test shows reading 2.

## Lists a new section joins (from the searches)
- e2e/admin-shell.spec.ts:216: the moderator's pinned list `["listings","safety","safetyDials","safetyPolicy","audit"]`. Whether a moderator holds screening:view gives the two new ids (Cursor's file? It is not in scope: Q5).
- e2e/admin-guides.spec.ts:56–67: OWN_FRAMES and the frame `admin-section-<id>`. The new pages use `admin-section-safetyExceptions` and `admin-section-safetyLog`, so no OWN_FRAMES line is needed. Whether admin-guides' tableless list gains them: no, they have tables.
- e2e/helpers/crawl-pages.ts:139–142: FCR-87 and FCR-88 are owed in the supervisor's text.
- rail-items.ts:75 needs icon map entries for safetyExceptions and safetyLog (ShieldAlert and ScrollText, with installed lucide exports checked in turn 1). rail-items.test.ts.
- en-base/am-base: `admin.section.<id>.title/body` (base layer, as safetyDials).
- scripts/route-budgets.mjs: two new ceiling lines, by the supervisor's text.
- user-facing-manifest rows, by the supervisor's text.

## Test IDs
The new browser IDs ASF-6–ASF-12 are free: the highest hit is ASF-5. Grep proof is pasted in turn 1.

## Browser paths and helpers
- ASF-6: Exceptions and Log from the menu at 360/768/1280 against the real doors, with a viewer that cannot decide. Helpers: scratchStaffer, scratchMarket.
- ASF-7: both addresses refused without screening:view. Helper: scratchStaffer.
- ASF-8: release one held scratch ad and refuse another, with step-up and the log read. Helpers: homeIn/pipelineMove, plantVerdict. A helper that puts a scratch ad into held may be missing (Q6, Cursor's).
- ASF-9: overturn one appeal and uphold one. Helpers: plantRefusals, appealsOf. An appeal planted for person decision is MISSING, so this test waits on Cursor.
- ASF-10: the log without screening:dials shows no risk. Helper: plantVerdict.
- ASF-11: B4 hover at 1280. No helper is needed.

## First downloads
Not measured; owed in turn 1 from a clean base build: /admin/safety, /dials, /policy, /safety-stop, /admin/screening and the edit page. Shared chunks: safety-service, safety-confirm, safety-tabs, DataTable and DateCalendar (log only).

## Turns
1. B4: base measurement, failing test, fix, guard.
2. Service additions with tests, then the sections entries, icons, base strings and tabs.
3. Exceptions page with its state tests.
4. Decision log page with its state tests.
5. B3 on both places, with tests.
6. Amharic paste and manifest rows.
7. Browser runs.
Each turn: write-back, then touched tests, scripts vitest, typecheck, lint and format.

## Questions
1. Is there a DEC-396 "called by no screen" line I missed? If not, do the check-doors-allowlist codes stay as declared unreachable?
2. The Screening queue row has no state. Should the refusal name Exceptions generically, or should Cursor add a status to admin_screening_queue?
3. The edit page's "decided on Exceptions" line is drawn by the route above the wizard, with step-review.tsx untouched. Accept?
4. Should the `nextDayStart` helper go in src/components/shell/date-day.ts (outside the scope list)?
5. Does e2e/admin-shell.spec.ts:216 gain the two ids (a mechanical consequence), or does it stay unchanged?
6. Held-ad and person-appeal planting helpers: are they Cursor's to add?

## New English strings (admin layer unless noted)
- admin.section.safetyExceptions.title "Exceptions" / .body "Ads held for a person and appeals a person decides." (base)
- admin.section.safetyLog.title "Decision log" / .body "Every screening verdict in the order it was made." (base)
- admin.safety.tabs.exceptions "Exceptions"; admin.safety.tabs.log "Decision log"
- admin.safety.exceptions.held.title "Held for a person"; .appeals.title "Appeals"
- admin.safety.exceptions.total "{count} waiting"; .empty "Nothing waiting"
- .held.severe "Held as severe"; .held.review "Held for review"
- .appeal.level1 "First appeal"; .appeal.level2 "Second appeal"
- .openAd "Open ad"; .openLog "Decision log"
- actions: .release "Release"; .refuse "Refuse"; .uphold "Uphold refusal"; .overturn "Overturn"
- confirm bodies: .release.body "The ad goes live."; .refuse.body "The ad is refused."; .uphold.body "The refusal stands."; .overturn.body "The refusal is lifted and the ad goes live."
- done lines: .done.released "Ad released."; .done.refused "Ad refused."; .done.upheld "Refusal upheld."; .done.overturned "Refusal overturned."
- refusals: .error.notHeld "This ad was decided elsewhere. The list is updated."; .error.staleAppeal "This appeal was settled or its ad changed. The list is updated."; .error.appealNotForPerson "This appeal is no longer for a person to decide."; .error.ownListing "This is your own ad. Another decider decides it."; .error.listingNotFound "This ad no longer exists."; .error.illegal "This ad can no longer be moved this way. The list is updated."
- log: admin.safety.log.filter.ad "Ad"; .filter.decision "Decision"; .filter.all "Every decision"; .filter.from "From"; .filter.to "To"; .filter.rangeBad "The end comes before the start."; .oneAd "This ad's verdicts, first to last."; .empty "No verdicts"; .pass.{rules,first,second,appeal,person}; .decision.{pass,reduce,refuse,hold}; .decision.none "No decision"; .language.none "No language"; .blocked "Blocked"; .notBlocked "Not blocked"; .outcome.applied "Applied"; .outcome.shadow "Shadow"; .outcome.none "Neither"; columns .col.{at,ad,pass,decision,codes,language,blocked,rules,model,outcome,risk}
- B3: admin.screening.decidedOnExceptions "This ad is decided on Exceptions."; admin.screening.openExceptions "Open Exceptions"; admin.screening.error.notInReview "This ad is no longer in review. The queue is updated."

## K2
- Decision drawn on an ad's state: screening-page.tsx:506–517, 794–825, 974–999; step-review.tsx:912–933 (via edit route :123); admin-listings move dialog (move-reasons.ts:60,69).
- Verdict evidence and seller appeal: none in the screens today, apart from the overview tile (overview-page.tsx:130–131).
- Module slots several mounted instances share: submenu-signal.ts:28 handler (this fix); menu-level.ts:13 `current` (writers in app-rail.tsx:507, 589, 651); dialog-opener.ts:22 `pressed`; notice-outlets.ts:24 `top` (already safe in how it is collected).

## docs/features/screening-pipeline.md
Not read for untrue lines. Turn 2 reads it and names any line.
