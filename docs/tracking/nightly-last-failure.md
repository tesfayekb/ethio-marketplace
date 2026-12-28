# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52338178191 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52338178191
- Commit: `451e1ee71727da529372a8f5b0223df8ac5ef449`
- Attempt: 1
- Written (UTC): 2026-12-28T16:40:14.451Z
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
| nightly | 2026-12-28T16:36:30.971Z | 3.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 204.4 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 50 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-zip0opdl.mjs                      │ esm  │ 1.14 KiB     │
    [WebServer] │ _ssr/use-retry-failed-CRxjT-rX.mjs                 │ esm  │ 1.64 KiB     │
    [WebServer] │ _ssr/why-refused-DZHHQ1jT.mjs                      │ esm  │ 5.21 KiB     │
    [WebServer] ✘ [ERROR] [req 0c66ec14-b1f8-4201-97d8-5811009e8fb9] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 0c66ec14-b1f8-4201-97d8-5811009e8fb9] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req ae611465-e324-4877-b4ba-e24b2f089c79] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req ae611465-e324-4877-b4ba-e24b2f089c79] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req f8986ff4-4ef1-4383-b59c-5cf807c7173d] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req 6779e86b-f433-4231-b9b4-575f43210a99] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 16cf8b94-b46e-481f-8c1b-31e1aaf2187d] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (63ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (73ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (71ms)
    [WebServer] ✘ [ERROR] [req 5ca9070d-ec39-4541-90a6-f89df988650e] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 9b7daf58-a597-46cf-b723-ebcb756d1fa5] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (13ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 558c28e0-0875-40ba-a38d-ae7f2de539e0] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] [req fc5caebe-7d09-4c36-899b-e3d2f4adc4f3] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 4435b607-d2cb-487c-93ba-4c568a43f5e2] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 2746f88a-c1dc-4c6c-b56b-a4d335ba4b61] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (69ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (67ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (61ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 621990e3-03e6-4981-b965-ae1bf525d99e] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req f1fb8234-e8c3-4475-84c5-f16c2cad41fa] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req f1fb8234-e8c3-4475-84c5-f16c2cad41fa] [ssr-error] /api/categories/tree supabase server env missing
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: [feed] first page failed ReaderError: server error at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-rwcKemyI.js:236:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-CEoFBZQM.js:1916:14) at async readPage (http://127.0.0.1:4173/assets/feed-P
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] request failed: POST /rest/v1/rpc/get_ui_bundle_parts (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/routes-GU_6FCc2.js (net::ERR_ABORTED)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (25.3s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (8.5s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: expect(locator).toBeVisible() failed
        Error: element(s) not found
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed

- Wrangler's own log `wrangler-2026-12-28_16-36-13_984.log`: 2153 line(s); error lines: 61 (the first 40 follow)

    │ _ssr/error-clean-DUX7JLfW.mjs                      │ esm  │ 5.12 KiB     │
    │ _ssr/error-report-send-Tu2lQuao.mjs                │ esm  │ 4.26 KiB     │
    │ _ssr/error-reports-D_o16rDP.mjs                    │ esm  │ 3.79 KiB     │
    │ _ssr/error-text-Boy6brP-.mjs                       │ esm  │ 3.75 KiB     │
    │ _ssr/failed-mark-zip0opdl.mjs                      │ esm  │ 1.14 KiB     │
    │ _ssr/use-retry-failed-CRxjT-rX.mjs                 │ esm  │ 1.64 KiB     │
    │ _ssr/why-refused-DZHHQ1jT.mjs                      │ esm  │ 5.21 KiB     │
    --- 2026-12-28T16:36:16.260Z error
    ✘ [ERROR] [req 0c66ec14-b1f8-4201-97d8-5811009e8fb9] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-28T16:36:16.262Z error
    ✘ [ERROR] [req 0c66ec14-b1f8-4201-97d8-5811009e8fb9] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-28T16:36:36.995Z error
    ✘ [ERROR] [req ae611465-e324-4877-b4ba-e24b2f089c79] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-28T16:36:36.997Z error
    ✘ [ERROR] [req ae611465-e324-4877-b4ba-e24b2f089c79] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-28T16:36:37.388Z error
    ✘ [ERROR] [req f8986ff4-4ef1-4383-b59c-5cf807c7173d] [ssr-error] /api/i18n/$lang supabase server env missing
    --- 2026-12-28T16:36:37.391Z error
    ✘ [ERROR] [req 6779e86b-f433-4231-b9b4-575f43210a99] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-28T16:36:37.396Z error
    ✘ [ERROR] [req 16cf8b94-b46e-481f-8c1b-31e1aaf2187d] [ssr-error] /api/locations supabase server env missing
        type: 'error',
    --- 2026-12-28T16:36:37.968Z error
    ✘ [ERROR] [req 5ca9070d-ec39-4541-90a6-f89df988650e] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-28T16:36:37.992Z error
    ✘ [ERROR] [req 9b7daf58-a597-46cf-b723-ebcb756d1fa5] [ssr-error] /api/feed supabase server env missing
        type: 'error',
    --- 2026-12-28T16:36:38.058Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    --- 2026-12-28T16:36:38.060Z error
    ✘ [ERROR] [req 558c28e0-0875-40ba-a38d-ae7f2de539e0] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
        type: 'error',
        type: 'error',

- Last 40 line(s) of `wrangler-2026-12-28_16-36-13_984.log`:

    ---
    
    --- 2026-12-28T16:36:40.217Z debug
    Error
        at castErrorCause (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:180295:20)
        at ProxyController2.emitErrorEvent (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:326367:20)
        at ProxyController2.onProxyWorkerMessage (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:326244:18)
        at PROXY_CONTROLLER (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:325971:24)
        at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
        at async #handleLoopbackCustomFetchService (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/miniflare/dist/src/index.js:111715:22)
        at async #handleLoopback (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/miniflare/dist/src/index.js:112048:20)
    ---
    
    --- 2026-12-28T16:36:40.217Z log
    If you think this is a bug then please create an issue at https://github.com/cloudflare/workers-sdk/issues/new/choose
    ---
    
    --- 2026-12-28T16:36:40.218Z log
    Note that there is a newer version of Wrangler available (4.177.0). Consider checking whether upgrading resolves this error.
    ---
    
    --- 2026-12-28T16:36:40.218Z debug
    Metrics dispatcher: Posting data {"deviceId":"a5e0bfda-f01d-4a73-936e-9ecd05817f29","event":"wrangler command errored","timestamp":1798475800218,"properties":{"amplitude_session_id":1798475774473,"amplitude_event_id":1,"wranglerVersion":"4.125.0","wranglerMajorVersion":4,"wranglerMinorVersion":125,"
    ---
    
    --- 2026-12-28T16:36:40.220Z debug
    Sentry: Reporting disabled - would have sent Error.
    ---
    
    --- 2026-12-28T16:36:40.246Z error
    ✘ [ERROR] [req f1fb8234-e8c3-4475-84c5-f16c2cad41fa] [ssr-error] /api/locations supabase server env missing
    
    
    ---
    
    --- 2026-12-28T16:36:40.247Z warn
    ▲ [WARNING] [req f1fb8234-e8c3-4475-84c5-f16c2cad41fa] [first-screen] /api/locations answered 500
    
    
    ---
