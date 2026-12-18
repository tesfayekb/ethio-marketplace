# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50237631220
- Commit: `83e222af1a22a42bb1bf56130b3309f437477426`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-3e07c3e49691… (0 read)
- Repeat: 32 of 110 tests repeated — specs directly changed 1/1, importers of a changed helper 2/12; budget 1048 s
- Measured lane spread (DEC-375 b): mean 551 s, largest 615 s (lane 9, +12 %); within the 25 % limit
- Written (UTC): 2026-12-18T06:27:43.609Z
- Passed: 3166 · Skipped: 472 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### settings.spec.ts › ACS-E5: a password change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10

- Source: `shard 5`
- Project: `mobile-360`

```text
Test timeout of 90000ms exceeded.
--- further error 1 ---
Error: locator.fill: Test timeout of 90000ms exceeded.
Call log:
  - waiting for locator('#current-password')


  249 |     action: "a password change",
  250 |     act: async (page: Page, password: string) => {
> 251 |       await page.locator("#current-password").fill(password);
      |                                               ^
  252 |       await page.locator("#new-password").fill(`${password}-next`);
  253 |       await page.locator("#new-password-confirm").fill(`${password}-next`);
  254 |       await page.getByRole("button", { name: en["settings.changePassword"] }).click();
    at act (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/settings.spec.ts:251:47)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/settings.spec.ts:286:11
```

Context:

```text
              - generic [ref=e225]: Contact
        - navigation "Help" [ref=e226]:
          - heading "Help" [level=2] [ref=e227]
          - list [ref=e228]:
            - listitem [ref=e229]:
              - generic [ref=e230]: Safety
            - listitem [ref=e231]:
              - link "Why ads are refused" [ref=e232] [cursor=pointer]:
                - /url: /why-refused
        - navigation "Legal" [ref=e233]:
          - heading "Legal" [level=2] [ref=e234]
          - list [ref=e235]:
            - listitem [ref=e236]:
              - link "Terms" [ref=e237] [cursor=pointer]:
                - /url: /terms
            - listitem [ref=e238]:
              - link "Privacy" [ref=e239] [cursor=pointer]:
                - /url: /privacy
      - paragraph [ref=e241]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

77 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 6 | shard 7, shard 13 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 8, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 11 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 8, shard 13 |
| `categories file too large` (quiet) | 2 | shard 11 |
| `categories nulByte` (quiet) | 2 | shard 11 |
| `categories unknownColumn` (quiet) | 2 | shard 11 |
| `countries badHeader` (quiet) | 2 | shard 11 |
| `countries nulByte` (quiet) | 2 | shard 11 |
| `countries tooManyRows` (quiet) | 2 | shard 11 |
| `countries unknownColumn` (quiet) | 2 | shard 11 |
| `countries wrongFile` (quiet) | 2 | shard 11 |
| `definitions nulByte` (quiet) | 2 | shard 11 |
| `definitions tooManyRows` (quiet) | 2 | shard 11 |
| `definitions unknownColumn` (quiet) | 2 | shard 11 |
| `links unknownColumn` (quiet) | 2 | shard 11 |
| `locations badHeader` (quiet) | 2 | shard 11 |
| `locations file too large` (quiet) | 2 | shard 11 |
| `locations nulByte` (quiet) | 2 | shard 11 |
| `locations unknownColumn` (quiet) | 2 | shard 11 |
| `locations wrongFile` (quiet) | 2 | shard 11 |
| `strings badHeader` (quiet) | 2 | shard 11 |
| `strings emptyFile` (quiet) | 2 | shard 11 |
| `strings nulByte` (quiet) | 2 | shard 11 |
| `strings tooManyRows` (quiet) | 2 | shard 11 |
| `strings unknownColumn` (quiet) | 2 | shard 11 |
| `strings wrongFile` (quiet) | 2 | shard 11 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 6 · Sources: shard 7, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×1 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×1 · PR-3 a complete draft publishes to screening and never to active ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 8, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FCR-90 /why-refused as member: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 8, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 174 of 174

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-18T06:13:29.746Z | 6.3 min |
| email | 2026-12-18T06:13:18.810Z | 0.4 min |
| webkit | 2026-12-18T06:13:27.444Z | 10.9 min |
| shard 1 | 2026-12-18T06:13:05.779Z | 9.2 min |
| shard 2 | 2026-12-18T06:13:58.778Z | 8.4 min |
| shard 3 | 2026-12-18T06:13:34.920Z | 10.0 min |
| shard 4 | 2026-12-18T06:17:22.508Z | 9.5 min |
| shard 5 | 2026-12-18T06:17:47.477Z | 9.1 min |
| shard 6 | 2026-12-18T06:13:19.281Z | 9.4 min |
| shard 7 | 2026-12-18T06:13:24.607Z | 9.0 min |
| shard 8 | 2026-12-18T06:13:23.234Z | 9.6 min |
| shard 9 | 2026-12-18T06:13:46.556Z | 10.3 min |
| shard 10 | 2026-12-18T06:14:54.683Z | 8.1 min |
| shard 11 | 2026-12-18T06:15:22.346Z | 8.4 min |
| shard 12 | 2026-12-18T06:13:13.256Z | 8.3 min |
| shard 13 | 2026-12-18T06:13:17.386Z | 10.1 min |
| shard 14 | 2026-12-18T06:13:46.578Z | 9.8 min |
| shard 15 | 2026-12-18T06:12:48.609Z | 8.0 min |
| shard 16 | 2026-12-18T06:13:19.044Z | 9.9 min |
| repeat | 2026-12-18T06:13:33.384Z | 12.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 17.1 min | smoke, shard 10, repeat |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.3 min | shard 3, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 4 |
| `admin-roles.spec.ts` | 32 | 6.7 min | shard 9 |
| `admin-listings.spec.ts` | 82 | 6.7 min | webkit, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.7 min | webkit, shard 14 |
| `admin-translations-console.spec.ts` | 48 | 6.3 min | smoke, shard 6 |
| `admin-attributes-library.spec.ts` | 42 | 6.1 min | shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.0 min | shard 13 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 15 |
| `dialogs.spec.ts` | 36 | 5.5 min | webkit, shard 15 |
| `admin-categories-console.spec.ts` | 34 | 5.4 min | shard 8 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 11 |
| `ad-page.spec.ts` | 104 | 5.0 min | webkit, shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 14 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 16 |
| `import-security.spec.ts` | 36 | 4.9 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 4.9 min | shard 15 |
| `admin-monetisation.spec.ts` | 34 | 4.8 min | smoke, shard 9 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.8 min | shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 8 |
| `admin-users.spec.ts` | 28 | 4.5 min | shard 13 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.2 min | shard 6 |
| `failure-crawl-public.spec.ts` | 30 | 4.1 min | shard 7 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 10 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 3 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 4 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 1 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 12 |
| `settings.spec.ts` | 16 | 3.7 min | shard 5 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 3 |
| `post-wizard-where.spec.ts` | 32 | 3.6 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 12 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 3.2 min | shard 13 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.1 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 9 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.0 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 3.0 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.9 min | shard 14 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 5 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.6 min | shard 16 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 20 | 2.6 min | shard 1 |
| `legal-certify.spec.ts` | 50 | 2.5 min | shard 8 |
| `admin-guides.spec.ts` | 24 | 2.4 min | shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 12 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 4 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 2 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 16 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 4 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 14 |
| `press.spec.ts` | 22 | 1.0 min | shard 10 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 3 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 3 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 15 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 5 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 9 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 8 |
| `submenu.spec.ts` | 42 | 0.8 min | smoke, shard 4, repeat |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 15 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 10 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 7 |
| `staff-gate.spec.ts` | 6 | 0.6 min | shard 12 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 13 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 15 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 3 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 1 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 1 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 9 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 11 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 2 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 7 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 7 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `rbac.spec.ts` | 6 | 0.3 min | shard 3 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 10 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 8 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 15 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 14 |
| `notice-control.spec.ts` | 14 | 0.2 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 10 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 4 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 6 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 3 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 12 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 14 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 11 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 13 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 3 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 11 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `geo.spec.ts` | 10 | 0.0 min | shard 7 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 302.7 s |
| `settings.spec.ts` › ACS-E5: a password change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 | mobile-360 | 180.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 132.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 86.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 78.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 62.8 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 50237631220-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50237631220-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50237631220-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 41 (pool 4, fresh 37)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 50237631220-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 2, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50237631220-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 4, fresh 23)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50237631220-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50237631220-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 50237631220-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50237631220-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 20 (pool 4, fresh 16)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 50237631220-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 46 (pool 4, fresh 42)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 50237631220-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 50237631220-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 42 (pool 4, fresh 38)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 59 user(s) owned by process 50237631220-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 41 (pool 4, fresh 37)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 50237631220-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 3, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 50237631220-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50237631220-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 50237631220-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 63 (pool 4, fresh 59)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 61 user(s) owned by process 50237631220-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50237631220-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 2, fresh 13)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 22 user(s) owned by process 50237631220-local-repeat
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] deleted 2 user(s) owned by process 50237631220-local-repeat
```

## Server errors: shard 5

No `[ssr-error]` lines in the `shard 5` log (or no log was uploaded).

## Client errors: shard 5

```text
[client-error] console.error: Failed to load resource: the server responded with a status of 401 ()
[client-error] HTTP 401 POST /rest/v1/rpc/my_notice_prefs ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_notice_prefs"})
[client-error] console.error: Failed to load resource: the server responded with a status of 401 ()
[client-error] HTTP 401 POST /rest/v1/rpc/my_notice_prefs ({"code":"42501","details":null,"hint":null,"message":"permission denied for function my_notice_prefs"})
```
