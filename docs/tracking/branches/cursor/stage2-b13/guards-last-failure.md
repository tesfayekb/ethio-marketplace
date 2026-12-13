# Guards & build — last failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49069632102
- Commit: `713038eb2773e1680cf52ae093dbc03d558fd1a1`
- Attempt: 1
- Written (UTC): 2026-12-13T05:32:00.218Z

## Warnings (non-gating steps that ran, INC-492)

No warning step ran in this run.

## Changed test files, each alone — failure

### Evidence lines

```text
 [31m❯[39m scripts/ci/lane-weights.test.ts [2m([22m[2m13 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[33m 8305[2mms[22m[39m
[41m[1m FAIL [22m[49m scripts/ci/lane-weights.test.ts[2m > [22ma file the weights do not hold yet (INC-1587)[2m > [22mLWM-12 the spec files the lanes run that the committed weights do not hold, each costed at its tests times the median cost, leave no lane over the mean by more than the limit; a planted one is named
[2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m12 passed[39m[22m[90m (13)[39m
##[error]Error: Test timed out in 5000ms.
##[error]changed tests alone (INC-1306): failed alone: scripts/ci/lane-weights.test.ts
##[error]Process completed with exit code 1.
```

### Tail (last 60 lines)

```text

 [32m✓[39m scripts/conformance/lanes.test.ts [2m([22m[2m8 tests[22m[2m)[22m[33m 1045[2mms[22m[39m
     [33m[2m✓[22m[39m CF-LANES-4 every write to a shared-value table is serial, a sanctioned helper's or allowlisted; every statement trigger's table is on the manifest [33m 1015[2mms[22m[39m

[2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[32m8 passed[39m[22m[90m (8)[39m
[2m   Start at [22m 05:04:40
[2m   Duration [22m 4.90s[2m (transform 216ms, setup 336ms, import 3.06s, tests 1.05s, environment 377ms)[22m

changed tests alone: scripts/conformance/lanes.test.ts passed (5.2 s)

[1m[30m[46m RUN [49m[39m[22m [36mv4.1.11 [39m[90m/home/runner/work/ethio-marketplace/ethio-marketplace[39m

[90mstdout[2m | scripts/conformance/wired.test.ts[2m > [22m[2mevery guard script is wired to a caller (INC-563)[2m > [22m[2mCF-WIRED-1 the domain is each named by a workflow, a package.json script or a test
[22m[39m[wired] domain: 94 scripts, missing: 0

[90mstdout[2m | scripts/conformance/wired.test.ts[2m > [22m[2mevery guard script is wired to a caller (INC-563)[2m > [22m[2mCF-WIRED-3 every .mjs a scripts/ TypeScript file imports is declared beside it
[22m[39m[wired] .mjs importers: 16

[90mstdout[2m | scripts/conformance/wired.test.ts[2m > [22m[2mevery guard script is wired to a caller (INC-563)[2m > [22m[2mCF-TSC-1 typecheck runs both projects; the scripts project's exclude is the import census of .claude/
[22m[39m[wired] files reaching .claude/: 3 (scripts/brief/apply-blocks.test.ts, scripts/brief/apply-blocks.ts, scripts/conformance/executor-hooks.test.ts)

 [32m✓[39m scripts/conformance/wired.test.ts [2m([22m[2m6 tests[22m[2m)[22m[32m 233[2mms[22m[39m

[2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[32m6 passed[39m[22m[90m (6)[39m
[2m   Start at [22m 05:04:45
[2m   Duration [22m 1.34s[2m (transform 205ms, setup 395ms, import 258ms, tests 233ms, environment 370ms)[22m

changed tests alone: scripts/conformance/wired.test.ts passed (1.6 s)

[1m[30m[46m RUN [49m[39m[22m [36mv4.1.11 [39m[90m/home/runner/work/ethio-marketplace/ethio-marketplace[39m

 [32m✓[39m src/test/language-reap-plan.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 15[2mms[22m[39m

[2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[32m7 passed[39m[22m[90m (7)[39m
[2m   Start at [22m 05:04:47
[2m   Duration [22m 794ms[2m (transform 131ms, setup 324ms, import 12ms, tests 15ms, environment 364ms)[22m

changed tests alone: src/test/language-reap-plan.test.ts passed (1.0 s)
changed tests alone: 6 file(s) in 23.2 s
##[error]changed tests alone (INC-1306): failed alone: scripts/ci/lane-weights.test.ts
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/825629c1-e52a-4a8a-b56c-f0366fb3f8af' before making global git config changes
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
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-27 the failed market read says so and Retry asks that reader uf:S7s6.1
[90mstderr[2m | src/features/posting/step-where.test.tsx[2m > [22m[2mUFW-28 the failed tree read says so and Retry asks that reader uf:S7s6.2
[90mstdout[2m | scripts/conformance/on-demand-failure.test.ts[2m > [22m[2ma piece fetched on demand that fails to download tells the person (INC-911)[2m > [22m[2mODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure)
     [33m[2m✓[22m[39m ODC-7 one log line for a failure: no console.error starts `[client-error]` and says `failed to load` outside on-demand-failure.ts (logOnDemandFailure) [33m 791[2mms[22m[39m
     [33m[2m✓[22m[39m TCK-12 the Typecheck step runs CI's own `bun run typecheck` (both projects): a planted failing scripts project is FAIL (housekeeping turn 3c) [33m 2093[2mms[22m[39m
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
     [33m[2m✓[22m[39m LAT-2 360px the newest test says none, running, passed with its counts by name, failed, abandoned and outdated uf:A13.11 [33m 542[2mms[22m[39m
     [33m[2m✓[22m[39m SMP-10 an ads page is read once a window however many ask, each origin builds its own addresses, a new window reads again, and a failed or past-the-last page is never held (INC-1392) [33m 1568[2mms[22m[39m
[22m[39m[error-report] send failed unreachable
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
[90mstderr[2m | src/features/admin-attributes/attributes-page-states.test.tsx[2m > [22m[2mUFA-59 attribute roster and category link manager show loading, empty and failed states with their own Retry uf:A19.14
   [33m[2m✓[22m[39m UFA-56 coverage column shows returned counts and incomplete tooltip; failed and loading coverage never shows zero uf:A19.2 [33m 485[2mms[22m[39m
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
```

### Tail (last 60 lines)

```text
 [32m✓[39m src/features/admin-errors/day-rows.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 8[2mms[22m[39m
 [32m✓[39m src/features/admin-errors/errors-refusals.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 7[2mms[22m[39m
 [32m✓[39m src/components/shell/strings-layers.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/features/seller/seller-head.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/features/posting/edit-box.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 6[2mms[22m[39m
 [32m✓[39m src/features/auth/password-pair.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/lib/own-key.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 6[2mms[22m[39m
 [32m✓[39m src/lib/signed-in-pages.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 11[2mms[22m[39m
 [32m✓[39m src/components/shell/filter-panel-loader.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 6[2mms[22m[39m
 [32m✓[39m src/components/shell/filter-text.test.tsx [2m([22m[2m1 test[22m[2m)[22m[32m 37[2mms[22m[39m
 [32m✓[39m src/lib/fill.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m src/lib/answered-id.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/lib/safety-log-search.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/components/select-list-loader.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 6[2mms[22m[39m
 [32m✓[39m src/components/shell/view-as-bar-look.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m src/lib/collator.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 15[2mms[22m[39m
 [32m✓[39m src/features/admin-listings/undo-words.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/features/admin/legal/unknown-version.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/routes/root-reads-once.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/lib/country-name.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 15[2mms[22m[39m
 [32m✓[39m src/components/ui/dialog-parts-look.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/features/admin/translations/counted-label.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 7[2mms[22m[39m
 [32m✓[39m src/i18n/entity.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/lib/whole-number.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/lib/compare-codes.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m src/features/posting/step-details-limits.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/components/shell/sign-in-return.test.ts [2m([22m[2m2 tests[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m src/features/admin-screening/use-screening-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m src/features/admin/users/admin-users-service-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m src/features/admin-listings/listing-refusals-gone.test.ts [2m([22m[2m1 test[22m[2m)[22m[32m 3[2mms[22m[39m

[2m Test Files [22m [1m[32m957 passed[39m[22m[90m (957)[39m
[2m      Tests [22m [1m[32m6957 passed[39m[22m[90m (6957)[39m
[2m   Start at [22m 05:06:10
[2m   Duration [22m 646.61s[2m (transform 20.27s, setup 341.61s, import 185.75s, tests 689.54s, environment 592.39s)[22m

JSON report written to /home/runner/work/_temp/vitest-report.json
##[group]Run bun scripts/ci/slow-tests.ts "${RUNNER_TEMP:-/tmp}/vitest-report.json"
[36;1mbun scripts/ci/slow-tests.ts "${RUNNER_TEMP:-/tmp}/vitest-report.json"[0m
shell: /usr/bin/bash -e {0}
##[endgroup]
slow test: scripts/ci/lane-weights.test.ts › a file the weights do not hold yet (INC-1587) LWM-12 the spec files the lanes run that the committed weights do not hold, each costed at its tests times the median cost, leave no lane over the mean by more than the limit; a planted one is named: 4396 ms, over 4000 ms (0.8 of its 5000 ms timeout, from configured)
slow-tests: 6957 tests timed, 1 past 0.8 of their timeout (fail), 0 of the past allowed, 0 past 0.5 (warned) (configured 5000 ms)
##[error]Process completed with exit code 1.
Post job cleanup.
[command]/usr/bin/git version
git version 2.56.1
Temporarily overriding HOME='/home/runner/work/_temp/4f85ffa8-d1e5-4b2a-9c3f-a64afc41bc05' before making global git config changes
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
