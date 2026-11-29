# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46231814841
- Commit: `405dc9bcd9b3e653ffcdf62930852d05eb3dcab5`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-b7346d36cdf0… (0 read)
- Repeat: 5 of 5 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 880 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 recorded no results
- Written (UTC): 2026-11-29T06:15:06.603Z
- Passed: 47 · Skipped: 17 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email
- Sources without results: webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (2 of 19 results files read, 18 of 19 logs read).

## Backend start failure (INC-973)

The temporary backend never came up, so these sources have neither results nor a lane log: shard 3. The start log's error lines, redacted, from `shard 3` (one lane's lines stand for every lane that failed the same way):

```text
migration: Applying migration 20260907194932_c078fa68-6b57-473a-8bfe-79107c9388a0.sql...
no ERROR/SQLSTATE line in the log
Server record (DEC-340): not captured (the apply did not begin)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: shard 3

`shard 3`: log unavailable.

15 line(s), 10 message(s): 0 off the allowlist, 10 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `definitions badHeader` (quiet) | 3 | shard 13 |
| `categories badHeader` (quiet) | 2 | shard 13, shard 16 |
| `categories wrongFile` (quiet) | 2 | shard 13, shard 16 |
| `definitions wrongFile` (quiet) | 2 | shard 13 |
| `categories file too large` (quiet) | 1 | shard 13 |
| `categories nulByte` (quiet) | 1 | shard 13 |
| `categories unknownColumn` (quiet) | 1 | shard 13 |
| `definitions nulByte` (quiet) | 1 | shard 13 |
| `definitions tooManyRows` (quiet) | 1 | shard 13 |
| `definitions unknownColumn` (quiet) | 1 | shard 13 |

Quiet (allowlisted): definitions badHeader ×3 · categories badHeader ×2 · categories wrongFile ×2 · definitions wrongFile ×2 · categories file too large ×1 · categories nulByte ×1 · categories unknownColumn ×1 · definitions nulByte ×1 · definitions tooManyRows ×1 · definitions unknownColumn ×1

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: shard 3

`shard 3`: log unavailable.

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email · unavailable: webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-29T06:08:48.590Z | 4.2 min |
| email | 2026-11-29T06:09:05.663Z | 0.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-governance.spec.ts` | 14 | 1.5 min | smoke |
| `i18n-bundle.spec.ts` | 4 | 0.5 min | smoke |
| `admin-countries.spec.ts` | 2 | 0.4 min | smoke |
| `admin-categories-images.spec.ts` | 2 | 0.4 min | smoke |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `admin-monetisation.spec.ts` | 4 | 0.2 min | smoke |
| `submenu-look.spec.ts` | 10 | 0.1 min | smoke |
| `admin-translations-console.spec.ts` | 2 | 0.1 min | smoke |
| `name-check-queue.spec.ts` | 2 | 0.1 min | smoke |
| `submenu.spec.ts` | 4 | 0.1 min | smoke |
| `menu-rows.spec.ts` | 4 | 0.0 min | smoke |
| `shell-bands.spec.ts` | 2 | 0.0 min | smoke |
| `submenu-touch.spec.ts` | 2 | 0.0 min | smoke |
| `legal-doors.spec.ts` | 2 | 0.0 min | smoke |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 33.3 s |
| `admin-categories-images.spec.ts` › CI-5 bulk fill: the missing-assets run fills every seeded row @global-state | desktop-1280 | 24.3 s |
| `i18n-bundle.spec.ts` › IB-2 publishing a fence language moves the version and the bundle | mobile-360 | 16.1 s |
| `i18n-bundle.spec.ts` › IB-2 publishing a fence language moves the version and the bundle | desktop-1280 | 16.1 s |
| `admin-countries.spec.ts` › CO-6 rail order: two roots are stored in position order, and the reset removes every row | mobile-360 | 13.0 s |
| `admin-countries.spec.ts` › CO-6 rail order: two roots are stored in position order, and the reset removes every row | desktop-1280 | 12.9 s |
| `admin-translations-governance.spec.ts` › TR-20 roster order is operator-editable and persists @global-state | desktop-1280 | 12.6 s |
| `admin-translations-governance.spec.ts` › TR-21 a key missing from the synced catalog is orphaned and excluded | mobile-360 | 9.9 s |
| `admin-translations-governance.spec.ts` › TR-21 a key missing from the synced catalog is orphaned and excluded | desktop-1280 | 9.5 s |
| `admin-translations-governance.spec.ts` › TR-45 a language added by hand saves its code, names, right-to-left and countries through the second factor uf:A13.6 | desktop-1280 | 7.3 s |
| `admin-translations-governance.spec.ts` › TR-19 approve-all approves reviewed rows and skips flagged ones @global-state | mobile-360 | 7.3 s |
| `admin-translations-console.spec.ts` › TR-25 the picker creates a language with a native name and countries | desktop-1280 | 7.1 s |
| `admin-translations-governance.spec.ts` › TR-19 approve-all approves reviewed rows and skips flagged ones @global-state | desktop-1280 | 7.0 s |
| `name-check-queue.spec.ts` › NCQ-E2E-3 Resume: a paused re-check names its reason; staff resume it under step-up; the pause is gone and audited | desktop-1280 | 6.9 s |
| `auth-signup.spec.ts` › SU-3 a document published after the form's tick and before the first sign-in meets the acceptance before any page | email-serial | 5.5 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46231814841-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46231814841-local-email
```

## Server errors: webkit

No `[ssr-error]` lines in the `webkit` log (or no log was uploaded).

## Client errors: webkit

No `[client-error]` lines in the `webkit` log (or no log was uploaded).

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

No `[client-error]` lines in the `shard 1` log (or no log was uploaded).

## Server errors: shard 2

No `[ssr-error]` lines in the `shard 2` log (or no log was uploaded).

## Client errors: shard 2

No `[client-error]` lines in the `shard 2` log (or no log was uploaded).

## Server errors: shard 3

No `[ssr-error]` lines in the `shard 3` log (or no log was uploaded).

## Client errors: shard 3

No `[client-error]` lines in the `shard 3` log (or no log was uploaded).

## Server errors: shard 4

No `[ssr-error]` lines in the `shard 4` log (or no log was uploaded).

## Client errors: shard 4

No `[client-error]` lines in the `shard 4` log (or no log was uploaded).

## Server errors: shard 5

No `[ssr-error]` lines in the `shard 5` log (or no log was uploaded).

## Client errors: shard 5

No `[client-error]` lines in the `shard 5` log (or no log was uploaded).

## Server errors: shard 6

No `[ssr-error]` lines in the `shard 6` log (or no log was uploaded).

## Client errors: shard 6

No `[client-error]` lines in the `shard 6` log (or no log was uploaded).

## Server errors: shard 7

No `[ssr-error]` lines in the `shard 7` log (or no log was uploaded).

## Client errors: shard 7

No `[client-error]` lines in the `shard 7` log (or no log was uploaded).

## Server errors: shard 8

No `[ssr-error]` lines in the `shard 8` log (or no log was uploaded).

## Client errors: shard 8

No `[client-error]` lines in the `shard 8` log (or no log was uploaded).

## Server errors: shard 9

No `[ssr-error]` lines in the `shard 9` log (or no log was uploaded).

## Client errors: shard 9

No `[client-error]` lines in the `shard 9` log (or no log was uploaded).

## Server errors: shard 10

No `[ssr-error]` lines in the `shard 10` log (or no log was uploaded).

## Client errors: shard 10

```text
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Connecting to 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "connect-src 'self' https://127.0.0.1:31321 wss://127.0.0.1:31321". The action has been blocked.
[client-error] console.error: Fetch API cannot load https://e2e-tiles.invalid/14/9954/7778.png. Refused to connect because it violates the document's Content Security Policy.
[client-error] request failed: GET /14/9954/7778.png (csp)
[client-error] request failed: GET /14/9955/7778.png (csp)
[client-error] request failed: GET /14/9954/7779.png (csp)
[client-error] request failed: GET /14/9955/7779.png (csp)
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Connecting to 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "connect-src 'self' https://127.0.0.1:31321 wss://127.0.0.1:31321". The action has been blocked.
[client-error] console.error: Fetch API cannot load https://e2e-tiles.invalid/14/9954/7778.png. Refused to connect because it violates the document's Content Security Policy.
[client-error] request failed: GET /14/9954/7778.png (csp)
[client-error] request failed: GET /14/9955/7778.png (csp)
[client-error] request failed: GET /14/9954/7779.png (csp)
[client-error] request failed: GET /14/9955/7779.png (csp)
```

## Server errors: shard 11

No `[ssr-error]` lines in the `shard 11` log (or no log was uploaded).

## Client errors: shard 11

No `[client-error]` lines in the `shard 11` log (or no log was uploaded).

## Server errors: shard 12

No `[ssr-error]` lines in the `shard 12` log (or no log was uploaded).

## Client errors: shard 12

No `[client-error]` lines in the `shard 12` log (or no log was uploaded).

## Server errors: shard 13

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
```

## Client errors: shard 13

No `[client-error]` lines in the `shard 13` log (or no log was uploaded).

## Server errors: shard 14

No `[ssr-error]` lines in the `shard 14` log (or no log was uploaded).

## Client errors: shard 14

No `[client-error]` lines in the `shard 14` log (or no log was uploaded).

## Server errors: shard 15

No `[ssr-error]` lines in the `shard 15` log (or no log was uploaded).

## Client errors: shard 15

No `[client-error]` lines in the `shard 15` log (or no log was uploaded).

## Server errors: shard 16

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```

## Client errors: shard 16

No `[client-error]` lines in the `shard 16` log (or no log was uploaded).

## webkit: no results file

webkit: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   25 [webkit-1280] › e2e/layout.spec.ts:19:1 › LY-1 wide pages use most of the desktop content width @webkit (4.2s)
  -   26 [webkit-1280] › e2e/layout.spec.ts:40:1 › LY-2 mobile pages do not overflow @webkit
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
  ✓   27 [webkit-1280] › e2e/layout.spec.ts:59:1 › LY-3 wizard actions are sticky only below md @webkit (2.6s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
  ✓   28 [webkit-1280] › e2e/layout.spec.ts:68:1 › LY-4 wizard aside is desktop-only @webkit (2.7s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
```

## shard 1: no results file

shard 1: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 10ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

## shard 2: no results file

shard 2: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  318 [desktop-1280] › e2e/shell.spec.ts:1978:5 › rail scroll regions (U0f) › FT-4 at 1280×600 on a short page the folded menu ends at the viewport's bottom and the footer starts at its edge (D252) (475ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  319 [desktop-1280] › e2e/shell.spec.ts:2010:5 › rail scroll regions (U0f) › FT-5 at 1280 the footer's content sits within an equal 8 px inset above and below (D253) (494ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓  320 [desktop-1280] › e2e/shell.spec.ts:2010:5 › rail scroll regions (U0f) › FT-5 at 360 the footer's content sits within an equal 8 px inset above and below (D253) (522ms)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
```

## shard 3: no results file

shard 3: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome cancelled) — ::add-mask::[masked]

```text
Step backend: outcome cancelled
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```

## shard 4: no results file

shard 4: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
-   66 [desktop-1280] › e2e/failure-crawl-member-listings.spec.ts:10:5 › FAILURE CRAWL — the member's ads and the wizard (DEC-459 c) › FCR-44 /post/$listingId as member: loads clean and says every failed read
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 7ms
  ✓   67 [desktop-1280] › e2e/legal-history.spec.ts:88:3 › My legal documents › LGH-1 the account card and the list: acceptances with consent and a sent notice (2.1s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
  ✓   68 [desktop-1280] › e2e/legal-history.spec.ts:126:3 › My legal documents › LGH-2 one version: frozen facts, the site's language, Back; a version not his is not found (3.1s)
```

## shard 5: no results file

shard 5: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  117 [desktop-1280] › e2e/admin-audit.spec.ts:199:3 › U3 audit & security › IMP-1 impersonation: super admin opens a read-only session and ends it @private-identity (10.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 6: no results file

shard 6: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   82 [desktop-1280] › e2e/admin-shell.spec.ts:90:3 › Admin shell (U0) › A-6 admin fixture: gated section nav, section page + breadcrumb, deep link (13.1s)
[e2e:pool] staff e2e-pool-slocal6a-010 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
```

## shard 7: no results file

shard 7: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓    9 [mobile-360] › e2e/admin-countries.spec.ts:167:3 › L2b countries console › CO-4 open and close: opening publishes the market's tree, closing takes it away (20.6s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
```

## shard 8: no results file

shard 8: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 6 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   33 [mobile-360] › e2e/auth-signout.spec.ts:558:3 › U0k session policy › SP-8 the session notice on a phone is docked on the bottom bar, the Post disc over it (8.3s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
  ✓   34 [mobile-360] › e2e/admin-attributes-editor.spec.ts:1827:3 › C3 attributes console › AT-83 the key-facts rank imports through the route: absent stands, blank clears, clash and 5 refuse, export last, undo restores (4.9s)
```

## shard 9: no results file

shard 9: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓  122 [mobile-360] › e2e/rbac.spec.ts:45:3 › RBAC client seam › R-8 staff user: Admin tab appears and /admin renders (3.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 8ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
  ✓  123 [mobile-360] › e2e/post-wizard-specs.spec.ts:1102:3 › POSTING WIZARD › PW-75 the required mark is uniform across steps (D72) (4.9s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 5ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  124 [mobile-360] › e2e/smoke-auth-i18n.spec.ts:18:1 › smoke: sign in, header identity, Amharic switch, 360px overflow, sign out @private-identity (4.1s)
  ✓  125 [mobile-360] › e2e/post-wizard-specs.spec.ts:1160:3 › POSTING WIZARD › PW-16 typing is saved without judgement; only Next asks the door to judge the step (3.0s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

## shard 10: no results file

shard 10: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- error lines (14) ---
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Connecting to 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "connect-src 'self' https://127.0.0.1:31321 wss://127.0.0.1:31321". The action has been blocked.
[client-error] console.error: Fetch API cannot load https://e2e-tiles.invalid/14/9954/7778.png. Refused to connect because it violates the document's Content Security Policy.
  ✘   43 [mobile-360] › e2e/post-wizard-where.spec.ts:668:3 › POSTING WIZARD — where the ad is shown (W6b-1) › PW-97 the map credit is visible and uncovered on both plans (13.3s)
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Connecting to 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "connect-src 'self' https://127.0.0.1:31321 wss://127.0.0.1:31321". The action has been blocked.
[client-error] console.error: Fetch API cannot load https://e2e-tiles.invalid/14/9954/7778.png. Refused to connect because it violates the document's Content Security Policy.
  ✘   45 [mobile-360] › e2e/post-wizard-where.spec.ts:668:3 › POSTING WIZARD — where the ad is shown (W6b-1) › PW-97 the map credit is visible and uncovered on both plans (retry #1) (13.2s)
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
  ✓   65 [mobile-360] › e2e/sage-bands.spec.ts:71:7 › Sage bands at 390, light › SGB-1 content bands share Sage; panel header belongs to rail (390, light) (3.6s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[e2e:pool] staff e2e-pool-slocal10a-001 minted a fresh aal2 session in node ([e-mail])
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 6ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 24ms
```

```text
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Connecting to 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "connect-src 'self' https://127.0.0.1:31321 wss://127.0.0.1:31321". The action has been blocked.
[client-error] console.error: Fetch API cannot load https://e2e-tiles.invalid/14/9954/7778.png. Refused to connect because it violates the document's Content Security Policy.
[client-error] request failed: GET /14/9954/7778.png (csp)
[client-error] request failed: GET /14/9955/7778.png (csp)
[client-error] request failed: GET /14/9954/7779.png (csp)
[client-error] request failed: GET /14/9955/7779.png (csp)
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7778.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9954/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Loading the image 'https://e2e-tiles.invalid/14/9955/7779.png' violates the following Content Security Policy directive: "img-src 'self' data: blob: https://127.0.0.1:31321 https://static-map-tiles-api.arcgis.com https://ibasemaps-api.arcgis.com https://tile.openstreetmap.org". The action has been blocked.
[client-error] console.error: Connecting to 'https://e2e-tiles.invalid/14/9954/7778.png' violates the following Content Security Policy directive: "connect-src 'self' https://127.0.0.1:31321 wss://127.0.0.1:31321". The action has been blocked.
[client-error] console.error: Fetch API cannot load https://e2e-tiles.invalid/14/9954/7778.png. Refused to connect because it violates the document's Content Security Policy.
[client-error] request failed: GET /14/9954/7778.png (csp)
[client-error] request failed: GET /14/9955/7778.png (csp)
[client-error] request failed: GET /14/9954/7779.png (csp)
[client-error] request failed: GET /14/9955/7779.png (csp)
```

## shard 11: no results file

shard 11: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   28 [mobile-360] › e2e/admin-categories-console.spec.ts:769:3 › C2 categories console › CT-29 every ratified category renders its own glyph, not the fallback (4.2s)
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

## shard 12: no results file

shard 12: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
✓   51 [mobile-360] › e2e/dialogs.spec.ts:287:3 › one dialog look (turn S6-1) › DLG-E3 a sheet from the end edge and from the bottom: its edge, corners and grabber (6.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   52 [mobile-360] › e2e/admin-listings.spec.ts:1676:3 › ADMIN LISTINGS — the console's doors › AL-26 Undo this edit: the newest edit's before-values come back as a new edit with the reason Undo; the seller is told (2.8s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 3 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   54 [mobile-360] › e2e/admin-listings.spec.ts:1761:3 › ADMIN LISTINGS — the console's doors › AL-27 Undo refuses: nothing to undo, a stale line, a listing changed since, an undo, the seller's own line, today's rules (1.8s)
```

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓  107 [desktop-1280] › e2e/admin-attributes-import.spec.ts:1495:3 › C3 attributes console › AT-70 a direct rank held twice in the end state is refused as rankClash (3.3s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 4 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 9ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions tooManyRows
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories unknownColumn
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories file too large
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories nulByte
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import definitions badHeader
```

## shard 14: no results file

shard 14: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 1 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared am → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 4ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
  ✓    6 [mobile-360] › e2e/admin-monetisation.spec.ts:632:3 › P-1b Admin › Monetisation › MON-3 /admin/packages and /admin/coverage send their reader to the console (4.6s)
```

## shard 15: no results file

shard 15: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[WebServer] [req [account id]] [feed-links] /api/feed signing answered no links
  ✓  111 [desktop-1280] › e2e/admin-screening.spec.ts:1160:3 › ADMIN SCREENING › SC-23 approving an ad shows its held photos only; a failed photo waits for its own decision (D178) (8.5s)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[e2e:pool] slot 0 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 0 counter baseline cleared 3 rate_limits row(s) (INC-1071)
[e2e:pool] slot 0 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
[WebServer] [req [account id]] [feed-links] /api/feed signing answered no links
[WebServer] [req [account id]] [upstream] ssr language gate 200 1ms
```

## shard 16: no results file

shard 16: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `smoke` (outcome cancelled) — (step smoke kept no output)

```text
Step smoke: outcome cancelled
  
```

```text
--- final 10 lines ---
[e2e:pool] slot 1 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 3ms
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
  ✓   95 [desktop-1280] › e2e/admin-attributes-safety.spec.ts:333:3 › Bundle 7 attribute safety › AT-75 the import preview names the holders of an unlinked question and a removed answer (2.6s)
[e2e:pool] slot 1 minted a fresh aal2 session in node ([e-mail])
[e2e:pool] slot 1 counter baseline cleared 2 rate_limits row(s) (INC-1071)
[e2e:pool] slot 1 language baseline cleared en → null (INC-173b)
[WebServer] [req [account id]] [upstream] ssr language gate 200 2ms
```

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories badHeader
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import categories wrongFile
```
