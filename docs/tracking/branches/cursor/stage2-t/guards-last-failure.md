# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47499301984
- Commit: `23f8f4c17a22ca0b9e7947f3fa937aaec19e9500`
- Attempt: 1
- Written (UTC): 2026-12-05T08:43:27.745Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Component tests — failure

### Evidence lines

```text
 [31m❯[39m scripts/doors/check-doors.test.ts [2m([22m[2m26 tests[22m[2m | [22m[31m2 failed[39m[2m)[22m[33m 14882[2mms[22m[39m
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 806[2mms[22m[39m
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 2318[2mms[22m[39m
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mTRR-5 a failed chunk marks only its keys providerUnavailable, writes nothing for them and writes the other chunk
[90mstdout[2m | src/routes/api/translate.route.test.ts[2m > [22m[2mPOST /api/translate on defineRoute and aiCall (Foundations turn 19)[2m > [22m[2mRFL-2 a flag read-back that fails answers flagged null with flagRead failed, logged — never 0, the writes reported
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
     [33m[2m✓[22m[39m SMP-10 an ads page is read once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed or past-the-last page is never held (INC-1392) [33m 1646[2mms[22m[39m
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 500[2mms[22m[39m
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
     [33m[2m✓[22m[39m CF-SESSION-1 every reader of currentSession() reads its `failed` [33m 1534[2mms[22m[39m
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
[90mstderr[2m | src/components/marketplace/feed-states.test.tsx[2m > [22m[2mUF-1 the feed[2m > [22m[2mUFP-2 a failed category lookup says so and Retry refreshes the page uf:S1.7
[22m[39mfailure-notice feed-category-failed server (reader pending)
[90mstderr[2m | src/components/marketplace/feed-states.test.tsx[2m > [22m[2mUF-1 the feed[2m > [22m[2mUFP-7 a failed next page shows its notice and Retry reads that page again uf:S1.19
[22m[39mfailure-notice feed-category-failed malformed
[22m[39mfailure-notice feed-category-failed server 503
[22m[39mfailure-notice feed-category-failed network
[90mstderr[2m | src/features/admin-operations/pauses-block.test.tsx[2m > [22m[2mOPS-P the incident pauses[2m > [22m[2mOPS-P3 a failed read is said with Retry, never three switches drawn off; Retry reads again
[90mstderr[2m | src/features/admin-operations/pauses-block.test.tsx[2m > [22m[2mOPS-P the incident pauses[2m > [22m[2mOPS-P3 a failed read is said with Retry, never three switches drawn off; Retry reads again
[22m[39m[operations] pause set refused ReaderError: permissionDenied
[22m[39m[operations] pause set refused ReaderError: stepUpRequired
[22m[39m[operations] pause set refused ReaderError: rateLimited
[22m[39m[operations] pause set refused ReaderError: badValue:switch
```

### Tail (last 60 lines)

```text
    [90m262|[39m     }[33m,[39m
    [90m263|[39m   )[33m;[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯[22m[39m

[41m[1m FAIL [22m[49m scripts/doors/check-doors.test.ts[2m > [22mcheck-doors (CF-DOORS)[2m > [22mDOORS-4 the repository's tree reconciles: every browser-callable function has its line, every line its door
[31m[1mAssertionError[22m: expected [ …(10) ] to deeply equal [][39m

[32m- Expected[39m
[31m+ Received[39m

[32m- [][39m
[31m+ [[39m
[31m+   "grant-without-caller admin_import_translation_terms(text,jsonb) — a browser grant nothing in the tree calls by name",[39m
[31m+   "grant-without-caller admin_set_translation_style(text,text) — a browser grant nothing in the tree calls by name",[39m
[31m+   "grant-without-caller admin_set_translation_term(text,jsonb) — a browser grant nothing in the tree calls by name",[39m
[31m+   "grant-without-caller admin_translation_kit(text) — a browser grant nothing in the tree calls by name",[39m
[31m+   "grant-without-caller admin_translation_pipeline_kit(text,text[]) — a browser grant nothing in the tree calls by name",[39m
[31m+   "missing-line admin_import_translation_terms(text,jsonb) — browser-callable, no manifest line",[39m
[31m+   "missing-line admin_set_translation_style(text,text) — browser-callable, no manifest line",[39m
[31m+   "missing-line admin_set_translation_term(text,jsonb) — browser-callable, no manifest line",[39m

[31m+   "missing-line admin_translation_kit(text) — browser-callable, no manifest line",[39m
[31m+   "missing-line admin_translation_pipeline_kit(text,text[]) — browser-callable, no manifest line",[39m
[31m+ ][39m

[36m [2m❯[22m scripts/doors/check-doors.test.ts:[2m1439:93[22m[39m
    [90m1437|[39m     () [33m=>[39m {
    [90m1438|[39m       [35mconst[39m findings [33m=[39m [34mallow[39m([34mstaticFindings[39m([33mROOT[39m))[33m;[39m
    [90m1439|[39m       expect(findings.map((finding) => `${finding.kind} ${finding.key}…
    [90m   |[39m                                                                                             [31m^[39m
    [90m1440|[39m         [][33m,[39m
    [90m1441|[39m       )[33m;[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯[22m[39m

[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m846 passed[39m[22m[90m (847)[39m
[2m      Tests [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m5277 passed[39m[22m[90m (5279)[39m
[2m   Start at [22m 08:29:01
[2m   Duration [22m 541.58s[2m (transform 19.08s, setup 311.86s, import 169.72s, tests 488.94s, environment 534.66s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/d89bf117-c6e6-4909-9aed-ea6b82be3459' before making global git config changes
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
check-doors static FAIL: grant-without-caller admin_import_translation_terms(text,jsonb) — a browser grant nothing in the tree calls by name (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:361)
check-doors static FAIL: grant-without-caller admin_set_translation_style(text,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:429)
check-doors static FAIL: grant-without-caller admin_set_translation_term(text,jsonb) — a browser grant nothing in the tree calls by name (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:335)
check-doors static FAIL: grant-without-caller admin_translation_kit(text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:468)
check-doors static FAIL: grant-without-caller admin_translation_pipeline_kit(text,text[]) — a browser grant nothing in the tree calls by name (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:575)
check-doors static FAIL: missing-line admin_import_translation_terms(text,jsonb) — browser-callable, no manifest line (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:361)
check-doors static FAIL: missing-line admin_set_translation_style(text,text) — browser-callable, no manifest line (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:429)
check-doors static FAIL: missing-line admin_set_translation_term(text,jsonb) — browser-callable, no manifest line (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:335)
check-doors static FAIL: missing-line admin_translation_kit(text) — browser-callable, no manifest line (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:468)
check-doors static FAIL: missing-line admin_translation_pipeline_kit(text,text[]) — browser-callable, no manifest line (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:575)
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
[36;1m  "calls success()" \[0m
[36;1m  "does not hold !cancelled()" \[0m
[36;1m  "does not name 'scope'" \[0m
[36;1m  "does not require needs.build.result == 'success'" \[0m
[36;1m  "must read 'bundle-budget' only as" \[0m
[36;1m  "must read 'e2e-lanes' only as" \[0m
[36;1m  "job 'bundle-budget' must run under" \[0m
[36;1m  "job 'e2e-lanes' must run under"; do[0m
[36;1m  case "$out" in[0m
[36;1m    *"$needle"*) ;;[0m
[36;1m    *) echo "::error::promote-needs self-test: the bad fixture was not refused for: $needle"; exit 1 ;;[0m
[36;1m  esac[0m
[36;1mdone[0m
[36;1mecho "promote-needs self-test OK: the bad fixture was refused for each clause"[0m
[36;1mbash scripts/check-promote-needs.sh[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
promote-needs self-test OK: the bad fixture was refused for each clause
Promote-needs guard OK (19 jobs; signal-only: )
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
check-doors self-test OK: 36 finding kinds fired on their planted fixtures, the clean pair fired nothing
check-doors static FAIL: grant-without-caller admin_import_translation_terms(text,jsonb) — a browser grant nothing in the tree calls by name (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:361)
check-doors static FAIL: grant-without-caller admin_set_translation_style(text,text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:429)
check-doors static FAIL: grant-without-caller admin_set_translation_term(text,jsonb) — a browser grant nothing in the tree calls by name (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:335)
check-doors static FAIL: grant-without-caller admin_translation_kit(text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:468)
check-doors static FAIL: grant-without-caller admin_translation_pipeline_kit(text,text[]) — a browser grant nothing in the tree calls by name (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:575)
check-doors static FAIL: missing-line admin_import_translation_terms(text,jsonb) — browser-callable, no manifest line (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:361)
check-doors static FAIL: missing-line admin_set_translation_style(text,text) — browser-callable, no manifest line (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:429)
check-doors static FAIL: missing-line admin_set_translation_term(text,jsonb) — browser-callable, no manifest line (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:335)
check-doors static FAIL: missing-line admin_translation_kit(text) — browser-callable, no manifest line (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:468)
check-doors static FAIL: missing-line admin_translation_pipeline_kit(text,text[]) — browser-callable, no manifest line (supabase/migrations/20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql:575)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/123107a9-a623-4174-a872-7be673fdf7d4' before making global git config changes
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
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql
  - 20261205090100_4dccc259-037b-4d47-86cc-f8cc44777adf.sql
  - 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql
STAGING BEHIND: apply 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql
  - 20261205090100_4dccc259-037b-4d47-86cc-f8cc44777adf.sql
  - 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql
STAGING BEHIND: apply 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql
  - 20261205090100_4dccc259-037b-4d47-86cc-f8cc44777adf.sql
  - 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql
STAGING BEHIND: apply 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql
  - 20261205090100_4dccc259-037b-4d47-86cc-f8cc44777adf.sql
  - 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql
STAGING BEHIND: apply 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261205090000_1e9af69c-8873-43cd-8a1d-c145ea28b7d4.sql
  - 20261205090100_4dccc259-037b-4d47-86cc-f8cc44777adf.sql
  - 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql
STAGING BEHIND: apply 20261205090200_a28bed6c-7122-4964-8d52-7aed48b69105.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/e7cc3f99-6202-4e83-94e4-119a385e7462' before making global git config changes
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
