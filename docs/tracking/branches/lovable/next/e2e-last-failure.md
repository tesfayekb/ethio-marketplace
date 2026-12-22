# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51144176820 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51144176820
- Commit: `77d3d10b733b8f16df7bd9fe6a97180b3cd575ea`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0028fa220fb6… (0 read)
- Repeat: 17 of 41 tests repeated — specs directly changed 1/2, importers of a changed helper 0/0; budget 1093 s
- Measured lane spread (DEC-375 b): mean 568 s, largest 651 s (lane 12, +15 %); within the 25 % limit
- Written (UTC): 2026-12-22T19:29:48.603Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 9` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/readings: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

## Flaky bodies (DEC-078)

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 1 of 5: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 9`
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
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_FAILED)
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
            - generic [ref=e261]: Contact
      - navigation "Help" [ref=e262]:
        - heading "Help" [level=2] [ref=e263]
        - list [ref=e264]:
          - listitem [ref=e265]:
            - generic [ref=e266]: Safety
          - listitem [ref=e267]:
            - link "Why ads are refused" [ref=e268] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e269]:
        - heading "Legal" [level=2] [ref=e270]
        - list [ref=e271]:
          - listitem [ref=e272]:
            - link "Terms" [ref=e273] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e274]:
            - link "Privacy" [ref=e275] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e277]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

82 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 8, shard 11 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 8, shard 14 |
| `categories badHeader` (quiet) | 4 | shard 6, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 6, shard 7 |
| `definitions wrongFile` (quiet) | 4 | shard 6, shard 7 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 14 |
| `categories file too large` (quiet) | 2 | shard 6 |
| `categories nulByte` (quiet) | 2 | shard 6 |
| `categories unknownColumn` (quiet) | 2 | shard 6 |
| `countries badHeader` (quiet) | 2 | shard 6 |
| `countries nulByte` (quiet) | 2 | shard 6 |
| `countries tooManyRows` (quiet) | 2 | shard 6 |
| `countries unknownColumn` (quiet) | 2 | shard 6 |
| `countries wrongFile` (quiet) | 2 | shard 6 |
| `definitions nulByte` (quiet) | 2 | shard 6 |
| `definitions tooManyRows` (quiet) | 2 | shard 6 |
| `definitions unknownColumn` (quiet) | 2 | shard 6 |
| `links unknownColumn` (quiet) | 2 | shard 6 |
| `locations badHeader` (quiet) | 2 | shard 6 |
| `locations file too large` (quiet) | 2 | shard 6 |
| `locations nulByte` (quiet) | 2 | shard 6 |
| `locations unknownColumn` (quiet) | 2 | shard 6 |
| `locations wrongFile` (quiet) | 2 | shard 6 |
| `strings badHeader` (quiet) | 2 | shard 6 |
| `strings emptyFile` (quiet) | 2 | shard 6 |
| `strings nulByte` (quiet) | 2 | shard 6 |
| `strings tooManyRows` (quiet) | 2 | shard 6 |
| `strings unknownColumn` (quiet) | 2 | shard 6 |
| `strings wrongFile` (quiet) | 2 | shard 6 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 8, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PR-24 a seller without a public name, or a person without a first name, is refus ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): ASF-7 a staff member without screening:view is refused at Exceptions and the dec ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-22T19:09:53.848Z | 6.6 min |
| email | 2026-12-22T19:09:48.153Z | 0.4 min |
| webkit | 2026-12-22T19:17:24.152Z | 11.3 min |
| shard 1 | 2026-12-22T19:09:39.276Z | 9.0 min |
| shard 2 | 2026-12-22T19:09:44.843Z | 9.4 min |
| shard 3 | 2026-12-22T19:09:39.143Z | 9.8 min |
| shard 4 | 2026-12-22T19:09:59.841Z | 10.6 min |
| shard 5 | 2026-12-22T19:13:36.012Z | 8.9 min |
| shard 6 | 2026-12-22T19:09:33.250Z | 8.4 min |
| shard 7 | 2026-12-22T19:09:22.100Z | 8.5 min |
| shard 8 | 2026-12-22T19:10:02.621Z | 8.5 min |
| shard 9 | 2026-12-22T19:17:40.362Z | 8.4 min |
| shard 10 | 2026-12-22T19:09:42.194Z | 9.8 min |
| shard 11 | 2026-12-22T19:10:46.504Z | 10.6 min |
| shard 12 | 2026-12-22T19:12:01.667Z | 10.9 min |
| shard 13 | 2026-12-22T19:10:12.360Z | 9.8 min |
| shard 14 | 2026-12-22T19:09:52.053Z | 10.3 min |
| shard 15 | 2026-12-22T19:10:10.559Z | 8.0 min |
| shard 16 | 2026-12-22T19:10:11.507Z | 10.6 min |
| repeat | 2026-12-22T19:10:07.486Z | 10.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-categories-console.spec.ts` | 102 | 15.5 min | shard 7, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.8 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.3 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.0 min | shard 3 |
| `admin-translations-console.spec.ts` | 48 | 7.1 min | smoke, shard 10 |
| `admin-services.spec.ts` | 48 | 6.9 min | smoke, shard 14 |
| `admin-screening.spec.ts` | 64 | 6.9 min | webkit, shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 6.8 min | shard 11 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 12 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 8 |
| `admin-listings.spec.ts` | 82 | 5.4 min | webkit, shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 16 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 1 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.2 min | shard 5 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 13 |
| `admin-locations.spec.ts` | 46 | 5.1 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 5.1 min | webkit, shard 14 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 4.9 min | shard 13 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 4 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 4.7 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 9 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 6 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 4.0 min | webkit, shard 6 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 2 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.8 min | shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 3.5 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.3 min | shard 4 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 7 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 8 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 9 |
| `failure-crawl-member-account.spec.ts` | 20 | 2.9 min | shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 8 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 5 |
| `admin-countries.spec.ts` | 20 | 2.8 min | smoke, shard 2 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 15 |
| `legal-certify.spec.ts` | 50 | 2.7 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 10 |
| `one-line-slots-admin.spec.ts` | 20 | 2.3 min | shard 13 |
| `admin-guides.spec.ts` | 24 | 2.2 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 1 |
| `sage-tiers.spec.ts` | 52 | 2.1 min | webkit, shard 10 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 11 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 7 |
| `press.spec.ts` | 22 | 1.7 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 12 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 16 |
| `phone-frame.spec.ts` | 28 | 1.2 min | shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 8 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 15 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 12 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 10 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 2 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 11 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 16 |
| `settings.spec.ts` | 16 | 0.7 min | shard 1 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 13 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 4 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 16 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 10 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 15 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 7 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 5 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 15 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 11 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 14 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 3 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 13 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 5 |
| `messages-seller-tools.spec.ts` | 18 | 0.3 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 7 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 6 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 14 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 1 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `overlays.spec.ts` | 8 | 0.3 min | shard 12 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 2 |
| `messages-deny.spec.ts` | 22 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 11 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 3 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 6 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 9 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 10 |
| `messages-judge.spec.ts` | 12 | 0.1 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 12 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 11 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 15 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 6 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 14 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 3 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 9 |
| `offline.spec.ts` | 2 | 0.1 min | shard 2 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `geo.spec.ts` | 10 | 0.0 min | shard 12 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 297.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 111.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 93.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 89.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 68.4 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 61.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 61.4 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 59.6 s |
