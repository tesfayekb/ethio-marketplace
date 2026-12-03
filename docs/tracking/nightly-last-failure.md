# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47068305408 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47068305408
- Commit: `45c9eec969a7b2f2837a81c8e2f3b6756e5784ab`
- Attempt: 1
- Written (UTC): 2026-12-03T08:43:12.749Z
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
| nightly | 2026-12-03T08:39:21.774Z | 3.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 3.4 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 205.3 s |

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 48 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-DA8SvVqz.mjs                      │ esm  │ 5.25 KiB    │
    [WebServer] │ _ssr/use-retry-failed-P6s5yDXW.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] ✘ [ERROR] [req 2db3e826-4731-46a0-95c3-c13c80120a48] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 2db3e826-4731-46a0-95c3-c13c80120a48] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 5481693b-99bc-47a7-839f-ee2b6d243b18] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 5481693b-99bc-47a7-839f-ee2b6d243b18] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 8390ab3a-ce7e-4381-a7f9-47d22f7f0645] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req a6cac9a8-1834-44e3-b1de-eb8993ba0177] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 06e4ac24-5db2-464f-88b2-c314b4c09121] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (61ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (65ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (65ms)
    [WebServer] ✘ [ERROR] [req 9f7ba852-6081-465e-aaee-c1689ee3988b] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (8ms)
    [WebServer] ✘ [ERROR] [req ccff2d41-6c26-4a2f-b637-43c731ce1356] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 5f82aaba-28a3-4408-8025-bdb8699c51fd] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] ✘ [ERROR] [req 73deca3b-5b65-4aae-a599-42611b2d0980] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req df00c15d-2a90-48a4-b635-7048161c6574] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 5d75df82-09e8-48d6-b5f2-9936c7f460bf] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (20ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (21ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (25ms)
    [client-error] request failed: GET /assets/dist-DmOFqX3L.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/control-class-DpfxLwqm.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dialog-look-BAChUoVO.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-shell-OHq84J-J.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-guide-KoC7QexD.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/guide-spec-7RBaeJkO.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/use-form-gate-BV9jKdYs.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-card-DnWDFQz8.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/auth-service-BsLP-bZq.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-off-BRUegzRK.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-DCC7wCDv.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/icon-button-DUgpVOlF.js (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (18.3s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (1.9s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: app never declared ready — SSR marker absent, likely client crash; see [client-error] lines
        > 234 |     throw new Error(
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        Error Context: test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/error-context.md
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed
