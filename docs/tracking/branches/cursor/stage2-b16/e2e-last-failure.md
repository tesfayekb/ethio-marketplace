# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49242745119 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49242745119
- Commit: `7daadbc673de7ab53187a3ccef0c9543f8f844ec`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-245ff4af8a1e… (0 read)
- Repeat: 18 of 57 tests repeated — specs directly changed 2/3, importers of a changed helper 0/0; budget 990 s
- Measured lane spread (DEC-375 b): mean 547 s, largest 640 s (lane 2, +17 %); within the 25 % limit
- Written (UTC): 2026-12-14T08:43:36.688Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 1` · offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself — Error: expect(locator).toHaveCount(expected) failed
- FLAKY (passed on retry) · `desktop-1280` · source `shard 12` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### offline.spec.ts › OFFLINE — a waiting read says so (INC-1286) › OFF-1 offline with a read waiting shows the shell's line once; back online it leaves by itself

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('on-demand-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" with timeout 10000ms
  - waiting for getByTestId('on-demand-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  32 |     await expect(line).toHaveCount(0);
  33 |     await expect(page.getByTestId("saved-empty")).toBeVisible();
> 34 |     await expect(page.getByTestId("on-demand-failed")).toHaveCount(0);
     |                                                        ^
  35 |   });
  36 | });
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [client-error] app worker failed to load: Failed to fetch dynamically imported module: http://127.0.0.1:4173/assets/sw-register-C96EUcTF.js
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] request failed: GET /assets/sw-register-C96EUcTF.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/app-version-2W6vJIHX.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_INTERNET_DISCONNECTED)
```

Context:

```text
            - generic [ref=e166]: Contact
      - navigation "Help" [ref=e167]:
        - heading "Help" [level=2] [ref=e168]
        - list [ref=e169]:
          - listitem [ref=e170]:
            - generic [ref=e171]: Safety
          - listitem [ref=e172]:
            - link "Why ads are refused" [ref=e173] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e174]:
        - heading "Legal" [level=2] [ref=e175]
        - list [ref=e176]:
          - listitem [ref=e177]:
            - link "Terms" [ref=e178] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e179]:
            - link "Privacy" [ref=e180] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e182]: © 2026 ethio.com — All rights reserved.
```
```

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 12`
- Project: `desktop-1280`

```text
Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  158 |           factorFailed,
  159 |           `${TAG} AG-1 ${section.path}: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)`,
> 160 |         ).toHaveCount(0);
      |           ^
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e246]: Contact
      - navigation "Help" [ref=e247]:
        - heading "Help" [level=2] [ref=e248]
        - list [ref=e249]:
          - listitem [ref=e250]:
            - generic [ref=e251]: Safety
          - listitem [ref=e252]:
            - link "Why ads are refused" [ref=e253] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e254]:
        - heading "Legal" [level=2] [ref=e255]
        - list [ref=e256]:
          - listitem [ref=e257]:
            - link "Terms" [ref=e258] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e259]:
            - link "Privacy" [ref=e260] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e262]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

79 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 4, shard 5, shard 8 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 5, shard 8 |
| `categories badHeader` (quiet) | 4 | shard 3, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 3, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 15, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 15, shard 16 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 8 |
| `categories file too large` (quiet) | 2 | shard 16 |
| `categories nulByte` (quiet) | 2 | shard 16 |
| `categories unknownColumn` (quiet) | 2 | shard 16 |
| `countries badHeader` (quiet) | 2 | shard 16 |
| `countries nulByte` (quiet) | 2 | shard 16 |
| `countries tooManyRows` (quiet) | 2 | shard 16 |
| `countries unknownColumn` (quiet) | 2 | shard 16 |
| `countries wrongFile` (quiet) | 2 | shard 16 |
| `definitions nulByte` (quiet) | 2 | shard 16 |
| `definitions tooManyRows` (quiet) | 2 | shard 16 |
| `definitions unknownColumn` (quiet) | 2 | shard 16 |
| `links unknownColumn` (quiet) | 2 | shard 16 |
| `locations badHeader` (quiet) | 2 | shard 16 |
| `locations file too large` (quiet) | 2 | shard 16 |
| `locations nulByte` (quiet) | 2 | shard 16 |
| `locations unknownColumn` (quiet) | 2 | shard 16 |
| `locations wrongFile` (quiet) | 2 | shard 16 |
| `strings badHeader` (quiet) | 2 | shard 16 |
| `strings emptyFile` (quiet) | 2 | shard 16 |
| `strings nulByte` (quiet) | 2 | shard 16 |
| `strings tooManyRows` (quiet) | 2 | shard 16 |
| `strings unknownColumn` (quiet) | 2 | shard 16 |
| `strings wrongFile` (quiet) | 2 | shard 16 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 4, shard 5, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 5, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LT-2 roster: the seeded ET tree renders, an alias narrows the search, the level  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-14T08:22:48.489Z | 7.1 min |
| email | 2026-12-14T08:21:40.429Z | 0.3 min |
| webkit | 2026-12-14T08:22:00.439Z | 10.9 min |
| shard 1 | 2026-12-14T08:21:36.423Z | 8.9 min |
| shard 2 | 2026-12-14T08:22:25.034Z | 10.7 min |
| shard 3 | 2026-12-14T08:22:22.366Z | 9.8 min |
| shard 4 | 2026-12-14T08:23:19.059Z | 9.0 min |
| shard 5 | 2026-12-14T08:21:30.560Z | 8.5 min |
| shard 6 | 2026-12-14T08:24:26.612Z | 10.6 min |
| shard 7 | 2026-12-14T08:25:33.617Z | 9.4 min |
| shard 8 | 2026-12-14T08:21:33.207Z | 9.0 min |
| shard 9 | 2026-12-14T08:21:58.631Z | 9.4 min |
| shard 10 | 2026-12-14T08:21:54.195Z | 8.8 min |
| shard 11 | 2026-12-14T08:21:41.666Z | 8.5 min |
| shard 12 | 2026-12-14T08:21:52.810Z | 8.6 min |
| shard 13 | 2026-12-14T08:21:55.555Z | 8.0 min |
| shard 14 | 2026-12-14T08:21:57.980Z | 8.8 min |
| shard 15 | 2026-12-14T08:21:43.697Z | 8.9 min |
| shard 16 | 2026-12-14T08:21:49.672Z | 8.9 min |
| repeat | 2026-12-14T08:25:53.355Z | 16.5 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-categories-console.spec.ts` | 136 | 21.1 min | shard 15, repeat |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.8 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.4 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 6 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 4 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 7 |
| `admin-translations-console.spec.ts` | 48 | 6.1 min | smoke, shard 5 |
| `admin-services.spec.ts` | 54 | 6.1 min | smoke, shard 12, repeat |
| `post-wizard-bundle2.spec.ts` | 70 | 6.0 min | shard 9 |
| `admin-locations.spec.ts` | 46 | 5.9 min | shard 8 |
| `dialogs.spec.ts` | 36 | 5.8 min | webkit, shard 7 |
| `auth-signout.spec.ts` | 48 | 5.7 min | webkit, shard 10 |
| `ad-page.spec.ts` | 104 | 5.6 min | webkit, shard 2 |
| `admin-screening.spec.ts` | 64 | 5.5 min | webkit, shard 13 |
| `admin-listings.spec.ts` | 82 | 5.3 min | webkit, shard 11 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.9 min | shard 3 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 15 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.7 min | webkit, shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.6 min | webkit, shard 6 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.5 min | shard 14 |
| `admin-translations-governance.spec.ts` | 32 | 4.4 min | smoke, shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 4.3 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 12 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 9 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 12 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 6 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 4 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 5 |
| `post-wizard-where.spec.ts` | 32 | 3.8 min | shard 14 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 8 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 15 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.1 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 3 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 1 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 4 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 10 |
| `admin-audit.spec.ts` | 18 | 2.7 min | shard 2 |
| `sage-tiers.spec.ts` | 52 | 2.4 min | webkit, shard 6 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 5 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 4 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.3 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 2.3 min | shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 2.1 min | shard 15 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 18 | 2.0 min | shard 13 |
| `admin-shell.spec.ts` | 12 | 1.9 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 13 |
| `phone-frame.spec.ts` | 28 | 1.5 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 2 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 6 |
| `press.spec.ts` | 22 | 1.1 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 1 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 1 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 12 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 1 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 7 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.7 min | shard 3 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 5 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 2 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 13 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 9 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 13 |
| `posting-routes-dials.spec.ts` | 14 | 0.5 min | shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 11 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 7 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 7 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 14 |
| `feed-index.spec.ts` | 30 | 0.4 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 6 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 15 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `page-head.spec.ts` | 4 | 0.3 min | shard 9 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 4 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 11 |
| `offline.spec.ts` | 2 | 0.2 min | shard 1 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 12 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 5 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 1 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 14 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 13 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 14 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 9 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 11 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 6 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 12 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 12 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 306.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 122.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 82.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 76.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 65.0 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 64.6 s |
