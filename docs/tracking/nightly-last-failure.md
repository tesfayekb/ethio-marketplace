# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47153767874 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47153767874
- Commit: `b085c2146902eacef6be9c167e87259765619015`
- Attempt: 1
- Written (UTC): 2026-12-03T16:49:07.063Z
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
| nightly | 2026-12-03T16:44:58.883Z | 4.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 203.8 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 48 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-DA8SvVqz.mjs                      │ esm  │ 5.25 KiB    │
    [WebServer] │ _ssr/use-retry-failed-CD6MdvM0.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] ✘ [ERROR] [req ad5b2e34-a906-4e22-8525-79ac8eb09b52] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req ad5b2e34-a906-4e22-8525-79ac8eb09b52] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req fa6ffa12-f095-4c92-9170-dfcd3d9e318d] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req fa6ffa12-f095-4c92-9170-dfcd3d9e318d] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req e6cc16b5-6cae-458f-a37a-af3153df3d1c] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req b5175c53-c66e-4487-a4f3-d00027196bf3] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 0738a045-ee70-41cb-bff5-c69542891d69] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (55ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (55ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (54ms)
    [WebServer] ✘ [ERROR] [req 5faca813-7aae-42ef-8ac3-a17c6fa12b47] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (13ms)
    [WebServer] ✘ [ERROR] [req 4ef332f6-8091-4e3c-ac9e-d3dd2d865e05] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req e7ce84ad-558a-4cce-a184-e30c528d4bef] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req 35aea434-5f5f-4a33-bec1-237d72993dae] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req 0b8772e0-ca4f-4d13-ad8d-41f18edbf783] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 3aef7d23-3f57-4c76-ae70-16534f3f0ffa] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (21ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (22ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (22ms)
    [client-error] request failed: GET /assets/dist-B46JdTUx.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/control-class-_-eHyyN7.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dialog-look-Nhidq_m5.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-shell-Ccly4TPQ.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-guide-BcXZqHGR.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/guide-spec-CHENFcvP.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/use-form-gate-BV9jKdYs.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-card-C9yXPDDw.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/auth-service-4CS2hXOf.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-off-BRUegzRK.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-DCC7wCDv.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/icon-button-xbb5EK58.js (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (21.0s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (4.1s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: app never declared ready — SSR marker absent, likely client crash; see [client-error] lines
        > 234 |     throw new Error(
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        Error Context: test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/error-context.md
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed
