# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47596614195
- Commit: `9591f605fa68be44a2de7a0c7dc815af115f8553`
- Attempt: 1
- Written (UTC): 2026-12-06T02:32:09.340Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Component tests — failure

### Evidence lines

```text
 [31m❯[39m scripts/doors/check-doors.test.ts [2m([22m[2m26 tests[22m[2m | [22m[31m2 failed[39m[2m)[22m[33m 14906[2mms[22m[39m
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 993[2mms[22m[39m
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 2680[2mms[22m[39m
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
 [31m❯[39m scripts/conformance/refusal-readers.test.ts [2m([22m[2m12 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 8393[2mms[22m[39m
     [33m[2m✓[22m[39m CFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand [33m 318[2mms[22m[39m
     [32m✓[39m CFRR-9 the census names a failed call's raw error re-thrown inline or at the end of its block, and passes a typed failure, another condition, a catch and the server side[32m 1[2mms[22m[39m
     [33m[2m✓[22m[39m SMP-10 an ads page is read once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed or past-the-last page is never held (INC-1392) [33m 1866[2mms[22m[39m
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
[22m[39m[error-report] send failed unreachable
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 493[2mms[22m[39m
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
     [33m[2m✓[22m[39m CF-SESSION-1 every reader of currentSession() reads its `failed` [33m 1657[2mms[22m[39m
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
```

### Tail (last 60 lines)

```text
[31m+ [[39m
[31m+   "sampleTooSmall: in no class",[39m
[31m+   "testNotPassed: in no class",[39m
[31m+ ][39m

[36m [2m❯[22m scripts/conformance/refusal-readers.test.ts:[2m422:9[22m[39m
    [90m420|[39m           register: readClassRegister(readFileSync(CLASS_REGISTER, "ut…
    [90m421|[39m         })[33m,[39m
    [90m422|[39m       )[33m.[39m[34mtoEqual[39m([])[33m;[39m
    [90m   |[39m         [31m^[39m
    [90m423|[39m       [90m// Timeout: reads the migrations tree (INC-1394).[39m
    [90m424|[39m     }[33m,[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯[22m[39m

[41m[1m FAIL [22m[49m scripts/conformance/schema-template.test.ts[2m > [22ma new table's template (Cursor bundle C2b, Part C)[2m > [22mCF-SCHEMA-TEMPLATE-1 the tree: every table created from the floor meets the template
[31m[1mAssertionError[22m: expected [ Array(1) ] to deeply equal [][39m

[32m- Expected[39m
[31m+ Received[39m

[32m- [][39m
[31m+ [[39m
[31m+   "translation_test_runs: holds a person's data and has no line in the pool-reset map",[39m
[31m+ ][39m

[36m [2m❯[22m scripts/conformance/schema-template.test.ts:[2m42:47[22m[39m
    [90m 40|[39m     "CF-SCHEMA-TEMPLATE-1 the tree: every table created from the floor…
    [90m 41|[39m     () [33m=>[39m {
    [90m 42|[39m       [34mexpect[39m([34mtemplateFindings[39m(process[33m.[39m[34mcwd[39m()))[33m.[39m[34mtoEqual[39m([])[33m;[39m
    [90m   |[39m                                               [31m^[39m
    [90m 43|[39m       // The census judges the lane's own tables, and it is not blind:…
    [90m 44|[39m       // history the same census finds the tables the template was wri…

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯[22m[39m

[2m Test Files [22m [1m[31m4 failed[39m[22m[2m | [22m[1m[32m856 passed[39m[22m[90m (860)[39m
[2m      Tests [22m [1m[31m5 failed[39m[22m[2m | [22m[1m[32m5455 passed[39m[22m[90m (5460)[39m
[2m   Start at [22m 02:08:11
[2m   Duration [22m 666.15s[2m (transform 21.23s, setup 377.12s, import 195.22s, tests 612.72s, environment 668.92s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/1a76e1f3-de26-4d07-89d6-2c00ef32c10f' before making global git config changes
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
check-doors static FAIL: grant-without-caller admin_set_language_ai_approval(text,boolean) — a browser grant nothing in the tree calls by name (supabase/migrations/20261206020300_519bde57-eb70-4982-a0bd-1d6df207d159.sql:229)
check-doors static FAIL: grant-without-caller admin_start_translation_test(text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261206020100_cb08b34b-54a4-4a85-ae4a-647bf99c04b4.sql:43)
check-doors static FAIL: line-without-door admin_list_entity_translations(text,text,text,integer,integer,jsonb) — no such function (manifest.txt:75)
check-doors static FAIL: line-without-door admin_list_translations(text,text,boolean,text,integer,integer,boolean,text) — no such function (manifest.txt:83)
check-doors static FAIL: missing-line admin_list_entity_translations(text,text,text,integer,integer,jsonb,text) — browser-callable, no manifest line (supabase/migrations/20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql:117)
check-doors static FAIL: missing-line admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text) — browser-callable, no manifest line (supabase/migrations/20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql:59)
check-doors static FAIL: missing-line admin_set_language_ai_approval(text,boolean) — browser-callable, no manifest line (supabase/migrations/20261206020300_519bde57-eb70-4982-a0bd-1d6df207d159.sql:229)
check-doors static FAIL: missing-line admin_start_translation_test(text) — browser-callable, no manifest line (supabase/migrations/20261206020100_cb08b34b-54a4-4a85-ae4a-647bf99c04b4.sql:43)
check-doors static FAIL: register-table-missing translation_test_items — a table of schema public on no register line (scripts/doors/permission-register.txt)
check-doors static FAIL: register-table-missing translation_test_runs — a table of schema public on no register line (scripts/doors/permission-register.txt)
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
check-doors static FAIL: grant-without-caller admin_set_language_ai_approval(text,boolean) — a browser grant nothing in the tree calls by name (supabase/migrations/20261206020300_519bde57-eb70-4982-a0bd-1d6df207d159.sql:229)
check-doors static FAIL: grant-without-caller admin_start_translation_test(text) — a browser grant nothing in the tree calls by name (supabase/migrations/20261206020100_cb08b34b-54a4-4a85-ae4a-647bf99c04b4.sql:43)
check-doors static FAIL: line-without-door admin_list_entity_translations(text,text,text,integer,integer,jsonb) — no such function (manifest.txt:75)
check-doors static FAIL: line-without-door admin_list_translations(text,text,boolean,text,integer,integer,boolean,text) — no such function (manifest.txt:83)
check-doors static FAIL: missing-line admin_list_entity_translations(text,text,text,integer,integer,jsonb,text) — browser-callable, no manifest line (supabase/migrations/20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql:117)
check-doors static FAIL: missing-line admin_list_translations(text,text,boolean,text,integer,integer,boolean,text,text) — browser-callable, no manifest line (supabase/migrations/20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql:59)
check-doors static FAIL: missing-line admin_set_language_ai_approval(text,boolean) — browser-callable, no manifest line (supabase/migrations/20261206020300_519bde57-eb70-4982-a0bd-1d6df207d159.sql:229)
check-doors static FAIL: missing-line admin_start_translation_test(text) — browser-callable, no manifest line (supabase/migrations/20261206020100_cb08b34b-54a4-4a85-ae4a-647bf99c04b4.sql:43)
check-doors static FAIL: register-table-missing translation_test_items — a table of schema public on no register line (scripts/doors/permission-register.txt)
check-doors static FAIL: register-table-missing translation_test_runs — a table of schema public on no register line (scripts/doors/permission-register.txt)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/69be3ef6-f193-46e1-8a35-b66a55e51982' before making global git config changes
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
STAGING BEHIND: apply 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261206020000_33d5f546-da3c-463e-a0e1-a631cf8e9ab5.sql
  - 20261206020100_cb08b34b-54a4-4a85-ae4a-647bf99c04b4.sql
  - 20261206020200_8f53b1d5-f0ec-400c-a3e6-5b5bda4a1362.sql
  - 20261206020300_519bde57-eb70-4982-a0bd-1d6df207d159.sql
  - 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql
STAGING BEHIND: apply 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261206020000_33d5f546-da3c-463e-a0e1-a631cf8e9ab5.sql
  - 20261206020100_cb08b34b-54a4-4a85-ae4a-647bf99c04b4.sql
  - 20261206020200_8f53b1d5-f0ec-400c-a3e6-5b5bda4a1362.sql
  - 20261206020300_519bde57-eb70-4982-a0bd-1d6df207d159.sql
  - 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql
STAGING BEHIND: apply 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261206020000_33d5f546-da3c-463e-a0e1-a631cf8e9ab5.sql
  - 20261206020100_cb08b34b-54a4-4a85-ae4a-647bf99c04b4.sql
  - 20261206020200_8f53b1d5-f0ec-400c-a3e6-5b5bda4a1362.sql
  - 20261206020300_519bde57-eb70-4982-a0bd-1d6df207d159.sql
  - 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql
STAGING BEHIND: apply 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261206020000_33d5f546-da3c-463e-a0e1-a631cf8e9ab5.sql
  - 20261206020100_cb08b34b-54a4-4a85-ae4a-647bf99c04b4.sql
  - 20261206020200_8f53b1d5-f0ec-400c-a3e6-5b5bda4a1362.sql
  - 20261206020300_519bde57-eb70-4982-a0bd-1d6df207d159.sql
  - 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql
STAGING BEHIND: apply 20261206020400_a61f00da-0f64-4bd9-b0dd-5143eacd9c0c.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/844b116b-93e3-48d3-8d4a-f0b489219e27' before making global git config changes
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
##[error]E2E failed — see docs/tracking/branches/cursor/stage2-t/e2e-last-failure.md
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
DEC-078: flaky body rendered after the ledger; ledger line byte-identical; cap flip of 11 rendered 10 bodies + 1 "body omitted: cap".
DEC-078 part 2: green form carries passed → Flake ledger → Flaky bodies → the flipped first line; a clean green renders non-gating): 0 and no flake section.
ok — R1a census names the missing log
ok — R1a a11y never states zero with a gap
ok — R1b census: all N logs read
ok — R1b a11y: all N logs read
Self-test OK: DEC-087 timing census (real local capture: wall time, per-file sums, 15 slowest, coverage gap, both forms), DEC-083 server-error census and DEC-084 a11y line (real local capture: 54 lines counted uncapped, one off-allowlist message named with the tests that finished next (INC-398), quiet line, both forms), DEC-059 post-test band (real shard-6 capture: the [e2e:teardown] fetch-failed line and the trailing Error: block extracted and rendered under 'Post-test errors: shard 6', no test line leaked, no count changed, green form names its warning count), DEC-030 flake ledger (flaky leaves the failure list, is rendered and ledgered; a clean red renders no ledger), INC-1175 STAGING-SINK label (the spliced capture's failure labelled, its sibling and the unspliced capture not), attempt line (INC-100), failures, quoted error-context, missing-context branch, source labels, crash quoting, redaction, all three artifact layouts, describe-nested titlePath matching, the [ssr-error] and [client-error] tag-greps, the containment fallback (switcher slug + its refusal of a foreign directory), the zero-test wipeout case (real empty capture), malformed-results survival, the REPORTER ERROR path, Playwright's exact output-directory name (INC-429: two real captures, two names computed by Playwright 1.58.1) and the flake ledger's one line per test, source and run (INC-495) and the errors outside any test, from the results file and from the log's summary, on both forms (INC-589: a real capture whose two tests passed and whose run exited 1) verified (real captured fixtures).
context download: 0 context files found.
  glob: shard-contexts/**/error-context.md
  searched: shard-contexts (unreadable or absent)
Wrote docs/tracking/e2e-last-failure.md (19/20 source(s) with usable results, 0 context file(s) found).
Verdict class: TESTS (e2e-verdict-class.txt).
publish-evidence: published docs/tracking/branches/cursor/stage2-t/e2e-last-failure.md docs/tracking/flake-ledger.md docs/tracking/branches/cursor/stage2-t/lane-weights.json to ci-evidence.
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
  LANES_LINE: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-b3a20d673c56… (0 read)
  EVIDENCE_REF: cursor/stage2-t
##[endgroup]
lanes=failure
##[error]E2E failed — see docs/tracking/branches/cursor/stage2-t/e2e-last-failure.md
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/77a05d15-c8a2-426f-bc0c-6ee92ad1f572' before making global git config changes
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
