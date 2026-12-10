# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 48595259998 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48595259998
- Commit: `cd08e1968cfb405061e8861a905e02b36ecd31c5`
- Attempt: 1
- Written (UTC): 2026-12-10T16:43:51.237Z
- Post-test warnings: 3
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (1 of 1 results files read, 1 of 1 logs read).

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
| nightly | 2026-12-10T16:39:56.260Z | 3.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 205.2 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 52 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-CrrI2bRq.mjs                      │ esm  │ 5.47 KiB    │
    [WebServer] │ _ssr/use-retry-failed-B5gAg1kc.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] │ _ssr/why-refused-Ceu4ePFg.mjs                      │ esm  │ 5.37 KiB    │
    [WebServer] ✘ [ERROR] [req 5fe7d6a6-00b8-4c43-84c6-6100ce4f8978] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 5fe7d6a6-00b8-4c43-84c6-6100ce4f8978] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 3a92449e-138d-4132-9ea3-c5bc90f397a0] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 3a92449e-138d-4132-9ea3-c5bc90f397a0] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 7c021136-789b-479f-ab6a-538261aed56e] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 0407274c-d64a-4f08-821a-9689357602b6] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 97ed1949-698e-41b4-a186-827796ba0546] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (46ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (46ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (46ms)
    [WebServer] ✘ [ERROR] [req 9718dbda-b520-44f6-8b23-54697a9a4458] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (7ms)
    [WebServer] ✘ [ERROR] [req 13d9f0fe-4368-4044-8236-913417ce3fea] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 2eb37972-04ea-46b6-b710-372441c61ceb] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] [req 4e294a2b-7df0-4adf-9945-395b4f4eee3f] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req c2690c52-39e9-4797-9d39-2224474a5f62] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 00df30f9-a801-4eff-a1da-b45e63f3f61f] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (15ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (21ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (17ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req c4368d27-fba8-4a86-9cf2-977de74634d0] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req 2a7714a9-1e24-454c-b8af-dd98c07adf61] [ssr-error] /api/categories/tree supabase server env missing
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: [feed] first page failed ReaderError: server error at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-KLLVnt2O.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-Duc50MFh.js:1789:14) at async readPage (http://127.0.0.1:4173/assets/feed-f
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] request failed: POST /rest/v1/rpc/get_ui_bundle_parts (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/routes-CmvCvKx4.js (net::ERR_ABORTED)
    [client-error] request failed: GET /auth (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (25.2s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (6.3s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: expect(locator).toBeVisible() failed
        Error: element(s) not found
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed

- Wrangler's own log `wrangler-2026-12-10_16-40-07_379.log`: 1913 line(s); error lines: 62 (the first 40 follow)

    │ _ssr/error-clean-HQGqf6co.mjs                      │ esm  │ 4.69 KiB    │
    │ _ssr/error-report-send-BgD9uFh_.mjs                │ esm  │ 4.26 KiB    │
    │ _ssr/error-reports-DvsZfodl.mjs                    │ esm  │ 3.50 KiB    │
    │ _ssr/error-text-BVvsy8Rv.mjs                       │ esm  │ 3.22 KiB    │
    │ _ssr/failed-mark-CrrI2bRq.mjs                      │ esm  │ 5.47 KiB    │
    │ _ssr/use-retry-failed-B5gAg1kc.mjs                 │ esm  │ 1.64 KiB    │
    │ _ssr/why-refused-Ceu4ePFg.mjs                      │ esm  │ 5.37 KiB    │
    --- 2026-12-10T16:40:08.911Z error
    ✘ [ERROR] [req 5fe7d6a6-00b8-4c43-84c6-6100ce4f8978] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-10T16:40:08.913Z error
    ✘ [ERROR] [req 5fe7d6a6-00b8-4c43-84c6-6100ce4f8978] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-10T16:40:33.947Z error
    ✘ [ERROR] [req 3a92449e-138d-4132-9ea3-c5bc90f397a0] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-10T16:40:33.948Z error
    ✘ [ERROR] [req 3a92449e-138d-4132-9ea3-c5bc90f397a0] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-10T16:40:34.369Z error
    ✘ [ERROR] [req 7c021136-789b-479f-ab6a-538261aed56e] [ssr-error] /api/locations supabase server env missing
        type: 'error',
    --- 2026-12-10T16:40:34.372Z error
    ✘ [ERROR] [req 0407274c-d64a-4f08-821a-9689357602b6] [ssr-error] /api/categories/tree supabase server env missing
    --- 2026-12-10T16:40:34.372Z error
    ✘ [ERROR] [req 97ed1949-698e-41b4-a186-827796ba0546] [ssr-error] /api/i18n/$lang supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-10T16:40:34.718Z error
    ✘ [ERROR] [req 9718dbda-b520-44f6-8b23-54697a9a4458] [ssr-error] /api/feed supabase server env missing
        type: 'error',
    --- 2026-12-10T16:40:34.798Z error
    ✘ [ERROR] [req 13d9f0fe-4368-4044-8236-913417ce3fea] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-10T16:40:34.804Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    --- 2026-12-10T16:40:34.804Z error
    ✘ [ERROR] [req 2eb37972-04ea-46b6-b710-372441c61ceb] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
        type: 'error',
        type: 'error',

- Last 40 line(s) of `wrangler-2026-12-10_16-40-07_379.log`:

    Sentry: Reporting disabled - would have sent Error.
    ---
    
    --- 2026-12-10T16:40:36.594Z error
    ✘ [ERROR] [req 2a7714a9-1e24-454c-b8af-dd98c07adf61] [ssr-error] /api/categories/tree supabase server env missing
    
    
    ---
    
    --- 2026-12-10T16:40:36.594Z warn
    ▲ [WARNING] [req 2a7714a9-1e24-454c-b8af-dd98c07adf61] [first-screen] /api/categories/tree answered 500
    
    
    ---
    
    --- 2026-12-10T16:40:36.595Z debug
    [InspectorProxyWorker] RUNTIME INCOMING MESSAGE {
      method: 'Runtime.consoleAPICalled',
      params: {
        type: 'warning',
        args: [ [Object], [Object], [Object], [Object], [Object] ],
        executionContextId: 519051361,
        timestamp: 1796920836589,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
    
    --- 2026-12-10T16:40:36.596Z debug
    [InspectorProxyWorker] RUNTIME INCOMING MESSAGE {
      method: 'Runtime.consoleAPICalled',
      params: {
        type: 'error',
        args: [ [Object], [Object], [Object], [Object] ],
        executionContextId: 519051361,
        timestamp: 1796920836587,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
