# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49337197181 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49337197181
- Commit: `7bbc808360e8ad21be08ce43e26aa7d47d85c02c`
- Attempt: 1
- Written (UTC): 2026-12-14T16:42:41.187Z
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
| nightly | 2026-12-14T16:38:55.087Z | 3.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 204.0 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 49 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-B_QTYn3g.mjs                      │ esm  │ 4.01 KiB    │
    [WebServer] │ _ssr/use-retry-failed-B0qdUBbJ.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] │ _ssr/why-refused-D6n0fl92.mjs                      │ esm  │ 5.37 KiB    │
    [WebServer] ✘ [ERROR] [req b8917463-65a6-4cad-a869-07ff9407ede2] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req b8917463-65a6-4cad-a869-07ff9407ede2] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 934d4b82-25b2-4ecb-9b94-918714cb8d4a] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 934d4b82-25b2-4ecb-9b94-918714cb8d4a] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 03825e95-6e8b-4c4d-97e5-cf821e8625b1] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 135c8315-6006-4e57-81f6-64384f255b6b] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 91cc53b7-ec9e-4ea3-8c51-e2bb662452d0] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (22ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (22ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (22ms)
    [WebServer] ✘ [ERROR] [req 4346f349-cb23-495b-ac0a-9fecea2f73cf] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (7ms)
    [WebServer] ✘ [ERROR] [req d5085693-4a2e-4b8b-9085-22d0ffe85ba7] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 5dfbf9e0-b602-4148-ac56-bda2f20de8bc] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req b22fe36c-8881-4f81-93e8-c54251eb668c] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 6ffae076-bac4-4469-98ef-66c506772f29] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req c9b0d607-ae33-41c8-9342-9b2903262009] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (8ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (16ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (17ms)
    [client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dist-BvA9sJGF.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/control-class-ByJfiL1D.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dialog-look-Ygvhx5EV.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-shell-DAIsBSSY.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-guide-r7afRR3L.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/guide-spec-DODsSOni.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-card-BVzMWosp.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/auth-service-BKSXecS3.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-off-BRUegzRK.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-DCC7wCDv.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/icon-button-DZd8lLbl.js (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (23.8s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (6.2s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: app never declared ready — SSR marker absent, likely client crash; see [client-error] lines
        > 235 |     throw new Error(
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        Error Context: test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/error-context.md
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed

- Wrangler's own log `wrangler-2026-12-14_16-38-59_032.log`: 1868 line(s); error lines: 53 (the first 40 follow)

    │ _ssr/error-clean-HQGqf6co.mjs                      │ esm  │ 4.69 KiB    │
    │ _ssr/error-report-send-kDvnzwAN.mjs                │ esm  │ 4.26 KiB    │
    │ _ssr/error-reports-B6RM0yT8.mjs                    │ esm  │ 3.50 KiB    │
    │ _ssr/error-text-Boy6brP-.mjs                       │ esm  │ 3.75 KiB    │
    │ _ssr/failed-mark-B_QTYn3g.mjs                      │ esm  │ 4.01 KiB    │
    │ _ssr/use-retry-failed-B0qdUBbJ.mjs                 │ esm  │ 1.64 KiB    │
    │ _ssr/why-refused-D6n0fl92.mjs                      │ esm  │ 5.37 KiB    │
    --- 2026-12-14T16:39:00.537Z error
    ✘ [ERROR] [req b8917463-65a6-4cad-a869-07ff9407ede2] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-14T16:39:00.539Z error
    ✘ [ERROR] [req b8917463-65a6-4cad-a869-07ff9407ede2] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-14T16:39:23.726Z error
    ✘ [ERROR] [req 934d4b82-25b2-4ecb-9b94-918714cb8d4a] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-14T16:39:23.728Z error
    ✘ [ERROR] [req 934d4b82-25b2-4ecb-9b94-918714cb8d4a] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-14T16:39:24.107Z error
    ✘ [ERROR] [req 03825e95-6e8b-4c4d-97e5-cf821e8625b1] [ssr-error] /api/categories/tree supabase server env missing
    --- 2026-12-14T16:39:24.108Z error
    ✘ [ERROR] [req 135c8315-6006-4e57-81f6-64384f255b6b] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-14T16:39:24.108Z error
    ✘ [ERROR] [req 91cc53b7-ec9e-4ea3-8c51-e2bb662452d0] [ssr-error] /api/i18n/$lang supabase server env missing
        type: 'error',
        type: 'error',
        type: 'error',
    --- 2026-12-14T16:39:24.506Z error
    ✘ [ERROR] [req 4346f349-cb23-495b-ac0a-9fecea2f73cf] [ssr-error] /api/feed supabase server env missing
        type: 'error',
    --- 2026-12-14T16:39:24.537Z error
    ✘ [ERROR] [req d5085693-4a2e-4b8b-9085-22d0ffe85ba7] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-14T16:39:24.552Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    --- 2026-12-14T16:39:24.554Z error
    ✘ [ERROR] [req 5dfbf9e0-b602-4148-ac56-bda2f20de8bc] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
        type: 'error',

- Last 40 line(s) of `wrangler-2026-12-14_16-38-59_032.log`:

    
    ---
    
    --- 2026-12-14T16:39:24.870Z error
    ✘ [ERROR] [req 6ffae076-bac4-4469-98ef-66c506772f29] [ssr-error] /api/locations supabase server env missing
    
    
    ---
    
    --- 2026-12-14T16:39:24.871Z error
    ✘ [ERROR] [req c9b0d607-ae33-41c8-9342-9b2903262009] [ssr-error] /api/i18n/$lang supabase server env missing
    
    
    ---
    
    --- 2026-12-14T16:39:24.871Z debug
    [InspectorProxyWorker] RUNTIME INCOMING MESSAGE {
      method: 'Runtime.consoleAPICalled',
      params: {
        type: 'error',
        args: [ [Object], [Object], [Object], [Object] ],
        executionContextId: 146416129,
        timestamp: 1797266364851,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
    
    --- 2026-12-14T16:39:24.872Z debug
    [InspectorProxyWorker] RUNTIME INCOMING MESSAGE {
      method: 'Runtime.consoleAPICalled',
      params: {
        type: 'error',
        args: [ [Object], [Object], [Object], [Object] ],
        executionContextId: 146416129,
        timestamp: 1797266364859,
        stackTrace: { callFrames: [Array] }
      }
    }
    ---
