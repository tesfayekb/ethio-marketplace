# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47673942578 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47673942578
- Commit: `a87391cd2e6b3f40f9ad6bff40bf33810039d4f8`
- Attempt: 1
- Written (UTC): 2026-12-06T16:39:50.379Z
- Post-test warnings: 3
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (1 of 1 results files read, 1 of 1 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: nightly · unavailable: none

No `[ssr-error]` lines in any source (all 1 logs read).

## Accessibility (DEC-084, gating)

Logs read: nightly · unavailable: none

No `[a11y]` lines in any source (all 1 logs read).

## Timing (DEC-087, non-gating)

Results read: nightly · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| nightly | 2026-12-06T16:36:12.406Z | 3.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 203.6 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 48 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-CrrI2bRq.mjs                      │ esm  │ 5.47 KiB    │
    [WebServer] │ _ssr/use-retry-failed-ChbRr0Px.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] ✘ [ERROR] [req 1bff7b5c-89cc-4694-b4a5-221f1ff2dcc1] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 1bff7b5c-89cc-4694-b4a5-221f1ff2dcc1] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 90024dd8-47a4-4cab-be82-0812066f7fdc] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 90024dd8-47a4-4cab-be82-0812066f7fdc] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 1a99cb21-202a-44c1-9fe2-9b4467a3382c] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 29f3ce98-49f3-4ecb-9d7e-6c4585a1c504] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 929dd01e-911b-4d22-bd6a-9064739e2d2c] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (30ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (33ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (29ms)
    [WebServer] ✘ [ERROR] [req 3546f7b5-78d4-457e-9b9a-95517e2f74f9] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (12ms)
    [WebServer] ✘ [ERROR] [req 55ce3636-f5e9-49c4-ba44-fc16b95fafa9] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req a94d8471-4301-4809-9a18-1892d24fb1af] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req 53fb5abd-08de-4583-9683-72b7517ba378] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req 6dd370a5-83f1-4e6e-a1df-7a5cbe0508cf] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 2cd19f8a-5967-4522-bb29-c931f35a5403] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (21ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (19ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (20ms)
    [client-error] request failed: GET /assets/dist-BEQnubdU.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/control-class-C55dk5K7.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dialog-look-fjj1Hz74.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-shell-C6U0Diek.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-guide-Bd__uNj7.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/guide-spec-C2lZnlyb.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/use-form-gate-BV9jKdYs.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-card-ctvZRmpp.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/auth-service-Dmd_-rXV.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-off-BRUegzRK.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-DCC7wCDv.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/icon-button-DnS8UBbp.js (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (23.3s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (6.3s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: app never declared ready — SSR marker absent, likely client crash; see [client-error] lines
        > 234 |     throw new Error(
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        Error Context: test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/error-context.md
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed
