# Admin › Screening

Bundle 10 E3a (D109). Path `/admin/screening`. Since bundle 11 turn L2 the queue sits under the **Listings** group in the side menu, beside All listings (docs/features/admin-listings.md); its address and permission are unchanged.

## What the page shows

The ads whose status is `screening`, oldest first (the order they were sent: `updated_at`, then id), 25 per page, with a title search that runs in the query. The queue is read through its own staff door `admin_screening_queue(p_search, p_country, p_tier, p_seller, p_limit, p_offset)` (`listings:review`, the caller's country reach; DEC-422, ACT-022): it answers `{ total, rows }`, each row the ad's columns flat (the category's and the place's names, the place's country, the seller's public name and business name, and the e-mail only for `profiles:view` holders), at most 100 a page. `p_country` is a list read by the one list rule (DEC-420, DEC-423); the seller filter matches the public name, the business name and, for `profiles:view` holders, the e-mail. The reader (`use-screening.ts`) reads the answer by a shape guard; a refusal or an answer out of shape is a typed `ReaderError` (SF-12, SF-13), on every reader of the file; the row carries the seller's names and e-mail as the door gave them (SF-10). Columns: title, category, place, sent. Each row has Preview as buyer (the posting wizard's buyer preview, built from the row and its photos), Approve and Reject. A failed read shows an error with Retry, never an empty table.

## Who may use it

`listings:review` opens the section (DEC-163) and renders Approve and Reject. The queue's own read is the door `admin_screening_queue` (`listings:review`); its photos are read through `admin_listing_photos` and the photo-links route's staff rows through `admin_photo_link_rows` (`listings:view`, the ad in the caller's countries; cursor-bundle-4, INC-1242), so a role given review should hold view too. No role holds `listings:review` or `listings:enforce` today; a super admin passes `has_permission`. Granting them is the operator's choice in Admin › Roles.

## What Approve and Reject do

Each asks for confirmation, then for a fresh second factor through the step-up gate, then calls `transition_listing` as the signed-in reviewer. Approve moves the ad to `active` (published now; the feed triggers index it at once); Reject moves it to `rejected`. The outcome is an inline status line (no toast host is mounted in this app).

## The door's step-up rule

`transition_listing` requires a recent second-factor step-up (`require_step_up_if_needed`) for a reviewer's decision (to active, reduced, rejected or held) and for an enforcer's removal. The seller's own paths and the service's are unchanged.

## Not yet (stage 2)

Reasons for a rejection shown to the seller, and the exceptions page this section becomes part of.

## The preview's facts and "Show number" (bundle 11, turn A1; D120, D128)

Two doors, both for an ad waiting for review (status `screening`; any other ad answers "listing not found"), both refusing a person who does not hold `listings:review` ("permission denied") and a call with no session ("not signed in"):

- `admin_screening_facts(p_listing_id)` — what "Preview as buyer" needs and the reviewer may read: the ad's country (its place's market, else the listing's home country), which contact methods the seller chose to show (`phone`, `phone2`, `telegram`, `whatsapp`: true or false — never a value), and the seller's public name (the public name, and the business name when the seller posts as a business). No legal name, e-mail or number leaves it.
- `admin_reveal_listing_contact(p_listing_id, p_channel)` — "Show number": a fresh second factor (`require_step_up_if_needed('listings','review')`), the dial `review_reveal` (60 an hour per reviewer; `{ok:false, reason:"rateLimited"}`), a channel of `phone`, `phone2` or `whatsapp` ("unknown channel" otherwise) that the seller chose to show (`{ok:false, reason:"notShown"}` otherwise). It returns `{ok:true, channel, value}` and writes one `audit_log` row: action `listing.contact_revealed`, the listing, `meta = {channel}` — never the number. The row is read in Admin › Audit by holders of audit access; it is an internal moderation record and nothing shows it to the seller (D128).

Migration: bundle 11 turn A1 (the dial and the two doors; proofs D1–D4). Tests: SC-7 (the facts, never a value), SC-8 (a non-reviewer reads nothing and reveals nothing; no row is written), SC-9 (a reveal returns the number and writes one row with the channel alone; a hidden channel and Telegram are refused and write nothing), SC-10 (an ad not waiting for review answers neither door). The screen uses them in turn A2.

## The page on the agreed blocks (bundle 11, turn A2; D118, D128)

This section is the later word on "What the page shows" above.

- **The toolbar** (`TableToolbar`): the title search; Filters with one filter, the ad's market (`home_country_code`, the open markets by name, "All" by default), shown as a chip with "Clear all"; Columns (title locked; category, place and sent may be hidden, remembered in this browser).
- **Tick-boxes** (D128 — a bulk action exists here): ticking ads shows the selection bar with Approve and Reject; one confirmation counts them (`admin.screening.confirmApproveMany` / `confirmRejectMany`), one step-up covers the set, and `transition_listing` judges each ad in turn. Changing the page, the search, the filter or the page size clears the ticks.
- **The row's actions** (`RowActions`): the three-dots menu holds Preview as buyer, Approve and Reject (danger) — a queued ad has no Edit or Delete.
- **The footer**: the range, rows per page (25, 50, 100) and the page numbers.
- **Preview as buyer** now reads, besides the row and its photos: the questions and their options (`get_posting_schema`, the options route — as the posting form reads them), and `admin_screening_facts` — the ad's country (to name its place), the contact methods the seller shows and the seller's public name (the business name first when the seller posts as a business). Phone, second phone and WhatsApp carry "Show number" (`admin.screening.showNumber`); a press calls `admin_reveal_listing_contact` through the step-up gate and shows the number in its place; the door writes the audit row. Telegram is listed without a number. Approve and Reject sit at the foot of the preview (`post-preview-footer`): each closes the preview and asks for confirmation.
- Tests: SC-2, SC-3 and SC-6 open the row's menu; SC-11 (Columns and Filters), SC-12 (two ticked ads approved together), SC-13 (the preview's public name and methods; Show number reveals one number and logs it), SC-14 (Reject at the preview's foot); SF-1 (the facts parser); HS-7..HS-9 (the blocks).

## Screening's walk fixes (bundle 11, turn A3; INC-537, INC-538, D129, D130)

The operator's walk of turn A2 (2026-10-10) found three faults; this section is the later word on the two above where they differ.

- **The market filter reads the ad's place (INC-537).** Filters → Country keeps the ads whose place is in that market: the door reads the place's country (a list of one from this screen, SF-2) — the market `admin_screening_facts` reports — and the ad's `home_country_code` only for the caller's reach. (Before DEC-422 the browser filtered the embedded place, since `home_country_code` is outside the signed-in role's column grant on `listings`.) An ad with no place is listed under "All" only.
- **SC-11 proves a settled result (INC-538).** The page keeps the previous rows on screen while a failed read is retried, so a test that only looks for a row under a filter can pass on the old rows. SC-11 filters to another open market (US) and expects the empty message with no error, then to the ad's own market (ET) and expects the row with no error. SF-2 checks that the read sends the market as a list of one and never names `home_country_code`.
- **Every Reject is red.** The selection bar's Reject, the preview's Reject and the confirmation's button when it rejects are drawn `destructive`, as the menu's Reject already was (SC-12, SC-14; the colour is read as a person sees it, `e2e/helpers/colors.ts`). The census of the class across the app (G29): Translations › Languages' "Delete language" confirmation is red too (TR-31); the inline removes — a user's role, a permission's Revoke toggle, the attribute editor's and Categories' removes — are judged when Part B moves those tables onto the blocks.
- **"Show number" asks for no second factor (D129).** `admin_reveal_listing_contact` is redeclared without `require_step_up_if_needed` (turn A3's migration, proofs P1–P5). `listings:review`, the dial (60 an hour), ads in `screening` only, the channel list, `notShown` and the one audit row per reveal stand; Approve and Reject keep their second factor. The page calls the door directly, and an answer that arrives after the preview closed or moved to another ad is dropped. A refusal is said under that method's own row: the hour's limit (`admin.screening.revealLimited`), a method the seller does not show (`admin.screening.revealNotShown`, without the button), or a failed call (`common.error`).
- **The seller box (D130)** — docs/features/posting.md: the name first, then "Contact the seller" with one method per row and its control at the row's end.
- Tests: SC-17 (a reviewer with no second factor reveals, one row; part of SC-8 until turn C5), SC-11, SC-12, SC-13 (the rows top to bottom, each Show number in its own row, the number in its row, no code asked), SC-14, SC-15 (a reviewer with no second factor, in the page); SF-2, SF-3; TR-31.

## Bundle 11 V2 — the agreed phone card (D132)

The page's heading ("Screening queue") leads the header row, whose actions are icon tiles on a phone (their words show while a finger holds the tile) and icon and word from md. Below the table's breakpoint each row is its own card: the tick-box, then the ad's title with the three-dots in the corner (Open, Approve, Reject stay in the menu), its category and place under it, Sent in the footer; an image tile leads the card. The market filter is a row of pills (`admin-screening-filter-country-<code>`, "" is `-all`) — never a dropdown (INC-543). From the breakpoint up, the toolbar, the table and the footer are one card. The blocks: docs/features/display-primitives.md, "The agreed tables".

## Turn C5 — two pooled accounts a test at most (INC-555, DEC-174)

SC-4 and SC-8 each leased three pooled accounts (the scratch seller and two people). Each is split, every assertion kept: SC-4 a person with no role cannot decide, SC-16 a reviewer without a fresh second factor cannot decide; SC-8 a person who is not a reviewer reads nothing and reveals nothing, SC-17 a reviewer without a second factor reads the facts and reveals a shown number, logged once (D129). The check is in docs/features/e2e-harness.md.

## Bundle 13 turn 6 — photos not checked by AI (D158)

While photo screening is switched off, a draft's new photos are held (docs/features/ai-services.md, "Photos held for staff"). Preview as buyer reads each photo's `unscreened` and, when any is held, says above Approve and Reject "Photos not checked by AI: {count}. Approving the ad approves them too." (`admin.screening.unscreenedNote`); the gallery marks each held photo "Not checked by AI" (`post.gallery.unscreened`). Approve (`transition_listing` as the reviewer) clears them through the trigger `listing_photos_approved_with_ad` and writes one audit row `listing.photos_approved` with the count. Reject leaves them held. Tests: SC-18, SC-19.

## Bundle 13 turn 8 — Remove a photo from the preview (D154 B4)

Preview as buyer lists the ad's photos, each with Remove, for a person who holds listings:enforce (`admin-screening-photos`), above Approve and Reject; the dialog, the reasons and the door are the listing page's (docs/features/admin-listings.md, "Bundle 13 turn 8"). A reviewer without listings:enforce sees the preview as before. Test: SC-20.

## Bundle 13 turn 10 — photos that may not fit the ad (D154 B3) and photo changes on live ads (D154 B5)

- **The flag (B3).** An ad holding a photo the AI screen warned `not_relevant` about carries the line "A photo may not fit the ad" under its title in the queue (`admin-screening-row-<id>-photo-warning`), and the photo is marked "May not fit the ad" in Preview as buyer's photos (`admin-screening-photos-warning`). The warnings live in `listing_photo_warnings` (one row per warned photo; the seller reads his own, listings:view reads all, no visitor reads any).
- **Photo changes on live ads (B5).** Below the queue, for listings:review: every photo a seller added, edited or removed while the ad was live (`active` or `reduced`), oldest first (100 at a time), each with its picture (none for a removal), what happened and when, the ad (a link to its page in Admin › Listings) and the screen's warning. Every one was screened at upload; nothing waited for staff. "Mark reviewed" takes it off the list through `admin_review_photo_change` (listings:review, audited `listing.photo_change_reviewed`); "Show photos" opens the ad's photos with Remove for listings:enforce (B4's card and door). A staff removal is not listed (History keeps it). The bucket's own public read rule is gone (part G of the turn's migration): a visitor reads a photo only through the link the server signs. The rows are written by the photo doors themselves (`register_listing_photo`, `replace_listing_photo`, `remove_listing_photo`), in the same transaction as the change.
- Tests: PCH-1..PCH-6, PWN-1; E2E SC-21 (a live ad's addition with a warning, a plain addition, an edit and a removal are listed in order; Show photos; Mark reviewed with its audit row), SC-22 (the flag in the queue, in Admin › Listings and on the photo).

## Bundle 14 turn 1 — the preview is view-only (D169)

- "Preview as buyer" shows the ad's photos with their marks and no Remove, and links to the ad's own page in Admin › Listings ("Open the ad's page", `admin-screening-open-listing`, for listings:view), where Edit removes a photo. Photo changes on live ads: "Show photos" shows the photos with their marks, view-only; the ad's title links to its page. SC-20 follows the link and removes a photo there; SC-21 and PCH-5 read the view-only photos.

## Bundle 16 turn 4b — Photos to review (D178)

- **The section** "Photos to review" (`admin-photo-reviews`, src/features/admin-screening/photo-reviews.tsx), above "Photo changes on live ads", for listings:review: every photo kept hidden for a person (`listing_photo_reviews`, open) on an ad a buyer may come to see — never a draft, a removed ad or a refused one — oldest first, 100 at a time: the photo, why it is hidden (failed the AI check with the rule it may break; the check was unsure; may not fit the ad; held while checking was off), the check's own phrase as text, when, and the ad (its page in Admin › Listings, where Edit removes a photo and the ad can be declined — D169). **Allow** (`admin-photo-review-allow`) asks the second factor and calls `admin_allow_listing_photo`: the photo is shown to buyers and the row leaves the list. "Show photos" opens all the ad's photos with their marks and Allow.
- **The marks** on every photo panel for staff (Admin › Listings' Edit, Screening's preview, Show photos): a hidden photo's corner says "Not checked by AI" when it is approved with the ad (held while checking was off) and "Waiting for review" when the check judged it; under it, the reason and the check's phrase; Allow for listings:review, never on one's own ad.
- **The preview's note** counts only the photos approved with the ad (held while checking was off); a photo the check judged waits for its own Allow or Remove.
- Tests: PRV-1…PRV-4, LP-8, LP-9, GAL-7; E2E SC-24.
- **A review the second AI decided (cursor-stage2-b6, DEC-611).** When the second AI looks at a photo the upload check doubted and passes it, the ad's move live shows the photo and its review closes with the decision `second_ai` (no person decided it): it is no longer open, so the list above no longer holds it, and the audit log has a `screening.photos_shown` row. A photo the second AI named in a code stays hidden with its review open, here, for a person's Allow or Remove. An ad the second AI refused or held shows none of its photos. See `docs/features/screening-judges.md`.

## Bundle 16 turn E3 — Edit inside the preview (D188)

The operator (2026-10-15): "a page in the approval queue needs to be able to be edited by admin … have the edit as admin be available easily inside the preview as buyer, then we can click edit and edit, and after the edit we can approve or reject."

- **Edit** (`admin-screening-preview-edit`, for listings:enforce) sits in the preview's footer beside "Open the ad's page". It puts the reviewer's edit boxes in the listing's place inside the sheet (`admin-screening-edit-panel`, heading `admin-screening-edit-heading`): the ad's photos with their marks and Remove (D169's rule that Remove lives in Edit holds — Edit is now inside the preview too), then the same boxes as the ad's own page (`ListingEditForm`: title and description, specifications, price, the reason and the note, Save and Cancel) through `admin_edit_listing` with a fresh second factor. The door's rules are unchanged: never one's own ad, never a removed one, the seller's content rules.
- **Save** shows the saved change at once (`editedScreeningRow`: the title, the words, the answers and the price keys the form sent — INC-649), then re-reads the queue; the preview follows its ad's fresh read (`updated_at`) and shows the ad as it now stands, with the saved line ("Saved. The seller is told what changed: …", `admin-screening-edit-done`) and Approve, Reject, Edit at hand again. A refusal lands under its field and the boxes stay open (F4); a cancelled second factor leaves them as they were; Cancel returns to the ad as buyers see it. Approve and Reject are not offered while the boxes are open.
- The row's market (`countryCode`, the place's `locations.country_code`) rides the queue read, so a price with no money opens on the ad's own market in the boxes, as on the ad's page.
- Tests: SF-4 (use-screening.test.ts); E2E SC-25 (edit a waiting ad's title from the preview, then approve it).

## Bundle 17 turn 2 — Edit opens the wizard; the preview re-opens on return (D194)

The operator (2026-10-16): the staff's Edit is the "same review page as the first and gateway". Supersedes turn E3's boxes.

- **Edit** (`admin-screening-preview-edit`, listings:enforce) in the preview's footer now opens `/admin/listings/<id>/edit?from=screening` — the posting wizard in edit mode with `actor: "admin"` (docs/features/admin-listings.md, this turn). The edit panel inside the sheet (`admin-screening-edit-panel`, `ListingEditForm`), its saved line (`admin-screening-edit-done`) and the at-once row patch (`editedScreeningRow`, INC-649) are gone with it.
- **Done** on the wizard's Review returns to `/admin/screening?open=<id>`: the page reads that ad fresh (`readScreeningRow` — the queue's door asked for the ad's id, in screening only) and opens its preview on the ad as the edit left it, with Approve and Reject at hand again (D188); the address then drops `open`. An ad no longer in screening opens nothing.
- The preview's photos stay view-only with their marks (D169); a photo's removal is on the ad's own page ("Open the ad's page").
- Tests: SF-5 (use-screening.test.ts, rewritten for `readScreeningRow`); E2E SC-25 rewritten per the turn's brief.

## Bundle 17 turn 3 — Approve and Reject on the Edit's Review (D188)

- From Screening (`?from=screening`), for listings:review, the wizard's Review carries **Approve** (`post-edit-approve`) and **Reject** (`post-edit-reject`, destructive) beside Done (`post-edit-actions`). Each asks first with the queue's own words (`post-edit-confirm`, `post-edit-confirm-go`; Cancel keeps the Review), decides through `transition_listing` under the step-up gate (`decideListing`, one ad), and returns to `/admin/screening?decided=active|rejected`, where the page says "Approved" / "Rejected" (`admin-screening-notice`'s line, as a decision from the queue says it) and drops the parameter. A cancelled second factor leaves the Review as it was; a refusal is said under the actions (`post-edit-decide-problem`).
- Tests: E2E SC-25 extended (approve from the Review after the edit), per the turn's brief.

## F1-6a — the decision and the number go through the staff shell (DEC-400, DEC-401, DEC-402)

- Approve, Reject and the bulk and Edit-Review decisions call `admin_review_listing` (staff,
  `listings:review`, step-up on the row, dial `staff_moderation`); `transition_listing` is the
  owner's and the service's door only. A refused call answers a code (`permissionDenied`,
  `illegalTransition:<from>-<to>`, `ownListing`, `rateLimited`, …) and the page words it through
  the family's table.
- "Show number" is its own permission, `listings:reveal` (`admin.roles.perm.action.reveal`),
  asked without a second factor; a reviewer who may decide may not see numbers unless the role
  also holds it. A raised `rateLimited` is worded as the reveal's own line.
- Marking a photo change reviewed asks the second factor (`guard` + `stepUpAbortKey`): a
  cancelled prompt is silent, a missing factor says so.
- Tests: SF-8, SF-9, PCH-7; e2e SC-4, SC-8, SC-9, SC-10, SC-16, SC-17, SC-19, SC-21, SC-23.

## Reads through doors (cursor-bundle-4, INC-1242)

The screen reads no table directly. A listing's photos with the screen's warning and review
(`admin_listing_photos`), the open photo changes (`admin_photo_changes`), the open photo reviews
(`admin_photo_reviews`), the ads that hold a warned photo (`admin_warned_listings`) and the rows the
photo-links route signs for staff (`admin_photo_link_rows`) are `staff-reader` doors: caller,
deactivation, the permission with its countries, no second factor, no dial. A refusal reads as a typed
failure (`readFailed`, class `refused`), a malformed answer as `malformed`. A country grant reads its
countries' ads; the review of a photo is read by a holder of `listings:review` for the ad's country. PSD-1…5
(`photo-doors.test.ts`), SF-13, EW-9 and PLK-5…9 prove the readers and the route; the doors' proofs are in the
two migrations of the bundle.

## Cursor bundle 7b — Reject asks a reason (DEC-469)

Screening's Reject (one ad, a selection, and the edit page's Review) asks what Remove asks: `ScreeningRejectDialog` (`src/features/admin-screening/screening-reject-dialog.tsx`, shared by the queue and the edit route) shows the remove list (`MOVE_REASONS.remove`) and a note, required only for `other` and at most 500 characters. The reason and the note ride `decideListing(listingId, next, why)` as `p_reason` and `p_note`, only for a rejection; Approve and Hold ask nothing (a reason with them answers `badValue`). A selection uses one reason and one note, with one door call per ad. The door (`admin_review_listing(uuid, text, text, text)`) writes the audit row `listing.rejected` with `{from, to, reason, note}` and a seller notice of kind `admin_reject`, after the state machine moved the ad; a refused call writes neither. The dialog forgets its reason and note when it closes. SRD-1…6 (`screening-reject-dialog.test.tsx`), SDR-8, SDR-11, SF-8b and the browser cases SRJ-1…5 (`e2e/admin-screening-reject.spec.ts`) prove it; SC-3, SC-14 and SC-26 pick a reason first.

## Cursor stage 2 b8 — the appeal row's title, the rules version's proof, the ad translation's queue (INC-1505, INC-1573, DEC-149)

- **The appeal row carries its ad's title.** `admin_screening_exceptions` (redeclared whole) answers an appeal row with the keys `appeal_id`, `asked_at`, `codes`, `country`, `level`, `listing_id`, `sentence` and `title` (the ad's own, from the listing row the appeal row already joins); a held row's keys are unchanged (`codes`, `country`, `held_at`, `listing_id`, `severe`, `title`). The queue's reader (`personAppealsOf`) ignores keys it does not read. SCD-9 (`e2e/screening-pipeline.spec.ts`) and ATJ-7 (`e2e/ad-translation-jobs.spec.ts`) assert every key of each kind of row.
- **The rules version's proof.** `screening_policy_version(p_country)` digests a market's active rulebook and, through the secret hash, its word list, so the claim's cache by version is keyed by everything the market holds (INC-1573 closed: no defect; the proof is the prevention). The migration's own proof, on scratch markets only, shows two markets with the same policies and different scratch word lists answer different versions, and a market's version changes with one policy row's `refuses` and changes back when it is undone.
- **The ad translation's queue.** The table `ad_translation_jobs`, the trigger `ad_translation_entry` and the two service-only doors `ad_translation_claim` and `ad_translation_record` are the database half of the ad translation (docs/governance/moderation-design.md §10); the scheduled job `ad-translation-run` runs on the one job core (`runLeasedJob`, `src/server/jobs/job-core.ts`, JCC-1 and JCC-2). ATJ-1 to ATJ-7 prove the trigger, the claim's shape, the record's outcomes and the closed doors on scratch rows; the feature `ad_translation` ships off and no browser test turns it on (CF-E2E-AI-1).

## Cursor stage 2 b9 — the claim's try on a takeover, the staff count of translation jobs

- **A takeover of an expired claim counts a try.** `ad_translation_claim` (redeclared whole; the job's closed list of failures, `ad_translation_jobs_last_failure_check`, gains `lease`) takes over a `claimed` job whose lease is over and adds one to its `tries`; the third such try closes the job `failed` with `last_failure = 'lease'` and the claim does not hand it out again. A queued job's first claim counts nothing here. ATJ-8 (`e2e/ad-translation-jobs.spec.ts`) and the migration's own proof show an expired claim taken over three times closes `failed`.
- **The staff count.** `admin_ad_translation_jobs()` is a staff reader on the door shell (`door_context('staff-reader', 'screening', 'view', …, 'filter')`; the permission of the Quality page's own reads, no new action). It answers `{by_state: {queued, claimed, done, same, stale, failed}, failed_by_language: {<code>: <count>}}`: counts only, no ad, no text and no person, and a holder scoped to countries counts the jobs of the ads whose home country is one of them. The screen that reads it is the close-out of the lane that owns the screens; PLT-5 and PLT-6 (`e2e/ad-translation-counts.spec.ts`) read it by rpc on scratch jobs.

## Cursor stage 2 b10 — the notices the screening raises

- **Four triggers tell people what the screening did** (the guide is `docs/features/notifications-core.md`). A deferred constraint trigger after `listings.status` changes reads the verdict the screening wrote in the same transaction and raises `listing.person_decision` (a person's verdict), `listing.held` with `staff.severe_hold` (a hold), `listing.needs_edits` (a refusal whose codes are all fixable) or `listing.refused`; the machine's pass or reduce raises nothing. An appeal leaving `open` raises `appeal.result`, a job set `failed` raises `staff.item_failed`, and an audit row of a `yes` line of `scripts/notices/audit-actions.txt` raises `staff.setting_changed`. All four call `notify_emit`; none locks or updates a row of the table it listens to.
- **The staff list is the screening area's own read.** `admin_screening_notices(p_limit, p_before)` is a staff reader on the door shell (`door_context('staff-reader', 'screening', 'view', …, 'filter')`) answering the staff notices of the events and countries the caller's permissions name (`notices_staff_scope`); `my_notices_unseen()` counts them for a holder of `screening:view` and answers null for anyone else.
