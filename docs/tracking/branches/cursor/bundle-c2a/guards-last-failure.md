# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46245980582
- Commit: `4f4a3438f297f5e00da2b990949d6a6d0d29daf6`
- Attempt: 1
- Written (UTC): 2026-11-29T09:24:15.409Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## E2E preflight (migration parity, staging) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  - 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql
STAGING BEHIND: apply 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
STAGING BEHIND: apply 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261129081000_b228fec7-0b7a-4146-9fc2-ce2ca6d32a15.sql
  - 20261129081100_8680e0d2-2d3a-4a3c-9f0d-6c1b1b8d5e41.sql
  - 20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql
  - 20261129081300_dbd6ac0b-3f7e-4e51-a9c4-7d1e6b2a8f90.sql
  - 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql
STAGING BEHIND: apply 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
STAGING BEHIND: apply 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261129081000_b228fec7-0b7a-4146-9fc2-ce2ca6d32a15.sql
  - 20261129081100_8680e0d2-2d3a-4a3c-9f0d-6c1b1b8d5e41.sql
  - 20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql
  - 20261129081300_dbd6ac0b-3f7e-4e51-a9c4-7d1e6b2a8f90.sql
  - 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql
STAGING BEHIND: apply 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
STAGING BEHIND: apply 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261129081000_b228fec7-0b7a-4146-9fc2-ce2ca6d32a15.sql
  - 20261129081100_8680e0d2-2d3a-4a3c-9f0d-6c1b1b8d5e41.sql
  - 20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql
  - 20261129081300_dbd6ac0b-3f7e-4e51-a9c4-7d1e6b2a8f90.sql
  - 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql
STAGING BEHIND: apply 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
STAGING BEHIND: apply 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261129081000_b228fec7-0b7a-4146-9fc2-ce2ca6d32a15.sql
  - 20261129081100_8680e0d2-2d3a-4a3c-9f0d-6c1b1b8d5e41.sql
  - 20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql
  - 20261129081300_dbd6ac0b-3f7e-4e51-a9c4-7d1e6b2a8f90.sql
  - 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql
STAGING BEHIND: apply 20261129081400_5b0e8c3a-6f21-4d7b-9a14-c3e2d0b7f815.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/9affb859-3d3a-4c82-954c-3b491908dce4' before making global git config changes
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

## Component tests — failure

### Evidence lines

```text
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 1343[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 3575[2mms[22m[39m
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mTRR-5 a failed chunk marks only its keys providerUnavailable, writes nothing for them and writes the other chunk
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mRFL-2 a flag read-back that fails answers flagged null with flagRead failed, logged — never 0, the writes reported
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
     [33m[2m✓[22m[39m CFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand [33m 444[2mms[22m[39m
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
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
   [33m[2m✓[22m[39m UFW-33 a failed identity read says so and Retry reads it again uf:S7s7.1 [33m 391[2mms[22m[39m
     [33m[2m✓[22m[39m CF-SESSION-1 every reader of currentSession() reads its `failed` [33m 2249[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 668[2mms[22m[39m
[90mstderr[2m | src/components/ui/overlay-facade-failure.test.tsx[2m > [22m[2mthe overlay facades when the module fails to arrive (DEC-259, DEC-260)[2m > [22m[2mOVF-16 a failed download keeps the closed dialog; the next click asks again and opens it
     [33m[2m✓[22m[39m OVF-9 a failed download keeps the closed trigger; the next press asks again and opens the menu [33m 407[2mms[22m[39m
[90mstderr[2m | src/features/admin-listings/listings-page-states.test.tsx[2m > [22m[2mAll listings (UF-2)[2m > [22m[2mUFA-15 loading, empty, a failed read with Retry, and a pager that asks for the next page uf:A5.11
[90mstderr[2m | src/features/admin-listings/listings-page-states.test.tsx[2m > [22m[2mAll listings (UF-2)[2m > [22m[2mUFA-15 loading, empty, a failed read with Retry, and a pager that asks for the next page uf:A5.11
[90mstdout[2m | src/routes/api/listings/identity.test.ts[2m > [22m[2mPOST /api/listings/identity on defineRoute (D1)[2m > [22m[2mAIV-1 an imitation verdict whose audit row failed is not acted on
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
 [31m❯[39m src/features/admin-monetisation/monetisation-page-states.test.tsx [2m([22m[2m3 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 6615[2mms[22m[39m
   [32m✓[39m UFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10[32m 165[2mms[22m[39m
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
```

### Tail (last 60 lines)

```text
    [90m121|[39m     }[33m,[39m
    [90m122|[39m     [33mTREE_SCAN_MS[39m[33m,[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯[22m[39m

[41m[1m FAIL [22m[49m src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22mUFA-71 product prices search by scope and currency, Columns toggle and next, previous and page size change rows uf:A25.7
[31m[1mError[22m: Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".[39m
[36m [2m❯[22m src/features/admin-monetisation/monetisation-page-states.test.tsx:[2m160:1[22m[39m
    [90m158|[39m   [34mforgetTableViewsForTests[39m()[33m;[39m
    [90m159|[39m })[33m;[39m
    [90m160|[39m it("UFA-71 product prices search by scope and currency, Columns toggle…
    [90m   |[39m [31m^[39m
    [90m161|[39m   state[33m.[39mlist[33m.[39m[34mmockResolvedValue[39m({
    [90m162|[39m     [33m...[39mconsoleData[33m,[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯[22m[39m


[2m Test Files [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m765 passed[39m[22m[90m (767)[39m
[2m      Tests [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m4777 passed[39m[22m[90m (4779)[39m
[2m   Start at [22m 09:09:36
[2m   Duration [22m 756.75s[2m (transform 23.86s, setup 445.99s, import 220.43s, tests 631.59s, environment 800.43s)[22m


##[error]AssertionError: expected 'src/routes/api/feed.ts:71 no family l…' to be '' // Object.is equality

- Expected
+ Received

+ src/routes/api/feed.ts:71 no family lists feed_page (unknownCategory, badSize, badCursor, unknownPlace)
+ src/server/seller-page.ts:23 no family lists seller_feed_page (badSize, badCursor, unknownSeller)

 ❯ scripts/conformance/door-words.test.ts:120:35



##[error]Error: Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 ❯ src/features/admin-monetisation/monetisation-page-states.test.tsx:160:1


error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/693838e4-fdb3-4c87-a18c-3c1b34879c99' before making global git config changes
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
src/features/ad-page/ad-page-refusals.ts(48,3): error TS2322: Type '{ readonly rateLimited: "adPage.contact.rateLimited"; readonly sellersCapReached: "adPage.contact.sellersCap"; readonly listingNotAvailable: "failure.gone"; }' is not assignable to type 'Words<{ doors: "reveal_listing_contact"; also: { sellersCapReached: "returned"; }; unreachable: { acceptanceRequired: "handled elsewhere: the ad page sends the person to the acceptance screen (certifyRefusal)"; }; }>'.
src/features/my-listings/my-listing.ts(270,3): error TS2322: Type '{ readonly rateLimited: "myListings.error.rateLimited"; readonly accountDeactivated: "myListings.error.deactivated"; readonly nothingChanged: "myListings.editBox.nothing"; ... 21 more ...; readonly contactInNote: "post.refusal.contactInNote"; }' is not assignable to type 'Words<{ doors: "copy_my_listing" | "edit_my_listing" | "mark_sold" | "renew_listing" | "resume_listing" | "set_listing_reserved" | "transition_listing"; also: { noFreeSlot: "returned"; renewOff: "returned"; renewNeedsExpired: "returned"; }; unreachable: { ...; }; generic: { ...; }; }>'.
src/features/posting/refusal-text.ts(175,3): error TS2322: Type '{ readonly required: "post.refusal.required"; readonly badValue: "post.refusal.badValue"; readonly badShape: "post.refusal.badShape"; readonly tooLong: "post.refusal.tooLong"; ... 73 more ...; readonly categoryInactive: "post.refusal.categoryClosed"; }' is not assignable to type 'Words<{ doors: "change_home_country" | "check_seller_alias" | "clear_seller_place" | "get_posting_schema" | "my_listing_private" | "publish_listing" | "save_posting_identity" | "save_seller_place" | "set_listing_photos_soon" | "set_listing_pin" | "submit_listing"; also: { ...; }; }>'.
##[error]Process completed with exit code 2.
```

### Tail (last 60 lines)

```text
+ @tanstack/react-query@5.101.1
+ @tanstack/react-router@1.170.41
+ @tanstack/react-start@1.168.60
+ @tanstack/router-plugin@1.168.42
+ @types/pngjs@6.0.5
+ class-variance-authority@0.7.1
+ clsx@2.1.1
+ cmdk@1.1.1
+ date-fns@4.1.0
+ embla-carousel-react@8.6.0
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
+ react-hook-form@7.73.1
+ react-resizable-panels@4.10.0
+ recharts@2.15.4
+ sonner@2.0.7
+ tailwind-merge@3.5.0
+ tailwindcss@4.2.4
+ tw-animate-css@1.4.0
+ vaul@1.1.2
+ vite-tsconfig-paths@6.1.1
+ zod@4.6.7

542 packages installed [1.89s]
##[group]Run bun run typecheck
[36;1mbun run typecheck[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
$ tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json
src/features/ad-page/ad-page-refusals.ts(48,3): error TS2322: Type '{ readonly rateLimited: "adPage.contact.rateLimited"; readonly sellersCapReached: "adPage.contact.sellersCap"; readonly listingNotAvailable: "failure.gone"; }' is not assignable to type 'Words<{ doors: "reveal_listing_contact"; also: { sellersCapReached: "returned"; }; unreachable: { acceptanceRequired: "handled elsewhere: the ad page sends the person to the acceptance screen (certifyRefusal)"; }; }>'.
  Property 'paused' is missing in type '{ readonly rateLimited: "adPage.contact.rateLimited"; readonly sellersCapReached: "adPage.contact.sellersCap"; readonly listingNotAvailable: "failure.gone"; }' but required in type '{ readonly listingNotAvailable: "admin.screening.guide.col.seller" | "admin.monetisation.markets.guide.what" | "admin.monetisation.markets.guide.col.market" | "admin.monetisation.markets.guide.col.freeAds" | ... 3665 more ... | "admin.translations.error.unknownTranslation"; readonly paused: "admin.screening.guide.co...'.
src/features/my-listings/my-listing.ts(270,3): error TS2322: Type '{ readonly rateLimited: "myListings.error.rateLimited"; readonly accountDeactivated: "myListings.error.deactivated"; readonly nothingChanged: "myListings.editBox.nothing"; ... 21 more ...; readonly contactInNote: "post.refusal.contactInNote"; }' is not assignable to type 'Words<{ doors: "copy_my_listing" | "edit_my_listing" | "mark_sold" | "renew_listing" | "resume_listing" | "set_listing_reserved" | "transition_listing"; also: { noFreeSlot: "returned"; renewOff: "returned"; renewNeedsExpired: "returned"; }; unreachable: { ...; }; generic: { ...; }; }>'.
  Property 'paused' is missing in type '{ readonly rateLimited: "myListings.error.rateLimited"; readonly accountDeactivated: "myListings.error.deactivated"; readonly nothingChanged: "myListings.editBox.nothing"; ... 21 more ...; readonly contactInNote: "post.refusal.contactInNote"; }' but required in type '{ readonly listingNotFound: "admin.screening.guide.col.seller" | "admin.monetisation.markets.guide.what" | "admin.monetisation.markets.guide.col.market" | "admin.monetisation.markets.guide.col.freeAds" | ... 3665 more ... | "admin.translations.error.unknownTranslation"; ... 19 more ...; readonly streetTooLong: "admi...'.
src/features/posting/refusal-text.ts(175,3): error TS2322: Type '{ readonly required: "post.refusal.required"; readonly badValue: "post.refusal.badValue"; readonly badShape: "post.refusal.badShape"; readonly tooLong: "post.refusal.tooLong"; ... 73 more ...; readonly categoryInactive: "post.refusal.categoryClosed"; }' is not assignable to type 'Words<{ doors: "change_home_country" | "check_seller_alias" | "clear_seller_place" | "get_posting_schema" | "my_listing_private" | "publish_listing" | "save_posting_identity" | "save_seller_place" | "set_listing_photos_soon" | "set_listing_pin" | "submit_listing"; also: { ...; }; }>'.
  Property 'paused' is missing in type '{ readonly required: "post.refusal.required"; readonly badValue: "post.refusal.badValue"; readonly badShape: "post.refusal.badShape"; readonly tooLong: "post.refusal.tooLong"; ... 73 more ...; readonly categoryInactive: "post.refusal.categoryClosed"; }' but required in type '{ readonly listingNotFound: "admin.screening.guide.col.seller" | "admin.monetisation.markets.guide.what" | "admin.monetisation.markets.guide.col.market" | "admin.monetisation.markets.guide.col.freeAds" | ... 3665 more ... | "admin.translations.error.unknownTranslation"; ... 17 more ...; readonly badZoom: "admin.scre...'.
##[error]Process completed with exit code 2.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/34931a99-89f1-4ac8-b555-7850380c8886' before making global git config changes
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
