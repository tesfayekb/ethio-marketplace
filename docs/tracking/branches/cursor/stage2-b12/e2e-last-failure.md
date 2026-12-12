# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49041140913 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49041140913
- Commit: `d081bc20e406cc2fe8b19c849a36f75c193fa8cc`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-a57784eddc91… (0 read)
- Repeat: 79 of 1687 tests repeated — specs directly changed 9/16, importers of a changed helper 0/127; budget 1017 s
- Measured lane spread (DEC-375 b): mean 557 s, largest 704 s (lane 1, +26 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-12T23:58:19.799Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 7` · admin-services.spec.ts › AI AND SAFETY — the Stage 2 screens at their real doors › ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer — Error: expect(locator).toBeVisible() failed

## Flaky bodies (DEC-078)

### admin-services.spec.ts › AI AND SAFETY — the Stage 2 screens at their real doors › ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer

- Source: `shard 7`
- Project: `desktop-1280`

```text
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('safety-dial-appeal.window_days-XD')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('safety-dial-appeal.window_days-XD')

--- further error 1 ---
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('safety-dial-appeal.window_days-XD')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByTestId('safety-dial-appeal.window_days-XD')


  1347 |       const id = `safety-dial-${row.dial}-${row.country ?? "site"}`;
  1348 |       const drawn = page.getByTestId(twinId(page, id));
> 1349 |       await expect(drawn).toBeVisible();
       |                           ^
  1350 |       const words = ownValue(DIAL_WORDS, row.dial);
  1351 |       await expect(drawn).toContainText(words === undefined ? row.dial : en[words.name]);
  1352 |       const market =
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-services.spec.ts:1349:27
```

Context:

```text
            - generic [ref=e612]: Contact
      - navigation "Help" [ref=e613]:
        - heading "Help" [level=2] [ref=e614]
        - list [ref=e615]:
          - listitem [ref=e616]:
            - generic [ref=e617]: Safety
          - listitem [ref=e618]:
            - link "Why ads are refused" [ref=e619] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e620]:
        - heading "Legal" [level=2] [ref=e621]
        - list [ref=e622]:
          - listitem [ref=e623]:
            - link "Terms" [ref=e624] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e625]:
            - link "Privacy" [ref=e626] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e628]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

84 line(s), 30 message(s): 3 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 14 | shard 3, shard 7, shard 14, repeat |
| `screening-start screening job [account id] first refused transport` | 7 | shard 3, shard 14, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 14, shard 16 |
| `categories wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 16 |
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
| `screening-start screening job [account id] second refused transport` | 1 | shard 3 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 14 · Sources: shard 3, shard 7, shard 14, repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×6 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×5 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×3 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 3, shard 14, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×2 · FCR-52 /admin/images as staff: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 1 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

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
| smoke | 2026-12-12T23:42:45.942Z | 7.4 min |
| email | 2026-12-12T23:41:18.179Z | 0.3 min |
| webkit | 2026-12-12T23:41:30.870Z | 11.3 min |
| shard 1 | 2026-12-12T23:41:11.312Z | 11.7 min |
| shard 2 | 2026-12-12T23:41:25.992Z | 10.0 min |
| shard 3 | 2026-12-12T23:41:34.906Z | 8.9 min |
| shard 4 | 2026-12-12T23:43:01.017Z | 8.0 min |
| shard 5 | 2026-12-12T23:43:13.450Z | 8.2 min |
| shard 6 | 2026-12-12T23:41:57.966Z | 9.5 min |
| shard 7 | 2026-12-12T23:41:06.652Z | 7.6 min |
| shard 8 | 2026-12-12T23:41:11.953Z | 8.4 min |
| shard 9 | 2026-12-12T23:43:49.798Z | 9.3 min |
| shard 10 | 2026-12-12T23:41:26.611Z | 8.7 min |
| shard 11 | 2026-12-12T23:41:32.505Z | 9.4 min |
| shard 12 | 2026-12-12T23:42:00.882Z | 8.4 min |
| shard 13 | 2026-12-12T23:45:02.873Z | 8.8 min |
| shard 14 | 2026-12-12T23:41:39.245Z | 9.6 min |
| shard 15 | 2026-12-12T23:41:49.171Z | 11.2 min |
| shard 16 | 2026-12-12T23:42:02.053Z | 11.0 min |
| repeat | 2026-12-12T23:41:16.002Z | 16.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-system.spec.ts` | 30 | 10.9 min | shard 1 |
| `admin-monetisation.spec.ts` | 102 | 10.9 min | smoke, shard 7, repeat |
| `shell.spec.ts` | 234 | 10.0 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.5 min | shard 3 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 5 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 6 |
| `admin-screening.spec.ts` | 64 | 6.5 min | webkit, shard 14 |
| `admin-listings.spec.ts` | 82 | 6.4 min | webkit, shard 13 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 6.3 min | shard 15 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 9 |
| `admin-services.spec.ts` | 48 | 6.0 min | smoke, shard 7 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.8 min | shard 16 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.8 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 5.7 min | webkit, shard 12 |
| `admin-shell.spec.ts` | 36 | 5.2 min | shard 12, repeat |
| `post-wizard-place.spec.ts` | 40 | 5.1 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.1 min | webkit, shard 11 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 12 |
| `admin-translations-governance.spec.ts` | 36 | 4.9 min | smoke, shard 15, repeat |
| `admin-users.spec.ts` | 28 | 4.8 min | shard 6 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.7 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 13 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 15 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 8 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 10 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 9 |
| `admin-attributes-editor.spec.ts` | 36 | 3.8 min | shard 3 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.7 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 13 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.2 min | shard 14 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 13 |
| `legal-admin.spec.ts` | 48 | 2.6 min | shard 4 |
| `admin-screening-reject.spec.ts` | 30 | 2.5 min | shard 1, repeat |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 16 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.4 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 4 |
| `admin-attributes-import.spec.ts` | 40 | 2.2 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 5 |
| `one-line-slots-admin.spec.ts` | 18 | 2.1 min | shard 10 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 4 |
| `legal-doors.spec.ts` | 102 | 2.0 min | smoke, shard 3, repeat |
| `admin-guides.spec.ts` | 24 | 2.0 min | shard 1 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 2 |
| `my-listings-levels.spec.ts` | 84 | 1.9 min | shard 7, repeat |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 10 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 5 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 8 |
| `sage-shell.spec.ts` | 80 | 1.2 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 16 |
| `user-guides.spec.ts` | 20 | 1.1 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 6 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 1.0 min | shard 15 |
| `press.spec.ts` | 22 | 1.0 min | shard 7 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 1 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 3 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 13 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 5 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.6 min | shard 6 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 16 |
| `screening-judge.spec.ts` | 40 | 0.6 min | shard 1, repeat |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 8 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 3 |
| `ad-translation-counts.spec.ts` | 42 | 0.5 min | smoke, shard 16, repeat |
| `ad-translation-jobs.spec.ts` | 48 | 0.5 min | smoke, shard 9, repeat |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 14 |
| `notifications-core.spec.ts` | 20 | 0.5 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 13 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 9 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.4 min | shard 4 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 3 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 5 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 8 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 15 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `page-head.spec.ts` | 4 | 0.3 min | shard 12 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 10 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 7 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 1 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 13 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 14 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 11 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 2 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 14 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.2 min | shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 8 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 3 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 12 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 7 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 3 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 4 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 79.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.3 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.1 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 72.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-71 /admin/listings as staff: loads clean and says every failed read | mobile-360 | 64.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 63.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.4 s |
