# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46927946813
- Commit: `a3eee6bcd48f6c5b8d73cd75ae71db5e3b283d35`
- Attempt: 1
- Written (UTC): 2026-12-02T16:43:59.849Z
- Passed: 0 · Skipped: 0 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 1
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): nightly
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### auth-resend-exhaustion.spec.ts › A-3: three resends exhaust the per-visit limit

- Class: **STAGING-SINK (environment: the staging mail sink refused the send — INC-1175)**

- Source: `nightly`
- Project: `nightly-mobile-360`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Check your email' })
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByRole('heading', { name: 'Check your email' })

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Check your email' })
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByRole('heading', { name: 'Check your email' })


  48 |   await signUpFresh(page, 103);
  49 |   await assertNoSignUpError(page);
> 50 |   await expect(page.getByRole("heading", { name: en["auth.checkEmail"] })).toBeVisible({
     |                                                                            ^
  51 |     timeout: 15000,
  52 |   });
  53 |
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/nightly/auth-resend-exhaustion.spec.ts:50:76
```

Context:

```text
          - listitem [ref=e244]:
            - generic [ref=e245]: About
          - listitem [ref=e246]:
            - generic [ref=e247]: Contact
      - navigation "Help" [ref=e248]:
        - heading "Help" [level=2] [ref=e249]
        - list [ref=e250]:
          - listitem [ref=e251]:
            - generic [ref=e252]: Safety
      - navigation "Legal" [ref=e253]:
        - heading "Legal" [level=2] [ref=e254]
        - list [ref=e255]:
          - listitem [ref=e256]:
            - link "Terms" [ref=e257] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e258]:
            - link "Privacy" [ref=e259] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e261]: © 2026 ethio.com — All rights reserved.
```
```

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
| nightly | 2026-12-02T16:43:12.660Z | 0.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` | 1 | 0.5 min | nightly |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-resend-exhaustion.spec.ts` › A-3: three resends exhaust the per-visit limit | nightly-mobile-360 | 31.6 s |

## Post-test errors: nightly

nightly: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 0, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46927946813-nightly
```

## Server errors: nightly

No `[ssr-error]` lines in the `nightly` log (or no log was uploaded).

## Client errors: nightly

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 500 ()
[client-error] HTTP 500 POST https://jatpuhfdjfzctjipklmk.supabase.co/auth/v1/signup?redirect_to=http%3A%2F%2F127.0.0.1%3A4173%2Fauth%2Fcallback ({"code":"unexpected_failure","message":"Error sending confirmation email"})
```

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 48 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-DA8SvVqz.mjs                      │ esm  │ 5.25 KiB    │
    [WebServer] │ _ssr/use-retry-failed-DIOKXMPf.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] ✘ [ERROR] [req 22b04bea-baae-4c69-873e-185e62441ebc] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 22b04bea-baae-4c69-873e-185e62441ebc] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req cb1d966c-d12b-4c45-ad4b-1aaf8b4da324] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req cb1d966c-d12b-4c45-ad4b-1aaf8b4da324] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 8c7bcecd-15a9-4591-a2c8-964d80ae15fc] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req a754f1da-55f8-48ab-acc1-60be0d9b0236] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req c13bd34f-1cf0-45ed-8134-ae355f3b1c75] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (52ms)
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (57ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (57ms)
    [WebServer] ✘ [ERROR] [req a29a0873-1edd-4509-8ce1-8163e88b62ca] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 1f14ae16-c0a1-4d5f-9610-cfcc1233f4f1] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (23ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 6638c6ba-05a4-49d0-bb1a-9f809a53be94] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (13ms)
    [WebServer] ✘ [ERROR] [req f53c27c0-d111-4575-aa28-459e8ca8ee66] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req ace9620b-9bc9-4ef3-9d94-6e90269a6ef3] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req c5ed2f67-546b-4e17-ad5b-3e323235cf7c] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (27ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (25ms)
    [client-error] request failed: GET /assets/dist-DFdKVcTC.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/control-class-DExqa-bK.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/dialog-look-CItl1NXd.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-shell-C-0n5Hf4.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-guide-D2IbPtEG.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/guide-spec-NQCquM_f.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/use-form-gate-BV9jKdYs.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/page-card-mF2qdFuK.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/auth-service-Fj___imN.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-off-BRUegzRK.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/eye-DCC7wCDv.js (net::ERR_CONNECTION_REFUSED)
    [client-error] request failed: GET /assets/icon-button-4Pi6wsgD.js (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (21.1s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (4.8s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: app never declared ready — SSR marker absent, likely client crash; see [client-error] lines
        > 234 |     throw new Error(
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        Error Context: test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/error-context.md
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed
