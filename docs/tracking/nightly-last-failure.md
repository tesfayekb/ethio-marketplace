# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47868393690 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47868393690
- Commit: `23c49072a92c60cd92c4ee832523155851e88823`
- Attempt: 1
- Written (UTC): 2026-12-07T16:41:26.988Z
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
| nightly | 2026-12-07T16:37:35.063Z | 3.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 203.7 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 48 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-CrrI2bRq.mjs                      │ esm  │ 5.47 KiB    │
    [WebServer] │ _ssr/use-retry-failed-0U7OVS9z.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] ✘ [ERROR] [req eaecccb9-3f61-4605-acc4-caddb680898d] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req eaecccb9-3f61-4605-acc4-caddb680898d] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req b54e8f59-ba88-4f67-b937-9ffecc2795ab] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req b54e8f59-ba88-4f67-b937-9ffecc2795ab] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 6d362822-bc10-460e-99aa-3ba7511d30fe] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (10ms)
    [WebServer] ✘ [ERROR] [req 28ccff1c-9348-442a-858d-6104cd633363] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 4c34ec19-8a09-4432-b62f-8c075cd010fc] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (50ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (50ms)
    [WebServer] ✘ [ERROR] [req 6bfca54f-2862-4f6d-893f-8449282738a2] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (6ms)
    [WebServer] ✘ [ERROR] [req 0dbdc8f6-9e6f-40ed-895d-562d6a05b240] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req a62d6a24-92e9-46f8-a98f-6685d2c6048d] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] [req 45b9af85-58fc-4437-ae6d-ce71545ee51f] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (14ms)
    [WebServer] ✘ [ERROR] [req b1873c27-124d-40d9-b3d4-3db30e99f089] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 9ff8d6a7-59db-4abb-95f8-edc94ca29620] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (49ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (50ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 05852259-68cf-4fb8-ae47-082617d88cc4] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req 018aa0a1-de57-495d-a535-5fafbbcef73b] [ssr-error] /api/categories/tree supabase server env missing
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: [feed] first page failed ReaderError: server error at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-CiaR3qfo.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-Ct0CO80t.js:2600:14) at async readPage (http://127.0.0.1:4173/assets/feed-f
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] request failed: POST /rest/v1/rpc/get_ui_bundle_parts (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/routes-BRZxqIx0.js (net::ERR_ABORTED)
    [client-error] request failed: GET /auth (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (22.7s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (4.6s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: expect(locator).toBeVisible() failed
        Error: element(s) not found
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed

- Wrangler's own log `wrangler-2026-12-07_16-37-12_183.log`: 1813 line(s); error lines: 57 (the first 40 follow)

    │ _ssr/error-clean-HQGqf6co.mjs                      │ esm  │ 4.69 KiB    │
    │ _ssr/error-report-send-BC8Srpae.mjs                │ esm  │ 4.26 KiB    │
    │ _ssr/error-reports-CR-vL9V4.mjs                    │ esm  │ 3.50 KiB    │
    │ _ssr/error-text-BVvsy8Rv.mjs                       │ esm  │ 3.22 KiB    │
    │ _ssr/failed-mark-CrrI2bRq.mjs                      │ esm  │ 5.47 KiB    │
    │ _ssr/use-retry-failed-0U7OVS9z.mjs                 │ esm  │ 1.64 KiB    │
    --- 2026-12-07T16:37:13.816Z error
    ✘ [ERROR] [req eaecccb9-3f61-4605-acc4-caddb680898d] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-07T16:37:13.819Z error
    ✘ [ERROR] [req eaecccb9-3f61-4605-acc4-caddb680898d] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-07T16:37:35.609Z error
    ✘ [ERROR] [req b54e8f59-ba88-4f67-b937-9ffecc2795ab] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-07T16:37:35.610Z error
    ✘ [ERROR] [req b54e8f59-ba88-4f67-b937-9ffecc2795ab] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-07T16:37:35.784Z error
    ✘ [ERROR] [req 6d362822-bc10-460e-99aa-3ba7511d30fe] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-07T16:37:35.818Z error
    ✘ [ERROR] [req 28ccff1c-9348-442a-858d-6104cd633363] [ssr-error] /api/locations supabase server env missing
        type: 'error',
    --- 2026-12-07T16:37:35.822Z error
    ✘ [ERROR] [req 4c34ec19-8a09-4432-b62f-8c075cd010fc] [ssr-error] /api/i18n/$lang supabase server env missing
        type: 'error',
    --- 2026-12-07T16:37:36.234Z error
    ✘ [ERROR] [req 6bfca54f-2862-4f6d-893f-8449282738a2] [ssr-error] /api/feed supabase server env missing
        type: 'error',
    --- 2026-12-07T16:37:36.249Z error
    ✘ [ERROR] [req 0dbdc8f6-9e6f-40ed-895d-562d6a05b240] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-07T16:37:36.274Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    --- 2026-12-07T16:37:36.275Z error
    ✘ [ERROR] [req a62d6a24-92e9-46f8-a98f-6685d2c6048d] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
        type: 'error',
        type: 'error',
    --- 2026-12-07T16:37:36.408Z error

- Last 40 line(s) of `wrangler-2026-12-07_16-37-12_183.log`:

          '\t\t"size": 81553,\n' +
          '\t\t"path": "../client/assets/admin.ai-CG9W-XXQ.js.map"\n' +
          '\t},\n' +
          '\t"/assets/admin.attributes-Cpx1TUu7.js": {\n' +
          '\t\t"type": "text/javascript; charset=utf-8",\n' +
          '\t\t"etag": "\\"7fcb-6WLZ3gQ5Z+rHa2q0jMcfu1Ut0EU\\"",\n' +
          '\t\t"mtime": "2026-12-07T16:37:05.989Z",\n' +
          '\t\t"size": 32715,\n' +
          '\t\t"path": "../client/assets/admin.attributes-Cpx1TUu7.js"\n' +
          '\t},\n' +
          '\t"/assets/admin.attributes-Cpx1TUu7.js.map": {\n' +
          '\t\t"type": "application/json",\n' +
          '\t\t"etag": "\\"ddde-DoJQ08rdXmkcxn7flhWEunQcZNA\\"",\n' +
          '\t\t"mtime": "2026-12-07T16:37:05.994Z",\n' +
          '\t\t"size": 56798,\n' +
          '\t\t"path": "../client/assets/admin.attributes-Cpx1TUu7.js.map"\n' +
          '\t},\n' +
          '\t"/assets/admin.audit-RgV0EG1T.js": {\n' +
          '\t\t"type": "text/javascript; charset=utf-8",\n' +
          '\t\t"etag": "\\"474c-9z4K4MbrvBHC6/8UIdeYbqqmqiw\\"",\n' +
          '\t\t"mtime": "2026-12-07T16:37:05.989Z",\n' +
          '\t\t"size'... 144201 more characters
      }
    }
    ---
    
    --- 2026-12-07T16:37:37.779Z log
    
    Cloudflare collects anonymous telemetry about your usage of Wrangler. Learn more at https://github.com/cloudflare/workers-sdk/tree/main/packages/wrangler/telemetry.md
    ---
    
    --- 2026-12-07T16:37:37.780Z log
    
    ---
    
    --- 2026-12-07T16:37:37.783Z error
    ✘ [ERROR] 
    
    
    ---
