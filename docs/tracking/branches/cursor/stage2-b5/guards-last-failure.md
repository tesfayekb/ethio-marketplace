# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48086656288
- Commit: `0cbfe1392a890a98ef4ee5a13a2beda6ae7305ca`
- Attempt: 1
- Written (UTC): 2026-12-08T15:07:40.965Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Component tests — failure

### Evidence lines

```text
[90mstderr[2m | src/components/shell/data-table.test.tsx[2m > [22m[2mDataTable C7 contract[2m > [22m[2mDTK-12 a failed read never recovers as an empty past-end page
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 759[2mms[22m[39m
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 2049[2mms[22m[39m
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 1280px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD9 failed permissions draw their own error; no mark permission draws no row actions uf:A37.10
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD9 failed permissions draw their own error; no mark permission draws no row actions uf:A37.10
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
[22m[39m[screening] decision failed Error: illegalTransition
[22m[39m[screening] decision failed Error: illegalTransition
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
     [33m[2m✓[22m[39m SMP-10 an ads page is read once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed or past-the-last page is never held (INC-1392) [33m 1482[2mms[22m[39m
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 487[2mms[22m[39m
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/posting/step-review.test.tsx[2m > [22m[2mUFW-41 a failed summary identity read says so and Retry rereads uf:S7s8.2
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstderr[2m | src/features/my-listings/promote-sheet.test.tsx[2m > [22m[2mP-2 (b) the promote sheet (DEC-349)[2m > [22m[2mPMS-6 a refused read is named, a failed one is the retry line, and nothing to choose is a caption beside the list
[90mstdout[2m | scripts/conformance/session-reads.test.ts[2m > [22m[2ma session that could not be read is unknown, never signed out (INC-914)[2m > [22m[2mCF-SESSION-1 every reader of currentSession() reads its `failed`
[22m[39m[session-reads] currentSession() calls: 22; without failed: 0
     [33m[2m✓[22m[39m CF-SESSION-1 every reader of currentSession() reads its `failed` [33m 1579[2mms[22m[39m
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWO-2 a failed ask for free names draws the failure notice with Retry, never no names (INC-1305)
[22m[39mfailure-notice post-who-alias-suggestions-failed server (reader pending)
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWO-2 a failed ask for free names draws the failure notice with Retry, never no names (INC-1305)
[22m[39mfailure-notice post-who-alias-suggestions-failed network
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mUFW-33 a failed identity read says so and Retry reads it again uf:S7s7.1
[22m[39mfailure-notice post-who-read-failed network
[90mstderr[2m | src/features/posting/step-who.test.tsx[2m > [22m[2mSWSF-3 a failed save that named no refusal keeps the line's own words
[22m[39m[screening] decision failed Error: listingNotFound
```

### Tail (last 60 lines)

```text
[31m+   "src/lib/door-codes.generated.ts",[39m
[31m+   "src/features/permissions/door-permissions.generated.ts",[39m
[31m+ ][39m

[36m [2m❯[22m scripts/conformance/door-words.test.ts:[2m112:40[22m[39m
    [90m110|[39m
    [90m111|[39m   it("DW-1 the generated door codes and permissions match the manifest…
    [90m112|[39m     [34mexpect[39m([35mawait[39m [34mdoorTypesDrift[39m([33mROOT[39m))[33m.[39m[34mtoEqual[39m([])[33m;[39m
    [90m   |[39m                                        [31m^[39m
    [90m113|[39m   })[33m;[39m
    [90m114|[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯[22m[39m

[41m[1m FAIL [22m[49m scripts/conformance/schema-template.test.ts[2m > [22ma new table's template (Cursor bundle C2b, Part C)[2m > [22mCF-SCHEMA-TEMPLATE-1 the tree: every table created from the floor meets the template
[31m[1mAssertionError[22m: expected [ Array(1) ] to deeply equal [][39m

[32m- Expected[39m
[31m+ Received[39m

[32m- [][39m
[31m+ [[39m
[31m+   "screening_words: holds a person's data and has no line in the pool-reset map",[39m
[31m+ ][39m

[36m [2m❯[22m scripts/conformance/schema-template.test.ts:[2m42:47[22m[39m
    [90m 40|[39m     "CF-SCHEMA-TEMPLATE-1 the tree: every table created from the floor…
    [90m 41|[39m     () [33m=>[39m {
    [90m 42|[39m       [34mexpect[39m([34mtemplateFindings[39m(process[33m.[39m[34mcwd[39m()))[33m.[39m[34mtoEqual[39m([])[33m;[39m
    [90m   |[39m                                               [31m^[39m
    [90m 43|[39m       // The census judges the lane's own tables, and it is not blind:…
    [90m 44|[39m       // history the same census finds the tables the template was wri…

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯[22m[39m


[2m Test Files [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m899 passed[39m[22m[90m (901)[39m
[2m      Tests [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m6123 passed[39m[22m[90m (6125)[39m
[2m   Start at [22m 14:53:00
[2m   Duration [22m 593.35s[2m (transform 19.58s, setup 327.08s, import 174.81s, tests 592.22s, environment 563.01s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/74aa5421-f5f5-444a-ba34-206fbcc82cd5' before making global git config changes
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
  - 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql
STAGING BEHIND: apply 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 24 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261208140000_3b1f6a9e-5c2d-4e8a-9d47-1a6e0c7b2f51.sql
  - 20261208140100_8c4e7d21-6a3b-4f95-b1d8-2e5a9f0c3b62.sql
  - 20261208140200_5d7a2c91-3e68-4b0f-a4c5-9f1b8e6d2a73.sql
  - 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql
STAGING BEHIND: apply 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 25 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261208140000_3b1f6a9e-5c2d-4e8a-9d47-1a6e0c7b2f51.sql
  - 20261208140100_8c4e7d21-6a3b-4f95-b1d8-2e5a9f0c3b62.sql
  - 20261208140200_5d7a2c91-3e68-4b0f-a4c5-9f1b8e6d2a73.sql
  - 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql
STAGING BEHIND: apply 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 26 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261208140000_3b1f6a9e-5c2d-4e8a-9d47-1a6e0c7b2f51.sql
  - 20261208140100_8c4e7d21-6a3b-4f95-b1d8-2e5a9f0c3b62.sql
  - 20261208140200_5d7a2c91-3e68-4b0f-a4c5-9f1b8e6d2a73.sql
  - 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql
STAGING BEHIND: apply 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 27 of 28)
[e2e:preflight] staging keys hold: E2E_SUPABASE_PUBLISHABLE_KEY, E2E_SUPABASE_SERVICE_ROLE_KEY.
STAGING BEHIND: apply 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql to ethio-staging before E2E can pass
[e2e:preflight] mechanism: public.e2e_migration_ledger() definer RPC (public.migration_marks)
[e2e:preflight] missing migration file(s):
  - 20261208140000_3b1f6a9e-5c2d-4e8a-9d47-1a6e0c7b2f51.sql
  - 20261208140100_8c4e7d21-6a3b-4f95-b1d8-2e5a9f0c3b62.sql
  - 20261208140200_5d7a2c91-3e68-4b0f-a4c5-9f1b8e6d2a73.sql
  - 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql
STAGING BEHIND: apply 20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql to ethio-staging before E2E can pass
[e2e:preflight] staging is behind; waiting 30 s for the operator's apply (attempt 28 of 28)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/41ec35d7-378e-49ad-87a7-b738e839f0a4' before making global git config changes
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
