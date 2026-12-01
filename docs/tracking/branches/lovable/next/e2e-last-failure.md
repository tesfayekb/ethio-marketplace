# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46654235145
- Commit: `5807c31d9aad984f2faa53e689e0488c2468c3b3`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-603550bd6d91… (0 read)
- Repeat: 42 of 138 tests repeated — specs directly changed 7/13, importers of a changed helper 0/0; budget 930 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 3 recorded no results
- Written (UTC): 2026-12-01T13:40:50.048Z
- Passed: 2831 · Skipped: 406 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: shard 3 (INFRA: install-chromium-s-system-libraries)
- Infrastructure: 1 lane(s) died before any test at install-chromium-s-system-libraries — E: Failed to fetch http://azure.archive.ubuntu.com/ubuntu/pool/universe/f/fonts-ipafont/fonts-ipafont-gothic_00303-21ubuntu1_all.deb  Connection timed out [IP: 52.154.174.208 80]
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 19 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: shard 3

`shard 3`: log unavailable.

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 2, shard 9 |
| `categories wrongFile` (quiet) | 4 | shard 2, shard 9 |
| `definitions badHeader` (quiet) | 4 | shard 2, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 2, shard 12 |
| `categories file too large` (quiet) | 2 | shard 2 |
| `categories nulByte` (quiet) | 2 | shard 2 |
| `categories unknownColumn` (quiet) | 2 | shard 2 |
| `countries badHeader` (quiet) | 2 | shard 2 |
| `countries nulByte` (quiet) | 2 | shard 2 |
| `countries tooManyRows` (quiet) | 2 | shard 2 |
| `countries unknownColumn` (quiet) | 2 | shard 2 |
| `countries wrongFile` (quiet) | 2 | shard 2 |
| `definitions nulByte` (quiet) | 2 | shard 2 |
| `definitions tooManyRows` (quiet) | 2 | shard 2 |
| `definitions unknownColumn` (quiet) | 2 | shard 2 |
| `links unknownColumn` (quiet) | 2 | shard 2 |
| `locations badHeader` (quiet) | 2 | shard 2 |
| `locations file too large` (quiet) | 2 | shard 2 |
| `locations nulByte` (quiet) | 2 | shard 2 |
| `locations unknownColumn` (quiet) | 2 | shard 2 |
| `locations wrongFile` (quiet) | 2 | shard 2 |
| `strings badHeader` (quiet) | 2 | shard 2 |
| `strings emptyFile` (quiet) | 2 | shard 2 |
| `strings nulByte` (quiet) | 2 | shard 2 |
| `strings tooManyRows` (quiet) | 2 | shard 2 |
| `strings unknownColumn` (quiet) | 2 | shard 2 |
| `strings wrongFile` (quiet) | 2 | shard 2 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: shard 3

`shard 3`: log unavailable.

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: shard 3

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-01T13:20:23.989Z | 4.9 min |
| email | 2026-12-01T13:20:34.602Z | 0.3 min |
| webkit | 2026-12-01T13:20:19.024Z | 12.4 min |
| shard 1 | 2026-12-01T13:20:52.220Z | 7.7 min |
| shard 2 | 2026-12-01T13:20:04.167Z | 6.6 min |
| shard 4 | 2026-12-01T13:25:15.929Z | 8.9 min |
| shard 5 | 2026-12-01T13:21:15.952Z | 9.0 min |
| shard 6 | 2026-12-01T13:21:09.392Z | 10.2 min |
| shard 7 | 2026-12-01T13:21:13.415Z | 9.8 min |
| shard 8 | 2026-12-01T13:20:59.032Z | 9.9 min |
| shard 9 | 2026-12-01T13:20:37.970Z | 7.7 min |
| shard 10 | 2026-12-01T13:20:48.982Z | 9.7 min |
| shard 11 | 2026-12-01T13:20:07.338Z | 8.4 min |
| shard 12 | 2026-12-01T13:22:22.279Z | 8.0 min |
| shard 13 | 2026-12-01T13:24:33.079Z | 6.9 min |
| shard 14 | 2026-12-01T13:21:16.261Z | 9.5 min |
| shard 15 | 2026-12-01T13:20:52.692Z | 9.1 min |
| shard 16 | 2026-12-01T13:20:21.015Z | 8.1 min |
| repeat | 2026-12-01T13:22:58.475Z | 16.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.4 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 54 | 8.5 min | shard 9, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.9 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.7 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 7.6 min | webkit, shard 14 |
| `admin-translations-console.spec.ts` | 48 | 7.6 min | smoke, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 7.6 min | shard 6 |
| `admin-audit.spec.ts` | 54 | 7.1 min | shard 16, repeat |
| `admin-locations.spec.ts` | 46 | 6.7 min | shard 8 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 15 |
| `auth-signout.spec.ts` | 48 | 5.8 min | webkit, shard 9 |
| `admin-categories-console.spec.ts` | 34 | 5.7 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 13 |
| `admin-roles.spec.ts` | 30 | 5.6 min | shard 12 |
| `import-security.spec.ts` | 36 | 5.6 min | shard 2 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 10 |
| `ad-page.spec.ts` | 104 | 5.3 min | webkit, shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.3 min | shard 11 |
| `admin-countries.spec.ts` | 28 | 5.1 min | smoke, shard 15, repeat |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 15 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 8 |
| `failure-crawl-admin-system.spec.ts` | 10 | 4.5 min | shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 4.4 min | shard 16 |
| `admin-attributes-editor.spec.ts` | 36 | 4.4 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 4.3 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 4.3 min | shard 16 |
| `my-listings-ad.spec.ts` | 38 | 4.3 min | shard 10 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 6 |
| `choice-lists.spec.ts` | 96 | 4.1 min | shard 4 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 11 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.0 min | shard 12 |
| `admin-translations-governance.spec.ts` | 24 | 4.0 min | smoke, shard 5 |
| `sage-bands.spec.ts` | 76 | 3.9 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.8 min | shard 9 |
| `admin-categories-home.spec.ts` | 22 | 3.7 min | shard 16, repeat |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 2 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.3 min | shard 14 |
| `post-wizard-resets.spec.ts` | 34 | 3.3 min | shard 7 |
| `mfa-stepup.spec.ts` | 28 | 3.2 min | webkit, shard 13 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 11 |
| `failure-crawl-public.spec.ts` | 28 | 2.7 min | shard 13 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 11 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.2 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 8 |
| `legal-certify.spec.ts` | 48 | 1.9 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 10 | 1.9 min | shard 10 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 6 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 4 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 9 |
| `press.spec.ts` | 22 | 1.6 min | shard 7 |
| `ad-page-doors.spec.ts` | 90 | 1.6 min | shard 16, repeat |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 12 |
| `admin-guides.spec.ts` | 14 | 1.5 min | shard 13 |
| `phone-frame.spec.ts` | 18 | 1.4 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 14 |
| `user-guides.spec.ts` | 18 | 1.1 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 11 |
| `legal-doors.spec.ts` | 34 | 1.0 min | smoke, shard 7 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 11 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 8 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 5 |
| `admin-services.spec.ts` | 12 | 0.7 min | shard 13 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 8 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 6 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 1 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 10 |
| `settings.spec.ts` | 16 | 0.6 min | shard 12 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 2 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.6 min | shard 10 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 1 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 14 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 2 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 7 |
| `category-nav.spec.ts` | 14 | 0.5 min | shard 10, repeat |
| `photo-pipeline.spec.ts` | 4 | 0.5 min | webkit |
| `page-head.spec.ts` | 4 | 0.5 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 7 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 1 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 2 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 9 |
| `category-image-routes.spec.ts` | 24 | 0.4 min | shard 11, repeat |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 4 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 13 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 8 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 14 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 15 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 12 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 5 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 15 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 14 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 12 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 16 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `auth-callback.spec.ts` | 4 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `name-check-queue.spec.ts` | 2 | 0.1 min | smoke |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 11 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 2 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 15 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 5 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 7 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 4 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 114.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 107.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 77.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.5 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 69.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 67.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.8 s |
| `failure-crawl-admin-system.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 56.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 56.1 s |
| `failure-crawl-admin-system.spec.ts` › FCR-79 /admin/errors as staff: loads clean and says every failed read | mobile-360 | 55.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 55.1 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46654235145-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46654235145-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 4, fresh 23)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46654235145-local-2
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46654235145-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46654235145-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46654235145-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46654235145-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46654235145-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 33 (pool 3, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 46654235145-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 29 user(s) owned by process 46654235145-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 46654235145-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 21 (pool 4, fresh 17)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46654235145-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 31 (pool 2, fresh 29)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 38 user(s) owned by process 46654235145-local-repeat
```

## Server errors: shard 3

No `[ssr-error]` lines in the `shard 3` log (or no log was uploaded).

## Client errors: shard 3

No `[client-error]` lines in the `shard 3` log (or no log was uploaded).

## shard 3: no results file

shard 3: no results file — the process failed outside test results (setup/teardown/preflight).

- Class: **infrastructure** (INC-1101) — died before any test at `install-chromium-s-system-libraries`; re-run the failed jobs, never a code finding
- Failed step: `install-chromium-s-system-libraries` (outcome failure) — E: Failed to fetch http://azure.archive.ubuntu.com/ubuntu/pool/universe/f/fonts-ipafont/fonts-ipafont-gothic_00303-21ubuntu1_all.deb  Connection timed out [IP: 52.154.174.208 80]

```text
Step install-chromium-s-system-libraries: outcome failure
  2 upgraded, 9 newly installed, 0 to remove and 61 not upgraded.
  Need to get 16.6 MB/21.5 MB of archives.
  After this operation, 79.6 MB of additional disk space will be used.
  Get:1 file:/etc/apt/apt-mirrors.txt Mirrorlist [51 B]
  Get:2 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-ipafont-gothic all 00303-21ubuntu1 [3513 kB]
  Ign:2 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-ipafont-gothic all 00303-21ubuntu1
  Get:3 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2 [5641 kB]
  Ign:3 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2
  Get:4 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-wqy-zenhei all 0.9.45-8 [7472 kB]
  Get:2 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-ipafont-gothic all 00303-21ubuntu1 [3513 kB]
  Err:2 http://azure.archive.ubuntu.com/ubuntu noble/universe amd64 fonts-ipafont-gothic all 00303-21ubuntu1
    Connection timed out [IP: 52.154.174.208 80]
  Get:3 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 fonts-freefont-ttf all 20211204+svn4273-2 [5641 kB]
  Fetched 11.4 MB in 3min 5s (61.6 kB/s)
  E: Failed to fetch http://azure.archive.ubuntu.com/ubuntu/pool/universe/f/fonts-ipafont/fonts-ipafont-gothic_00303-21ubuntu1_all.deb  Connection timed out [IP: 52.154.174.208 80]
  E: Unable to fetch some archives, maybe run apt-get update or try with --fix-missing?
  Failed to install browser dependencies
  Error: Installation process exited with code: 100
  ::error title=ci-mirror::the install failed at apt's fetch stage twice (exit 1; hosts: azure.archive.ubuntu.com) — final
  ::error title=ci-deadline::bash scripts/ci/install-browser-deps.sh chromium failed with exit 1 on try 1 of 1
```

```text
(no log tail was uploaded for this source)
```
