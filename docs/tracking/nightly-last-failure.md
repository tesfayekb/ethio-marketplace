# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49847962775 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49847962775
- Commit: `d454cc51cda6c1389072a2005d4a005012419b90`
- Attempt: 1
- Written (UTC): 2026-12-16T16:40:09.003Z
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
| nightly | 2026-12-16T16:36:28.216Z | 3.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 204.5 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 39 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-B_QTYn3g.mjs                      │ esm  │ 4.01 KiB    │
    [WebServer] │ _ssr/use-retry-failed-zCBF8qD_.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] │ _ssr/why-refused-DLeSNup-.mjs                      │ esm  │ 5.37 KiB    │
    [WebServer] ✘ [ERROR] [req 8e0a1a6a-f49f-40f4-a044-fa0f7aa189db] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 8e0a1a6a-f49f-40f4-a044-fa0f7aa189db] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req d1a9f98c-7588-4ae6-8fd3-fad688cc47c1] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req d1a9f98c-7588-4ae6-8fd3-fad688cc47c1] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 85dad1d8-d1aa-4326-a906-80379eee0eef] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 559af0f5-e6c5-485a-b764-68ce41ad92ee] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req b9be9ee5-5ce2-4f0e-b893-c38155408db6] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (44ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (47ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (46ms)
    [WebServer] ✘ [ERROR] [req 00f6dd5f-1bac-49e6-8efe-852986cd7efb] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (21ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 0d1d7336-6830-49f5-8f24-c72662e67204] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req 435de534-1e89-4d23-96d3-5b6e9b96ee55] [ssr-error] /api/categories/tree supabase server env missing
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: [feed] first page failed ReaderError: server error at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-tdgZUSov.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-05YUPVTf.js:1802:14) at async readPage (http://127.0.0.1:4173/assets/feed-f
    [client-error] request failed: GET /assets/sw-register-A-v-07G_.js (net::ERR_ABORTED)
    [client-error] request failed: GET /auth (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (8.3s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (6.2s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/auth
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed

- Wrangler's own log `wrangler-2026-12-16_16-36-59_872.log`: 1800 line(s); error lines: 44 (the first 40 follow)

    │ _ssr/error-clean-HQGqf6co.mjs                      │ esm  │ 4.69 KiB    │
    │ _ssr/error-report-send-D8a0oXNk.mjs                │ esm  │ 4.26 KiB    │
    │ _ssr/error-reports-B6RM0yT8.mjs                    │ esm  │ 3.50 KiB    │
    │ _ssr/error-text-Boy6brP-.mjs                       │ esm  │ 3.75 KiB    │
    │ _ssr/failed-mark-B_QTYn3g.mjs                      │ esm  │ 4.01 KiB    │
    │ _ssr/use-retry-failed-zCBF8qD_.mjs                 │ esm  │ 1.64 KiB    │
    │ _ssr/why-refused-DLeSNup-.mjs                      │ esm  │ 5.37 KiB    │
    --- 2026-12-16T16:37:01.419Z error
    ✘ [ERROR] [req 8e0a1a6a-f49f-40f4-a044-fa0f7aa189db] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-16T16:37:01.421Z error
    ✘ [ERROR] [req 8e0a1a6a-f49f-40f4-a044-fa0f7aa189db] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-16T16:37:25.505Z error
    ✘ [ERROR] [req d1a9f98c-7588-4ae6-8fd3-fad688cc47c1] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-16T16:37:25.506Z error
    ✘ [ERROR] [req d1a9f98c-7588-4ae6-8fd3-fad688cc47c1] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-16T16:37:25.900Z error
    ✘ [ERROR] [req 85dad1d8-d1aa-4326-a906-80379eee0eef] [ssr-error] /api/categories/tree supabase server env missing
    --- 2026-12-16T16:37:25.901Z error
    ✘ [ERROR] [req 559af0f5-e6c5-485a-b764-68ce41ad92ee] [ssr-error] /api/locations supabase server env missing
        type: 'error',
    --- 2026-12-16T16:37:25.903Z error
    ✘ [ERROR] [req b9be9ee5-5ce2-4f0e-b893-c38155408db6] [ssr-error] /api/i18n/$lang supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-16T16:37:26.277Z error
    ✘ [ERROR] [req 00f6dd5f-1bac-49e6-8efe-852986cd7efb] [ssr-error] /api/feed supabase server env missing
        type: 'error',
    --- 2026-12-16T16:37:26.337Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    --- 2026-12-16T16:37:26.338Z error
    ✘ [ERROR] [req 0d1d7336-6830-49f5-8f24-c72662e67204] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
        type: 'error',
        type: 'error',
          'import { a as FastResponse, n as HTTPError, r as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx+unenv.mjs";\n' +
    --- 2026-12-16T16:37:26.363Z error
    ✘ [ERROR] 

- Last 40 line(s) of `wrangler-2026-12-16_16-36-59_872.log`:

    Sentry: Reporting disabled - would have sent Error.
    ---
    
    --- 2026-12-16T16:37:26.367Z debug
    [InspectorProxyWorker] RUNTIME INCOMING MESSAGE {
      method: 'Runtime.consoleAPICalled',
      params: {
        type: 'error',
        args: [ [Object], [Object], [Object], [Object] ],
        executionContextId: 394753793,
        timestamp: 1797439046363,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
    
    --- 2026-12-16T16:37:26.369Z error
    ✘ [ERROR] [req 435de534-1e89-4d23-96d3-5b6e9b96ee55] [ssr-error] /api/categories/tree supabase server env missing
    
    
    ---
    
    --- 2026-12-16T16:37:26.369Z warn
    ▲ [WARNING] [req 435de534-1e89-4d23-96d3-5b6e9b96ee55] [first-screen] /api/categories/tree answered 500
    
    
    ---
    
    --- 2026-12-16T16:37:26.370Z debug
    [InspectorProxyWorker] RUNTIME INCOMING MESSAGE {
      method: 'Runtime.consoleAPICalled',
      params: {
        type: 'warning',
        args: [ [Object], [Object], [Object], [Object], [Object] ],
        executionContextId: 394753793,
        timestamp: 1797439046363,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
