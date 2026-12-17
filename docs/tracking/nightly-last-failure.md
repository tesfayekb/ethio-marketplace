# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50102775785 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50102775785
- Commit: `014db15a2dceb85b5ca2882b58cd251aa8ef95fc`
- Attempt: 1
- Written (UTC): 2026-12-17T16:40:26.437Z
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
| nightly | 2026-12-17T16:36:32.096Z | 3.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 204.6 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 47 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-C-jsBkZO.mjs                      │ esm  │ 1.14 KiB    │
    [WebServer] │ _ssr/use-retry-failed-_SXCzvHC.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] │ _ssr/why-refused-DS7L-XPP.mjs                      │ esm  │ 5.37 KiB    │
    [WebServer] ✘ [ERROR] [req 303cb3ab-d316-4ab1-a9a4-4e25c480ec90] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 303cb3ab-d316-4ab1-a9a4-4e25c480ec90] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 878fd29f-3e3f-4ecf-818f-134de41f41e9] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 878fd29f-3e3f-4ecf-818f-134de41f41e9] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req d5bdfa11-64fc-42f6-970f-85ac715a03ee] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 70eecc35-6eff-42eb-a8c0-0e546e4de41c] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 896de370-5b32-49a0-a25d-cad2ad5b399d] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (48ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (48ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (47ms)
    [WebServer] ✘ [ERROR] [req c156f355-007b-46ef-abd9-4d4022606a22] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (10ms)
    [WebServer] ✘ [ERROR] [req dfe4cff3-f7c9-4f3a-b695-6ad6911ba885] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 654bcc4d-f3e4-400a-9396-351be8434f04] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req da441eea-533b-4f0e-9f7c-5dd673223f4a] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req c2f45588-e4d8-4b9a-91a8-25ba0b1fd630] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (52ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (51ms)
    [client-error] request failed: GET /assets/dist-7CnKY6BY.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dist-Bl-NzrS6.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/control-class-D6ZLJLpZ.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dialog-look-U0nN0VYv.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-shell-BUmthnLx.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-guide-C9dphzJf.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/guide-spec-BOI8C2WZ.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-card-B9EjBw_Q.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/auth-service-Dm2le6hM.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-off-BRUegzRK.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-DCC7wCDv.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/icon-button-B0i7OipM.js (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (19.9s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (3.8s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: app never declared ready — SSR marker absent, likely client crash; see [client-error] lines
        > 235 |     throw new Error(
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        Error Context: test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/error-context.md
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed

- Wrangler's own log `wrangler-2026-12-17_16-36-06_531.log`: 1829 line(s); error lines: 48 (the first 40 follow)

    │ _ssr/error-clean-HQGqf6co.mjs                      │ esm  │ 4.69 KiB    │
    │ _ssr/error-report-send-BY05FRYo.mjs                │ esm  │ 4.26 KiB    │
    │ _ssr/error-reports-B6RM0yT8.mjs                    │ esm  │ 3.50 KiB    │
    │ _ssr/error-text-Boy6brP-.mjs                       │ esm  │ 3.75 KiB    │
    │ _ssr/failed-mark-C-jsBkZO.mjs                      │ esm  │ 1.14 KiB    │
    │ _ssr/use-retry-failed-_SXCzvHC.mjs                 │ esm  │ 1.64 KiB    │
    │ _ssr/why-refused-DS7L-XPP.mjs                      │ esm  │ 5.37 KiB    │
    --- 2026-12-17T16:36:08.519Z error
    ✘ [ERROR] [req 303cb3ab-d316-4ab1-a9a4-4e25c480ec90] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-17T16:36:08.521Z error
    ✘ [ERROR] [req 303cb3ab-d316-4ab1-a9a4-4e25c480ec90] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-17T16:36:22.788Z error
    ✘ [ERROR] [req 878fd29f-3e3f-4ecf-818f-134de41f41e9] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-17T16:36:22.789Z error
    ✘ [ERROR] [req 878fd29f-3e3f-4ecf-818f-134de41f41e9] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-17T16:36:22.968Z error
    ✘ [ERROR] [req d5bdfa11-64fc-42f6-970f-85ac715a03ee] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-17T16:36:22.969Z error
    ✘ [ERROR] [req 70eecc35-6eff-42eb-a8c0-0e546e4de41c] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-17T16:36:22.972Z error
    ✘ [ERROR] [req 896de370-5b32-49a0-a25d-cad2ad5b399d] [ssr-error] /api/i18n/$lang supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-17T16:36:23.340Z error
    ✘ [ERROR] [req c156f355-007b-46ef-abd9-4d4022606a22] [ssr-error] /api/feed supabase server env missing
    --- 2026-12-17T16:36:23.354Z error
    ✘ [ERROR] [req dfe4cff3-f7c9-4f3a-b695-6ad6911ba885] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-17T16:36:23.384Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    --- 2026-12-17T16:36:23.385Z error
    ✘ [ERROR] [req 654bcc4d-f3e4-400a-9396-351be8434f04] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
        type: 'error',
        type: 'error',

- Last 40 line(s) of `wrangler-2026-12-17_16-36-06_531.log`:

    ---
    
    --- 2026-12-17T16:36:23.507Z debug
    Error
        at castErrorCause (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:180295:20)
        at ProxyController2.emitErrorEvent (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:326367:20)
        at ProxyController2.onProxyWorkerMessage (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:326244:18)
        at PROXY_CONTROLLER (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:325971:24)
        at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
        at async #handleLoopbackCustomFetchService (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/miniflare/dist/src/index.js:111715:22)
        at async #handleLoopback (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/miniflare/dist/src/index.js:112048:20)
    ---
    
    --- 2026-12-17T16:36:23.507Z log
    If you think this is a bug then please create an issue at https://github.com/cloudflare/workers-sdk/issues/new/choose
    ---
    
    --- 2026-12-17T16:36:23.507Z log
    Note that there is a newer version of Wrangler available (4.175.0). Consider checking whether upgrading resolves this error.
    ---
    
    --- 2026-12-17T16:36:23.507Z debug
    Metrics dispatcher: Posting data {"deviceId":"2396cd4f-2e88-4136-8a93-b9daed091bfb","event":"wrangler command errored","timestamp":1797525383507,"properties":{"amplitude_session_id":1797525366915,"amplitude_event_id":1,"wranglerVersion":"4.125.0","wranglerMajorVersion":4,"wranglerMinorVersion":125,"
    ---
    
    --- 2026-12-17T16:36:23.509Z debug
    Sentry: Reporting disabled - would have sent Error.
    ---
    
    --- 2026-12-17T16:36:23.529Z error
    ✘ [ERROR] [req da441eea-533b-4f0e-9f7c-5dd673223f4a] [ssr-error] /api/categories/tree supabase server env missing
    
    
    ---
    
    --- 2026-12-17T16:36:23.533Z error
    ✘ [ERROR] [req c2f45588-e4d8-4b9a-91a8-25ba0b1fd630] [ssr-error] /api/locations supabase server env missing
    
    
    ---
