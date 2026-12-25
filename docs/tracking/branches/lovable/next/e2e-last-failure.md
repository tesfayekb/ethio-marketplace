# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 51844284165 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51844284165
- Commit: `5d16046e3a7f4fe014d6f6325139c571e75370c4`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-9499161f18f4… (0 read)
- Repeat: 31 of 121 tests repeated — specs directly changed 1/1, importers of a changed helper 2/12; budget 1119 s
- Measured lane spread (DEC-375 b): mean 603 s, largest 780 s (lane 2, +29 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-25T21:03:15.298Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 0
- Errors outside any test (INC-589): none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] first refused transport` | 7 | shard 7, shard 9, shard 13 |
| `screening-start screening job [account id] rules refused transport` | 7 | shard 3, shard 13 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 14 |
| `screening-start screening job [account id] second refused transport` | 3 | shard 7 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 7 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] first refused transport

- Count: 7 · Sources: shard 7, shard 9, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×2 · MLA-16 a closed ad's Edit offers Photos coming soon; the tick saves and clears t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGA-19 extra-language draft round trip and unknownFact publish refusal ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] rules refused transport

- Count: 7 · Sources: shard 3, shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2 · FTE-E1 the footer's five gaps (edge, three between, edge) are equal ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 3 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×2 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 7
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · PW-171 two chips, most used first; a tap selects that leaf; drafts only draw non ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 198 of 198

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-25T20:41:15.668Z | 6.0 min |
| email | 2026-12-25T20:50:46.717Z | 0.3 min |
| webkit | 2026-12-25T20:38:28.052Z | 11.4 min |
| shard 1 | 2026-12-25T20:39:04.669Z | 9.3 min |
| shard 2 | 2026-12-25T20:39:30.953Z | 13.0 min |
| shard 3 | 2026-12-25T20:38:57.208Z | 9.0 min |
| shard 4 | 2026-12-25T20:39:00.415Z | 10.8 min |
| shard 5 | 2026-12-25T20:39:29.770Z | 11.7 min |
| shard 6 | 2026-12-25T20:40:17.609Z | 8.3 min |
| shard 7 | 2026-12-25T20:41:21.549Z | 8.8 min |
| shard 8 | 2026-12-25T20:39:06.599Z | 10.4 min |
| shard 9 | 2026-12-25T20:38:57.982Z | 9.4 min |
| shard 10 | 2026-12-25T20:39:06.028Z | 10.5 min |
| shard 11 | 2026-12-25T20:39:51.160Z | 8.7 min |
| shard 12 | 2026-12-25T20:39:40.563Z | 12.6 min |
| shard 13 | 2026-12-25T20:38:48.203Z | 9.9 min |
| shard 14 | 2026-12-25T20:38:57.869Z | 9.2 min |
| shard 15 | 2026-12-25T20:39:17.493Z | 10.1 min |
| shard 16 | 2026-12-25T20:38:44.648Z | 8.9 min |
| repeat | 2026-12-25T20:42:48.235Z | 19.6 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 144 | 21.7 min | smoke, shard 10, repeat |
| `shell.spec.ts` | 234 | 11.0 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 28 | 9.4 min | shard 3, repeat |
| `failure-crawl-member-listings.spec.ts` | 18 | 8.9 min | shard 4 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.7 min | shard 1 |
| `admin-attributes-library.spec.ts` | 42 | 7.7 min | shard 5 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.6 min | smoke, shard 7 |
| `admin-shell.spec.ts` | 36 | 6.3 min | shard 13, repeat |
| `auth-signout.spec.ts` | 48 | 6.2 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.2 min | shard 12 |
| `admin-screening.spec.ts` | 64 | 6.2 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 2 |
| `admin-roles.spec.ts` | 32 | 6.0 min | shard 6 |
| `import-security.spec.ts` | 36 | 5.9 min | shard 14 |
| `ad-page.spec.ts` | 104 | 5.8 min | webkit, shard 8 |
| `admin-locations.spec.ts` | 46 | 5.7 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 5.5 min | shard 12 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.4 min | shard 5 |
| `admin-categories-console.spec.ts` | 34 | 5.2 min | shard 15 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.2 min | shard 11 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 5.1 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 13 |
| `photo-pipeline.spec.ts` | 74 | 4.9 min | webkit, shard 14 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.8 min | shard 2 |
| `failure-crawl-public.spec.ts` | 34 | 4.7 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 4.3 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.3 min | shard 4 |
| `admin-attributes-editor.spec.ts` | 36 | 4.1 min | shard 10 |
| `admin-translations-governance.spec.ts` | 36 | 4.1 min | smoke, shard 11 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.9 min | shard 12 |
| `admin-monetisation.spec.ts` | 34 | 3.9 min | smoke, shard 4 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 3 |
| `choice-lists.spec.ts` | 96 | 3.9 min | shard 8 |
| `one-line-slots-admin.spec.ts` | 22 | 3.7 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.7 min | shard 9 |
| `post-wizard-category.spec.ts` | 54 | 3.7 min | webkit, shard 14 |
| `admin-guides.spec.ts` | 26 | 3.6 min | shard 12 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 1 |
| `failure-crawl-member-public.spec.ts` | 18 | 3.3 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 3.3 min | shard 13 |
| `post-wizard-pricing.spec.ts` | 52 | 3.3 min | shard 6 |
| `sage-bands.spec.ts` | 76 | 3.0 min | shard 11 |
| `failure-crawl-member-account.spec.ts` | 22 | 2.9 min | shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 16 |
| `legal-admin.spec.ts` | 48 | 2.8 min | shard 7 |
| `admin-countries.spec.ts` | 20 | 2.7 min | smoke, shard 15 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 1 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 8 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 10 |
| `admin-translations-data.spec.ts` | 10 | 2.3 min | shard 9 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 5 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 3 |
| `legal-certify.spec.ts` | 50 | 2.1 min | shard 7 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.7 min | shard 5 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 7 |
| `phone-frame.spec.ts` | 30 | 1.6 min | shard 10 |
| `press.spec.ts` | 22 | 1.4 min | shard 14 |
| `user-guides.spec.ts` | 20 | 1.2 min | shard 13 |
| `screening-pipeline.spec.ts` | 46 | 1.2 min | smoke, shard 4 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 2 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 8 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 12 |
| `house-style.spec.ts` | 18 | 1.1 min | shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 6 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 6 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 16 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 13 |
| `posting-routes-catalog.spec.ts` | 18 | 0.8 min | shard 15 |
| `settings.spec.ts` | 16 | 0.7 min | shard 16 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 11 |
| `my-listings-doors.spec.ts` | 36 | 0.7 min | shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 3 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 14 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 11 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 5 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.6 min | shard 2 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 11 |
| `find.spec.ts` | 24 | 0.6 min | shard 5 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 4 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 16 |
| `messages-deny.spec.ts` | 26 | 0.5 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 8 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 8 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 5 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 11 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 4 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 13 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 2 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 9 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 10 |
| `screening-readings.spec.ts` | 14 | 0.4 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 3 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 13 |
| `staff-inbox.spec.ts` | 10 | 0.3 min | shard 5 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 12 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 1 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 9 |
| `messages-seller-tools.spec.ts` | 24 | 0.3 min | shard 14 |
| `messages-safety.spec.ts` | 20 | 0.3 min | shard 6 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 3 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 1 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `rbac.spec.ts` | 6 | 0.3 min | shard 11 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 4 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 2 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 16 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 10 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 6 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 7 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `shops.spec.ts` | 6 | 0.2 min | shard 8 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 7 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 3 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 14 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 10 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 7 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 12 |
| `admin-ai-providers.spec.ts` | 10 | 0.1 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 3 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 15 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 2 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 16 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 2 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 7 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 4 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 4 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 1 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 6 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 15 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 299.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 129.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 115.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 104.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 88.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 74.7 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 71.8 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-85 /admin/safety/policy as staff: loads clean and says every failed read | mobile-360 | 67.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 67.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 66.7 s |
| `failure-crawl-admin-system-controls.spec.ts` › FCR-84 /admin/safety/dials as staff: loads clean and says every failed read | mobile-360 | 66.5 s |
