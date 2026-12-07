# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47718779544
- Commit: `b9242e67bf3d2faa4f5a5566e8521c73eef39542`
- Attempt: 1
- Written (UTC): 2026-12-07T00:02:27.295Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Component tests — failure

### Evidence lines

```text
 [31m❯[39m scripts/conformance/briefs.test.ts [2m([22m[2m25 tests[22m[2m | [22m[31m4 failed[39m[2m)[22m[33m 1423[2mms[22m[39m
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 724[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 2300[2mms[22m[39m
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
     [33m[2m✓[22m[39m SMP-10 an ads page is read once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed or past-the-last page is never held (INC-1392) [33m 1504[2mms[22m[39m
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
[22m[39m[error-report] send failed unreachable
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 523[2mms[22m[39m
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstdout[2m | scripts/conformance/session-reads.test.ts[2m > [22m[2ma session that could not be read is unknown, never signed out (INC-914)[2m > [22m[2mCF-SESSION-1 every reader of currentSession() reads its `failed`
[22m[39m[session-reads] currentSession() calls: 22; without failed: 0
     [33m[2m✓[22m[39m CF-SESSION-1 every reader of currentSession() reads its `failed` [33m 1450[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWO-2 a failed ask for free names draws the failure notice with Retry, never no names (INC-1305)
[22m[39mfailure-notice post-who-alias-suggestions-failed server (reader pending)
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWO-2 a failed ask for free names draws the failure notice with Retry, never no names (INC-1305)
[22m[39mfailure-notice post-who-alias-suggestions-failed network
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mUFW-33 a failed identity read says so and Retry reads it again uf:S7s7.1
[22m[39mfailure-notice post-who-read-failed network
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWSF-3 a failed save that named no refusal keeps the line's own words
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
[90mstderr[2m | src/features/admin/translations/ai-bulk-bar.test.tsx[2m > [22m[2mAiBulkBar[2m > [22m[2mABB-U1 a failed count read draws the one notice, and Retry calls the count's read once
[90mstderr[2m | src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22m[2mUFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10
[90mstderr[2m | src/features/admin-monetisation/monetisation-page-states.test.tsx[2m > [22m[2mUFA-73 markets, levels and reach show loading, empty and failed catalogue states with Retry uf:A25.10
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
[90mstderr[2m | src/components/marketplace/feed-states.test.tsx[2m > [22m[2mUF-1 the feed[2m > [22m[2mUFP-2 a failed category lookup says so and Retry refreshes the page uf:S1.7
[22m[39mfailure-notice feed-category-failed server (reader pending)
[90mstderr[2m | src/components/marketplace/feed-states.test.tsx[2m > [22m[2mUF-1 the feed[2m > [22m[2mUFP-7 a failed next page shows its notice and Retry reads that page again uf:S1.19
```

### Tail (last 60 lines)

```text
    [90m 92|[39m   [35mconst[39m brief [33m=[39m [34mbriefInForce[39m([34mreadFileSync[39m([32m"roadmap.md"[39m[33m,[39m [32m"utf8"[39m))[33m;[39m
    [90m 93|[39m   if (brief === null) throw new Error("roadmap.md line 3 names no brie…
    [90m   |[39m                             [31m^[39m
    [90m 94|[39m   if (!existsSync(brief)) throw new Error(`the brief in force ${brief}…
    [90m 95|[39m   [35mconst[39m stem [33m=[39m brief[33m.[39m[34mslice[39m([32m`[39m[36m${[39m[33mBRIEFS[39m[36m}[39m[32m/`[39m[33m.[39mlength)[33m.[39m[34mreplace[39m([36m/\.md$/[39m[33m,[39m [32m""[39m)[33m;[39m
[90m [2m❯[22m scripts/conformance/briefs.test.ts:[2m112:32[22m[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯[22m[39m

[41m[1m FAIL [22m[49m scripts/conformance/briefs.test.ts[2m > [22ma GO obeys the brief laws by a script (DEC-361)[2m > [22mCF-BRIEF-17 every ruling of the brief in force is saved bare: its first line is the ruling's `RULING — …`; a planted wrapped ruling is named
[31m[1mError[22m: roadmap.md line 3 names no brief in force[39m
[36m [2m❯[22m inForce scripts/conformance/briefs.test.ts:[2m93:29[22m[39m
    [90m 91|[39m [35mfunction[39m [34minForce[39m()[33m:[39m { brief[33m:[39m string[33m;[39m rulings[33m:[39m string[] } {
    [90m 92|[39m   [35mconst[39m brief [33m=[39m [34mbriefInForce[39m([34mreadFileSync[39m([32m"roadmap.md"[39m[33m,[39m [32m"utf8"[39m))[33m;[39m
    [90m 93|[39m   if (brief === null) throw new Error("roadmap.md line 3 names no brie…
    [90m   |[39m                             [31m^[39m
    [90m 94|[39m   if (!existsSync(brief)) throw new Error(`the brief in force ${brief}…
    [90m 95|[39m   [35mconst[39m stem [33m=[39m brief[33m.[39m[34mslice[39m([32m`[39m[36m${[39m[33mBRIEFS[39m[36m}[39m[32m/`[39m[33m.[39mlength)[33m.[39m[34mreplace[39m([36m/\.md$/[39m[33m,[39m [32m""[39m)[33m;[39m
[90m [2m❯[22m scripts/conformance/briefs.test.ts:[2m509:25[22m[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯[22m[39m

[41m[1m FAIL [22m[49m scripts/conformance/briefs.test.ts[2m > [22ma GO obeys the brief laws by a script (DEC-361)[2m > [22mCF-BRIEF-13 the allowlist holds no line keyed to a brief other than the one in force
[31m[1mError[22m: roadmap.md line 3 names no brief in force[39m
[36m [2m❯[22m inForce scripts/conformance/briefs.test.ts:[2m93:29[22m[39m
    [90m 91|[39m [35mfunction[39m [34minForce[39m()[33m:[39m { brief[33m:[39m string[33m;[39m rulings[33m:[39m string[] } {
    [90m 92|[39m   [35mconst[39m brief [33m=[39m [34mbriefInForce[39m([34mreadFileSync[39m([32m"roadmap.md"[39m[33m,[39m [32m"utf8"[39m))[33m;[39m
    [90m 93|[39m   if (brief === null) throw new Error("roadmap.md line 3 names no brie…
    [90m   |[39m                             [31m^[39m
    [90m 94|[39m   if (!existsSync(brief)) throw new Error(`the brief in force ${brief}…
    [90m 95|[39m   [35mconst[39m stem [33m=[39m brief[33m.[39m[34mslice[39m([32m`[39m[36m${[39m[33mBRIEFS[39m[36m}[39m[32m/`[39m[33m.[39mlength)[33m.[39m[34mreplace[39m([36m/\.md$/[39m[33m,[39m [32m""[39m)[33m;[39m
[90m [2m❯[22m scripts/conformance/briefs.test.ts:[2m523:32[22m[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯[22m[39m


[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m873 passed[39m[22m[90m (874)[39m
[2m      Tests [22m [1m[31m4 failed[39m[22m[2m | [22m[1m[32m5526 passed[39m[22m[90m (5530)[39m
[2m   Start at [22m 23:52:45
[2m   Duration [22m 563.63s[2m (transform 19.49s, setup 324.74s, import 174.13s, tests 516.43s, environment 552.59s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/f78ed3fb-c585-46fd-a9e3-a84f052bf61b' before making global git config changes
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
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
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

493 packages installed [2.81s]
##[group]Run bun run typecheck
[36;1mbun run typecheck[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
$ tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json
##[group]Run bun run format:check
[36;1mbun run format:check[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
$ prettier --check "src/**" "e2e/**" "docs/**" "*.{json,js,ts,md}"
Checking formatting...
[[33mwarn[39m] roadmap.md
[[33mwarn[39m] Code style issues found in the above file. Run Prettier with --write to fix.
error: script "format:check" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/e2a659ad-0c37-4fe9-9e30-8a721a59383c' before making global git config changes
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
