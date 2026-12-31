# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53000639277 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53000639277
- Commit: `aa3d79a044be6f8fe7e318ef5425f7275c6e9d92`
- Attempt: 1
- Written (UTC): 2026-12-31T16:40:09.395Z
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
| nightly | 2026-12-31T16:36:13.273Z | 3.9 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 203.9 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 60 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-zip0opdl.mjs                      │ esm  │ 1.14 KiB     │
    [WebServer] │ _ssr/use-retry-failed-BjVA2FFN.mjs                 │ esm  │ 1.64 KiB     │
    [WebServer] │ _ssr/why-refused-CaHG9ijB.mjs                      │ esm  │ 5.21 KiB     │
    [WebServer] ✘ [ERROR] [req ba01f042-21ba-4518-9bf9-79b41302eb35] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req ba01f042-21ba-4518-9bf9-79b41302eb35] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 167f092a-243d-4d19-8f68-b528207c88c8] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 167f092a-243d-4d19-8f68-b528207c88c8] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 30de0c0b-ca9f-4421-aacf-6246dec31e4a] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (20ms)
    [WebServer] ✘ [ERROR] [req d1c05819-2d66-43f1-9726-09c154638056] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (83ms)
    [WebServer] ✘ [ERROR] [req 547a19f7-9e59-4b2f-99c1-f6c21268ae6d] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 547a19f7-9e59-4b2f-99c1-f6c21268ae6d] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 6706103c-af0e-4c82-927c-2b5a597aa11d] [ssr-error] /api/feed supabase server env missing
    [WebServer] ✘ [ERROR] [req c5263382-37a3-4063-a1a2-b94777008ad3] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (21ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (26ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req abf36425-6bef-4ded-a994-1f24b1f79a3f] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] [req 10c3e5c0-9eb2-468c-9aa0-f653aaf7115b] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req 9b42a6b3-b411-4e9d-b7f4-d6761376483d] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (32ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (33ms)
    [WebServer] ✘ [ERROR] [req a446557a-fd38-4b89-b779-a24cbf918625] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (17ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 3ae6f98b-1cfa-45a3-9343-6c006c1c247c] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: [feed] first page failed ReaderError: server error at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-DvGHFKCM.js:236:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-BzJ7ikxT.js:1930:14) at async readPage (http://127.0.0.1:4173/assets/feed-D
    [client-error] console.error: [error-report] send failed unreachable
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] request failed: GET /assets/sw-register-N8mVliOs.js (net::ERR_ABORTED)
    [client-error] request failed: POST /rest/v1/rpc/get_ui_bundle_parts (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/dist-D2ba8oS_.js (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/dist-Dhz9srZg.js (net::ERR_ABORTED)
    [client-error] request failed: POST /api/error-reports (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/dialog-look-D6eaKaQQ.js (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/routes-aKW-tw2I.js (net::ERR_ABORTED)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (19.8s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (2.5s)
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

- Wrangler's own log `wrangler-2026-12-31_16-36-03_284.log`: 2206 line(s); error lines: 61 (the first 40 follow)

    │ _ssr/error-clean-DUX7JLfW.mjs                      │ esm  │ 5.12 KiB     │
    │ _ssr/error-report-send-BfAdoy9L.mjs                │ esm  │ 4.26 KiB     │
    │ _ssr/error-reports-D_o16rDP.mjs                    │ esm  │ 3.79 KiB     │
    │ _ssr/error-text-Boy6brP-.mjs                       │ esm  │ 3.75 KiB     │
    │ _ssr/failed-mark-zip0opdl.mjs                      │ esm  │ 1.14 KiB     │
    │ _ssr/use-retry-failed-BjVA2FFN.mjs                 │ esm  │ 1.64 KiB     │
    │ _ssr/why-refused-CaHG9ijB.mjs                      │ esm  │ 5.21 KiB     │
    --- 2026-12-31T16:36:06.459Z error
    ✘ [ERROR] [req ba01f042-21ba-4518-9bf9-79b41302eb35] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-31T16:36:06.462Z error
    ✘ [ERROR] [req ba01f042-21ba-4518-9bf9-79b41302eb35] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-31T16:36:17.940Z error
    ✘ [ERROR] [req 167f092a-243d-4d19-8f68-b528207c88c8] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-31T16:36:17.942Z error
    ✘ [ERROR] [req 167f092a-243d-4d19-8f68-b528207c88c8] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-31T16:36:18.101Z error
    ✘ [ERROR] [req 30de0c0b-ca9f-4421-aacf-6246dec31e4a] [ssr-error] /api/locations supabase server env missing
        type: 'error',
    --- 2026-12-31T16:36:18.163Z error
    ✘ [ERROR] [req d1c05819-2d66-43f1-9726-09c154638056] [ssr-error] /api/i18n/$lang supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-31T16:36:18.725Z error
    ✘ [ERROR] [req 547a19f7-9e59-4b2f-99c1-f6c21268ae6d] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-31T16:36:18.728Z error
    ✘ [ERROR] [req 547a19f7-9e59-4b2f-99c1-f6c21268ae6d] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-31T16:36:18.740Z error
    ✘ [ERROR] [req 6706103c-af0e-4c82-927c-2b5a597aa11d] [ssr-error] /api/feed supabase server env missing
    --- 2026-12-31T16:36:18.742Z error
    ✘ [ERROR] [req c5263382-37a3-4063-a1a2-b94777008ad3] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-31T16:36:18.834Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
        type: 'error',

- Last 40 line(s) of `wrangler-2026-12-31_16-36-03_284.log`:

          '\t\t"path": "../client/assets/ad-page-refusals-BSTVclYu.js"\n' +
          '\t},\n' +
          '\t"/assets/ad-page-refusals-BSTVclYu.js.map": {\n' +
          '\t\t"type": "application/json",\n' +
          '\t\t"etag": "\\"216c-t6KSzV3Cs+RsUMmKZW/wvcPmQbw\\"",\n' +
          '\t\t"mtime": "2026-12-31T16:35:52.552Z",\n' +
          '\t\t"size": 8556,\n' +
          '\t\t"path": "../client/assets/ad-page-refusals-BSTVclYu.js.map"\n' +
          '\t},\n' +
          '\t"/assets/address-C7dsNX2d.js": {\n' +
          '\t\t"type": "te'... 215189 more characters
      }
    }
    ---
    
    --- 2026-12-31T16:36:20.246Z log
    
    Cloudflare collects anonymous telemetry about your usage of Wrangler. Learn more at https://github.com/cloudflare/workers-sdk/tree/main/packages/wrangler/telemetry.md
    ---
    
    --- 2026-12-31T16:36:20.248Z log
    
    ---
    
    --- 2026-12-31T16:36:20.251Z error
    ✘ [ERROR] 
    
    
    ---
    
    --- 2026-12-31T16:36:20.251Z debug
    Error
        at castErrorCause (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:180295:20)
        at ProxyController2.emitErrorEvent (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:326367:20)
        at ProxyController2.onProxyWorkerMessage (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:326244:18)
        at PROXY_CONTROLLER (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/wrangler/wrangler-dist/cli.js:325971:24)
        at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
        at async #handleLoopbackCustomFetchService (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/miniflare/dist/src/index.js:111715:22)
        at async #handleLoopback (/home/runner/.bun/install/cache/.bunx-1001/wrangler@4.125.0/node_modules/miniflare/dist/src/index.js:112048:20)
    ---
