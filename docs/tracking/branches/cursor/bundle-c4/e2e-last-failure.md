# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46433673420
- Commit: `c6a1bfc76bcbe0480fdf3dc6897c28fcffbbdf36`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-33116ac2aa64… (0 read)
- Repeat: 67 of 1539 tests repeated — specs directly changed 5/5, importers of a changed helper 11/123; budget 960 s
- Measured lane spread (DEC-375 b): not measured — lane(s) 13 recorded no results
- Written (UTC): 2026-11-30T14:17:26.164Z
- Passed: 2876 · Skipped: 431 · Failed: 0
- Gating failures: 0 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 14, shard 15, shard 16, repeat
- Sources without results: shard 13
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 20 results files read, 19 of 20 logs read).

## Backend start failure (INC-973)

The temporary backend never came up, so these sources have neither results nor a lane log: shard 13. The start log's error lines, redacted, from `shard 13` (one lane's lines stand for every lane that failed the same way):

```text
migration: Applying migration 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql...
ERROR: cursor-bundle-c2b file 5 proof (c): the staff edit answered {"ok": false, "refusals": [{"field": "title", "reason": "contactInText"}]} (SQLSTATE P0001)
Server record (DEC-340, stream):
172.18.0.1 2026-11-30 14:00:27.104 UTC [274] postgres@postgres ERROR:  cursor-bundle-c2b file 5 proof (c): the staff edit answered {"ok": false, "refusals": [{"field": "title", "reason": "contactInText"}]}
172.18.0.1 2026-11-30 14:00:27.104 UTC [274] postgres@postgres CONTEXT:  PL/pgSQL function inline_code_block line 200 at RAISE
172.18.0.1 2026-11-30 14:00:27.104 UTC [274] postgres@postgres STATEMENT:  -- ------------------------------------------------------------ PROOFS (scratch rows only, rolled back by the sentinel)
(330 statement lines dropped)
```

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 14, shard 15, shard 16, repeat · unavailable: shard 13

`shard 13`: log unavailable.

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 10, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 10, shard 15 |
| `categories file too large` (quiet) | 2 | shard 15 |
| `categories nulByte` (quiet) | 2 | shard 15 |
| `categories unknownColumn` (quiet) | 2 | shard 15 |
| `countries badHeader` (quiet) | 2 | shard 15 |
| `countries nulByte` (quiet) | 2 | shard 15 |
| `countries tooManyRows` (quiet) | 2 | shard 15 |
| `countries unknownColumn` (quiet) | 2 | shard 15 |
| `countries wrongFile` (quiet) | 2 | shard 15 |
| `definitions nulByte` (quiet) | 2 | shard 15 |
| `definitions tooManyRows` (quiet) | 2 | shard 15 |
| `definitions unknownColumn` (quiet) | 2 | shard 15 |
| `links unknownColumn` (quiet) | 2 | shard 15 |
| `locations badHeader` (quiet) | 2 | shard 15 |
| `locations file too large` (quiet) | 2 | shard 15 |
| `locations nulByte` (quiet) | 2 | shard 15 |
| `locations unknownColumn` (quiet) | 2 | shard 15 |
| `locations wrongFile` (quiet) | 2 | shard 15 |
| `strings badHeader` (quiet) | 2 | shard 15 |
| `strings emptyFile` (quiet) | 2 | shard 15 |
| `strings nulByte` (quiet) | 2 | shard 15 |
| `strings tooManyRows` (quiet) | 2 | shard 15 |
| `strings unknownColumn` (quiet) | 2 | shard 15 |
| `strings wrongFile` (quiet) | 2 | shard 15 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 14, shard 15, shard 16, repeat · unavailable: shard 13

`shard 13`: log unavailable.

10 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 14, shard 15, shard 16, repeat · unavailable: shard 13

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-11-30T14:01:01.419Z | 5.0 min |
| email | 2026-11-30T14:00:49.816Z | 0.3 min |
| webkit | 2026-11-30T14:01:03.908Z | 12.5 min |
| shard 1 | 2026-11-30T14:04:01.523Z | 10.9 min |
| shard 2 | 2026-11-30T14:01:17.801Z | 9.6 min |
| shard 3 | 2026-11-30T14:01:12.730Z | 8.7 min |
| shard 4 | 2026-11-30T14:01:31.130Z | 6.5 min |
| shard 5 | 2026-11-30T14:01:16.262Z | 9.4 min |
| shard 6 | 2026-11-30T14:01:22.989Z | 8.1 min |
| shard 7 | 2026-11-30T14:03:03.280Z | 9.9 min |
| shard 8 | 2026-11-30T14:00:37.709Z | 7.3 min |
| shard 9 | 2026-11-30T14:00:56.543Z | 7.7 min |
| shard 10 | 2026-11-30T14:01:15.033Z | 6.5 min |
| shard 11 | 2026-11-30T14:01:39.290Z | 8.7 min |
| shard 12 | 2026-11-30T14:01:47.243Z | 11.1 min |
| shard 14 | 2026-11-30T14:03:02.154Z | 7.5 min |
| shard 15 | 2026-11-30T14:04:16.052Z | 10.1 min |
| shard 16 | 2026-11-30T14:01:36.140Z | 7.5 min |
| repeat | 2026-11-30T14:01:47.250Z | 14.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-content.spec.ts` | 24 | 10.7 min | shard 1 |
| `shell.spec.ts` | 234 | 9.8 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 5 |
| `post-wizard-bundle2.spec.ts` | 70 | 7.4 min | shard 7 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.4 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.2 min | shard 6 |
| `mfa-stepup.spec.ts` | 58 | 6.9 min | webkit, repeat |
| `admin-translations-console.spec.ts` | 48 | 6.7 min | smoke, shard 8 |
| `import-security.spec.ts` | 36 | 6.6 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 11 |
| `admin-roles.spec.ts` | 30 | 6.5 min | shard 12 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 15 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 4 |
| `post-wizard-specs.spec.ts` | 82 | 6.3 min | shard 12 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.4 min | shard 15 |
| `admin-locations.spec.ts` | 46 | 5.0 min | shard 16 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 14 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 14 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 4.4 min | webkit, shard 7 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 14 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 4.0 min | shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 4.0 min | shard 16 |
| `admin-users.spec.ts` | 28 | 4.0 min | shard 9 |
| `admin-translations-governance.spec.ts` | 24 | 3.9 min | smoke, shard 12 |
| `admin-attributes-editor.spec.ts` | 36 | 3.7 min | shard 5 |
| `admin-monetisation.spec.ts` | 34 | 3.7 min | smoke, shard 6 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.3 min | shard 10 |
| `failure-crawl-public.spec.ts` | 26 | 2.9 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 11 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 2 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 7 |
| `admin-attributes-safety.spec.ts` | 18 | 2.6 min | shard 16 |
| `legal-certify.spec.ts` | 48 | 2.5 min | shard 2 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 9 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 4 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.9 min | webkit, shard 16 |
| `admin-services.spec.ts` | 36 | 1.8 min | shard 10, repeat |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 1 |
| `i18n-bundle.spec.ts` | 18 | 1.7 min | smoke, shard 6, repeat |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 5 |
| `admin-guides.spec.ts` | 14 | 1.6 min | shard 8 |
| `i18n-sign-in-language.spec.ts` | 24 | 1.5 min | repeat |
| `ad-page-doors.spec.ts` | 90 | 1.4 min | shard 12, repeat |
| `admin-shell.spec.ts` | 12 | 1.4 min | shard 9 |
| `one-line-slots-admin.spec.ts` | 10 | 1.3 min | shard 6 |
| `admin-listings-detail.spec.ts` | 12 | 1.2 min | shard 11, repeat |
| `user-guides.spec.ts` | 18 | 1.1 min | shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.1 min | shard 8 |
| `one-line-slots.spec.ts` | 30 | 1.1 min | shard 4, repeat |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `press.spec.ts` | 22 | 1.1 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 15 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 4 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 5 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 1 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 3 |
| `admin-screening-reject.spec.ts` | 10 | 0.8 min | shard 14 |
| `settings.spec.ts` | 16 | 0.8 min | shard 2 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 6 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 7 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 7 |
| `house-style.spec.ts` | 18 | 0.7 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 7 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 4 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 15 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 12 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 8 |
| `account-saved.spec.ts` | 12 | 0.5 min | shard 8, repeat |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 2 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 1 |
| `admin-errors.spec.ts` | 8 | 0.4 min | repeat |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 10 |
| `feed-screens.spec.ts` | 4 | 0.4 min | webkit |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 16 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 8 |
| `admin-ai-calls.spec.ts` | 6 | 0.4 min | shard 6, repeat |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 11 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 9 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 14 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 4 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 6 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 15 |
| `auth-callback.spec.ts` | 12 | 0.3 min | shard 4, repeat |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `error-reports.spec.ts` | 12 | 0.3 min | shard 7, repeat |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `dark-cards.spec.ts` | 12 | 0.2 min | shard 2, repeat |
| `ad-page-layout.spec.ts` | 6 | 0.2 min | shard 15, repeat |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 10 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 5 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 10 |
| `auth-signin-errors.spec.ts` | 6 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 12 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `fonts.spec.ts` | 6 | 0.1 min | shard 12, repeat |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `auth-google.spec.ts` | 6 | 0.1 min | shard 16, repeat |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 9 |
| `offline.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 1 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 7 |
| `geo.spec.ts` | 10 | 0.0 min | shard 14 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 285.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 124.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 108.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 78.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 66.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 60.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 60.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 59.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 58.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 53.2 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 46433673420-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46433673420-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46433673420-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46433673420-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46433673420-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 46433673420-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46433673420-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 2, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46433673420-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 3, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46433673420-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46433673420-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46433673420-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46433673420-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46433673420-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46433673420-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 46433673420-local-12
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46433673420-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 25 (pool 3, fresh 22)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46433673420-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 4, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46433673420-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 80 (pool 2, fresh 78)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 118 user(s) owned by process 46433673420-local-repeat
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] deleted 2 user(s) owned by process 46433673420-local-repeat
```

## Server errors: shard 13

No `[ssr-error]` lines in the `shard 13` log (or no log was uploaded).

## Client errors: shard 13

No `[client-error]` lines in the `shard 13` log (or no log was uploaded).

## shard 13: no results file

shard 13: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `backend` (outcome failure) — ::add-mask::[masked]

```text
start failed in 20261129145400_139b3206-b788-468c-b6b0-e44125c65a20 stmt 23; cron jobs: 0 (scheduler present); appliers: 1; autovacuum: 0; other sessions: 0
Step backend: outcome failure
  ::add-mask::[masked]
  ::add-mask::[masked]
```

```text
(no log tail was uploaded for this source)
```
