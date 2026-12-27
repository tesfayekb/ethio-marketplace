# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52138515519 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52138515519
- Commit: `0a1be9e91b32dbe7ab5750e072b21d6486e5464c`
- Attempt: 1
- Written (UTC): 2026-12-27T16:44:14.463Z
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
| nightly | 2026-12-27T16:40:33.036Z | 3.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 203.5 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 49 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-zip0opdl.mjs                      │ esm  │ 1.14 KiB     │
    [WebServer] │ _ssr/use-retry-failed-CDiY0Rb3.mjs                 │ esm  │ 1.64 KiB     │
    [WebServer] │ _ssr/why-refused-B3FySjjd.mjs                      │ esm  │ 5.21 KiB     │
    [WebServer] ✘ [ERROR] [req 58c442af-6f5f-4706-83e6-35f0433fd84f] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 58c442af-6f5f-4706-83e6-35f0433fd84f] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 9f3ccdde-868e-42d2-97d4-f3e9959d5fc2] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 9f3ccdde-868e-42d2-97d4-f3e9959d5fc2] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 621f115c-a367-443c-9995-dff489517db8] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 35fae43a-ce40-4815-bc20-80bcb0e6380e] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req 1e02b3e4-0848-418a-8ff4-5024b497b7d0] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (19ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (20ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (20ms)
    [WebServer] ✘ [ERROR] [req 3aa4dc8c-e5f2-4ec9-a7b2-e94f6a6b6066] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (9ms)
    [WebServer] ✘ [ERROR] [req 109dc1e7-cc59-4ed9-8615-f3d39b407c76] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req db2e5b40-b69f-4745-81eb-1308a564655f] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req c227f5ac-cc56-4f60-8525-174cba8abf4b] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req d927c5ec-a10f-411f-b7b4-b655596c470f] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req f4cf562e-b4d7-472f-8cee-bf3936d1e545] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (43ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (43ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (43ms)
    [client-error] request failed: GET /assets/check-BBunavD4.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dist-x5yYN6RZ.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/control-class-CKC23hnm.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dialog-look-DJwt9kxH.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-shell-DWZ7cTES.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-guide-D6u-568T.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/guide-spec-CGanJkaj.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/auth-service-CFyA25Si.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-off-BRUegzRK.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-DCC7wCDv.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/icon-button-ChuqaQLW.js (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (20.5s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (3.7s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: app never declared ready — SSR marker absent, likely client crash; see [client-error] lines
        > 235 |     throw new Error(
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        Error Context: test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/error-context.md
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed

- Wrangler's own log `wrangler-2026-12-27_16-35-46_983.log`: 2071 line(s); error lines: 53 (the first 40 follow)

    │ _ssr/error-clean-DUX7JLfW.mjs                      │ esm  │ 5.12 KiB     │
    │ _ssr/error-report-send-DKac5DQ3.mjs                │ esm  │ 4.26 KiB     │
    │ _ssr/error-reports-D_o16rDP.mjs                    │ esm  │ 3.79 KiB     │
    │ _ssr/error-text-Boy6brP-.mjs                       │ esm  │ 3.75 KiB     │
    │ _ssr/failed-mark-zip0opdl.mjs                      │ esm  │ 1.14 KiB     │
    │ _ssr/use-retry-failed-CDiY0Rb3.mjs                 │ esm  │ 1.64 KiB     │
    │ _ssr/why-refused-B3FySjjd.mjs                      │ esm  │ 5.21 KiB     │
    --- 2026-12-27T16:35:48.382Z error
    ✘ [ERROR] [req 58c442af-6f5f-4706-83e6-35f0433fd84f] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-27T16:35:48.384Z error
    ✘ [ERROR] [req 58c442af-6f5f-4706-83e6-35f0433fd84f] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-27T16:36:04.673Z error
    ✘ [ERROR] [req 9f3ccdde-868e-42d2-97d4-f3e9959d5fc2] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-27T16:36:04.674Z error
    ✘ [ERROR] [req 9f3ccdde-868e-42d2-97d4-f3e9959d5fc2] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-27T16:36:05.479Z error
    ✘ [ERROR] [req 621f115c-a367-443c-9995-dff489517db8] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-27T16:36:05.482Z error
    ✘ [ERROR] [req 35fae43a-ce40-4815-bc20-80bcb0e6380e] [ssr-error] /api/i18n/$lang supabase server env missing
    --- 2026-12-27T16:36:05.483Z error
    ✘ [ERROR] [req 1e02b3e4-0848-418a-8ff4-5024b497b7d0] [ssr-error] /api/locations supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-27T16:36:05.881Z error
    ✘ [ERROR] [req 3aa4dc8c-e5f2-4ec9-a7b2-e94f6a6b6066] [ssr-error] /api/feed supabase server env missing
        type: 'error',
    --- 2026-12-27T16:36:05.911Z error
    ✘ [ERROR] [req 109dc1e7-cc59-4ed9-8615-f3d39b407c76] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-27T16:36:05.930Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    --- 2026-12-27T16:36:05.931Z error
    ✘ [ERROR] [req db2e5b40-b69f-4745-81eb-1308a564655f] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
        type: 'error',
        type: 'error',

- Last 40 line(s) of `wrangler-2026-12-27_16-35-46_983.log`:

      params: {
        type: 'error',
        args: [ [Object], [Object], [Object], [Object] ],
        executionContextId: 202931585,
        timestamp: 1798389366026,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
    
    --- 2026-12-27T16:36:06.054Z error
    ✘ [ERROR] [req c227f5ac-cc56-4f60-8525-174cba8abf4b] [ssr-error] /api/i18n/$lang supabase server env missing
    
    
    ---
    
    --- 2026-12-27T16:36:06.058Z error
    ✘ [ERROR] [req d927c5ec-a10f-411f-b7b4-b655596c470f] [ssr-error] /api/categories/tree supabase server env missing
    
    
    ---
    
    --- 2026-12-27T16:36:06.059Z error
    ✘ [ERROR] [req f4cf562e-b4d7-472f-8cee-bf3936d1e545] [ssr-error] /api/locations supabase server env missing
    
    
    ---
    
    --- 2026-12-27T16:36:06.059Z debug
    [InspectorProxyWorker] RUNTIME INCOMING MESSAGE {
      method: 'Runtime.consoleAPICalled',
      params: {
        type: 'error',
        args: [ [Object], [Object], [Object], [Object] ],
        executionContextId: 202931585,
        timestamp: 1798389366027,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
