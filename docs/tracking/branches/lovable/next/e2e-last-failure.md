# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50773503155 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50773503155
- Commit: `fc06abd7f4b49443849c0b3e23431b2859e109c4`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9d8dbb8bcaff… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 581 s, largest 743 s (lane 12, +28 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-21T10:09:00.230Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 10` · one-line-slots.spec.ts › OLS-2 a signed-in bar shows the short seller label whole — Error: the switcher lists the public languages

## Flaky bodies (DEC-078)

### one-line-slots.spec.ts › OLS-2 a signed-in bar shows the short seller label whole

- Source: `shard 10`
- Project: `mobile-360`

```text
Error: the switcher lists the public languages

expect(received).toContain(expected) // indexOf

Expected value: "en"
Received array: []
--- further error 1 ---
Error: the switcher lists the public languages

expect(received).toContain(expected) // indexOf

Expected value: "en"
Received array: []

  43 |   await page.keyboard.press("Escape");
  44 |   await expect(page.getByRole("menu")).toHaveCount(0);
> 45 |   expect(languages, "the switcher lists the public languages").toContain("en");
     |                                                                ^
  46 |   return languages;
  47 | }
  48 |
    at publicLanguages (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/one-line-slots.spec.ts:45:64)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/one-line-slots.spec.ts:84:21
```

Context:

```text
            - heading [level=2]: Legal
            - list:
              - listitem:
                - link:
                  - /url: /terms
                  - text: Terms
              - listitem:
                - link:
                  - /url: /privacy
                  - text: Privacy
        - generic:
          - paragraph: © 2026 ethio.com — All rights reserved.
  - menu "Language" [active] [ref=e1]:
    - group [ref=e2]:
      - menuitemradio "English" [checked] [ref=e3]:
        - img [ref=e6]
        - generic [ref=e9]: English
      - menuitemradio "አማርኛ" [ref=e10]:
        - generic [ref=e13]: አማርኛ
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

81 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 10, shard 12 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 1, shard 3, shard 12 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 12 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 1, shard 3, shard 12 |
| `categories file too large` (quiet) | 2 | shard 5 |
| `categories nulByte` (quiet) | 2 | shard 5 |
| `categories unknownColumn` (quiet) | 2 | shard 5 |
| `countries badHeader` (quiet) | 2 | shard 5 |
| `countries nulByte` (quiet) | 2 | shard 5 |
| `countries tooManyRows` (quiet) | 2 | shard 5 |
| `countries unknownColumn` (quiet) | 2 | shard 5 |
| `countries wrongFile` (quiet) | 2 | shard 5 |
| `definitions nulByte` (quiet) | 2 | shard 5 |
| `definitions tooManyRows` (quiet) | 2 | shard 5 |
| `definitions unknownColumn` (quiet) | 2 | shard 5 |
| `links unknownColumn` (quiet) | 2 | shard 5 |
| `locations badHeader` (quiet) | 2 | shard 5 |
| `locations file too large` (quiet) | 2 | shard 5 |
| `locations nulByte` (quiet) | 2 | shard 5 |
| `locations unknownColumn` (quiet) | 2 | shard 5 |
| `locations wrongFile` (quiet) | 2 | shard 5 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 3 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 10, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 1, shard 3, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 1, shard 3, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 176 of 176

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-21T09:51:41.215Z | 5.5 min |
| email | 2026-12-21T09:52:17.384Z | 0.4 min |
| webkit | 2026-12-21T09:52:03.321Z | 13.2 min |
| shard 1 | 2026-12-21T09:52:03.424Z | 11.0 min |
| shard 2 | 2026-12-21T09:52:36.913Z | 9.2 min |
| shard 3 | 2026-12-21T09:51:50.345Z | 8.5 min |
| shard 4 | 2026-12-21T09:52:33.416Z | 8.9 min |
| shard 5 | 2026-12-21T09:52:50.008Z | 11.4 min |
| shard 6 | 2026-12-21T09:52:49.197Z | 10.4 min |
| shard 7 | 2026-12-21T09:52:49.481Z | 9.7 min |
| shard 8 | 2026-12-21T09:52:11.994Z | 8.4 min |
| shard 9 | 2026-12-21T09:52:23.415Z | 9.0 min |
| shard 10 | 2026-12-21T09:52:12.235Z | 9.7 min |
| shard 11 | 2026-12-21T09:54:09.532Z | 9.1 min |
| shard 12 | 2026-12-21T09:55:25.542Z | 12.4 min |
| shard 13 | 2026-12-21T09:51:50.641Z | 8.5 min |
| shard 14 | 2026-12-21T09:53:35.747Z | 10.5 min |
| shard 15 | 2026-12-21T09:52:46.566Z | 9.1 min |
| shard 16 | 2026-12-21T09:52:45.243Z | 9.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.7 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 16 | 8.5 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.3 min | shard 2 |
| `import-security.spec.ts` | 36 | 8.2 min | shard 5 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 4 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.5 min | shard 12 |
| `admin-services.spec.ts` | 48 | 7.5 min | smoke, shard 14 |
| `admin-attributes-library.spec.ts` | 42 | 7.1 min | shard 6 |
| `admin-locations.spec.ts` | 46 | 7.0 min | shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.8 min | smoke, shard 10 |
| `admin-roles.spec.ts` | 32 | 6.7 min | shard 7 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 11 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 1 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 8 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 13 |
| `admin-categories-console.spec.ts` | 34 | 5.5 min | shard 9 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.3 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.3 min | webkit, shard 9 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.9 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 4.9 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.8 min | webkit, shard 2 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 15 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.6 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 4.6 min | webkit, shard 5 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 6 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 16 |
| `posting-routes.spec.ts` | 80 | 4.3 min | shard 12 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 8 |
| `failure-crawl-public.spec.ts` | 30 | 4.2 min | shard 10 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 3.9 min | shard 14 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 3 |
| `admin-translations-governance.spec.ts` | 32 | 3.9 min | smoke, shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 3.6 min | smoke, shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 13 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.2 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 20 | 3.2 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 11 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.9 min | webkit, shard 5 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 6 |
| `admin-attributes-import.spec.ts` | 40 | 2.7 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 10 |
| `admin-guides.spec.ts` | 24 | 2.5 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 20 | 2.2 min | shard 4 |
| `legal-certify.spec.ts` | 50 | 2.0 min | shard 3 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 16 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 2 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 1 |
| `press.spec.ts` | 22 | 1.5 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 4 |
| `phone-frame.spec.ts` | 28 | 1.4 min | shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 11 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 8 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 8 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 13 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 14 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 9 |
| `settings.spec.ts` | 16 | 0.9 min | shard 5 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 1 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 11 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 11 |
| `my-listings-doors.spec.ts` | 28 | 0.7 min | shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 15 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 2 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 7 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 3 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 15 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 14 |
| `screening-judge.spec.ts` | 24 | 0.5 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.5 min | shard 12 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 14 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 6 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 12 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `category-nav.spec.ts` | 10 | 0.4 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 16 |
| `legal-history.spec.ts` | 6 | 0.4 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 8 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 4 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 7 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 1 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 5 |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 5 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 6 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 11 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 8 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 12 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 10 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 10 |
| `messages-safety.spec.ts` | 16 | 0.2 min | shard 2 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 7 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 1 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 1 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 13 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 8 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 11 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 14 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 3 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 5 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 16 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 11 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 3 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 295.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 78.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 66.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 64.0 s |
| `failure-crawl-admin-system-records.spec.ts` › FCR-83 /admin/safety as staff: loads clean and says every failed read | mobile-360 | 62.2 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 61.6 s |
