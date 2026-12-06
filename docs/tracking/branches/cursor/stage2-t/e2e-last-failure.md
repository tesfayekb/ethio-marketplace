# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47612586364 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47612586364
- Commit: `d9db8bc712908723024c1040c4dc4eb02f8b11af`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-8656b7eb0ce3… (0 read)
- Repeat: 38 of 38 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 960 s
- Measured lane spread (DEC-375 b): mean 508 s, largest 660 s (lane 8, +30 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-06T05:46:36.176Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

94 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 32 | smoke, shard 14, repeat |
| `categories badHeader` (quiet) | 4 | shard 12, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 12, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 11, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 11, shard 12 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 32 · Sources: smoke, shard 14, repeat
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×16 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×16 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×16 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×16

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

142 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0 · FCR-50 mobile serious=0 critical=0 · FCR-50 desktop serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-51 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0 · FCR-60 mobile serious=0 critical=0 · FCR-60 desktop serious=0 critical=0 · FCR-61 mobile serious=0 critical=0 · FCR-61 desktop serious=0 critical=0 · FCR-62 mobile serious=0 critical=0 · FCR-62 desktop serious=0 critical=0 · FCR-63 mobile serious=0 critical=0 · FCR-63 desktop serious=0 critical=0 · FCR-65 mobile serious=0 critical=0 · FCR-65 desktop serious=0 critical=0 · FCR-66 mobile serious=0 critical=0 · FCR-66 desktop serious=0 critical=0 · FCR-67 mobile serious=0 critical=0 · FCR-67 desktop serious=0 critical=0 · FCR-77 mobile serious=0 critical=0 · FCR-77 desktop serious=0 critical=0 · FCR-78 mobile serious=0 critical=0 · FCR-78 desktop serious=0 critical=0 · FCR-79 mobile serious=0 critical=0 · FCR-79 desktop serious=0 critical=0 · FCR-80 mobile serious=0 critical=0 · FCR-80 desktop serious=0 critical=0 · FCR-81 mobile serious=0 critical=0 · FCR-81 desktop serious=0 critical=0 · FCR-83 mobile serious=0 critical=0 · FCR-83 desktop serious=0 critical=0 · FCR-84 mobile serious=0 critical=0 · FCR-84 desktop serious=0 critical=0 · FCR-85 mobile serious=0 critical=0 · FCR-85 desktop serious=0 critical=0 · FCR-86 mobile serious=0 critical=0 · FCR-86 desktop serious=0 critical=0 · FCR-40 mobile serious=0 critical=0 · FCR-40 desktop serious=0 critical=0 · FCR-41 mobile serious=0 critical=0 · FCR-41 desktop serious=0 critical=0 · FCR-20 mobile serious=0 critical=0 · FCR-20 desktop serious=0 critical=0 · FCR-21 mobile serious=0 critical=0 · FCR-21 desktop serious=0 critical=0 · FCR-22 mobile serious=0 critical=0 · FCR-22 desktop serious=0 critical=0 · FCR-23 mobile serious=0 critical=0 · FCR-23 desktop serious=0 critical=0 · FCR-24 mobile serious=0 critical=0 · FCR-24 desktop serious=0 critical=0 · FCR-25 mobile serious=0 critical=0 · FCR-25 desktop serious=0 critical=0 · FCR-26 mobile serious=0 critical=0 · FCR-26 desktop serious=0 critical=0 · FCR-42 mobile serious=0 critical=0 · FCR-42 desktop serious=0 critical=0 · FCR-43 mobile serious=0 critical=0 · FCR-43 desktop serious=0 critical=0 · FCR-44 mobile serious=0 critical=0 · FCR-44 desktop serious=0 critical=0 · FCR-30 mobile serious=0 critical=0 · FCR-30 desktop serious=0 critical=0 · FCR-31 mobile serious=0 critical=0 · FCR-31 desktop serious=0 critical=0 · FCR-32 mobile serious=0 critical=0 · FCR-32 desktop serious=0 critical=0 · FCR-33 mobile serious=0 critical=0 · FCR-33 desktop serious=0 critical=0 · FCR-34 mobile serious=0 critical=0 · FCR-34 desktop serious=0 critical=0 · FCR-35 mobile serious=0 critical=0 · FCR-35 desktop serious=0 critical=0 · FCR-36 mobile serious=0 critical=0 · FCR-36 desktop serious=0 critical=0 · FCR-37 mobile serious=0 critical=0 · FCR-37 desktop serious=0 critical=0 · FCR-74 mobile serious=0 critical=0 · FCR-74 desktop serious=0 critical=0 · FCR-75 mobile serious=0 critical=0 · FCR-75 desktop serious=0 critical=0 · FCR-76 mobile serious=0 critical=0 · FCR-76 desktop serious=0 critical=0 · FCR-1 mobile serious=0 critical=0 · FCR-1 desktop serious=0 critical=0 · FCR-2 mobile serious=0 critical=0 · FCR-2 desktop serious=0 critical=0 · FCR-3 mobile serious=0 critical=0 · FCR-3 desktop serious=0 critical=0 · FCR-4 mobile serious=0 critical=0 · FCR-4 desktop serious=0 critical=0 · FCR-5 mobile serious=0 critical=0 · FCR-5 desktop serious=0 critical=0 · FCR-6 mobile serious=0 critical=0 · FCR-6 desktop serious=0 critical=0 · FCR-7 mobile serious=0 critical=0 · FCR-7 desktop serious=0 critical=0 · FCR-8 mobile serious=0 critical=0 · FCR-8 desktop serious=0 critical=0 · FCR-9 mobile serious=0 critical=0 · FCR-9 desktop serious=0 critical=0 · FCR-10 mobile serious=0 critical=0 · FCR-10 desktop serious=0 critical=0 · FCR-11 mobile serious=0 critical=0 · FCR-11 desktop serious=0 critical=0 · FCR-12 mobile serious=0 critical=0 · FCR-12 desktop serious=0 critical=0 · FCR-13 mobile serious=0 critical=0 · FCR-13 desktop serious=0 critical=0 · FCR-82 mobile serious=0 critical=0 · FCR-82 desktop serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-06T05:26:12.094Z | 6.8 min |
| email | 2026-12-06T05:25:39.492Z | 0.3 min |
| webkit | 2026-12-06T05:26:14.881Z | 10.6 min |
| shard 1 | 2026-12-06T05:25:58.680Z | 9.3 min |
| shard 2 | 2026-12-06T05:25:38.457Z | 8.8 min |
| shard 3 | 2026-12-06T05:25:38.273Z | 7.6 min |
| shard 4 | 2026-12-06T05:25:16.844Z | 7.7 min |
| shard 5 | 2026-12-06T05:25:38.211Z | 7.8 min |
| shard 6 | 2026-12-06T05:25:52.598Z | 8.4 min |
| shard 7 | 2026-12-06T05:25:51.825Z | 8.5 min |
| shard 8 | 2026-12-06T05:26:04.067Z | 11.0 min |
| shard 9 | 2026-12-06T05:27:34.693Z | 7.5 min |
| shard 10 | 2026-12-06T05:25:50.755Z | 7.7 min |
| shard 11 | 2026-12-06T05:25:43.868Z | 7.5 min |
| shard 12 | 2026-12-06T05:25:20.097Z | 7.8 min |
| shard 13 | 2026-12-06T05:28:23.140Z | 8.6 min |
| shard 14 | 2026-12-06T05:29:27.168Z | 8.0 min |
| shard 15 | 2026-12-06T05:25:59.897Z | 10.5 min |
| shard 16 | 2026-12-06T05:25:29.601Z | 8.9 min |
| repeat | 2026-12-06T05:28:09.449Z | 17.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-translations-governance.spec.ts` | 128 | 17.7 min | smoke, shard 14, repeat |
| `shell.spec.ts` | 234 | 9.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `failure-crawl-admin-system.spec.ts` | 18 | 7.5 min | shard 4 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.5 min | shard 5 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.4 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 7.4 min | shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 7 |
| `admin-roles.spec.ts` | 32 | 6.2 min | shard 6 |
| `admin-locations.spec.ts` | 46 | 6.2 min | shard 15 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 11 |
| `admin-screening.spec.ts` | 64 | 5.9 min | webkit, shard 16 |
| `admin-listings.spec.ts` | 82 | 5.8 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 5.3 min | webkit, shard 11 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.0 min | shard 10 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 6 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 4.7 min | shard 14 |
| `admin-users.spec.ts` | 28 | 4.7 min | shard 8 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 16 |
| `screening-pipeline.spec.ts` | 176 | 4.5 min | smoke, shard 3, repeat |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 13 |
| `legal-admin.spec.ts` | 48 | 4.4 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.3 min | shard 13 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 12 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 1 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 5 |
| `failure-crawl-public.spec.ts` | 28 | 3.5 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 3.5 min | shard 3 |
| `posting-routes.spec.ts` | 80 | 3.4 min | shard 15 |
| `my-listings-ad.spec.ts` | 38 | 3.2 min | shard 4 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 16 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 2 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 11 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 2.9 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 12 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 4 |
| `admin-audit.spec.ts` | 18 | 2.4 min | shard 2 |
| `sage-ad-page.spec.ts` | 34 | 2.2 min | webkit, shard 12 |
| `admin-translations-data.spec.ts` | 10 | 2.1 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.1 min | shard 5 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 7 |
| `one-line-slots-admin.spec.ts` | 10 | 2.1 min | shard 15 |
| `admin-services.spec.ts` | 22 | 2.0 min | smoke, shard 6 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 8 |
| `legal-certify.spec.ts` | 48 | 2.0 min | shard 14 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 10 |
| `admin-guides.spec.ts` | 14 | 1.7 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 1.6 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.6 min | webkit, shard 8 |
| `phone-frame.spec.ts` | 18 | 1.6 min | shard 15 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 13 |
| `press.spec.ts` | 22 | 1.1 min | shard 1 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 5 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 16 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 13 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 12 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 4 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 4 |
| `settings.spec.ts` | 16 | 0.8 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 11 |
| `staff-gate.spec.ts` | 6 | 0.7 min | shard 9 |
| `primitives-law.spec.ts` | 24 | 0.7 min | shard 8 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 7 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 16 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 6 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 12 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 15 |
| `posting-routes-catalog.spec.ts` | 18 | 0.5 min | shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 2 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 10 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 3 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 6 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 3 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 1 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 2 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.3 min | shard 9 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 14 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 15 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 5 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 12 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 9 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 7 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `page-head.spec.ts` | 4 | 0.2 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 6 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 1 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 10 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 13 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 11 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 8 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 1 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 6 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 7 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 14 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 8 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 10 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.0 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 15 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 1 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 16 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 278.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.7 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 72.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 70.6 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 65.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.9 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 62.6 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 62.6 s |
