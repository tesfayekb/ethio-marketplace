# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53149983182 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53149983182
- Commit: `46153e8a8ed26187364b44cc1af3279ec51ee7d0`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-64c7d9ead1e4… (0 read)
- Repeat: 15 of 15 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 1163 s
- Measured lane spread (DEC-375 b): mean 656 s, largest 833 s (lane 8, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2027-01-01T14:35:11.564Z
- Post-test warnings: 60
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 8` · phone-frame.spec.ts › width walk (C2g.4) › admin categories at every width — Test timeout of 60000ms exceeded.

## Flaky bodies (DEC-078)

### phone-frame.spec.ts › width walk (C2g.4) › admin categories at every width

- Source: `shard 8`
- Project: `desktop-1280`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: expect.toBeVisible: Test timeout of 60000ms exceeded.

  161 |     expect.soft(short, `${at}: controls under 44px`).toEqual([]);
  162 |     await menuButton.click();
> 163 |     await expect(page.getByTestId("rail-menu"), `${at}: menu opens`).toBeVisible();
      |                                                                      ^
  164 |     await page.keyboard.press("Escape");
  165 |     await expect(page.getByTestId("rail-menu"), `${at}: menu closes`).toBeHidden();
  166 |   }
    at checkFrame (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/phone-frame.spec.ts:163:70)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/phone-frame.spec.ts:185:7
```

Context: context file not found for `phone-frame-width-walk-C2g-4-admin-categories-at-every-width-desktop-1280` — Playwright's name `phone-frame-width-walk-C2g-4-admin-categories-at-every-width-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

87 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 12, shard 16 |
| `screening-start screening job [account id] first refused transport` | 8 | shard 15, shard 16 |
| `categories badHeader` (quiet) | 4 | shard 11 |
| `categories wrongFile` (quiet) | 4 | shard 11 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 11 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 11 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 14, shard 15 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 2 | shard 4, shard 11 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 12, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×4 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 8 · Sources: shard 15, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 14, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · MLA-11 the ad's page says what buyers see; its marks and its picture's ribbon (D ×1 · MLA-3 The ad's page: Open from the list, the status and dates, Reserved on and o ×1 · MLA-4 No longer available keeps the days left; Reopen gives them back (D174 2) ×1 · SST-12 on a lane that opens the gates, the screen route's start claims the ad's  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 2 · Sources: shard 4, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AT-32 an import creates a parent and its dependent in one pass ×1 · CT-30 an order edit lands as the file's sequence, a created row takes its place, ×1 · FBP-1 the bench's scratch market, a handful of ads, one page shape through feed_ ×1 · FND-13 on the page the price starts from every currency; a currency chosen keeps ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2027-01-01T14:17:19.925Z | 6.6 min |
| email | 2027-01-01T14:17:06.114Z | 0.3 min |
| webkit | 2027-01-01T14:17:38.692Z | 12.9 min |
| shard 1 | 2027-01-01T14:17:25.996Z | 12.2 min |
| shard 2 | 2027-01-01T14:16:39.570Z | 11.4 min |
| shard 3 | 2027-01-01T14:16:32.092Z | 10.1 min |
| shard 4 | 2027-01-01T14:19:28.051Z | 12.3 min |
| shard 5 | 2027-01-01T14:17:42.214Z | 11.8 min |
| shard 6 | 2027-01-01T14:16:18.091Z | 9.4 min |
| shard 7 | 2027-01-01T14:16:54.794Z | 9.1 min |
| shard 8 | 2027-01-01T14:18:51.411Z | 13.9 min |
| shard 9 | 2027-01-01T14:16:50.622Z | 10.5 min |
| shard 10 | 2027-01-01T14:16:54.555Z | 9.5 min |
| shard 11 | 2027-01-01T14:17:23.728Z | 11.6 min |
| shard 12 | 2027-01-01T14:22:46.165Z | 11.5 min |
| shard 13 | 2027-01-01T14:16:33.450Z | 9.2 min |
| shard 14 | 2027-01-01T14:17:49.423Z | 10.4 min |
| shard 15 | 2027-01-01T14:17:26.355Z | 12.2 min |
| shard 16 | 2027-01-01T14:19:29.844Z | 9.9 min |
| repeat | 2027-01-01T14:16:54.891Z | 3.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 11.4 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.1 min | shard 2 |
| `shell.spec.ts` | 234 | 9.8 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.9 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 8.2 min | shard 8 |
| `admin-translations-console.spec.ts` | 50 | 7.7 min | smoke, shard 5 |
| `admin-services.spec.ts` | 48 | 7.3 min | smoke, shard 9 |
| `admin-listings.spec.ts` | 82 | 6.9 min | webkit, shard 6 |
| `admin-screening.spec.ts` | 64 | 6.8 min | webkit, shard 15 |
| `auth-signout.spec.ts` | 48 | 6.8 min | webkit, shard 12 |
| `admin-categories-console.spec.ts` | 36 | 6.2 min | shard 15 |
| `dialogs.spec.ts` | 36 | 6.2 min | webkit, shard 16 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 5.8 min | shard 12 |
| `post-wizard-place.spec.ts` | 40 | 5.7 min | shard 8 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.4 min | shard 16 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 11 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 14 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 16 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 10 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 14 |
| `post-wizard-category.spec.ts` | 54 | 4.8 min | webkit, shard 5 |
| `failure-crawl-public.spec.ts` | 38 | 4.7 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 7 |
| `choice-lists.spec.ts` | 96 | 4.7 min | shard 8 |
| `admin-translations-governance.spec.ts` | 36 | 4.7 min | smoke, shard 12 |
| `photo-pipeline.spec.ts` | 74 | 4.6 min | webkit, shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 4.3 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 38 | 4.3 min | shard 4 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 4.1 min | shard 15 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 6 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 2 |
| `sage-bands.spec.ts` | 76 | 4.0 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.8 min | shard 12 |
| `phone-frame.spec.ts` | 30 | 3.6 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 3.6 min | webkit, shard 5 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.5 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 3.3 min | shard 15 |
| `admin-attributes-import.spec.ts` | 44 | 3.2 min | shard 1 |
| `one-line-slots-admin.spec.ts` | 26 | 3.2 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 4 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 7 |
| `admin-countries.spec.ts` | 20 | 3.1 min | smoke, shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 11 |
| `admin-guides.spec.ts` | 28 | 3.0 min | shard 10 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.0 min | shard 3 |
| `search-rules.spec.ts` | 14 | 2.7 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.6 min | shard 13 |
| `posting-routes.spec.ts` | 80 | 2.5 min | shard 16 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 2 |
| `exchange-rates.spec.ts` | 10 | 2.3 min | shard 7 |
| `screening-judge.spec.ts` | 168 | 2.2 min | shard 14, repeat |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 3 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 15 |
| `saved-searches.spec.ts` | 32 | 1.9 min | shard 1 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 14 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 3 |
| `screening-test-sets.spec.ts` | 42 | 1.4 min | shard 7, repeat |
| `user-guides.spec.ts` | 20 | 1.3 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 14 |
| `posting-routes-catalog.spec.ts` | 32 | 1.1 min | shard 6 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 2 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 9 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 13 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 2 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 9 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 12 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 7 |
| `press.spec.ts` | 22 | 1.0 min | shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `post-wizard-market.spec.ts` | 4 | 0.9 min | shard 15 |
| `find.spec.ts` | 32 | 0.9 min | shard 11 |
| `permissions-move.spec.ts` | 8 | 0.9 min | shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 7 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 8 |
| `ad-page-doors.spec.ts` | 30 | 0.8 min | shard 5 |
| `settings.spec.ts` | 16 | 0.8 min | shard 4 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 11 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 10 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 13 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.7 min | shard 1 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `messages-seller-tools.spec.ts` | 30 | 0.6 min | shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `messages-safety.spec.ts` | 26 | 0.6 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 1 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 15 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 3 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 9 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 14 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 6 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 2 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 7 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 16 |
| `shops-deny.spec.ts` | 10 | 0.4 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 11 |
| `help-page.spec.ts` | 8 | 0.3 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 10 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 6 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 13 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 15 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 2 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 8 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 3 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 12 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 1 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 1 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 5 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 7 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 14 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 1 |
| `shops.spec.ts` | 6 | 0.2 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 4 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 6 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 9 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 3 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 14 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 16 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 15 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 14 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 4 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 10 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 16 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 8 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 3 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 13 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 13 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 292.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 125.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.1 s |
| `phone-frame.spec.ts` › admin categories at every width | desktop-1280 | 94.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 89.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 89.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 83.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 79.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 68.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-54 /admin/coverage as staff: loads clean and says every failed read | mobile-360 | 67.2 s |
