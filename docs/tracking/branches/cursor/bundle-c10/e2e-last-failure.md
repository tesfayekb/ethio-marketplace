# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46632384768
- Commit: `2e473fe002abfd8f40dbae11c0c153882c64f337`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c8730cb05a27… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 471 s, largest 543 s (lane 3, +15 %); within the 25 % limit
- Written (UTC): 2026-12-01T11:18:26.769Z
- Passed: 2731 · Skipped: 406 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: smoke
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (18 of 19 results files read, 18 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: smoke

`smoke`: log unavailable.

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 11, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 6, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 6, shard 14 |
| `categories file too large` (quiet) | 2 | shard 14 |
| `categories nulByte` (quiet) | 2 | shard 14 |
| `categories unknownColumn` (quiet) | 2 | shard 14 |
| `countries badHeader` (quiet) | 2 | shard 14 |
| `countries nulByte` (quiet) | 2 | shard 14 |
| `countries tooManyRows` (quiet) | 2 | shard 14 |
| `countries unknownColumn` (quiet) | 2 | shard 14 |
| `countries wrongFile` (quiet) | 2 | shard 14 |
| `definitions nulByte` (quiet) | 2 | shard 14 |
| `definitions tooManyRows` (quiet) | 2 | shard 14 |
| `definitions unknownColumn` (quiet) | 2 | shard 14 |
| `links unknownColumn` (quiet) | 2 | shard 14 |
| `locations badHeader` (quiet) | 2 | shard 14 |
| `locations file too large` (quiet) | 2 | shard 14 |
| `locations nulByte` (quiet) | 2 | shard 14 |
| `locations unknownColumn` (quiet) | 2 | shard 14 |
| `locations wrongFile` (quiet) | 2 | shard 14 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: smoke

`smoke`: log unavailable.

## Timing (DEC-087, non-gating)

Results read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: smoke

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| email | 2026-12-01T11:05:53.318Z | 0.4 min |
| webkit | 2026-12-01T11:06:13.879Z | 11.1 min |
| shard 1 | 2026-12-01T11:05:36.923Z | 8.3 min |
| shard 2 | 2026-12-01T11:05:33.475Z | 8.5 min |
| shard 3 | 2026-12-01T11:05:31.915Z | 9.0 min |
| shard 4 | 2026-12-01T11:07:25.785Z | 8.1 min |
| shard 5 | 2026-12-01T11:09:36.327Z | 7.1 min |
| shard 6 | 2026-12-01T11:05:37.910Z | 7.1 min |
| shard 7 | 2026-12-01T11:05:41.405Z | 7.1 min |
| shard 8 | 2026-12-01T11:05:37.530Z | 7.8 min |
| shard 9 | 2026-12-01T11:06:25.719Z | 8.6 min |
| shard 10 | 2026-12-01T11:05:33.530Z | 7.6 min |
| shard 11 | 2026-12-01T11:05:27.001Z | 7.9 min |
| shard 12 | 2026-12-01T11:05:19.886Z | 7.9 min |
| shard 13 | 2026-12-01T11:05:39.301Z | 7.6 min |
| shard 14 | 2026-12-01T11:04:56.952Z | 7.5 min |
| shard 15 | 2026-12-01T11:05:19.867Z | 7.7 min |
| shard 16 | 2026-12-01T11:08:10.274Z | 7.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 2 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.4 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 6.9 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 6 |
| `admin-translations-console.spec.ts` | 46 | 6.2 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 11 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 9 |
| `admin-roles.spec.ts` | 30 | 5.7 min | shard 10 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 7 |
| `admin-screening.spec.ts` | 64 | 5.3 min | webkit, shard 12 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 4 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.8 min | shard 15 |
| `import-security.spec.ts` | 36 | 4.8 min | shard 14 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 4.5 min | shard 16 |
| `ad-page.spec.ts` | 104 | 4.5 min | webkit, shard 3 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.1 min | shard 14 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 9 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.9 min | shard 11 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 12 |
| `failure-crawl-admin-system.spec.ts` | 10 | 3.9 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 3.9 min | webkit, shard 6 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.2 min | shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 3.2 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 2.9 min | webkit, shard 13 |
| `posting-routes.spec.ts` | 80 | 2.9 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 2.9 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 2.9 min | webkit, shard 1 |
| `choice-lists.spec.ts` | 96 | 2.8 min | shard 2 |
| `failure-crawl-public.spec.ts` | 28 | 2.7 min | shard 11 |
| `legal-admin.spec.ts` | 48 | 2.7 min | shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 16 |
| `admin-monetisation.spec.ts` | 30 | 2.7 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 8 |
| `legal-certify.spec.ts` | 48 | 2.3 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 3 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 6 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 15 |
| `admin-countries.spec.ts` | 18 | 2.0 min | shard 4 |
| `admin-translations-governance.spec.ts` | 10 | 2.0 min | shard 2 |
| `failure-crawl-member-account.spec.ts` | 16 | 1.8 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 7 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 13 |
| `admin-shell.spec.ts` | 12 | 1.6 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 6 |
| `admin-guides.spec.ts` | 14 | 1.4 min | shard 5 |
| `admin-categories-images.spec.ts` | 4 | 1.2 min | webkit, shard 5 |
| `one-line-slots-admin.spec.ts` | 10 | 1.2 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 16 |
| `press.spec.ts` | 22 | 1.1 min | shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 10 |
| `locations-tree.spec.ts` | 8 | 1.0 min | shard 12 |
| `phone-frame.spec.ts` | 18 | 0.9 min | shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 3 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 10 |
| `name-check-queue.spec.ts` | 6 | 0.8 min | shard 2 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 12 |
| `house-style.spec.ts` | 18 | 0.8 min | shard 14 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 13 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 10 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 14 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 11 |
| `settings.spec.ts` | 16 | 0.7 min | shard 6 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 13 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 2 |
| `legal-doors.spec.ts` | 32 | 0.6 min | shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 3 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 7 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 8 |
| `staff-gate.spec.ts` | 6 | 0.5 min | shard 1 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 6 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 4 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 4 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 11 |
| `shell-bands.spec.ts` | 14 | 0.3 min | shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 12 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 10 |
| `admin-errors.spec.ts` | 4 | 0.2 min | shard 7 |
| `submenu.spec.ts` | 10 | 0.2 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 15 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 3 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 9 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 12 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 5 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 2 |
| `menu-rows.spec.ts` | 2 | 0.1 min | shard 15 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 2 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 6 | 0.1 min | shard 6 |
| `i18n-bundle.spec.ts` | 2 | 0.0 min | shard 4 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 1 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 3 |
| `submenu-look.spec.ts` | 2 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 9 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 282.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 107.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 100.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 77.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 68.8 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 68.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 66.9 s |
| `auth-signout.spec.ts` › SO-15 a session gone with no event ends at the first 401: the notice offers sign-in, and the poll calls no more (INC-1218) | mobile-360 | 64.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 60.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 58.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 58.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.4 s |

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46632384768-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 39 (pool 4, fresh 35)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 46632384768-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 46632384768-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 3, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46632384768-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 46632384768-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 46632384768-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46632384768-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46632384768-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 3, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46632384768-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 26 (pool 4, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46632384768-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46632384768-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 46632384768-local-16
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).

## smoke: no results file

smoke: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `database-security-lints` (outcome failure) — ::error::custom_role_holds_reserved: no baseline for this name

```text
Step database-security-lints: outcome failure
  custom_role_holds_reserved ERROR 0
  ::error::custom_role_holds_reserved: no baseline for this name
  function_search_path_mutable WARN 3
  ::warning::function_search_path_mutable 3 is above its baseline 0
  impersonation_reach ERROR 0
  member_role_overreach ERROR 0
  ::error::member_role_overreach: no baseline for this name
  permission_held_not_live ERROR 0
  ::error::permission_held_not_live: no baseline for this name
  rls_disabled_in_public ERROR 0
  security_definer_view ERROR 0
  table_writable_by_client WARN 0
  public surface: 0 unlisted anon functions; 0 stale lines
```

```text
(no log tail was uploaded for this source)
```
