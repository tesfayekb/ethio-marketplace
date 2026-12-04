# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47313526424
- Commit: `f787e325e6c49e90a3055b10c62b1426929f0321`
- Attempt: 1
- Written (UTC): 2026-12-04T10:31:59.337Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Component tests — failure

### Evidence lines

```text
 [31m❯[39m scripts/doors/check-doors.test.ts [2m([22m[2m26 tests[22m[2m | [22m[31m2 failed[39m[2m)[22m[33m 14208[2mms[22m[39m
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 766[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 2259[2mms[22m[39m
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mTRR-5 a failed chunk marks only its keys providerUnavailable, writes nothing for them and writes the other chunk
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mRFL-2 a flag read-back that fails answers flagged null with flagRead failed, logged — never 0, the writes reported
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
 [31m❯[39m scripts/conformance/refusal-readers.test.ts [2m([22m[2m12 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 7442[2mms[22m[39m
     [32m✓[39m CFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand[32m 240[2mms[22m[39m
     [32m✓[39m CFRR-9 the census names a failed call's raw error re-thrown inline or at the end of its block, and passes a typed failure, another condition, a catch and the server side[32m 1[2mms[22m[39m
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
     [33m[2m✓[22m[39m SMP-10 an ads page is read once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed or past-the-last page is never held (INC-1392) [33m 1682[2mms[22m[39m
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 465[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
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
     [33m[2m✓[22m[39m CF-SESSION-1 every reader of currentSession() reads its `failed` [33m 1624[2mms[22m[39m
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
[90mstderr[2m | src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22m[2mUFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10
[90mstderr[2m | src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22m[2mUFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10
[22m[39mfailure-notice listing-photos-failed server (reader pending)
[22m[39mfailure-notice listing-photos-failed server 503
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
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-categories/categories-page-states.test.tsx[2m > [22m[2mUFA-55 category loading, empty and failed reads show real words and Retry; paths dialog opens uf:A18.14
[90mstderr[2m | src/features/admin-categories/categories-page-states.test.tsx[2m > [22m[2mUFA-55 category loading, empty and failed reads show real words and Retry; paths dialog opens uf:A18.14
[90mstderr[2m | src/features/admin-categories/categories-page-states.test.tsx[2m > [22m[2mUFA-55 category loading, empty and failed reads show real words and Retry; paths dialog opens uf:A18.14
```

### Tail (last 60 lines)

```text
[31m+   "missing-line admin_screening_exceptions(text,integer,integer) — browser-callable, no manifest line",[39m
[31m+   "missing-line admin_screening_log(uuid,text,timestamp with time zone,timestamp with time zone,integer,integer) — browser-callable, no manifest line",[39m
[31m+   "missing-line admin_screening_overview() — browser-callable, no manifest line",[39m
[31m+   "missing-line admin_screening_policy() — browser-callable, no manifest line",[39m
[31m+   "missing-line admin_seal_screening_dial(text,numeric,numeric,numeric,text) — browser-callable, no manifest line",[39m
[31m+   "missing-line admin_set_screening_dial(text,character,numeric,text) — browser-callable, no manifest line",[39m
[31m+   "missing-line admin_set_screening_policy(text,text,character,boolean,text) — browser-callable, no manifest line",[39m
[31m+   "missing-line admin_stop_screening(text) — browser-callable, no manifest line",[39m
[31m+   "missing-line appeal_listing(uuid,text) — browser-callable, no manifest line",[39m
[31m+   "missing-line appeal_to_person(uuid) — browser-callable, no manifest line",[39m
[31m+   "missing-line my_listing_result(uuid) — browser-callable, no manifest line",[39m
[31m+   "missing-line screening_reasons() — browser-callable, no manifest line",[39m
[31m+ ][39m

[36m [2m❯[22m scripts/doors/check-doors.test.ts:[2m1439:93[22m[39m
    [90m1437|[39m     () [33m=>[39m {
    [90m1438|[39m       [35mconst[39m findings [33m=[39m [34mallow[39m([34mstaticFindings[39m([33mROOT[39m))[33m;[39m
    [90m1439|[39m       expect(findings.map((finding) => `${finding.kind} ${finding.key}…
    [90m   |[39m                                                                                             [31m^[39m
    [90m1440|[39m         [][33m,[39m
    [90m1441|[39m       )[33m;[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯[22m[39m


[2m Test Files [22m [1m[31m3 failed[39m[22m[2m | [22m[1m[32m842 passed[39m[22m[90m (845)[39m
[2m      Tests [22m [1m[31m4 failed[39m[22m[2m | [22m[1m[32m5242 passed[39m[22m[90m (5246)[39m
[2m   Start at [22m 10:11:39
[2m   Duration [22m 539.53s[2m (transform 18.73s, setup 313.21s, import 168.44s, tests 481.93s, environment 536.51s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/fd8f46ce-786e-44b4-9305-7cc78f60087e' before making global git config changes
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
check-doors static FAIL: callee-code-missing admin_commit_attribute_import(jsonb,jsonb,text,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261201144300_cc6d5176-30fd-4e14-b655-20fd5667614c.sql:22)
check-doors static FAIL: callee-code-missing admin_commit_category_import(jsonb,text,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115021800_c4b183c2-9633-4e24-a19f-d804ba1c36af.sql:43)
check-doors static FAIL: callee-code-missing admin_delete_attribute(uuid,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261201144500_314bed3b-2379-4fe8-9219-d308943d1f3a.sql:22)
check-doors static FAIL: callee-code-missing admin_edit_listing(uuid,jsonb,text,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261118012400_64aca671-da4e-4957-9b60-d2507bbdec58.sql:52)
check-doors static FAIL: callee-code-missing admin_merge_attributes(uuid,uuid[]) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261201144500_314bed3b-2379-4fe8-9219-d308943d1f3a.sql:76)
check-doors static FAIL: callee-code-missing admin_move_listing(uuid,text,text,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261118012400_64aca671-da4e-4957-9b60-d2507bbdec58.sql:34)
check-doors static FAIL: callee-code-missing admin_retire_category(uuid,uuid) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115021400_e6e74b07-1ee3-4c3d-b12f-9ad8684eead4.sql:149)
check-doors static FAIL: callee-code-missing admin_review_listing(uuid,text,text,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261126003400_97e8761d-647e-41cc-baab-ae64a424e85c.sql:45)
check-doors static FAIL: callee-code-missing admin_set_listing_tier(uuid,text,text,text,integer) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261118012500_f28efa6b-af25-4885-a95e-c9651318213a.sql:36)
check-doors static FAIL: callee-code-missing admin_undo_attribute_import(uuid) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261201144400_44bfbb59-ad61-46b3-af66-1b0f4c35a9c7.sql:22)
check-doors static FAIL: callee-code-missing admin_undo_category_import(uuid) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115021900_be051beb-53e0-4b2e-8626-c8790cbc26f8.sql:41)
check-doors static FAIL: callee-code-missing admin_undo_listing_edit(uuid,timestamp with time zone,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261118012200_8af8d6de-451a-42f7-9f4a-6d34dcd7cdc5.sql:32)
check-doors static FAIL: callee-code-missing admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261201144400_44bfbb59-ad61-46b3-af66-1b0f4c35a9c7.sql:286)
check-doors static FAIL: callee-code-missing copy_my_listing(uuid) postingHeld — screening_posting_gate(uuid) refuses postingHeld, which the line lacks (supabase/migrations/20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql:164)
check-doors static FAIL: callee-code-missing copy_my_listing(uuid) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql:164)
check-doors static FAIL: callee-code-missing copy_my_listing(uuid) unknownDial — screening_dial(text,text) refuses unknownDial, which the line lacks (supabase/migrations/20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql:164)
check-doors static FAIL: callee-code-missing edit_my_listing(uuid,jsonb,uuid[],text) postingHeld — screening_posting_gate(uuid) refuses postingHeld, which the line lacks (supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql:37)
check-doors static FAIL: callee-code-missing edit_my_listing(uuid,jsonb,uuid[],text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql:37)
check-doors static FAIL: callee-code-missing edit_my_listing(uuid,jsonb,uuid[],text) unknownDial — screening_dial(text,text) refuses unknownDial, which the line lacks (supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql:37)
check-doors static FAIL: callee-code-missing mark_sold(uuid) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115203600_538bb297-4aee-455b-b147-34a6188e261d.sql:40)
check-doors static FAIL: callee-code-missing move_listing_photo(uuid,uuid,integer) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115203300_8ab7c960-9744-4017-a6e9-208155eccc58.sql:39)
check-doors static FAIL: callee-code-missing publish_listing(uuid,uuid[],text) postingHeld — screening_posting_gate(uuid) refuses postingHeld, which the line lacks (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:80)
check-doors static FAIL: callee-code-missing publish_listing(uuid,uuid[],text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:80)
check-doors static FAIL: callee-code-missing publish_listing(uuid,uuid[],text) unknownDial — screening_dial(text,text) refuses unknownDial, which the line lacks (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:80)
check-doors static FAIL: callee-code-missing remove_listing_photo(uuid,uuid) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115203300_8ab7c960-9744-4017-a6e9-208155eccc58.sql:93)
check-doors static FAIL: callee-code-missing renew_listing(uuid,uuid[],text) postingHeld — screening_posting_gate(uuid) refuses postingHeld, which the line lacks (supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql:394)
check-doors static FAIL: callee-code-missing renew_listing(uuid,uuid[],text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql:394)
check-doors static FAIL: callee-code-missing renew_listing(uuid,uuid[],text) unknownDial — screening_dial(text,text) refuses unknownDial, which the line lacks (supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql:394)
check-doors static FAIL: callee-code-missing resume_listing(uuid) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115203700_3e9620aa-fd11-40d9-9b50-7f766c838db9.sql:104)
check-doors static FAIL: callee-code-missing set_cover_photo(uuid,uuid) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115203300_8ab7c960-9744-4017-a6e9-208155eccc58.sql:133)
check-doors static FAIL: callee-code-missing set_listing_level(uuid,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115204000_5cf2054f-b6e7-4140-a187-6d0ec7a419dd.sql:40)
check-doors static FAIL: callee-code-missing set_listing_photos_soon(uuid,boolean) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115203800_c57c863c-b032-4ed8-a6a6-fd3e6ebab4c7.sql:38)
check-doors static FAIL: callee-code-missing set_listing_pin(uuid,numeric,numeric,text,text,smallint,text) postingHeld — screening_posting_gate(uuid) refuses postingHeld, which the line lacks (supabase/migrations/20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql:226)
check-doors static FAIL: callee-code-missing set_listing_pin(uuid,numeric,numeric,text,text,smallint,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql:226)
check-doors static FAIL: callee-code-missing set_listing_pin(uuid,numeric,numeric,text,text,smallint,text) unknownDial — screening_dial(text,text) refuses unknownDial, which the line lacks (supabase/migrations/20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql:226)
check-doors static FAIL: callee-code-missing set_listing_reach(uuid,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115204000_5cf2054f-b6e7-4140-a187-6d0ec7a419dd.sql:128)
check-doors static FAIL: callee-code-missing set_listing_reserved(uuid,boolean) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261115203600_538bb297-4aee-455b-b147-34a6188e261d.sql:74)
check-doors static FAIL: callee-code-missing submit_listing(uuid,smallint,uuid,text,text,text,jsonb,text,numeric,character,text,timestamp with time zone,uuid[],jsonb,integer,boolean) postingHeld — screening_posting_gate(uuid) refuses postingHeld, which the line lacks (supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql:257)
check-doors static FAIL: callee-code-missing submit_listing(uuid,smallint,uuid,text,text,text,jsonb,text,numeric,character,text,timestamp with time zone,uuid[],jsonb,integer,boolean) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql:257)
check-doors static FAIL: callee-code-missing submit_listing(uuid,smallint,uuid,text,text,text,jsonb,text,numeric,character,text,timestamp with time zone,uuid[],jsonb,integer,boolean) unknownDial — screening_dial(text,text) refuses unknownDial, which the line lacks (supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql:257)
check-doors static FAIL: callee-code-missing transition_listing(uuid,text) staleAppeal — screening_appeal_close_core(uuid,text,uuid) refuses staleAppeal, which the line lacks (supabase/migrations/20261118012600_f4b5a77e-d92d-434c-b464-faed97296c53.sql:37)
check-doors static FAIL: chain-asks-further admin_move_listing screening:decide gate — listings:enforce door also asks screening:decide (supabase/migrations/20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql:83)
check-doors static FAIL: chain-asks-further admin_move_listing screening:decide step — listings:enforce door also asks screening:decide (supabase/migrations/20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql:83)
check-doors static FAIL: chain-asks-further admin_review_listing screening:decide gate — listings:review door also asks screening:decide (supabase/migrations/20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql:83)
check-doors static FAIL: chain-asks-further admin_review_listing screening:decide step — listings:review door also asks screening:decide (supabase/migrations/20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql:83)
check-doors static FAIL: class-mismatch publish_listing(uuid,uuid[],text) — codes badValue,illegalTransition,listingNotPlaced,notYourListing,paused,postingHeld,staleAppeal,tooManyTries,unknownDial for the line's illegalTransition,listingNotPlaced,notYourListing,paused (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:80)
check-doors static FAIL: door-writes-unowned admin_move_listing screening_appeals — [listings:enforce] writes screening_appeals (owner none) (supabase/migrations/20261118012400_64aca671-da4e-4957-9b60-d2507bbdec58.sql:34)
check-doors static FAIL: door-writes-unowned admin_move_listing screening_readings — [listings:enforce] writes screening_readings (owner screening) (supabase/migrations/20261118012400_64aca671-da4e-4957-9b60-d2507bbdec58.sql:34)
check-doors static FAIL: door-writes-unowned admin_review_listing screening_appeals — [listings:review] writes screening_appeals (owner none) (supabase/migrations/20261126003400_97e8761d-647e-41cc-baab-ae64a424e85c.sql:45)
check-doors static FAIL: door-writes-unowned admin_review_listing screening_readings — [listings:review] writes screening_readings (owner screening) (supabase/migrations/20261126003400_97e8761d-647e-41cc-baab-ae64a424e85c.sql:45)
check-doors static FAIL: filter-off-helper admin_open_screening_market(character,text) — p_country (country) not read through the list rule (door_filter_countries / door_filter_categories) (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:213)
check-doors static FAIL: filter-off-helper admin_set_screening_dial(text,character,numeric,text) — p_country (country) not read through the list rule (door_filter_countries / door_filter_categories) (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:36)
check-doors static FAIL: filter-off-helper admin_set_screening_policy(text,text,character,boolean,text) — p_country (country) not read through the list rule (door_filter_countries / door_filter_categories) (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:132)
check-doors static FAIL: grant-without-caller admin_decide_appeal(uuid,text,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql:33)
check-doors static FAIL: grant-without-caller admin_decide_exception(uuid,text,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql:34)
check-doors static FAIL: grant-without-caller admin_open_screening_market(character,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:213)
check-doors static FAIL: grant-without-caller admin_screening_dials() — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:147)
check-doors static FAIL: grant-without-caller admin_screening_exceptions(text,integer,integer) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:206)
check-doors static FAIL: grant-without-caller admin_screening_log(uuid,text,timestamp with time zone,timestamp with time zone,integer,integer) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:277)
check-doors static FAIL: grant-without-caller admin_screening_overview() — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:65)
check-doors static FAIL: grant-without-caller admin_screening_policy() — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:181)
check-doors static FAIL: grant-without-caller admin_seal_screening_dial(text,numeric,numeric,numeric,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:233)
check-doors static FAIL: grant-without-caller admin_set_screening_dial(text,character,numeric,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:36)
check-doors static FAIL: grant-without-caller admin_set_screening_policy(text,text,character,boolean,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:132)
check-doors static FAIL: grant-without-caller admin_stop_screening(text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:182)
check-doors static FAIL: grant-without-caller appeal_listing(uuid,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:267)
check-doors static FAIL: grant-without-caller appeal_to_person(uuid) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql:97)
check-doors static FAIL: grant-without-caller my_listing_result(uuid) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql:118)
check-doors static FAIL: grant-without-caller screening_reasons() — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql:241)
check-doors static FAIL: missing-line admin_decide_appeal(uuid,text,text) — browser-callable, no manifest line (supabase/migrations/20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql:33)
check-doors static FAIL: missing-line admin_decide_exception(uuid,text,text) — browser-callable, no manifest line (supabase/migrations/20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql:34)
check-doors static FAIL: missing-line admin_open_screening_market(character,text) — browser-callable, no manifest line (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:213)
check-doors static FAIL: missing-line admin_screening_dials() — browser-callable, no manifest line (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:147)
check-doors static FAIL: missing-line admin_screening_exceptions(text,integer,integer) — browser-callable, no manifest line (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:206)
check-doors static FAIL: missing-line admin_screening_log(uuid,text,timestamp with time zone,timestamp with time zone,integer,integer) — browser-callable, no manifest line (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:277)
check-doors static FAIL: missing-line admin_screening_overview() — browser-callable, no manifest line (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:65)
check-doors static FAIL: missing-line admin_screening_policy() — browser-callable, no manifest line (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:181)
check-doors static FAIL: missing-line admin_seal_screening_dial(text,numeric,numeric,numeric,text) — browser-callable, no manifest line (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:233)
check-doors static FAIL: missing-line admin_set_screening_dial(text,character,numeric,text) — browser-callable, no manifest line (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:36)
check-doors static FAIL: missing-line admin_set_screening_policy(text,text,character,boolean,text) — browser-callable, no manifest line (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:132)
```

### Tail (last 60 lines)

```text
check-doors static FAIL: grant-without-caller admin_decide_appeal(uuid,text,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql:33)
check-doors static FAIL: grant-without-caller admin_decide_exception(uuid,text,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql:34)
check-doors static FAIL: grant-without-caller admin_open_screening_market(character,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:213)
check-doors static FAIL: grant-without-caller admin_screening_dials() — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:147)
check-doors static FAIL: grant-without-caller admin_screening_exceptions(text,integer,integer) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:206)
check-doors static FAIL: grant-without-caller admin_screening_log(uuid,text,timestamp with time zone,timestamp with time zone,integer,integer) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:277)
check-doors static FAIL: grant-without-caller admin_screening_overview() — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:65)
check-doors static FAIL: grant-without-caller admin_screening_policy() — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:181)
check-doors static FAIL: grant-without-caller admin_seal_screening_dial(text,numeric,numeric,numeric,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:233)
check-doors static FAIL: grant-without-caller admin_set_screening_dial(text,character,numeric,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:36)
check-doors static FAIL: grant-without-caller admin_set_screening_policy(text,text,character,boolean,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:132)
check-doors static FAIL: grant-without-caller admin_stop_screening(text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:182)
check-doors static FAIL: grant-without-caller appeal_listing(uuid,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:267)
check-doors static FAIL: grant-without-caller appeal_to_person(uuid) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql:97)
check-doors static FAIL: grant-without-caller my_listing_result(uuid) — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql:118)
check-doors static FAIL: grant-without-caller screening_reasons() — a browser grant nothing in the tree calls by name (supabase/migrations/20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql:241)
check-doors static FAIL: missing-line admin_decide_appeal(uuid,text,text) — browser-callable, no manifest line (supabase/migrations/20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql:33)
check-doors static FAIL: missing-line admin_decide_exception(uuid,text,text) — browser-callable, no manifest line (supabase/migrations/20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql:34)
check-doors static FAIL: missing-line admin_open_screening_market(character,text) — browser-callable, no manifest line (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:213)
check-doors static FAIL: missing-line admin_screening_dials() — browser-callable, no manifest line (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:147)
check-doors static FAIL: missing-line admin_screening_exceptions(text,integer,integer) — browser-callable, no manifest line (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:206)
check-doors static FAIL: missing-line admin_screening_log(uuid,text,timestamp with time zone,timestamp with time zone,integer,integer) — browser-callable, no manifest line (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:277)
check-doors static FAIL: missing-line admin_screening_overview() — browser-callable, no manifest line (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:65)
check-doors static FAIL: missing-line admin_screening_policy() — browser-callable, no manifest line (supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql:181)
check-doors static FAIL: missing-line admin_seal_screening_dial(text,numeric,numeric,numeric,text) — browser-callable, no manifest line (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:233)
check-doors static FAIL: missing-line admin_set_screening_dial(text,character,numeric,text) — browser-callable, no manifest line (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:36)
check-doors static FAIL: missing-line admin_set_screening_policy(text,text,character,boolean,text) — browser-callable, no manifest line (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:132)
check-doors static FAIL: missing-line admin_stop_screening(text) — browser-callable, no manifest line (supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql:182)
check-doors static FAIL: missing-line appeal_listing(uuid,text) — browser-callable, no manifest line (supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql:267)
check-doors static FAIL: missing-line appeal_to_person(uuid) — browser-callable, no manifest line (supabase/migrations/20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql:97)
check-doors static FAIL: missing-line my_listing_result(uuid) — browser-callable, no manifest line (supabase/migrations/20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql:118)
check-doors static FAIL: missing-line screening_reasons() — browser-callable, no manifest line (supabase/migrations/20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql:241)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/0f1f1cb8-d817-4173-bbe4-74aec8c14df7' before making global git config changes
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
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261204060000_a09fe317-4b0d-410d-a7be-6d794e6263e9.sql
  - 20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql
  - 20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql
  - 20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql
  - 20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql
  - 20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql
  - 20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql
  - 20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql
  - 20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql
  - 20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql
STAGING BEHIND: apply 20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261204060000_a09fe317-4b0d-410d-a7be-6d794e6263e9.sql
  - 20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql
  - 20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql
  - 20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql
  - 20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql
  - 20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql
  - 20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql
  - 20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql
  - 20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql
  - 20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql
STAGING BEHIND: apply 20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/a3adc85f-11e0-4b9d-8cf1-1c249f44f83f' before making global git config changes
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

## E2E (Playwright, ethio-staging) — failure

### Evidence lines

```text
[36;1m  || echo "::warning::DEC-030 flake-ledger pass failed"[0m
[36;1mPUBLISH_EVIDENCE_PREPARE='if [ -f "$EVIDENCE_DIR/docs/tracking/flake-ledger.md" ]; then cp "$EVIDENCE_DIR/docs/tracking/flake-ledger.md" docs/tracking/flake-ledger.md && { E2E_FLAKE_ONLY=1 bun scripts/e2e-failure-report.ts || echo "::warning::DEC-030 flake-ledger re-append failed"; }; fi' \[0m
[36;1m  echo "::error::E2E failure reporter self-test failed (exit ${selftest})"[0m
Self-test OK: DEC-087 timing census (real local capture: wall time, per-file sums, 15 slowest, coverage gap, both forms), DEC-083 server-error census and DEC-084 a11y line (real local capture: 54 lines counted uncapped, one off-allowlist message named with the tests that finished next (INC-398), quiet line, both forms), DEC-059 post-test band (real shard-6 capture: the [e2e:teardown] fetch-failed line and the trailing Error: block extracted and rendered under 'Post-test errors: shard 6', no test line leaked, no count changed, green form names its warning count), DEC-030 flake ledger (flaky leaves the failure list, is rendered and ledgered; a clean red renders no ledger), INC-1175 STAGING-SINK label (the spliced capture's failure labelled, its sibling and the unspliced capture not), attempt line (INC-100), failures, quoted error-context, missing-context branch, source labels, crash quoting, redaction, all three artifact layouts, describe-nested titlePath matching, the [ssr-error] and [client-error] tag-greps, the containment fallback (switcher slug + its refusal of a foreign directory), the zero-test wipeout case (real empty capture), malformed-results survival, the REPORTER ERROR path, Playwright's exact output-directory name (INC-429: two real captures, two names computed by Playwright 1.58.1) and the flake ledger's one line per test, source and run (INC-495) and the errors outside any test, from the results file and from the log's summary, on both forms (INC-589: a real capture whose two tests passed and whose run exited 1) verified (real captured fixtures).
[36;1m      echo "::error::E2E: ${lanes} lane(s) died in infrastructure before any test (${steps}) — re-run the failed jobs"[0m
[36;1m      echo "::error::E2E failed — see ${evidence}"[0m
##[error]E2E failed — see docs/tracking/branches/cursor/stage2-a/e2e-last-failure.md
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
Flake ledger: appended 1 line(s) to docs/tracking/flake-ledger.md; 0 already there for this run (INC-495).
publish-evidence: published docs/tracking/branches/cursor/stage2-a/e2e-last-failure.md docs/tracking/flake-ledger.md docs/tracking/branches/cursor/stage2-a/lane-weights.json to ci-evidence.
##[group]Run echo "lanes=failure"
[36;1mecho "lanes=failure"[0m
[36;1mif [ "failure" = "skipped" ] && [ "$DOCS_ONLY" = "true" ]; then[0m
[36;1m  echo "Lanes: ${LANES_LINE}"[0m
[36;1m  exit 0[0m
[36;1mfi[0m
[36;1mif [ "failure" != "success" ]; then[0m
[36;1m  class=$(head -n 1 e2e-verdict-class.txt 2>/dev/null || echo TESTS)[0m
[36;1m  case "$class" in[0m
[36;1m    "INFRA "*)[0m
[36;1m      read -r _ lanes steps <<< "$class"[0m
[36;1m      echo "::error::E2E: ${lanes} lane(s) died in infrastructure before any test (${steps}) — re-run the failed jobs"[0m
[36;1m      ;;[0m
[36;1m    *)[0m
[36;1m      evidence=$(bash scripts/publish-evidence.sh --print-path "$EVIDENCE_REF" docs/tracking/e2e-last-failure.md) ||[0m
[36;1m        evidence="no evidence file (publish-evidence.sh refused the ref)"[0m
[36;1m      echo "::error::E2E failed — see ${evidence}"[0m
[36;1m      ;;[0m
[36;1m  esac[0m
[36;1m  exit 1[0m
[36;1mfi[0m
[36;1mecho "Every temporary-backend lane passed (the email lane included)."[0m
shell: /usr/bin/bash -e {0}
env:
  DOCS_ONLY: false
  LANES_LINE: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0469cbf820d8… (0 read)
  EVIDENCE_REF: cursor/stage2-a
##[endgroup]
lanes=failure
##[error]E2E failed — see docs/tracking/branches/cursor/stage2-a/e2e-last-failure.md
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/55dc76b3-73a9-4dbb-9abb-040933c4755a' before making global git config changes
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
