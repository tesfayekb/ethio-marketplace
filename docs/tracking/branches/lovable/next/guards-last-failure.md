# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49197905186
- Commit: `1291ac5f755dec141850d1fbd369f7318fe90546`
- Attempt: 1
- Written (UTC): 2026-12-14T02:45:53.842Z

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
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 826[2mms[22m[39m
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 2284[2mms[22m[39m
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 360px en loading, empty and own failed read with Retry uf:A37.3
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
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD2 768px am loading, empty and own failed read with Retry uf:A37.3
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
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mSAF-D the Dials page[2m > [22m[2mSAF-D12 a failed markets read leaves the answered dials table drawn and Retry restores the market rows uf:A32.11
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mINC-1605 the Dials market filter[2m > [22m[2mDMF-5 a failed markets read is the filter's failure notice with Retry, the dials table still drawn uf:A32.15
[90mstderr[2m | src/features/admin-safety/dials-page-states.test.tsx[2m > [22m[2mINC-1605 the Dials market filter[2m > [22m[2mDMF-5 a failed markets read is the filter's failure notice with Retry, the dials table still drawn uf:A32.15
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P9 no entries has its own words; a failed market read leaves the policy table drawn with Retry uf:A33.8
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/policy-page-states.test.tsx[2m > [22m[2mSAF-P the Policy page[2m > [22m[2mSAF-P11 pending and failed market reads keep the entry's market, show their own words and offer Retry only after failure uf:A33.10
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD9 failed permissions draw their own error; no mark permission draws no row actions uf:A37.10
[90mstderr[2m | src/features/admin-safety/readings-page-states.test.tsx[2m > [22m[2mD2 Readings page[2m > [22m[2mSAF-RD9 failed permissions draw their own error; no mark permission draws no row actions uf:A37.10
[90mstderr[2m | src/features/my-listings/appeal-box.test.tsx[2m > [22m[2mAPB Ask a person on the seller's appeal[2m > [22m[2mAPB-7 360px en a failed send says so and keeps Ask a person pressable for a second press
[22m[39m[screening] decision failed { message: [32m'ownListing'[39m }
[22m[39m[screening] decision failed { message: [32m'rateLimited'[39m }
[90mstderr[2m | src/features/my-listings/appeal-box.test.tsx[2m > [22m[2mAPB Ask a person on the seller's appeal[2m > [22m[2mAPB-7 360px am a failed send says so and keeps Ask a person pressable for a second press
[22m[39m[screening] decision failed StepUpUnavailable: step-up unavailable: no verified factor
[90mstderr[2m | src/features/admin-screening/screening-decisions.test.tsx[2m > [22m[2mSCRN-U2 a failed name-check read draws the shared notice with Retry, never a zero
[22m[39m[screening] decision failed Error: illegalTransition
[22m[39m[screening] decision failed Error: illegalTransition
[90mstdout[2m | scripts/conformance/refusal-readers.test.ts[2m > [22m[2ma failed read is one typed failure (CF-REFUSAL-3)[2m > [22m[2mCFRR-5 no client file throws a bare Error built from a failed call, or builds a typed failure by hand
     [33m[2m✓[22m[39m LAT-2 360px the newest test says none, running, passed with its counts by name, failed, abandoned and outdated uf:A13.11 [33m 605[2mms[22m[39m
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 360px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 768px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
[90mstderr[2m | src/features/admin-safety/languages-page-states.test.tsx[2m > [22m[2mLane LQ — Models and languages[2m > [22m[2mLQ-2 1280px a failed and a malformed read draw the one failure with Retry, no rows uf:A38.1
```

### Tail (last 60 lines)

```text
 [32m✓[39m src/lib/country-name.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 15[2mms[22m[39m
 [32m✓[39m src/components/ui/dialog-parts-look.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/i18n/entity.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/features/admin/translations/counted-label.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/lib/whole-number.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/lib/compare-codes.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/components/shell/sign-in-return.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/features/posting/step-details-limits.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/features/admin-screening/use-screening-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m src/features/admin-listings/listing-refusals-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m src/features/admin/users/admin-users-service-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m

[31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m

[41m[1m FAIL [22m[49m scripts/test-ids.test.ts[2m > [22mtest ids (INC-536)[2m > [22mTI-1 no test id is used twice in the repository
[31m[1mAssertionError[22m: expected [ Array(1) ] to deeply equal [][39m

[32m- Expected[39m
[31m+ Received[39m

[32m- [][39m
[31m+ [[39m
[31m+   "IDC-1: src/components/shell/id-cells.census.test.ts:72, src/components/shell/id-cells.census.test.ts:81",[39m
[31m+ ][39m

[36m [2m❯[22m scripts/test-ids.test.ts:[2m20:19[22m[39m
    [90m 18|[39m       ([id, places]) => `${id}: ${places.map((p) => `${p.file}:${p.lin…
    [90m 19|[39m     )[33m;[39m
    [90m 20|[39m     [34mexpect[39m(found)[33m.[39m[34mtoEqual[39m([])[33m;[39m
    [90m   |[39m                   [31m^[39m
    [90m 21|[39m   })[33m;[39m
    [90m 22|[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m


[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m966 passed[39m[22m[90m (967)[39m
[2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m7020 passed[39m[22m[90m (7021)[39m
[2m   Start at [22m 02:22:18
[2m   Duration [22m 680.32s[2m (transform 21.28s, setup 362.50s, import 194.05s, tests 727.32s, environment 619.64s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
error: script "test:unit" exited with code 1
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/c2ee49be-5e0e-4397-ba37-151743fa9d6a' before making global git config changes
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
##[error]E2E failed — see docs/tracking/branches/lovable/next/e2e-last-failure.md
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text
  layout OK — merged flat: 1 context file(s), report rendered.
  layout OK — zero artifacts: 0 context file(s), report rendered.
  layout OK — missing directory: 0 context file(s), report rendered.
DEC-078: flaky body rendered after the ledger; ledger line byte-identical; cap flip of 11 rendered 10 bodies + 1 "body omitted: cap".
DEC-078 part 2: green form carries passed → Flake ledger → Flaky bodies → the flipped first line; a clean green renders non-gating): 0 and no flake section.
ok — R1a census names the missing log
ok — R1a a11y never states zero with a gap
ok — R1b census: all N logs read
ok — R1b a11y: all N logs read
Self-test OK: DEC-087 timing census (real local capture: wall time, per-file sums, 15 slowest, coverage gap, both forms), DEC-083 server-error census and DEC-084 a11y line (real local capture: 54 lines counted uncapped, one off-allowlist message named with the tests that finished next (INC-398), quiet line, both forms), DEC-059 post-test band (real shard-6 capture: the [e2e:teardown] fetch-failed line and the trailing Error: block extracted and rendered under 'Post-test errors: shard 6', no test line leaked, no count changed, green form names its warning count), DEC-030 flake ledger (flaky leaves the failure list, is rendered and ledgered; a clean red renders no ledger), INC-1175 STAGING-SINK label (the spliced capture's failure labelled, its sibling and the unspliced capture not), attempt line (INC-100), failures, quoted error-context, missing-context branch, source labels, crash quoting, redaction, all three artifact layouts, describe-nested titlePath matching, the [ssr-error] and [client-error] tag-greps, the containment fallback (switcher slug + its refusal of a foreign directory), the zero-test wipeout case (real empty capture), malformed-results survival, the REPORTER ERROR path, Playwright's exact output-directory name (INC-429: two real captures, two names computed by Playwright 1.58.1) and the flake ledger's one line per test, source and run (INC-495) and the errors outside any test, from the results file and from the log's summary, on both forms (INC-589: a real capture whose two tests passed and whose run exited 1) verified (real captured fixtures).
Wrote docs/tracking/e2e-last-failure.md (20/20 source(s) with usable results, 2 context file(s) found).
Verdict class: TESTS (e2e-verdict-class.txt).
publish-evidence: published docs/tracking/branches/lovable/next/e2e-last-failure.md docs/tracking/flake-ledger.md docs/tracking/branches/lovable/next/lane-weights.json to ci-evidence.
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
  LANES_LINE: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-93a3f0046a36… (0 read)
  EVIDENCE_REF: lovable/next
##[endgroup]
lanes=failure
##[error]E2E failed — see docs/tracking/branches/lovable/next/e2e-last-failure.md
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/fee93c56-e99c-486b-9269-8d8e937b260b' before making global git config changes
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
