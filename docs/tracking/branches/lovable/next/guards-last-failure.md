# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46530498584
- Commit: `95c2e77aed59aecd61d842a1e0b64b6fa8691bd5`
- Attempt: 1
- Written (UTC): 2026-11-30T23:11:02.261Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Component tests — failure

### Evidence lines

```text
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 853[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 2591[2mms[22m[39m
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mTRR-5 a failed chunk marks only its keys providerUnavailable, writes nothing for them and writes the other chunk
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mRFL-2 a flag read-back that fails answers flagged null with flagRead failed, logged — never 0, the writes reported
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
     [33m[2m✓[22m[39m CFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand [33m 304[2mms[22m[39m
     [33m[2m✓[22m[39m SMP-10 an ads page is read once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed or past-the-last page is never held (INC-1392) [33m 1903[2mms[22m[39m
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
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
     [33m[2m✓[22m[39m CF-SESSION-1 every reader of currentSession() reads its `failed` [33m 1583[2mms[22m[39m
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 439[2mms[22m[39m
[90mstderr[2m | src/components/ui/overlay-facade-failure.test.tsx[2m > [22m[2mthe overlay facades when the module fails to arrive (DEC-259, DEC-260)[2m > [22m[2mOVF-16 a failed download keeps the closed dialog; the next click asks again and opens it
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
[90mstderr[2m | src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22m[2mUFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10
[90mstderr[2m | src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22m[2mUFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10
[90mstderr[2m | src/server/first-screen.test.ts[2m > [22m[2mreadFirstFeedPage (D234 S5)[2m > [22m[2mFSP-5 a refused or failed feed read: no first page (the browser reads as before)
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
```

### Tail (last 60 lines)

```text
[31m+ Browse-path guard [7mFAILED: 4 file(s) import the RBAC permission seam outside the allowlist:[27m[39m
[31m+   - src/routes/admin.legal_.edit.tsx[39m
[31m+   - src/features/admin/legal/legal-version-view.tsx[39m
[31m+   - src/features/admin/legal/legal-editor-acts.test.tsx[39m
[31m+   - src/features/admin/legal/legal-page.tsx[39m
[31m+ The permission seam belongs to the admin chunk. Do not pull it onto the browse path.[39m
[31m+[39m

[36m [2m❯[22m scripts/check-browse-imports.test.ts:[2m69:57[22m[39m
    [90m 67|[39m     () [33m=>[39m {
    [90m 68|[39m       [35mconst[39m ci [33m=[39m [34mguard[39m([32m"src"[39m)[33m;[39m
    [90m 69|[39m       expect(ci.out, "src from the root, as CI's step").toContain("Bro…
    [90m   |[39m                                                         [31m^[39m
    [90m 70|[39m       [34mexpect[39m(ci[33m.[39mstatus[33m,[39m [32m"src from the root, as CI's step"[39m)[33m.[39m[34mtoBe[39m([34m0[39m)[33m;[39m
    [90m 71|[39m       [34mexpect[39m([34mguard[39m([34mjoin[39m([33mROOT[39m[33m,[39m [32m"src"[39m))[33m.[39mstatus)[33m.[39m[34mtoBe[39m([34m0[39m)[33m;[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m


[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m821 passed[39m[22m[90m (822)[39m
[2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m5050 passed[39m[22m[90m (5051)[39m
[2m   Start at [22m 22:52:16
[2m   Duration [22m 583.34s[2m (transform 18.68s, setup 340.88s, import 169.83s, tests 493.72s, environment 616.55s)[22m


##[error]AssertionError: src from the root, as CI's step: expected 'Browse-path guard FAILED: 4 file(s) i…' to contain 'Browse-path guard OK'

- Expected
+ Received

- Browse-path guard OK
+ Browse-path guard FAILED: 4 file(s) import the RBAC permission seam outside the allowlist:
+   - src/routes/admin.legal_.edit.tsx
+   - src/features/admin/legal/legal-version-view.tsx
+   - src/features/admin/legal/legal-editor-acts.test.tsx
+   - src/features/admin/legal/legal-page.tsx
+ The permission seam belongs to the admin chunk. Do not pull it onto the browse path.
+

 ❯ scripts/check-browse-imports.test.ts:69:57


error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/90c2e602-8ea0-4f59-99b2-19f4664b6a62' before making global git config changes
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

## Browse-path guard (no RBAC seam on the marketplace path, with self-test) — failure

### Evidence lines

```text
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
##[endgroup]
##[group]Fetching the repository
[command]/usr/bin/git -c protocol.version=2 fetch --no-tags --prune --no-recurse-submodules --depth=1 origin +ba0acfb308a19e0641a68eccec0a3392d328804c:refs/remotes/pull/150/merge
From https://github.com/tesfayekb/ethio-marketplace
 * [new ref]         ba0acfb308a19e0641a68eccec0a3392d328804c -> pull/150/merge
##[endgroup]
##[group]Determining the checkout info
##[endgroup]
[command]/usr/bin/git sparse-checkout disable
[command]/usr/bin/git config --local --unset-all extensions.worktreeConfig
##[group]Checking out the ref
[command]/usr/bin/git checkout --progress --force refs/remotes/pull/150/merge
Note: switching to 'refs/remotes/pull/150/merge'.

You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.

If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:

  git switch -c <new-branch-name>

Or undo this operation with:

  git switch -

Turn off this advice by setting config variable advice.detachedHead to false

HEAD is now at ba0acfb Merge 95c2e77aed59aecd61d842a1e0b64b6fa8691bd5 into f9d56f04a6f0729d2c0c2a81445648ca56a521d3
##[endgroup]
[command]/usr/bin/git log -1 --format=%H
ba0acfb308a19e0641a68eccec0a3392d328804c
##[group]Run bash scripts/check-browse-imports.sh src
[36;1mbash scripts/check-browse-imports.sh src[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
Browse-path guard FAILED: 4 file(s) import the RBAC permission seam outside the allowlist:
  - src/routes/admin.legal_.edit.tsx
  - src/features/admin/legal/legal-version-view.tsx
  - src/features/admin/legal/legal-editor-acts.test.tsx
  - src/features/admin/legal/legal-page.tsx
The permission seam belongs to the admin chunk. Do not pull it onto the browse path.
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/90800a1b-106e-4f05-b53f-60707303f225' before making global git config changes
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
