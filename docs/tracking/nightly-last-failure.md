# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50847768146 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50847768146
- Commit: `4d521258a8d8b8ef6639057f12e8859ce9a05fc7`
- Attempt: 1
- Written (UTC): 2026-12-21T16:52:52.382Z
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
| nightly | 2026-12-21T16:48:38.794Z | 4.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 203.9 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 49 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-C-jsBkZO.mjs                      │ esm  │ 1.14 KiB    │
    [WebServer] │ _ssr/use-retry-failed-mxzeIqOo.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] │ _ssr/why-refused-D5LgNcML.mjs                      │ esm  │ 5.37 KiB    │
    [WebServer] ✘ [ERROR] [req 8d04dcc2-cef7-495f-a340-7cfe5aa5e2dc] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 8d04dcc2-cef7-495f-a340-7cfe5aa5e2dc] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req ce2ab4da-1c8a-49c6-9ae8-ba5bcd340e03] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req ce2ab4da-1c8a-49c6-9ae8-ba5bcd340e03] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req dd6048da-1b82-4c61-afab-7941edf483b1] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req b9d21dd6-caf1-4b56-b2de-f54d1dd88a46] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req b6da1ed6-fbe9-415f-b73b-6dcb4ad3e470] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (46ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (40ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (45ms)
    [WebServer] ✘ [ERROR] [req 345664b2-ecc8-4f5b-9f83-a2a21c4595e8] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (17ms)
    [WebServer] ✘ [ERROR] [req bc182e8a-33f7-48a5-997f-0ee9ab3f464d] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 16872a3e-8dff-4ea1-94e9-d1cba4947ed5] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req 77b2ff12-2c07-4c3e-bb15-f7d45bcfd7a7] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req dd81897c-6a2f-4243-98f9-2583cab9c987] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req fad45d13-13a0-48c5-92b6-3aa63d476dee] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (19ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (13ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (22ms)
    [client-error] request failed: GET /assets/dist-CJGDVNuQ.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/control-class-Bk60d173.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dialog-look-D8mQEifZ.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-shell-_VyRG-LI.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-guide-T0Xw7f0D.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/guide-spec-BIw2lxGu.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-card-Dq9mtn61.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/auth-service-CHTy7DAy.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-off-BRUegzRK.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-DCC7wCDv.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/icon-button-Cp2fNkny.js (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (20.5s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (4.0s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: app never declared ready — SSR marker absent, likely client crash; see [client-error] lines
        > 235 |     throw new Error(
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        Error Context: test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/error-context.md
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed

- Wrangler's own log `wrangler-2026-12-21_16-37-22_042.log`: 1907 line(s); error lines: 53 (the first 40 follow)

    │ _ssr/error-clean-HQGqf6co.mjs                      │ esm  │ 4.69 KiB    │
    │ _ssr/error-report-send-puEl55i3.mjs                │ esm  │ 4.26 KiB    │
    │ _ssr/error-reports-DwcmxUyT.mjs                    │ esm  │ 3.79 KiB    │
    │ _ssr/error-text-Boy6brP-.mjs                       │ esm  │ 3.75 KiB    │
    │ _ssr/failed-mark-C-jsBkZO.mjs                      │ esm  │ 1.14 KiB    │
    │ _ssr/use-retry-failed-mxzeIqOo.mjs                 │ esm  │ 1.64 KiB    │
    │ _ssr/why-refused-D5LgNcML.mjs                      │ esm  │ 5.37 KiB    │
    --- 2026-12-21T16:37:24.058Z error
    ✘ [ERROR] [req 8d04dcc2-cef7-495f-a340-7cfe5aa5e2dc] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-21T16:37:24.060Z error
    ✘ [ERROR] [req 8d04dcc2-cef7-495f-a340-7cfe5aa5e2dc] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-21T16:37:37.917Z error
    ✘ [ERROR] [req ce2ab4da-1c8a-49c6-9ae8-ba5bcd340e03] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-21T16:37:37.919Z error
    ✘ [ERROR] [req ce2ab4da-1c8a-49c6-9ae8-ba5bcd340e03] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-21T16:37:38.102Z error
    ✘ [ERROR] [req dd6048da-1b82-4c61-afab-7941edf483b1] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-21T16:37:38.113Z error
    ✘ [ERROR] [req b9d21dd6-caf1-4b56-b2de-f54d1dd88a46] [ssr-error] /api/i18n/$lang supabase server env missing
    --- 2026-12-21T16:37:38.115Z error
    ✘ [ERROR] [req b6da1ed6-fbe9-415f-b73b-6dcb4ad3e470] [ssr-error] /api/locations supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-21T16:37:38.695Z error
    ✘ [ERROR] [req 345664b2-ecc8-4f5b-9f83-a2a21c4595e8] [ssr-error] /api/feed supabase server env missing
        type: 'error',
    --- 2026-12-21T16:37:38.736Z error
    ✘ [ERROR] [req bc182e8a-33f7-48a5-997f-0ee9ab3f464d] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-21T16:37:38.772Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    --- 2026-12-21T16:37:38.772Z error
    ✘ [ERROR] [req 16872a3e-8dff-4ea1-94e9-d1cba4947ed5] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
        type: 'error',
        type: 'error',

- Last 40 line(s) of `wrangler-2026-12-21_16-37-22_042.log`:

    ---
    
    --- 2026-12-21T16:37:38.903Z debug
    [InspectorProxyWorker] RUNTIME INCOMING MESSAGE {
      method: 'Runtime.consoleAPICalled',
      params: {
        type: 'error',
        args: [ [Object], [Object], [Object], [Object] ],
        executionContextId: 289034881,
        timestamp: 1797871058885,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
    
    --- 2026-12-21T16:37:38.904Z debug
    [InspectorProxyWorker] RUNTIME INCOMING MESSAGE {
      method: 'Runtime.consoleAPICalled',
      params: {
        type: 'error',
        args: [ [Object], [Object], [Object], [Object] ],
        executionContextId: 289034881,
        timestamp: 1797871058865,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
    
    --- 2026-12-21T16:37:38.909Z debug
    [InspectorProxyWorker] RUNTIME INCOMING MESSAGE {
      method: 'Runtime.consoleAPICalled',
      params: {
        type: 'error',
        args: [ [Object], [Object], [Object], [Object] ],
        executionContextId: 289034881,
        timestamp: 1797871058875,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
