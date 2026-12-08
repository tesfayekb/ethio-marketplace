# Part D — the screening's record, AI day budgets, and the start call (plan only)

Branch lovable/next (sandbox name edit/ast-YIBXO4PM), head a3510dc29897e2c4672d301333efd3dd01c2460f = base. Nothing changed. CI line: not read this turn (plan only).

## D1 Policy page (/admin/safety/policy, route admin.safety_.policy.tsx)
- Each row draws `refuses` / `allows` as plain text; empty draws "No meaning set yet". Parsed by safetyPolicyOf (safety-service.ts :386), new named keys refuses, allows, pinned.
- Pinned row: a "Pinned" badge; the existing PolicyEditor (policy-editor.tsx :27) is not offered for kind, market or active on it.
- Meaning edited in its own dialog (Dialog facade + safety-confirm.tsx second factor), not inside PolicyEditor. Why: a pinned row must reach meaning without reaching kind/market/active; one dialog serves both; PolicyEditor stays unchanged for its own door.
- Refusals via readRefusal: noteRequired, noteTooLong, unknownCode, badValue:refuses, badValue:allows, the staff_config dial's.

## D2 Readings page (new tab, route src/routes/admin.safety_.readings.tsx)
- Tab entry in TABS (safety-tabs.tsx :49) with door admin_screening_readings, key admin.safety.tabs.readings.
- DataTable with the door's keyset/offset paging (limit 50); a switch Not marked / Marked sets p_marked, back to offset 0.
- Columns: title linked to /admin/listings/$listingId (as log-page.tsx :65), market, pass, decision, codes through CodeList (code-list.tsx :8, the Log page's drawing), reason, applied at (formatLocale), mark with who and when; risk column only when the row carries risk.
- Mark control: one Mark action per row opening a dialog (Right / Wrong, reason, second factor via safety-confirm). After {ok}, the list reads again through refreshAfterWrite of the readings query (marked rows leave the Not marked list).
- Refusals in words: noteRequired, noteTooLong, badValue:mark, unknownReading, ownListing ("You cannot mark a verdict of your own ad."), the staff_moderation dial's; read refusals badValue:marked|limit|offset.

## D3 AI page (/admin/ai)
- AI_OUTCOMES (ai-service.ts :324) gains providerBlocked after unusableAnswer; label key admin.ai.outcome.providerBlocked "Provider block".
- aiFeatureOf (:104) reads daily_budget_cents and today_spent_microusd; each row shows "Day budget X · spent today Y" or "No day budget".
- Day budget is its own control (a small dialog per row), not a field of ai-feature-form.tsx. Why: a different door (admin_set_ai_day_budget) with its own refusals and second factor; the feature form's save never round-trips this field, so folding it in would risk a write of two doors from one Save; SV-4/SV-6 layout stays unmeasured-changed.
- FEATURE_LABELS / FEATURE_ABOUT (:62) gain screening_first and screening_second; the census of other unlabeled features the door answers runs in turn 3 against AI_FEATURE_ORDER.
- Refusals: badValue:dayBudget, unknownFeature, staff_config dial's.

## D4 The start
- New src/features/my-listings/screen-start.ts: `startScreening(listingId)` posts {listingId} via callRoute (src/lib/route-client.ts :209, bearer via session-bearer), catches and logs once, never throws, draws nothing.
- Called after an ok answer in edit (my-listing.ts :771), renewal (:431), appeal (listing-result.ts :202).
- Other writers whose function bodies may move an ad to screening (file-level search hit, body narrowing owed in turn 4): publish_listing, submit_listing, relist_listing, resume_listing, copy_my_listing, admin_edit_listing (use-admin-listing.ts :233), admin_decide_appeal, admin_move_listing, admin_review_listing, transition_listing. Only the three named writers call the start in this part unless ruled.
- Census scripts/conformance/screen-start.test.ts: every writer on its list calls startScreening after ok; nothing else names /api/listings/screen; planted missing writer and planted second caller.

## Files
src/features/admin-safety: safety-service.ts, policy-page.tsx, new meaning-dialog.tsx, new readings-page.tsx, new mark-dialog.tsx, safety-tabs.tsx, tests (policy-page-states, new readings-page-states, meaning/mark dialog tests, safety-service.test.ts, fixtures copied from real output).
src/features/admin-ai: ai-service.ts, ai-page.tsx, new day-budget-dialog.tsx, tests.
src/features/my-listings: my-listing.ts, listing-result.ts, new screen-start.ts + test.
src/routes/admin.safety_.readings.tsx. Locales en-admin.ts (+ am-admin.ts by your text). scripts/conformance: new census + user-facing-manifest rows by your text. Docs admin-safety.md, ai-services.md. Specs: e2e/admin-services.spec.ts, e2e/my-listings-screening.spec.ts.
Lists a new route joins (by your lines): scripts/route-budgets.mjs, e2e/helpers/crawl-pages.ts (closed to this part), scripts/conformance/admin-guides.ts ROUTES_WITHOUT_GUIDE, src/routeTree.gen.ts (generated).
Allowlists: check-doors-allowlist.txt and conformance *.txt hold no line for the four new doors (search returned nothing).
SPD- ids: free (0 hits in src, e2e, scripts).

## Turns
1. Policy meaning and pin + tests. 2. Readings tab/page/mark + tests. 3. AI outcome word, labels, day budget + tests. 4. Start function, three writers, census + tests. 5. Browser specs. 6. Browser runs (SPD ids, SV-4/SV-6/ASF-5). Each: write-back first, own checks, end.

## Questions
1. e2e/admin-screening.spec.ts is in e2e-spec-size-allowlist.txt at #30 and its count only falls: may the Safety browser tests go into admin-services.spec.ts (1725 lines), or a new area spec?
2. Does the start also join publish_listing, relist_listing, resume_listing and admin_edit_listing if their bodies move an ad to screening?
3. Approve the meaning dialog and the day-budget dialog as separate controls (reasons above)?
4. The readings route name admin.safety_.readings.tsx at /admin/safety/readings: its ceiling, crawl row and guide line by your text.

## New English strings (admin layer)
admin.safety.tabs.readings "Readings"; admin.safety.policy.refuses "Refuses"; .allows "Allows"; .noMeaning "No meaning set yet"; .pinned "Pinned"; .editMeaning "Edit meaning"; admin.safety.meaning.title "What this code means"; refusal words for badValue:refuses / allows, unknownCode; admin.safety.readings.title "Readings"; .notMarked "Not marked"; .marked "Marked"; .empty "No readings to show"; pass values rules/first/second/appeal/person; decision pass/reduce/refuse/hold/none; reason refusal/disagreement/sample; mark right/wrong/none; .markedBy "{name}, {date}"; .risk "Risk"; admin.safety.mark.action "Mark reading"; .right "Right"; .wrong "Wrong"; refusal ownListing "You cannot mark a verdict of your own ad.", unknownReading, badValue:mark; admin.ai.outcome.providerBlocked "Provider block"; admin.ai.feature.screening_first, screening_second and about lines; admin.ai.dayBudget.none "No day budget"; .line "Day budget {budget} · spent today {spent}"; .set "Set day budget"; .clear "Clear"; refusal badValue:dayBudget, unknownFeature. No changed shipped string.

## K2
Feature budgets: ai-page.tsx :28 budgetText, ai-spend-days.tsx :27. Code kind: policy-words.ts, code-list.tsx. Staff marks: none found outside these pages.

## First download
Not measured: plan mode runs no build. Ceilings: /admin/safety_/policy 317, /admin/ai 322, /my-listings_/$listingId 334, nearest sibling /admin/safety_/log 257. Measured in turn 1 before changes.
