# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47670528760 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47670528760
- Commit: `39af9310bdf37a3ae3f25dde818040a5c9f3e190`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-bf33ad5364da… (0 read)
- Repeat: 45 of 99 tests repeated — specs directly changed 0/0, importers of a changed helper 4/11; budget 939 s
- Measured lane spread (DEC-375 b): mean 522 s, largest 680 s (lane 1, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-06T16:22:23.613Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 3 |
| `categories badHeader` (quiet) | 4 | shard 12, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 13, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 13, shard 15 |
| `categories file too large` (quiet) | 2 | shard 13 |
| `categories nulByte` (quiet) | 2 | shard 13 |
| `categories unknownColumn` (quiet) | 2 | shard 13 |
| `countries badHeader` (quiet) | 2 | shard 13 |
| `countries nulByte` (quiet) | 2 | shard 13 |
| `countries tooManyRows` (quiet) | 2 | shard 13 |
| `countries unknownColumn` (quiet) | 2 | shard 13 |
| `countries wrongFile` (quiet) | 2 | shard 13 |
| `definitions nulByte` (quiet) | 2 | shard 13 |
| `definitions tooManyRows` (quiet) | 2 | shard 13 |
| `definitions unknownColumn` (quiet) | 2 | shard 13 |
| `links unknownColumn` (quiet) | 2 | shard 13 |
| `locations badHeader` (quiet) | 2 | shard 13 |
| `locations file too large` (quiet) | 2 | shard 13 |
| `locations nulByte` (quiet) | 2 | shard 13 |
| `locations unknownColumn` (quiet) | 2 | shard 13 |
| `locations wrongFile` (quiet) | 2 | shard 13 |
| `strings badHeader` (quiet) | 2 | shard 13 |
| `strings emptyFile` (quiet) | 2 | shard 13 |
| `strings nulByte` (quiet) | 2 | shard 13 |
| `strings tooManyRows` (quiet) | 2 | shard 13 |
| `strings unknownColumn` (quiet) | 2 | shard 13 |
| `strings wrongFile` (quiet) | 2 | shard 13 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 166 of 166

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-06T16:06:47.145Z | 6.8 min |
| email | 2026-12-06T16:06:28.267Z | 0.3 min |
| webkit | 2026-12-06T16:06:34.635Z | 10.7 min |
| shard 1 | 2026-12-06T16:06:35.679Z | 11.3 min |
| shard 2 | 2026-12-06T16:06:19.864Z | 8.5 min |
| shard 3 | 2026-12-06T16:06:03.249Z | 7.6 min |
| shard 4 | 2026-12-06T16:06:21.957Z | 7.9 min |
| shard 5 | 2026-12-06T16:05:54.309Z | 8.1 min |
| shard 6 | 2026-12-06T16:06:38.139Z | 8.5 min |
| shard 7 | 2026-12-06T16:06:08.181Z | 8.2 min |
| shard 8 | 2026-12-06T16:06:46.609Z | 10.1 min |
| shard 9 | 2026-12-06T16:05:45.998Z | 7.9 min |
| shard 10 | 2026-12-06T16:06:05.989Z | 8.4 min |
| shard 11 | 2026-12-06T16:06:25.933Z | 8.3 min |
| shard 12 | 2026-12-06T16:05:47.694Z | 8.2 min |
| shard 13 | 2026-12-06T16:08:03.645Z | 7.2 min |
| shard 14 | 2026-12-06T16:06:30.962Z | 10.5 min |
| shard 15 | 2026-12-06T16:08:42.017Z | 9.8 min |
| shard 16 | 2026-12-06T16:10:42.624Z | 8.7 min |
| repeat | 2026-12-06T16:06:30.215Z | 15.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.7 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 24 | 8.7 min | shard 13, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.6 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 5 |
| `failure-crawl-admin-system.spec.ts` | 18 | 7.3 min | shard 3 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 8 |
| `admin-attributes-library.spec.ts` | 42 | 6.7 min | shard 6 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.5 min | shard 14 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 12 |
| `admin-translations-console.spec.ts` | 48 | 6.2 min | smoke, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 10 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 11 |
| `post-wizard-specs.spec.ts` | 82 | 6.1 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 6.0 min | webkit, shard 8 |
| `failure-crawl-member-account.spec.ts` | 48 | 5.9 min | shard 2, repeat |
| `dialogs.spec.ts` | 36 | 5.6 min | webkit, shard 7 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 9 |
| `admin-services.spec.ts` | 66 | 5.4 min | smoke, shard 9, repeat |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 15 |
| `admin-users.spec.ts` | 28 | 5.0 min | shard 15 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 7 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 4.7 min | shard 1 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 11 |
| `admin-attributes-links.spec.ts` | 34 | 4.4 min | shard 10 |
| `admin-translations-governance.spec.ts` | 32 | 4.2 min | smoke, shard 3 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 4.1 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.0 min | shard 12 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 6 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 3.5 min | shard 8 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 4 |
| `sage-bands.spec.ts` | 76 | 3.5 min | shard 14 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 11 |
| `failure-crawl-public.spec.ts` | 28 | 3.3 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.0 min | webkit, shard 3 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 13 |
| `legal-certify.spec.ts` | 48 | 2.9 min | shard 1 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 10 |
| `admin-attributes-import.spec.ts` | 40 | 2.6 min | shard 15 |
| `screening-pipeline.spec.ts` | 132 | 2.6 min | smoke, shard 3, repeat |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 4 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 2 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 6 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.1 min | shard 9 |
| `admin-guides.spec.ts` | 14 | 2.1 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.0 min | webkit, shard 5 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 12 |
| `admin-shell.spec.ts` | 12 | 1.8 min | shard 13 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 11 |
| `one-line-slots-admin.spec.ts` | 10 | 1.6 min | shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 8 |
| `press.spec.ts` | 22 | 1.3 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 8 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 16 |
| `phone-frame.spec.ts` | 18 | 1.1 min | shard 10 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `my-listings-levels.spec.ts` | 28 | 1.0 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 7 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 2 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 9 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 15 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 10 |
| `settings.spec.ts` | 16 | 0.7 min | shard 13 |
| `ad-page-doors.spec.ts` | 30 | 0.7 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 5 |
| `supabase-door.spec.ts` | 12 | 0.7 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 12 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 1 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 15 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 4 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.4 min | shard 4 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 13 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 16 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 7 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 12 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 8 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 16 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 14 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 11 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 1 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 5 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 3 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 11 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 9 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 6 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 1 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 2 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 4 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 10 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 6 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 7 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 15 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 2 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 5 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 8 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 13 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 278.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 76.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 60.1 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 59.9 s |
