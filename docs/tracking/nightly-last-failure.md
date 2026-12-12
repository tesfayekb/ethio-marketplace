# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48998578882
- Commit: `baafe15b323d1c02fbdc3d6a102dbe6aa12dc253`
- Attempt: 1
- Written (UTC): 2026-12-12T16:46:32.566Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): nightly
- Sources without results: nightly
- Errors outside any test (INC-589): nightly (1)

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### nightly: 1 in the results file; the log's summary says 0

```text
Error: [e2e:l2b] removing the rows of QM failed at scoped roles: base user role cannot be removed
    at check (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/scratch-market-rows.ts:62:13)
    at removeScratchMarketRows (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/scratch-market-rows.ts:154:3)
    at globalSetup (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/global-setup.ts:855:15)
```

## Server errors — census (DEC-083, non-gating)

Logs read: nightly · unavailable: none

No `[ssr-error]` lines in any source (all 1 logs read).

## Accessibility (DEC-084)

Logs read: nightly · unavailable: none

No `[a11y]` lines in any source (all 1 logs read).

## Timing (DEC-087, non-gating)

Results read: nightly · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| nightly | 2026-12-12T16:46:15.717Z | 0.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |

## Post-test errors: nightly

nightly: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 0, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48998578882-nightly
Error: [e2e:l2b] removing the rows of QM failed at scoped roles: base user role cannot be removed
   at ../helpers/scratch-market-rows.ts:62
  60 |   const check = (step: string, answer: Answer) => {
  61 |     if (answer.error)
> 62 |       throw new Error(
     |             ^
  63 |         `[e2e:l2b] removing the rows of ${code} failed at ${step}: ${answer.error.message}`,
  64 |       );
  65 |   };
    at check (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/scratch-market-rows.ts:62:13)
    at removeScratchMarketRows (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/scratch-market-rows.ts:154:3)
    at globalSetup (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/global-setup.ts:855:15)
```

## Server errors: nightly

No `[ssr-error]` lines in the `nightly` log (or no log was uploaded).

## Client errors: nightly

No `[client-error]` lines in the `nightly` log (or no log was uploaded).

## nightly: results file with zero tests

nightly: SOURCE PRODUCED NO TESTS — the runner died before executing (webServer/setup): its results.json parsed but recorded zero tests.

```text
--- error lines (1) ---
Error: [e2e:l2b] removing the rows of QM failed at scoped roles: base user role cannot be removed
--- final 10 lines ---
64 |       );
  65 |   };
    at check (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/scratch-market-rows.ts:62:13)
    at removeScratchMarketRows (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/scratch-market-rows.ts:154:3)
    at globalSetup (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/global-setup.ts:855:15)
[e2e:teardown] accounts signed in this run: 2 (pool 0, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48998578882-nightly
```
