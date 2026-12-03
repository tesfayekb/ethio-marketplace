# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47139685129
- Commit: `ca5890ccafcdfdc98b043252e358bb347eb93899`
- Attempt: 1
- Written (UTC): 2026-12-03T15:46:51.106Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Component tests — failure

### Evidence lines

```text
 [31m❯[39m scripts/conformance/briefs.test.ts [2m([22m[2m25 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 1576[2mms[22m[39m
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 664[2mms[22m[39m
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 2402[2mms[22m[39m
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mTRR-5 a failed chunk marks only its keys providerUnavailable, writes nothing for them and writes the other chunk
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mRFL-2 a flag read-back that fails answers flagged null with flagRead failed, logged — never 0, the writes reported
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
     [33m[2m✓[22m[39m SMP-10 an ads page is read once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed or past-the-last page is never held (INC-1392) [33m 1466[2mms[22m[39m
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 419[2mms[22m[39m
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWO-2 a failed ask for free names draws the failure notice with Retry, never no names (INC-1305)
[22m[39mfailure-notice post-who-alias-suggestions-failed server (reader pending)
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWO-2 a failed ask for free names draws the failure notice with Retry, never no names (INC-1305)
[22m[39mfailure-notice post-who-alias-suggestions-failed network
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mUFW-33 a failed identity read says so and Retry reads it again uf:S7s7.1
[22m[39mfailure-notice post-who-read-failed network
[90mstdout[2m | scripts/conformance/session-reads.test.ts[2m > [22m[2ma session that could not be read is unknown, never signed out (INC-914)[2m > [22m[2mCF-SESSION-1 every reader of currentSession() reads its `failed`
[22m[39m[session-reads] currentSession() calls: 22; without failed: 0
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWSF-3 a failed save that named no refusal keeps the line's own words
     [33m[2m✓[22m[39m CF-SESSION-1 every reader of currentSession() reads its `failed` [33m 1312[2mms[22m[39m
[90mstderr[2m | src/components/ui/overlay-facade-failure.test.tsx[2m > [22m[2mthe overlay facades when the module fails to arrive (DEC-259, DEC-260)[2m > [22m[2mOVF-16 a failed download keeps the closed dialog; the next click asks again and opens it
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
[90mstderr[2m | src/features/admin-listings/listings-page-states.test.tsx[2m > [22m[2mAll listings (UF-2)[2m > [22m[2mUFA-15 loading, empty, a failed read with Retry, and a pager that asks for the next page uf:A5.11
[90mstderr[2m | src/features/admin-listings/listings-page-states.test.tsx[2m > [22m[2mAll listings (UF-2)[2m > [22m[2mUFA-15 loading, empty, a failed read with Retry, and a pager that asks for the next page uf:A5.11
[90mstdout[2m | src/routes/api/listings/identity.test.ts[2m > [22m[2mPOST /api/listings/identity on defineRoute (D1)[2m > [22m[2mAIV-1 an imitation verdict whose audit row failed is not acted on
[22m[39mfailure-notice listing-photos-failed server (reader pending)
[22m[39mfailure-notice listing-photos-failed server 503
[90mstderr[2m | src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22m[2mUFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10
[90mstderr[2m | src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22m[2mUFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-listings/listing-photos.test.tsx[2m > [22m[2mLPH-U2 a failed photo read says failure and Retry refetches that query; a successful empty read stays null
[22m[39mfailure-notice listing-photos-failed malformed
[90mstderr[2m | src/features/admin-listings/listing-photos.test.tsx[2m > [22m[2mLPH-U2 a failed photo read says failure and Retry refetches that query; a successful empty read stays null
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-operations/jobs-table.test.tsx[2m > [22m[2mOPS-J the scheduled jobs[2m > [22m[2mOPS-J3 a failed read is said with Retry, never an empty table; Retry reads again
[90mstderr[2m | src/features/admin-operations/jobs-table.test.tsx[2m > [22m[2mOPS-J the scheduled jobs[2m > [22m[2mOPS-J3 a failed read is said with Retry, never an empty table; Retry reads again
[90mstderr[2m | src/features/admin-operations/jobs-table.test.tsx[2m > [22m[2mOPS-J the scheduled jobs[2m > [22m[2mOPS-J3 a failed read is said with Retry, never an empty table; Retry reads again
[90mstderr[2m | src/features/admin-operations/jobs-table.test.tsx[2m > [22m[2mOPS-J the scheduled jobs[2m > [22m[2mOPS-J3 a failed read is said with Retry, never an empty table; Retry reads again
[22m[39m[error-report] send failed unreachable
[22m[39m[operations] resume refused ReaderError: permissionDenied
[90mstderr[2m | src/features/admin-operations/pauses-block.test.tsx[2m > [22m[2mOPS-P the incident pauses[2m > [22m[2mOPS-P3 a failed read is said with Retry, never three switches drawn off; Retry reads again
[90mstderr[2m | src/features/admin-operations/pauses-block.test.tsx[2m > [22m[2mOPS-P the incident pauses[2m > [22m[2mOPS-P3 a failed read is said with Retry, never three switches drawn off; Retry reads again
[22m[39m[operations] pause set refused ReaderError: permissionDenied
[22m[39m[operations] pause set refused ReaderError: stepUpRequired
[22m[39m[operations] pause set refused ReaderError: rateLimited
[22m[39m[operations] pause set refused ReaderError: badValue:switch
[90mstderr[2m | src/features/admin-categories/categories-page-states.test.tsx[2m > [22m[2mUFA-55 category loading, empty and failed reads show real words and Retry; paths dialog opens uf:A18.14
[90mstderr[2m | src/features/admin-categories/categories-page-states.test.tsx[2m > [22m[2mUFA-55 category loading, empty and failed reads show real words and Retry; paths dialog opens uf:A18.14
[90mstderr[2m | src/features/admin-categories/categories-page-states.test.tsx[2m > [22m[2mUFA-55 category loading, empty and failed reads show real words and Retry; paths dialog opens uf:A18.14
[22m[39m[categories] bulk image failed category-2 secret raw generation failure
   [33m[2m✓[22m[39m UFA-55 category loading, empty and failed reads show real words and Retry; paths dialog opens uf:A18.14 [33m 609[2mms[22m[39m
[90mstderr[2m | src/server/first-screen.test.ts[2m > [22m[2mreadFirstFeedPage (D234 S5)[2m > [22m[2mFSP-5 a refused or failed feed read: no first page (the browser reads as before)
[90mstderr[2m | scripts/ci/repeat-cap.test.ts[2m > [22m[2mthe repeat lane's cap reader (INC-966)[2m > [22m[2mRCAP-8 an absent or unreadable report file is failed; the command line exits 1 then, 0 when capped
```

### Tail (last 60 lines)

```text
 [32m✓[39m src/lib/collator.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 18[2mms[22m[39m
 [32m✓[39m src/features/admin/legal/unknown-version.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/lib/country-name.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 20[2mms[22m[39m
 [32m✓[39m src/components/ui/dialog-parts-look.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/routes/root-reads-once.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/features/admin/translations/counted-label.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m src/i18n/entity.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m src/lib/whole-number.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/lib/compare-codes.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/components/shell/sign-in-return.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/features/posting/step-details-limits.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m src/features/admin-screening/use-screening-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m src/features/admin/users/admin-users-service-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/features/admin-listings/listing-refusals-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m

[31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m

[41m[1m FAIL [22m[49m scripts/conformance/briefs.test.ts[2m > [22ma GO obeys the brief laws by a script (DEC-361)[2m > [22mCF-BRIEF-2, CF-BRIEF-3, CF-BRIEF-11, CF-BRIEF-15, CF-BRIEF-16, CF-BRIEF-18, CF-BRIEF-19, CF-BRIEF-20, CF-BRIEF-21, CF-BRIEF-25 and CF-BRIEF-26 the brief and its rulings: no absolute stop rule, a SCOPE by area or with each file's test, titles that fit, every census item answered, no SCOPE path rule 00 forbids, each named setting's newest decision cited, each record's files inside SCOPE, each cited list's reader cited, the first-download tolerance in DEC-355's words, each premise's source, each fixed INC's red-first or control
[31m[1mAssertionError[22m: expected 'docs/governance/briefs/cursor-stage2-…' to be '' // Object.is equality[39m

[32m- Expected[39m
[31m+ Received[39m

[31m+ docs/governance/briefs/cursor-stage2-a1.md:33 CF-BRIEF-20 cites scripts/conformance/screening-hooks.txt; no test it cites reads it by name[39m

[36m [2m❯[22m scripts/conformance/briefs.test.ts:[2m145:83[22m[39m
    [90m143|[39m     [35mconst[39m allowances [33m=[39m [34mreadAllowlist[39m([33mALLOWLIST[39m[33m,[39m findings[33m.[39m[34mmap[39m(keyOf))[33m;[39m
    [90m144|[39m     console.log(`[briefs] read ${1 + rulings.length} files, findings: …
    [90m145|[39m     expect(report(asReported(findings.filter((f) => !allowances.has(ke…
    [90m   |[39m                                                                                   [31m^[39m
    [90m146|[39m   })[33m;[39m
    [90m147|[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m


[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m838 passed[39m[22m[90m (839)[39m
[2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m5196 passed[39m[22m[90m (5197)[39m
[2m   Start at [22m 15:32:16
[2m   Duration [22m 502.73s[2m (transform 18.61s, setup 294.11s, import 151.93s, tests 444.75s, environment 503.84s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/0e65e1d4-8e1b-416d-91c5-fe3651a451ce' before making global git config changes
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
[36;1m  *) echo "::error::actionlint self-test: the bad fixture failed for another reason"; exit 1 ;;[0m
src/features/posting/refusal-text.ts(177,3): error TS2322: Type '{ readonly required: "post.refusal.required"; readonly badValue: "post.refusal.badValue"; readonly badShape: "post.refusal.badShape"; readonly tooLong: "post.refusal.tooLong"; ... 74 more ...; readonly categoryInactive: "post.refusal.categoryClosed"; }' is not assignable to type 'Words<{ doors: "change_home_country" | "check_seller_alias" | "clear_seller_place" | "get_posting_schema" | "my_listing_private" | "publish_listing" | "save_posting_identity" | "save_seller_place" | "set_listing_photos_soon" | "set_listing_pin" | "submit_listing"; also: { ...; }; }>'.
##[error]Process completed with exit code 2.
```

### Tail (last 60 lines)

```text
+ @radix-ui/react-slot@1.2.4
+ @radix-ui/react-switch@1.2.6
+ @radix-ui/react-tabs@1.1.13
+ @radix-ui/react-toggle@1.1.10
+ @radix-ui/react-toggle-group@1.1.11
+ @radix-ui/react-tooltip@1.2.8
+ @supabase/supabase-js@2.110.9
+ @tailwindcss/vite@4.2.4
+ @tanstack/react-query@5.101.1
+ @tanstack/react-router@1.170.46
+ @tanstack/react-start@1.170.0
+ @tanstack/router-plugin@1.170.0
+ @types/pngjs@6.0.5
+ class-variance-authority@0.7.1
+ clsx@2.1.1
+ cmdk@1.1.1
+ date-fns@4.1.0
+ input-otp@1.4.2
+ jpeg-js@0.4.4
+ leaflet@1.9.4
+ libphonenumber-js@1.11.18
+ lucide-react@0.575.0
+ pngjs@7.0.0
+ qrcode-generator@2.0.4
+ react@19.2.5
+ react-day-picker@9.14.0
+ react-dom@19.2.5
+ sonner@2.0.7
+ tailwind-merge@3.5.0
+ tailwindcss@4.2.4
+ tw-animate-css@1.4.0
+ vaul@1.1.2
+ vite-tsconfig-paths@6.1.1
+ zod@4.6.7

493 packages installed [4.09s]
##[group]Run bun run typecheck
[36;1mbun run typecheck[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
$ tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json
src/features/posting/refusal-text.ts(177,3): error TS2322: Type '{ readonly required: "post.refusal.required"; readonly badValue: "post.refusal.badValue"; readonly badShape: "post.refusal.badShape"; readonly tooLong: "post.refusal.tooLong"; ... 74 more ...; readonly categoryInactive: "post.refusal.categoryClosed"; }' is not assignable to type 'Words<{ doors: "change_home_country" | "check_seller_alias" | "clear_seller_place" | "get_posting_schema" | "my_listing_private" | "publish_listing" | "save_posting_identity" | "save_seller_place" | "set_listing_photos_soon" | "set_listing_pin" | "submit_listing"; also: { ...; }; }>'.
  Property 'notEditable' is missing in type '{ readonly required: "post.refusal.required"; readonly badValue: "post.refusal.badValue"; readonly badShape: "post.refusal.badShape"; readonly tooLong: "post.refusal.tooLong"; ... 74 more ...; readonly categoryInactive: "post.refusal.categoryClosed"; }' but required in type '{ readonly listingNotFound: "admin.screening.guide.col.seller" | "admin.monetisation.markets.guide.what" | "admin.monetisation.markets.guide.col.market" | "admin.monetisation.markets.guide.col.freeAds" | ... 3830 more ... | "admin.translations.error.unknownTranslation"; ... 18 more ...; readonly badZoom: "admin.scre...'.
##[error]Process completed with exit code 2.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/72d574ba-4001-4cbb-97ee-12ac8536de87' before making global git config changes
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
  - 20261203150100_c4f51cd8-e379-4b65-903e-ee8f9fe0e177.sql
  - 20261203150200_4fcfd50d-3b22-4f50-b677-ce38a2e53dc1.sql
  - 20261203150300_3f1e98c6-b77a-4541-86eb-90805b7b40a8.sql
  - 20261203150400_b2fd5828-6975-4bba-ab85-2dd495beb8d3.sql
  - 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql
STAGING BEHIND: apply 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql
  - 20261203150100_c4f51cd8-e379-4b65-903e-ee8f9fe0e177.sql
  - 20261203150200_4fcfd50d-3b22-4f50-b677-ce38a2e53dc1.sql
  - 20261203150300_3f1e98c6-b77a-4541-86eb-90805b7b40a8.sql
  - 20261203150400_b2fd5828-6975-4bba-ab85-2dd495beb8d3.sql
  - 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql
STAGING BEHIND: apply 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql
  - 20261203150100_c4f51cd8-e379-4b65-903e-ee8f9fe0e177.sql
  - 20261203150200_4fcfd50d-3b22-4f50-b677-ce38a2e53dc1.sql
  - 20261203150300_3f1e98c6-b77a-4541-86eb-90805b7b40a8.sql
  - 20261203150400_b2fd5828-6975-4bba-ab85-2dd495beb8d3.sql
  - 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql
STAGING BEHIND: apply 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql
  - 20261203150100_c4f51cd8-e379-4b65-903e-ee8f9fe0e177.sql
  - 20261203150200_4fcfd50d-3b22-4f50-b677-ce38a2e53dc1.sql
  - 20261203150300_3f1e98c6-b77a-4541-86eb-90805b7b40a8.sql
  - 20261203150400_b2fd5828-6975-4bba-ab85-2dd495beb8d3.sql
  - 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql
STAGING BEHIND: apply 20261203150500_9b342fe6-4b36-4420-98d2-e75d05ce2b3b.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/2c857ef0-33ee-448c-a8b6-ada8aa7511a7' before making global git config changes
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
