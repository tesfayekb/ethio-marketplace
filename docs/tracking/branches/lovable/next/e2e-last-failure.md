# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 50602123762 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50602123762
- Commit: `0142eeaa87d3d2a8a1893d2eedc9eb0f9b77ef4f`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-7fb987ef413c… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 546 s, largest 660 s (lane 1, +21 %); within the 25 % limit
- Written (UTC): 2026-12-20T08:50:36.273Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

79 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 11, shard 14 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 11, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 10, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 10, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 15 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 13 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 3 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 11, shard 14
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×1 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 11, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · FS-9 four listings in the chosen place: no card after them until the list ends,  ×1 · LG-9 the staff reads: admin_legal_documents and admin_legal_version refuse every ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 172 of 172

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-20T08:34:42.408Z | 6.7 min |
| email | 2026-12-20T08:35:07.555Z | 0.4 min |
| webkit | 2026-12-20T08:34:53.418Z | 14.4 min |
| shard 1 | 2026-12-20T08:34:42.806Z | 11.0 min |
| shard 2 | 2026-12-20T08:34:51.660Z | 10.0 min |
| shard 3 | 2026-12-20T08:34:34.700Z | 8.6 min |
| shard 4 | 2026-12-20T08:34:11.739Z | 9.2 min |
| shard 5 | 2026-12-20T08:34:22.759Z | 8.1 min |
| shard 6 | 2026-12-20T08:34:21.753Z | 8.1 min |
| shard 7 | 2026-12-20T08:34:40.488Z | 8.9 min |
| shard 8 | 2026-12-20T08:34:42.198Z | 9.1 min |
| shard 9 | 2026-12-20T08:34:09.455Z | 9.1 min |
| shard 10 | 2026-12-20T08:33:45.905Z | 8.7 min |
| shard 11 | 2026-12-20T08:35:09.876Z | 10.4 min |
| shard 12 | 2026-12-20T08:34:25.715Z | 9.1 min |
| shard 13 | 2026-12-20T08:37:07.349Z | 9.1 min |
| shard 14 | 2026-12-20T08:35:14.252Z | 8.7 min |
| shard 15 | 2026-12-20T08:37:30.351Z | 8.1 min |
| shard 16 | 2026-12-20T08:35:40.441Z | 9.4 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.4 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.9 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 14 | 8.5 min | shard 3 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.6 min | shard 4 |
| `admin-roles.spec.ts` | 32 | 6.8 min | shard 11 |
| `dialogs.spec.ts` | 36 | 6.6 min | webkit, shard 10 |
| `admin-services.spec.ts` | 48 | 6.6 min | smoke, shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 9 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 13 |
| `ad-page.spec.ts` | 104 | 6.0 min | webkit, shard 1 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 15 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 5.3 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.1 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 4.7 min | webkit, shard 14 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.6 min | shard 10 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 11 |
| `admin-monetisation.spec.ts` | 34 | 4.3 min | smoke, shard 7 |
| `mfa-stepup.spec.ts` | 28 | 4.3 min | webkit, shard 8 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.2 min | shard 9 |
| `admin-users.spec.ts` | 28 | 4.2 min | shard 14 |
| `failure-crawl-public.spec.ts` | 30 | 4.2 min | shard 7 |
| `post-wizard-where.spec.ts` | 32 | 4.2 min | shard 16 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 5 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 2 |
| `admin-translations-governance.spec.ts` | 32 | 4.1 min | smoke, shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 10 |
| `choice-lists.spec.ts` | 96 | 3.7 min | shard 8 |
| `admin-attributes-editor.spec.ts` | 36 | 3.6 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 11 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 3 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 9 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 3.1 min | shard 12 |
| `post-wizard-category.spec.ts` | 54 | 3.1 min | webkit, shard 3 |
| `failure-crawl-member-account.spec.ts` | 18 | 3.0 min | shard 2 |
| `failure-crawl-member-public.spec.ts` | 16 | 3.0 min | shard 13 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.8 min | shard 4 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 4 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 6 |
| `admin-audit.spec.ts` | 18 | 2.5 min | shard 7 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 13 |
| `admin-guides.spec.ts` | 24 | 2.2 min | shard 5 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 20 | 2.2 min | shard 15 |
| `admin-attributes-import.spec.ts` | 40 | 2.1 min | shard 1 |
| `admin-categories-home.spec.ts` | 10 | 2.0 min | shard 11 |
| `admin-shell.spec.ts` | 12 | 2.0 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 2 |
| `sage-tiers.spec.ts` | 52 | 1.8 min | webkit, shard 5 |
| `phone-frame.spec.ts` | 28 | 1.5 min | shard 8 |
| `press.spec.ts` | 22 | 1.2 min | shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 14 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 11 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 11 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 8 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 14 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 11 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 3 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 4 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 1 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 16 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 5 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 13 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 9 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 11 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 12 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 2 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 14 |
| `settings.spec.ts` | 16 | 0.6 min | shard 10 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 9 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 3 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 9 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 3 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 15 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 8 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 16 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 12 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 4 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 6 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 16 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 8 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 15 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 4 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 7 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 5 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 7 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.3 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 1 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 14 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 10 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 2 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 15 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 16 |
| `messages-deny.spec.ts` | 16 | 0.2 min | shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 9 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 3 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 9 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 12 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 6 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 15 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 13 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 10 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 15 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 3 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 6 |
| `offline.spec.ts` | 2 | 0.1 min | shard 12 |
| `messages-judge.spec.ts` | 6 | 0.1 min | shard 10 |
| `feed-bench-path.spec.ts` | 2 | 0.0 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 9 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 11 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 6 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 298.2 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 131.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 119.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 103.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 90.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 86.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 78.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.1 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 75.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 65.7 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 65.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read | mobile-360 | 65.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 64.9 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 62.7 s |
