# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50651390332
- Commit: `5b734e704782de741488b8891601ddac96aac254`
- Attempt: 1
- Written (UTC): 2026-12-20T16:38:46.220Z
- Passed: 0 · Skipped: 0 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): nightly
- Sources without results: nightly
- Errors outside any test (INC-589): nightly (1)

## Errors outside any test (INC-589)

Playwright fails a run whose every test passed when an error happens outside any test (global setup or teardown, a worker's own fixture). A source named here can have a red job while every one of its tests passed.

### nightly: 1 in the results file; the log's summary says 0

```text
Error: [e2e:setup] reaping scratch location [account id] failed: update or delete on table "locations" violates foreign key constraint "listings_location_id_fkey" on table "listings"
    at globalSetup (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/global-setup.ts:861:13)
```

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
| nightly | 2026-12-20T16:38:34.269Z | 0.2 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |

## Post-test errors: nightly

nightly: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 0, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50651390332-nightly
Error: [e2e:setup] reaping scratch location [account id] failed: update or delete on table "locations" violates foreign key constraint "listings_location_id_fkey" on table "listings"
   at ../global-setup.ts:861
  859 |     const { error: deleteError } = await supabase.from("locations").delete().eq("id", row.id);
  860 |     if (deleteError) {
> 861 |       throw new Error(
      |             ^
  862 |         `[e2e:setup] reaping scratch location ${row.id} failed: ${deleteError.message}`,
  863 |       );
  864 |     }
    at globalSetup (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/global-setup.ts:861:13)
```

## Server errors: nightly

No `[ssr-error]` lines in the `nightly` log (or no log was uploaded).

## Client errors: nightly

No `[client-error]` lines in the `nightly` log (or no log was uploaded).

## nightly: results file with zero tests

nightly: SOURCE PRODUCED NO TESTS — the runner died before executing (webServer/setup): its results.json parsed but recorded zero tests.

```text
--- error lines (2) ---
Error: [e2e:setup] reaping scratch location [account id] failed: update or delete on table "locations" violates foreign key constraint "listings_location_id_fkey" on table "listings"
  859 |     const { error: deleteError } = await supabase.from("locations").delete().eq("id", row.id);
--- final 10 lines ---
|             ^
  862 |         `[e2e:setup] reaping scratch location ${row.id} failed: ${deleteError.message}`,
  863 |       );
  864 |     }
    at globalSetup (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/global-setup.ts:861:13)
[e2e:teardown] accounts signed in this run: 2 (pool 0, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50651390332-nightly
```

## Cloudflare parity smoke — failure

- Error lines in the smoke log: 57 (the first 60 follow)

    [WebServer] │ _ssr/failed-mark-C-jsBkZO.mjs                      │ esm  │ 1.14 KiB    │
    [WebServer] │ _ssr/use-retry-failed-BrYGLtsi.mjs                 │ esm  │ 1.64 KiB    │
    [WebServer] │ _ssr/why-refused-ChHw5dEs.mjs                      │ esm  │ 5.37 KiB    │
    [WebServer] ✘ [ERROR] [req fe3a5697-1b58-4e61-802f-5d4fca5714f8] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req fe3a5697-1b58-4e61-802f-5d4fca5714f8] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 9a826912-0aa6-46b1-9df9-9d54f45d7917] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 9a826912-0aa6-46b1-9df9-9d54f45d7917] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req 18e150f8-88d9-4bd6-976f-b56f8db00f24] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req d65eccbf-dc0b-4ba9-8c79-3a89c7ec0c97] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] ✘ [ERROR] [req a767a261-19fb-4b46-a923-3799b08eb7d6] [ssr-error] /api/locations supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (59ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (63ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (63ms)
    [WebServer] ✘ [ERROR] [req b4b03194-d659-47d5-94a2-17c0e158741d] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req e1897d51-0d9b-4d81-b5bd-49d7a90988b7] [ssr-error] /api/feed supabase server env missing
    [WebServer] [wrangler:info] GET /api/feed 500 Internal Server Error (17ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 2653c8eb-a0eb-4594-8034-8b2b236b4489] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] [req a32475f4-1b33-4b82-b783-aaf07f4f1bad] [ssr-error] /api/categories/tree supabase server env missing
    [WebServer] ✘ [ERROR] [req f4547065-4ff1-42ac-b116-4bd3aeacdd2b] [ssr-error] /api/locations supabase server env missing
    [WebServer] ✘ [ERROR] [req 647d327b-0e9c-4252-ab19-dd76878a22bf] [ssr-error] /api/i18n/$lang supabase server env missing
    [WebServer] [wrangler:info] GET /api/categories/tree 500 Internal Server Error (64ms)
    [WebServer] [wrangler:info] GET /api/locations 500 Internal Server Error (65ms)
    [WebServer] [wrangler:info] GET /api/i18n/en 500 Internal Server Error (65ms)
    [WebServer] ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    [WebServer] ✘ [ERROR] [req 2b61477e-6dbb-4adf-81d9-851ae9d7448e] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
    [WebServer] ✘ [ERROR] 
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: [feed] first page failed ReaderError: server error at Module.readFailed (http://127.0.0.1:4173/assets/reader-failure-BsJugZsp.js:218:9) at routeFailure (http://127.0.0.1:4173/assets/shared-shell-K0_aVTqO.js:1805:14) at async readPage (http://127.0.0.1:4173/assets/feed-f
    [client-error] console.error: [error-report] send failed unreachable
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
    [client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/dist-w9tdK4WQ.js (net::ERR_ABORTED)
    [client-error] request failed: POST /api/error-reports (net::ERR_ABORTED)
    [client-error] request failed: POST /rest/v1/rpc/get_ui_bundle_parts (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/sw-register-C10cUMPj.js (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/dist-CnN437Tf.js (net::ERR_ABORTED)
    [client-error] request failed: GET /assets/routes-BgmrDg_Z.js (net::ERR_ABORTED)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  1 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (19.3s)
    [client-error] request failed: GET / (net::ERR_CONNECTION_REFUSED)
      ✘  2 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (retry #1) (2.3s)
      1) [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity 
        Error: expect(locator).toBeVisible() failed
        Error: element(s) not found
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360/test-failed-1.png
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/
        test-results/smoke-auth-i18n-smoke-sign-8cacc-w-sign-out-private-identity-mobile-360-retry1/test-failed-1.png
        request failed: GET / (net::ERR_CONNECTION_REFUSED)
      1 failed

- Wrangler's own log `wrangler-2026-12-20_16-38-41_440.log`: 1880 line(s); error lines: 56 (the first 40 follow)

    │ _ssr/error-clean-HQGqf6co.mjs                      │ esm  │ 4.69 KiB    │
    │ _ssr/error-report-send-DN7dItuo.mjs                │ esm  │ 4.26 KiB    │
    │ _ssr/error-reports-B6RM0yT8.mjs                    │ esm  │ 3.50 KiB    │
    │ _ssr/error-text-Boy6brP-.mjs                       │ esm  │ 3.75 KiB    │
    │ _ssr/failed-mark-C-jsBkZO.mjs                      │ esm  │ 1.14 KiB    │
    │ _ssr/use-retry-failed-BrYGLtsi.mjs                 │ esm  │ 1.64 KiB    │
    │ _ssr/why-refused-ChHw5dEs.mjs                      │ esm  │ 5.37 KiB    │
    --- 2026-12-20T16:38:43.442Z error
    ✘ [ERROR] [req fe3a5697-1b58-4e61-802f-5d4fca5714f8] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-20T16:38:43.444Z error
    ✘ [ERROR] [req fe3a5697-1b58-4e61-802f-5d4fca5714f8] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-20T16:38:53.886Z error
    ✘ [ERROR] [req 9a826912-0aa6-46b1-9df9-9d54f45d7917] [ssr-error] /api/locations supabase server env missing
    --- 2026-12-20T16:38:53.888Z error
    ✘ [ERROR] [req 9a826912-0aa6-46b1-9df9-9d54f45d7917] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-20T16:38:54.036Z error
    ✘ [ERROR] [req 18e150f8-88d9-4bd6-976f-b56f8db00f24] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
    --- 2026-12-20T16:38:54.041Z error
    ✘ [ERROR] [req d65eccbf-dc0b-4ba9-8c79-3a89c7ec0c97] [ssr-error] /api/i18n/$lang supabase server env missing
    --- 2026-12-20T16:38:54.042Z error
    ✘ [ERROR] [req a767a261-19fb-4b46-a923-3799b08eb7d6] [ssr-error] /api/locations supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-20T16:38:54.641Z error
    ✘ [ERROR] [req b4b03194-d659-47d5-94a2-17c0e158741d] [ssr-error] /api/categories/tree supabase server env missing
        type: 'error',
        type: 'error',
    --- 2026-12-20T16:38:54.652Z error
    ✘ [ERROR] [req e1897d51-0d9b-4d81-b5bd-49d7a90988b7] [ssr-error] /api/feed supabase server env missing
    --- 2026-12-20T16:38:54.748Z error
    ✘ [ERROR] [Supabase] Missing Supabase environment variable(s): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Connect Supabase in Lovable Cloud.
    --- 2026-12-20T16:38:54.752Z error
    ✘ [ERROR] [req 2653c8eb-a0eb-4594-8034-8b2b236b4489] [ssr-error] /api/error-reports rate limit error-report:address: upstream unavailable (0)
        type: 'error',
        type: 'error',

- Last 40 line(s) of `wrangler-2026-12-20_16-38-41_440.log`:

          '\t\t"etag": "\\"8b0-d/OGnz8/cn9/IbIsRaPhw7BR5Qw\\"",\n' +
          '\t\t"mtime": "2026-12-20T16:38:31.839Z",\n' +
          '\t\t"size": 2224,\n' +
          '\t\t"path": "../client/assets/admin-context-Ce6wrmB6.js.map"\n' +
          '\t},\n' +
          '\t"/assets/admin-detail-crumbs-DETbm1Yc.js": {\n' +
          '\t\t"type": "text/javascript; charset=utf-8",\n' +
          '\t\t"etag": "\\"fa8-i2waeSzoTDiZ7ezzlOexs7FG2g8\\"",\n' +
          '\t\t"mtime": "2026-12-20T16:38:31.827Z",\n' +
          '\t\t"size": 4008,\n' +
          '\t\t"path": "../client/assets/admin-detail-crumbs-DETbm1Yc.js"\n' +
          '\t},\n' +
          '\t"/assets/admin-detail-crumbs-DETbm1Yc.js.map": {\n' +
          '\t\t"type": "application/json",\n' +
          '\t\t"etag": "\\"147f-sq+jArq046J75pH0UYXRHpDcHJk\\"",\n' +
          '\t\t"mtime": "2026-12-20T16:38:31.839Z",\n' +
          '\t\t"size": 5247,\n' +
          '\t\t"path": "../client/assets/admin-detail-crumbs-DETbm1Yc.js.map"\n' +
          '\t},\n' +
          '\t"/assets/admin-nav-layer-CnVZmWt0.js": {\n' +
          '\t\t"type": "text/javascript; charset=utf-8",\n' +
          '\t\t"etag": "\\"e55-prFOLEHJV6Gr/wYP+jYP4QdS9lk\\"",\n' +
          '\t\t"mtime": "2026-12-20T16:38:31.827Z",\n' +
          '\t\t"size": 3669,\n' +
          '\t\t"path": "../client/assets/admin-nav-layer-CnVZmWt0.js"\n' +
          '\t},\n' +
          '\t"/assets/admin-nav-layer-CnVZmWt0.js.map": {\n' +
          '\t\t"type": "application/json",\n' +
          '\t\t"etag": "\\"1e8b-+44jPrdrIHbJYJWe1OX9Q3xUVZQ\\"",\n' +
          '\t\t"mtime": "2026-12-20T16:38:31.839Z",\n' +
          '\t\t"size": 7819,\n' +
          '\t\t"path": "../client/assets/admin-nav-layer-CnVZmWt0.js.map"\n' +
          '\t},\n' +
          '\t"/assets/admin.ai-D3w9-XBK.js": {\n' +
          '\t\t"type": "text/javascript; charset=utf-8",\n' +
          '\t\t"etag": "\\"d0b7-j8IR2icR45S9cCSkKmUOoPHoYNk\\"",\n' +
          '\t\t"mt'... 160125 more characters
      }
    }
    ---
