# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50511855008 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50511855008
- Commit: `e0c44b777b0a2701c0666b50201506b57e922f24`
- Attempt: 1
- Written (UTC): 2026-12-19T16:40:04.993Z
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
| nightly | 2026-12-19T16:36:15.273Z | 3.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 203.6 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 50 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-C-jsBkZO.mjs                      │ esm  │ 1.14 KiB    │
    [WebServer] │ _ssr/use-retry-failed-CePmVh5-.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] │ _ssr/why-refused-BBGr-h6Y.mjs                      │ esm  │ 5.37 KiB    │
    [WebServer] ✘ [ERROR] [req 0b4a0904-0304-46ca-bc03-78ed66c9ebf6] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 0b4a0904-0304-46ca-bc03-78ed66c9ebf6] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req e9b28c1b-1ec8-49df-b00b-2b4fd8846a0b] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req e9b28c1b-1ec8-49df-b00b-2b4fd8846a0b] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req d22308d8-e6b5-459e-ace3-2ce35382a41c] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req a78b1964-3fec-427f-bbca-cca10d4593a3] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req de276f21-46e7-4eee-b464-dcaa7b1bb505] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (24ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (24ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (24ms)
    [WebServer] ✘ [ERROR] [req 8764938e-f266-47ad-86d3-a1ce9fd3f58f] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (7ms)
    [WebServer] ✘ [ERROR] [req 2fdbcabf-3ea7-4ae4-9f09-6243b44ea15f] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 461d9791-6127-446e-8fbe-f786e1f21674] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] [req f4ae4cb7-f300-4b61-8b77-2899c266d340] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 613d57a4-6a12-4145-a389-4f2e2011dff9] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 94c6f26b-0f39-455a-a9b1-8d1646db4e2d] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (47ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (49ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (49ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req f8cd26a9-054f-41da-ac9b-4cd6e3147764] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req e8b9107c-0ffc-49ec-aec7-d8f9ccc77c01] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req e8b9107c-0ffc-49ec-aec7-d8f9ccc77c01] [ssr-error] /api/categories/tree supabase server env missing
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: [feed] first page failed ReaderError: server error at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-DK05gvKm.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-BKF_hQiN.js:1805:14) at async readPage (http://127.0.0.1:4173/assets/feed-f
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] request failed: POST /rest/v1/rpc/get_ui_bundle_parts (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/routes-CiZG0eqI.js (net::ERR_ABORTED)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (20.0s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (3.7s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: expect(locator).toBeVisible() failed
        Error: element(s) not found
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed

- Wrangler's own log `wrangler-2026-12-19_16-35-54_495.log`: 1918 line(s); error lines: 59 (the first 40 follow)

    │ _ssr/error-clean-HQGqf6co.mjs                      │ esm  │ 4.69 KiB    │
    │ _ssr/error-report-send-RX_FbIT4.mjs                │ esm  │ 4.26 KiB    │
    │ _ssr/error-reports-B6RM0yT8.mjs                    │ esm  │ 3.50 KiB    │
    │ _ssr/error-text-Boy6brP-.mjs                       │ esm  │ 3.75 KiB    │
    │ _ssr/failed-mark-C-jsBkZO.mjs                      │ esm  │ 1.14 KiB    │
    │ _ssr/use-retry-failed-CePmVh5-.mjs                 │ esm  │ 1.64 KiB    │
    │ _ssr/why-refused-BBGr-h6Y.mjs                      │ esm  │ 5.37 KiB    │
    --- 2026-12-19T16:35:55.792Z error
    ✘ [ERROR] [req 0b4a0904-0304-46ca-bc03-78ed66c9ebf6] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-19T16:35:55.794Z error
    ✘ [ERROR] [req 0b4a0904-0304-46ca-bc03-78ed66c9ebf6] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-19T16:36:08.724Z error
    ✘ [ERROR] [req e9b28c1b-1ec8-49df-b00b-2b4fd8846a0b] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-19T16:36:08.725Z error
    ✘ [ERROR] [req e9b28c1b-1ec8-49df-b00b-2b4fd8846a0b] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-19T16:36:08.920Z error
    ✘ [ERROR] [req d22308d8-e6b5-459e-ace3-2ce35382a41c] [ssr-error] /api/categories/tree supabase server env missing
    --- 2026-12-19T16:36:08.921Z error
    ✘ [ERROR] [req a78b1964-3fec-427f-bbca-cca10d4593a3] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-19T16:36:08.922Z error
    ✘ [ERROR] [req de276f21-46e7-4eee-b464-dcaa7b1bb505] [ssr-error] /api/i18n/$lang supabase server env missing
        type: 'error',
        type: 'error',
        type: 'error',
    --- 2026-12-19T16:36:09.350Z error
    ✘ [ERROR] [req 8764938e-f266-47ad-86d3-a1ce9fd3f58f] [ssr-error] /api/feed supabase server env missing
        type: 'error',
    --- 2026-12-19T16:36:09.386Z error
    ✘ [ERROR] [req 2fdbcabf-3ea7-4ae4-9f09-6243b44ea15f] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-19T16:36:09.404Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    --- 2026-12-19T16:36:09.404Z error
    ✘ [ERROR] [req 461d9791-6127-446e-8fbe-f786e1f21674] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
        type: 'error',
        type: 'error',

- Last 40 line(s) of `wrangler-2026-12-19_16-35-54_495.log`:

    
    Cloudflare collects anonymous telemetry about your usage of Wrangler. Learn more at https://github.com/cloudflare/workers-sdk/tree/main/packages/wrangler/telemetry.md
    ---
    
    --- 2026-12-19T16:36:10.655Z log
    
    ---
    
    --- 2026-12-19T16:36:10.658Z error
    ✘ [ERROR] 
    
    
    ---
    
    --- 2026-12-19T16:36:10.658Z debug
    Error
        at castErrorCause (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:180295:20)
        at ProxyController2.emitErrorEvent (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:326367:20)
        at ProxyController2.onProxyWorkerMessage (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:326244:18)
        at PROXY_CONTROLLER (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:325971:24)
        at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
        at async #handleLoopbackCustomFetchService (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/miniflare/dist/src/index.js:111715:22)
        at async #handleLoopback (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/miniflare/dist/src/index.js:112048:20)
    ---
    
    --- 2026-12-19T16:36:10.658Z log
    If you think this is a bug then please create an issue at https://github.com/cloudflare/workers-sdk/issues/new/choose
    ---
    
    --- 2026-12-19T16:36:10.658Z log
    Note that there is a newer version of Wrangler available (4.176.0). Consider checking whether upgrading resolves this error.
    ---
    
    --- 2026-12-19T16:36:10.658Z debug
    Metrics dispatcher: Posting data {"deviceId":"440c917e-f447-4601-bce9-fcc1a9adb8ed","event":"wrangler command errored","timestamp":1797698170658,"properties":{"amplitude_session_id":1797698154822,"amplitude_event_id":1,"wranglerVersion":"4.125.0","wranglerMajorVersion":4,"wranglerMinorVersion":125,"
    ---
    
    --- 2026-12-19T16:36:10.660Z debug
    Sentry: Reporting disabled - would have sent Error.
    ---
