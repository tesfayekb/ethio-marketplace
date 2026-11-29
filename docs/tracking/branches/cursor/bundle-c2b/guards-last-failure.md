# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46282311466
- Commit: `2aa63b581aa9b093044172d1e39c270714b5ba0b`
- Attempt: 1
- Written (UTC): 2026-11-29T16:23:06.842Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Component tests — failure

### Evidence lines

```text
 [31m❯[39m scripts/doors/check-doors.test.ts [2m([22m[2m23 tests[22m[2m | [22m[31m3 failed[39m[2m)[22m[33m 8656[2mms[22m[39m
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 786[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 2306[2mms[22m[39m
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mTRR-5 a failed chunk marks only its keys providerUnavailable, writes nothing for them and writes the other chunk
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mRFL-2 a flag read-back that fails answers flagged null with flagRead failed, logged — never 0, the writes reported
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstdout[2m | scripts/conformance/session-reads.test.ts[2m > [22m[2ma session that could not be read is unknown, never signed out (INC-914)[2m > [22m[2mCF-SESSION-1 every reader of currentSession() reads its `failed`
[22m[39m[session-reads] currentSession() calls: 22; without failed: 0
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWO-2 a failed ask for free names draws the failure notice with Retry, never no names (INC-1305)
[22m[39mfailure-notice post-who-alias-suggestions-failed server (reader pending)
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWO-2 a failed ask for free names draws the failure notice with Retry, never no names (INC-1305)
[22m[39mfailure-notice post-who-alias-suggestions-failed network
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mUFW-33 a failed identity read says so and Retry reads it again uf:S7s7.1
[22m[39mfailure-notice post-who-read-failed network
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWSF-3 a failed save that named no refusal keeps the line's own words
     [33m[2m✓[22m[39m CF-SESSION-1 every reader of currentSession() reads its `failed` [33m 1471[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 444[2mms[22m[39m
[90mstderr[2m | src/components/ui/overlay-facade-failure.test.tsx[2m > [22m[2mthe overlay facades when the module fails to arrive (DEC-259, DEC-260)[2m > [22m[2mOVF-16 a failed download keeps the closed dialog; the next click asks again and opens it
[90mstdout[2m | src/routes/api/listings/identity.test.ts[2m > [22m[2mPOST /api/listings/identity on defineRoute (D1)[2m > [22m[2mAIV-1 an imitation verdict whose audit row failed is not acted on
[90mstderr[2m | src/features/admin-listings/listings-page-states.test.tsx[2m > [22m[2mAll listings (UF-2)[2m > [22m[2mUFA-15 loading, empty, a failed read with Retry, and a pager that asks for the next page uf:A5.11
[90mstderr[2m | src/features/admin-listings/listings-page-states.test.tsx[2m > [22m[2mAll listings (UF-2)[2m > [22m[2mUFA-15 loading, empty, a failed read with Retry, and a pager that asks for the next page uf:A5.11
[22m[39mfailure-notice listing-photos-failed server (reader pending)
[22m[39mfailure-notice listing-photos-failed server 503
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-listings/listing-photos.test.tsx[2m > [22m[2mLPH-U2 a failed photo read says failure and Retry refetches that query; a successful empty read stays null
[22m[39mfailure-notice listing-photos-failed malformed
[90mstderr[2m | src/features/admin-listings/listing-photos.test.tsx[2m > [22m[2mLPH-U2 a failed photo read says failure and Retry refetches that query; a successful empty read stays null
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/server/first-screen.test.ts[2m > [22m[2mreadFirstFeedPage (D234 S5)[2m > [22m[2mFSP-5 a refused or failed feed read: no first page (the browser reads as before)
[90mstderr[2m | src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22m[2mUFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10
[90mstderr[2m | src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22m[2mUFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10
[90mstderr[2m | scripts/ci/repeat-cap.test.ts[2m > [22m[2mthe repeat lane's cap reader (INC-966)[2m > [22m[2mRCAP-8 an absent or unreadable report file is failed; the command line exits 1 then, 0 when capped
[90mstderr[2m | src/components/marketplace/feed-states.test.tsx[2m > [22m[2mUF-1 the feed[2m > [22m[2mUFP-2 a failed category lookup says so and Retry refreshes the page uf:S1.7
[22m[39mfailure-notice feed-category-failed server (reader pending)
[90mstderr[2m | src/components/marketplace/feed-states.test.tsx[2m > [22m[2mUF-1 the feed[2m > [22m[2mUFP-7 a failed next page shows its notice and Retry reads that page again uf:S1.19
[22m[39mfailure-notice feed-category-failed malformed
[22m[39m[error-report] send failed unreachable
[22m[39m[screening] decision failed Error: listingNotFound
[22m[39m[screening] decision failed Error: ownListing
[22m[39m[screening] decision failed Error: illegalTransition
[22m[39m[screening] decision failed Error: severeRestore
[22m[39m[screening] decision failed Error: rateLimited
[22m[39m[screening] decision failed Error: permissionDenied
[22m[39m[screening] decision failed Error: noteRequired
[22m[39m[screening] decision failed Error: noteTooLong
[22m[39m[screening] decision failed Error: noFreeSlot
[22m[39m[screening] decision failed Error: badValue:status
[90mstderr[2m | src/features/admin-screening/screening-page-states.test.tsx[2m > [22m[2mUFA-23 queue loading, empty, failed words and Retry reread, then pager reads the next page uf:A8.10
[90mstderr[2m | src/features/admin-screening/screening-page-states.test.tsx[2m > [22m[2mUFA-23 queue loading, empty, failed words and Retry reread, then pager reads the next page uf:A8.10
[90mstderr[2m | src/features/admin-listings/tier-dialog.test.tsx[2m > [22m[2mTierDialog (turn T1)[2m > [22m[2mTD-8 while the level rows load, the dialog says so and sends nothing; a failed read is its error (P-2 (c) c2a)
[90mstderr[2m | src/features/admin-listings/tier-dialog.test.tsx[2m > [22m[2mTierDialog (turn T1)[2m > [22m[2mTD-8 while the level rows load, the dialog says so and sends nothing; a failed read is its error (P-2 (c) c2a)
[90mstderr[2m | src/features/admin/roles/roles-list-states.test.tsx[2m > [22m[2mthe roles list's rows (UF-2)[2m > [22m[2mUFA-27a a failed read draws the notice with its subject and a Retry that reads again uf:A9.3
[90mstderr[2m | src/features/admin/roles/roles-list-states.test.tsx[2m > [22m[2mthe roles list's rows (UF-2)[2m > [22m[2mUFA-27a a failed read draws the notice with its subject and a Retry that reads again uf:A9.3
[90mstderr[2m | src/features/admin/roles/roles-list-states.test.tsx[2m > [22m[2mthe roles list's rows (UF-2)[2m > [22m[2mUFA-27r INC-1347 a refused read says it was refused, not that it failed uf:A9.3
[90mstderr[2m | src/features/admin/legal/legal-version-states.test.tsx[2m > [22m[2mUFA-47 version loading, not found, failed and comparison loading failure each use their proper words and Retry uf:A16.5
[22m[39mfailure-notice legal-version-view-failed network (reader pending)
[90mstderr[2m | src/features/admin/legal/legal-version-states.test.tsx[2m > [22m[2mUFA-47 version loading, not found, failed and comparison loading failure each use their proper words and Retry uf:A16.5
[22m[39mfailure-notice legal-version-view-failed network
[90mstderr[2m | src/features/categories/category-tree.test.ts[2m > [22m[2mthe page's held category tree[2m > [22m[2mCTR-U1 (DEC-464) a failed read keeps its error, and retry asks for the tree again
[90mstderr[2m | src/features/admin/legal/legal-version-states.test.tsx[2m > [22m[2mUFA-47 version loading, not found, failed and comparison loading failure each use their proper words and Retry uf:A16.5
[22m[39mfailure-notice legal-previous-failed network
   [33m[2m✓[22m[39m UFA-47 version loading, not found, failed and comparison loading failure each use their proper words and Retry uf:A16.5 [33m 354[2mms[22m[39m
```

### Tail (last 60 lines)

```text
+   "callee-code-missing admin_edit_package_price(uuid,numeric,character,integer,character,uuid,timestamp with time zone,timestamp with time zone) badValue — market_row_check() refuses badValue, which the line lacks",
+   "callee-code-missing admin_end_package_price(uuid,timestamp with time zone) badValue — market_row_check() refuses badValue, which the line lacks",
+   "callee-code-missing admin_save_level_override(text,uuid,character,integer,smallint,text,boolean) badValue — market_row_check() refuses badValue, which the line lacks",
+   "callee-code-missing admin_save_market_settings(integer,text,boolean,character,integer,integer) badValue — market_row_check() refuses badValue, which the line lacks",
+   "callee-code-missing admin_save_package_price(text,numeric,character,integer,character,uuid,timestamp with time zone,timestamp with time zone) badValue — market_row_check() refuses badValue, which the line lacks",
+   "callee-code-missing admin_set_country_exclusions(uuid,text[]) badValue — market_row_check() refuses badValue, which the line lacks",
+   "callee-code-missing admin_set_country_root_order(text,uuid[]) badValue — market_row_check() refuses badValue, which the line lacks",
+   "callee-code-missing admin_undo_location_import(uuid) badValue — market_row_check() refuses badValue, which the line lacks",
+   "callee-code-missing assign_role(uuid,text,character) badValue — market_row_check() refuses badValue, which the line lacks",
+   "callee-code-missing revoke_role(uuid,text) badValue — market_row_check() refuses badValue, which the line lacks",
+   "callee-code-missing set_listing_reach(uuid,text) badValue — market_row_check() refuses badValue, which the line lacks",
+   "class-mismatch edit_my_listing(uuid,jsonb,uuid[],text) — codes badShape,contactInNote,directionsTooLong,draftNotEdited,inReview,listingNotEditable,listingNotFound,notEditable,notYourListing,nothingChanged,paused,renewFirst,streetTooLong for the line's badShape,contactInNote,directionsTooLong,draftNotEdited,inReview,listingNotEditable,listingNotFound,notEditable,notYourListing,nothingChanged,renewFirst,streetTooLong",
+   "filter-off-helper admin_set_market(text,jsonb) — p_country (country) not read through the list rule (door_filter_countries / door_filter_categories)",
+   "grant-without-caller admin_markets() — a browser grant nothing in the tree calls by name",
+   "grant-without-caller admin_set_market(text,jsonb) — a browser grant nothing in the tree calls by name",
+   "helper-reason-unproven sold_cutoff() — no standing policy listing_locations_public_read, listing_photos_public_read, listings_public_read calls sold_cutoff",
+   "missing-line admin_markets() — browser-callable, no manifest line",
+   "missing-line admin_set_market(text,jsonb) — browser-callable, no manifest line",
+   "missing-line listing_is_public(text,timestamp with time zone) — browser-callable, no manifest line",
+ ]

 ❯ scripts/doors/check-doors.test.ts:1266:93



##[error]AssertionError: expected [ 'ai-calls-prune', …(10) ] to deeply equal [ 'ai-calls-prune', …(9) ]

- Expected
+ Received

@@ -7,6 +7,7 @@
    "listing-expiry-sweep",
    "name-check-catchup",
    "name-folds-rebuild",
    "rate-limits-prune",
    "seller-name-sweep",
+   "storage-purge",
  ]

 ❯ scripts/conformance/scheduled-jobs.test.ts:46:48


error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/a66dcc93-4059-4a84-8a0f-1d301c76f6f2' before making global git config changes
Adding repository directory to the temporary git global config as a safe directory
[command]/usr/bin/git config --global --add safe.directory /home/runner/work/ethio-marketplace/ethio-marketplace
[command]/usr/bin/git config --local --name-only --get-regexp core\.sshCommand
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'core\.sshCommand' && git config --local --unset-all 'core.sshCommand' || :"
[command]/usr/bin/git config --local --name-only --get-regexp http\.https\:\/\/github\.com\/\.extraheader
http.https://github.com/.extraheader
[command]/usr/bin/git config --local --unset-all http.https://github.com/.extraheader
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'http\.https\:\/\/github\.com\/\.extraheader' && git config --local --unset-all 'http.https://github.com/.extraheader' || :"
[command]/usr/bin/git config --local --name-only --get-regexp ^includeIf\.gitdir:
[command]/usr/bin/git submodule foreach --recursive git config --local --show-origin --name-only --get-regexp remote.origin.url
Cleaning up orphan processes

```

## Build, typecheck, lint — failure

### Evidence lines

```text
check-doors static FAIL: callee-code-missing admin_clear_level_override(uuid) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030700_eacb4fad-dd6e-41ad-908a-6412ceca2a87.sql:108)
check-doors static FAIL: callee-code-missing admin_delete_category(uuid,text) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261115021500_8c759b29-30be-4ed4-abf8-826004a75da2.sql:94)
check-doors static FAIL: callee-code-missing admin_edit_package_price(uuid,numeric,character,integer,character,uuid,timestamp with time zone,timestamp with time zone) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030600_5cdaa8d4-b7f3-44b4-983f-e621b954d059.sql:37)
check-doors static FAIL: callee-code-missing admin_end_package_price(uuid,timestamp with time zone) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030600_5cdaa8d4-b7f3-44b4-983f-e621b954d059.sql:137)
check-doors static FAIL: callee-code-missing admin_save_level_override(text,uuid,character,integer,smallint,text,boolean) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030700_eacb4fad-dd6e-41ad-908a-6412ceca2a87.sql:34)
check-doors static FAIL: callee-code-missing admin_save_market_settings(integer,text,boolean,character,integer,integer) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030800_cccdea6a-654a-4df4-8ec9-a595a9aff987.sql:171)
check-doors static FAIL: callee-code-missing admin_save_package_price(text,numeric,character,integer,character,uuid,timestamp with time zone,timestamp with time zone) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030500_302ae04a-edb0-4e52-95fd-98f8f7184799.sql:33)
check-doors static FAIL: callee-code-missing admin_set_country_exclusions(uuid,text[]) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261115022100_b480f0e4-f370-4c90-a544-0f61f77736d5.sql:75)
check-doors static FAIL: callee-code-missing admin_set_country_root_order(text,uuid[]) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261129145200_620e051c-d9d1-4027-8dd2-b136c756402b.sql:145)
check-doors static FAIL: callee-code-missing admin_undo_location_import(uuid) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261120030600_002796c4-63a2-4cd4-bc6f-490a2eae9207.sql:27)
check-doors static FAIL: callee-code-missing assign_role(uuid,text,character) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261129145200_620e051c-d9d1-4027-8dd2-b136c756402b.sql:249)
check-doors static FAIL: callee-code-missing revoke_role(uuid,text) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261114070400_7102c888-3b97-4325-b985-2b978069b94e.sql:79)
check-doors static FAIL: callee-code-missing set_listing_reach(uuid,text) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261115204000_5cf2054f-b6e7-4140-a187-6d0ec7a419dd.sql:128)
check-doors static FAIL: class-mismatch edit_my_listing(uuid,jsonb,uuid[],text) — codes badShape,contactInNote,directionsTooLong,draftNotEdited,inReview,listingNotEditable,listingNotFound,notEditable,notYourListing,nothingChanged,paused,renewFirst,streetTooLong for the line's badShape,contactInNote,directionsTooLong,draftNotEdited,inReview,listingNotEditable,listingNotFound,notEditable,notYourListing,nothingChanged,renewFirst,streetTooLong (supabase/migrations/20261129145000_7e9527e2-3d03-468e-bb63-cf55eeb96e49.sql:80)
check-doors static FAIL: filter-off-helper admin_set_market(text,jsonb) — p_country (country) not read through the list rule (door_filter_countries / door_filter_categories) (supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:174)
check-doors static FAIL: grant-without-caller admin_markets() — a browser grant nothing in the tree calls by name (supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:124)
check-doors static FAIL: grant-without-caller admin_set_market(text,jsonb) — a browser grant nothing in the tree calls by name (supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:174)
check-doors static FAIL: helper-reason-unproven sold_cutoff() — no standing policy listing_locations_public_read, listing_photos_public_read, listings_public_read calls sold_cutoff (manifest.txt:238)
check-doors static FAIL: missing-line admin_markets() — browser-callable, no manifest line (supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:124)
check-doors static FAIL: missing-line admin_set_market(text,jsonb) — browser-callable, no manifest line (supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:174)
check-doors static FAIL: missing-line listing_is_public(text,timestamp with time zone) — browser-callable, no manifest line (supabase/migrations/20261129145100_f78f7c0e-a103-4c2d-970f-f8b17d7bec3b.sql:253)
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
[36;1m  esac[0m
[36;1mdone[0m
[36;1mecho "promote-needs self-test OK: the bad fixture was refused for each clause"[0m
[36;1mbash scripts/check-promote-needs.sh[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
promote-needs self-test OK: the bad fixture was refused for each clause
Promote-needs guard OK (17 jobs; signal-only: )
##[group]Run SELF_TEST=1 bun scripts/check-acceptance-doors.ts
[36;1mSELF_TEST=1 bun scripts/check-acceptance-doors.ts[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
Acceptance-doors self-test refused: e2e_acceptance_absent(): stale allowance (function absent)
Acceptance-doors self-test refused: e2e_acceptance_guarded(): guarded allowance must name DEC-216 and an LG test id
Acceptance-doors self-test refused: e2e_acceptance_unchecked(): missing acceptance check and allowance
Acceptance-doors self-test OK: all three bad fixture functions refused
Acceptance-doors self-test OK: the real allowance is well formed
##[group]Run bun scripts/doors/check-doors.ts
[36;1mbun scripts/doors/check-doors.ts[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
check-doors self-test OK: 24 finding kinds fired on their planted fixtures, the clean pair fired nothing
check-doors static FAIL: callee-code-missing admin_clear_level_override(uuid) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030700_eacb4fad-dd6e-41ad-908a-6412ceca2a87.sql:108)
check-doors static FAIL: callee-code-missing admin_delete_category(uuid,text) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261115021500_8c759b29-30be-4ed4-abf8-826004a75da2.sql:94)
check-doors static FAIL: callee-code-missing admin_edit_package_price(uuid,numeric,character,integer,character,uuid,timestamp with time zone,timestamp with time zone) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030600_5cdaa8d4-b7f3-44b4-983f-e621b954d059.sql:37)
check-doors static FAIL: callee-code-missing admin_end_package_price(uuid,timestamp with time zone) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030600_5cdaa8d4-b7f3-44b4-983f-e621b954d059.sql:137)
check-doors static FAIL: callee-code-missing admin_save_level_override(text,uuid,character,integer,smallint,text,boolean) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030700_eacb4fad-dd6e-41ad-908a-6412ceca2a87.sql:34)
check-doors static FAIL: callee-code-missing admin_save_market_settings(integer,text,boolean,character,integer,integer) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030800_cccdea6a-654a-4df4-8ec9-a595a9aff987.sql:171)
check-doors static FAIL: callee-code-missing admin_save_package_price(text,numeric,character,integer,character,uuid,timestamp with time zone,timestamp with time zone) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261119030500_302ae04a-edb0-4e52-95fd-98f8f7184799.sql:33)
check-doors static FAIL: callee-code-missing admin_set_country_exclusions(uuid,text[]) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261115022100_b480f0e4-f370-4c90-a544-0f61f77736d5.sql:75)
check-doors static FAIL: callee-code-missing admin_set_country_root_order(text,uuid[]) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261129145200_620e051c-d9d1-4027-8dd2-b136c756402b.sql:145)
check-doors static FAIL: callee-code-missing admin_undo_location_import(uuid) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261120030600_002796c4-63a2-4cd4-bc6f-490a2eae9207.sql:27)
check-doors static FAIL: callee-code-missing assign_role(uuid,text,character) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261129145200_620e051c-d9d1-4027-8dd2-b136c756402b.sql:249)
check-doors static FAIL: callee-code-missing revoke_role(uuid,text) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261114070400_7102c888-3b97-4325-b985-2b978069b94e.sql:79)
check-doors static FAIL: callee-code-missing set_listing_reach(uuid,text) badValue — market_row_check() refuses badValue, which the line lacks (supabase/migrations/20261115204000_5cf2054f-b6e7-4140-a187-6d0ec7a419dd.sql:128)
check-doors static FAIL: class-mismatch edit_my_listing(uuid,jsonb,uuid[],text) — codes badShape,contactInNote,directionsTooLong,draftNotEdited,inReview,listingNotEditable,listingNotFound,notEditable,notYourListing,nothingChanged,paused,renewFirst,streetTooLong for the line's badShape,contactInNote,directionsTooLong,draftNotEdited,inReview,listingNotEditable,listingNotFound,notEditable,notYourListing,nothingChanged,renewFirst,streetTooLong (supabase/migrations/20261129145000_7e9527e2-3d03-468e-bb63-cf55eeb96e49.sql:80)
check-doors static FAIL: filter-off-helper admin_set_market(text,jsonb) — p_country (country) not read through the list rule (door_filter_countries / door_filter_categories) (supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:174)
check-doors static FAIL: grant-without-caller admin_markets() — a browser grant nothing in the tree calls by name (supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:124)
check-doors static FAIL: grant-without-caller admin_set_market(text,jsonb) — a browser grant nothing in the tree calls by name (supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:174)
check-doors static FAIL: helper-reason-unproven sold_cutoff() — no standing policy listing_locations_public_read, listing_photos_public_read, listings_public_read calls sold_cutoff (manifest.txt:238)
check-doors static FAIL: missing-line admin_markets() — browser-callable, no manifest line (supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:124)
check-doors static FAIL: missing-line admin_set_market(text,jsonb) — browser-callable, no manifest line (supabase/migrations/20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql:174)
check-doors static FAIL: missing-line listing_is_public(text,timestamp with time zone) — browser-callable, no manifest line (supabase/migrations/20261129145100_f78f7c0e-a103-4c2d-970f-f8b17d7bec3b.sql:253)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/7bd23b14-dcb4-4ed5-a0a2-57144913e868' before making global git config changes
Adding repository directory to the temporary git global config as a safe directory
[command]/usr/bin/git config --global --add safe.directory /home/runner/work/ethio-marketplace/ethio-marketplace
[command]/usr/bin/git config --local --name-only --get-regexp core\.sshCommand
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'core\.sshCommand' && git config --local --unset-all 'core.sshCommand' || :"
[command]/usr/bin/git config --local --name-only --get-regexp http\.https\:\/\/github\.com\/\.extraheader
http.https://github.com/.extraheader
[command]/usr/bin/git config --local --unset-all http.https://github.com/.extraheader
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'http\.https\:\/\/github\.com\/\.extraheader' && git config --local --unset-all 'http.https://github.com/.extraheader' || :"
[command]/usr/bin/git config --local --name-only --get-regexp ^includeIf\.gitdir:
[command]/usr/bin/git submodule foreach --recursive git config --local --show-origin --name-only --get-regexp remote.origin.url
Cleaning up orphan processes

```

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql
STAGING BEHIND: apply 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
STAGING BEHIND: apply 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261129145000_7e9527e2-3d03-468e-bb63-cf55eeb96e49.sql
  - 20261129145100_f78f7c0e-a103-4c2d-970f-f8b17d7bec3b.sql
  - 20261129145200_620e051c-d9d1-4027-8dd2-b136c756402b.sql
  - 20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
  - 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql
STAGING BEHIND: apply 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
STAGING BEHIND: apply 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261129145000_7e9527e2-3d03-468e-bb63-cf55eeb96e49.sql
  - 20261129145100_f78f7c0e-a103-4c2d-970f-f8b17d7bec3b.sql
  - 20261129145200_620e051c-d9d1-4027-8dd2-b136c756402b.sql
  - 20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
  - 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql
STAGING BEHIND: apply 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
STAGING BEHIND: apply 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261129145000_7e9527e2-3d03-468e-bb63-cf55eeb96e49.sql
  - 20261129145100_f78f7c0e-a103-4c2d-970f-f8b17d7bec3b.sql
  - 20261129145200_620e051c-d9d1-4027-8dd2-b136c756402b.sql
  - 20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
  - 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql
STAGING BEHIND: apply 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
STAGING BEHIND: apply 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261129145000_7e9527e2-3d03-468e-bb63-cf55eeb96e49.sql
  - 20261129145100_f78f7c0e-a103-4c2d-970f-f8b17d7bec3b.sql
  - 20261129145200_620e051c-d9d1-4027-8dd2-b136c756402b.sql
  - 20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql
  - 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql
STAGING BEHIND: apply 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/1dfcca46-7c9e-4433-8b7b-a954c4fa7de0' before making global git config changes
Adding repository directory to the temporary git global config as a safe directory
[command]/usr/bin/git config --global --add safe.directory /home/runner/work/ethio-marketplace/ethio-marketplace
[command]/usr/bin/git config --local --name-only --get-regexp core\.sshCommand
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'core\.sshCommand' && git config --local --unset-all 'core.sshCommand' || :"
[command]/usr/bin/git config --local --name-only --get-regexp http\.https\:\/\/github\.com\/\.extraheader
http.https://github.com/.extraheader
[command]/usr/bin/git config --local --unset-all http.https://github.com/.extraheader
[command]/usr/bin/git submodule foreach --recursive sh -c "git config --local --name-only --get-regexp 'http\.https\:\/\/github\.com\/\.extraheader' && git config --local --unset-all 'http.https://github.com/.extraheader' || :"
[command]/usr/bin/git config --local --name-only --get-regexp ^includeIf\.gitdir:
[command]/usr/bin/git submodule foreach --recursive git config --local --show-origin --name-only --get-regexp remote.origin.url
Cleaning up orphan processes

```
