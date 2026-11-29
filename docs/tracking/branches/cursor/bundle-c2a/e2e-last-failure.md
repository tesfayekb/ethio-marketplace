# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/46258356137
- Commit: `fc22012e70e02993021befbcca061b05167f91aa`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-a47b00056f91… (1 read: 46258317966 not green)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 503 s, largest 638 s (lane 1, +27 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-11-29T11:57:55.209Z
- Passed: 2711 · Skipped: 404 · Failed: 2
- Gating failures: 2 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: smoke
- Errors outside any test (INC-589): none

## Gating failures

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-34 seller_feed_page: the seller's live ads by his alias in the feed's order, paged; a draft and an ad sold more than 30 days ago never; an unknown, malformed or deactivated seller is unknownSeller; no id travels

- Source: `shard 12`
- Project: `mobile-360`

```text
Error: expect(received).toContain(expected) // indexOf

Expected substring: "seller_feed_page: unknownSeller"
Received string:    "unknownSeller"
--- further error 1 ---
Error: expect(received).toContain(expected) // indexOf

Expected substring: "seller_feed_page: unknownSeller"
Received string:    "unknownSeller"

  1100 |       p_size: 20,
  1101 |     });
> 1102 |     expect(nobody.error).toContain("seller_feed_page: unknownSeller");
       |                          ^
  1103 |     const malformed = await anonymous.rpc("seller_feed_page", {
  1104 |       p_seller_key: "not a key!",
  1105 |       p_after: null,
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:1102:26
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-34-seller_feed_page-the-seller-s-live-ads-by-his-alias-in-the-feed-s-order-paged-a-draft-and-an-ad-sold-more-than-30-days-ago-never-an-unknown-malformed-or-deactivated-seller-is-unknownSeller-no-id-travels-mobile-360` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-ca1b8-unknownSeller-no-id-travels-mobile-360`; this run carried 0 context file(s); of the same spec: none

### ad-page-doors.spec.ts › AD PAGE DOORS — M1 (bundle 19 turn 4) › AP-34 seller_feed_page: the seller's live ads by his alias in the feed's order, paged; a draft and an ad sold more than 30 days ago never; an unknown, malformed or deactivated seller is unknownSeller; no id travels

- Source: `shard 12`
- Project: `desktop-1280`

```text
Error: expect(received).toContain(expected) // indexOf

Expected substring: "seller_feed_page: unknownSeller"
Received string:    "unknownSeller"
--- further error 1 ---
Error: expect(received).toContain(expected) // indexOf

Expected substring: "seller_feed_page: unknownSeller"
Received string:    "unknownSeller"

  1100 |       p_size: 20,
  1101 |     });
> 1102 |     expect(nobody.error).toContain("seller_feed_page: unknownSeller");
       |                          ^
  1103 |     const malformed = await anonymous.rpc("seller_feed_page", {
  1104 |       p_seller_key: "not a key!",
  1105 |       p_after: null,
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/ad-page-doors.spec.ts:1102:26
```

Context: context file not found for `ad-page-doors-AD-PAGE-DOORS-M1-bundle-19-turn-4-AP-34-seller_feed_page-the-seller-s-live-ads-by-his-alias-in-the-feed-s-order-paged-a-draft-and-an-ad-sold-more-than-30-days-ago-never-an-unknown-malformed-or-deactivated-seller-is-unknownSeller-no-id-travels-desktop-1280` — Playwright's name `ad-page-doors-AD-PAGE-DOOR-ca1b8-unknownSeller-no-id-travels-desktop-1280`; this run carried 0 context file(s); of the same spec: none

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (18 of 19 results files read, 18 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: smoke

`smoke`: log unavailable.

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 6, shard 15 |
| `categories wrongFile` (quiet) | 4 | shard 6, shard 15 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 15 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 15 |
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

Logs read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: smoke

`smoke`: log unavailable.

## Timing (DEC-087, non-gating)

Results read: email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: smoke

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| email | 2026-11-29T11:45:11.029Z | 0.4 min |
| webkit | 2026-11-29T11:44:04.326Z | 10.2 min |
| shard 1 | 2026-11-29T11:44:45.685Z | 10.6 min |
| shard 2 | 2026-11-29T11:43:54.456Z | 9.6 min |
| shard 3 | 2026-11-29T11:45:07.685Z | 8.0 min |
| shard 4 | 2026-11-29T11:45:56.367Z | 7.3 min |
| shard 5 | 2026-11-29T11:44:28.201Z | 7.5 min |
| shard 6 | 2026-11-29T11:43:55.735Z | 7.2 min |
| shard 7 | 2026-11-29T11:43:52.670Z | 6.9 min |
| shard 8 | 2026-11-29T11:44:27.900Z | 7.9 min |
| shard 9 | 2026-11-29T11:46:58.035Z | 10.1 min |
| shard 10 | 2026-11-29T11:44:53.614Z | 8.9 min |
| shard 11 | 2026-11-29T11:44:59.532Z | 8.6 min |
| shard 12 | 2026-11-29T11:44:15.538Z | 8.0 min |
| shard 13 | 2026-11-29T11:43:53.019Z | 8.4 min |
| shard 14 | 2026-11-29T11:46:09.439Z | 7.1 min |
| shard 15 | 2026-11-29T11:44:51.256Z | 10.2 min |
| shard 16 | 2026-11-29T11:44:25.299Z | 7.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.9 min | shard 1 |
| `failure-crawl-admin-content.spec.ts` | 22 | 9.5 min | shard 2 |
| `import-security.spec.ts` | 36 | 7.9 min | shard 15 |
| `admin-translations-console.spec.ts` | 46 | 7.8 min | shard 9 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.4 min | shard 3 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 7.2 min | shard 5 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.0 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 10 |
| `admin-screening.spec.ts` | 64 | 6.5 min | webkit, shard 11 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 6 |
| `admin-listings.spec.ts` | 82 | 5.9 min | webkit, shard 12 |
| `ad-page.spec.ts` | 104 | 5.7 min | webkit, shard 1 |
| `admin-roles.spec.ts` | 30 | 5.6 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 5.5 min | shard 13 |
| `post-wizard-specs.spec.ts` | 82 | 5.3 min | shard 8 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 16 |
| `post-wizard-place.spec.ts` | 40 | 5.2 min | shard 15 |
| `post-wizard-where.spec.ts` | 32 | 5.2 min | shard 11 |
| `dialogs.spec.ts` | 36 | 5.2 min | webkit, shard 13 |
| `post-wizard-bundle2.spec.ts` | 70 | 4.8 min | shard 13 |
| `admin-users.spec.ts` | 28 | 4.7 min | shard 10 |
| `admin-categories-console.spec.ts` | 34 | 4.6 min | shard 16 |
| `post-wizard-category.spec.ts` | 54 | 4.3 min | webkit, shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 14 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 12 |
| `choice-lists.spec.ts` | 96 | 4.1 min | shard 9 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 8 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.6 min | shard 6 |
| `mfa-stepup.spec.ts` | 28 | 3.6 min | webkit, shard 14 |
| `admin-monetisation.spec.ts` | 30 | 3.4 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 3.3 min | shard 5 |
| `my-listings-ad.spec.ts` | 38 | 3.2 min | shard 3 |
| `failure-crawl-public.spec.ts` | 26 | 3.1 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 4 |
| `legal-admin.spec.ts` | 48 | 2.9 min | shard 12 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 16 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 14 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 8 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 10 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 2 |
| `posting-routes.spec.ts` | 80 | 2.3 min | shard 7 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 7 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.1 min | shard 8 |
| `admin-countries.spec.ts` | 18 | 2.0 min | shard 6 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 11 |
| `admin-translations-governance.spec.ts` | 10 | 2.0 min | shard 3 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.0 min | shard 12 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 4 |
| `legal-certify.spec.ts` | 48 | 1.8 min | shard 5 |
| `admin-attributes-import.spec.ts` | 40 | 1.7 min | shard 14 |
| `admin-shell.spec.ts` | 12 | 1.5 min | shard 13 |
| `admin-guides.spec.ts` | 14 | 1.4 min | shard 7 |
| `phone-frame.spec.ts` | 18 | 1.4 min | shard 15 |
| `press.spec.ts` | 22 | 1.4 min | shard 10 |
| `admin-categories-images.spec.ts` | 4 | 1.2 min | webkit, shard 11 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 16 |
| `one-line-slots-admin.spec.ts` | 10 | 1.1 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 4 |
| `name-check-queue.spec.ts` | 6 | 1.1 min | shard 9 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 1 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 1 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 14 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 3 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.8 min | shard 9 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 5 |
| `settings.spec.ts` | 16 | 0.8 min | shard 10 |
| `sage-shell.spec.ts` | 80 | 0.7 min | shard 6 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 8 |
| `house-style.spec.ts` | 18 | 0.6 min | shard 4 |
| `legal-doors.spec.ts` | 32 | 0.6 min | shard 2 |
| `admin-services.spec.ts` | 12 | 0.6 min | shard 7 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 15 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 1 |
| `breadcrumbs.spec.ts` | 6 | 0.6 min | shard 15 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 16 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 9 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 12 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 7 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 13 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 4 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.4 min | email |
| `primitives-law.spec.ts` | 24 | 0.3 min | shard 5 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 14 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 13 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 8 |
| `shell-bands.spec.ts` | 14 | 0.3 min | shard 2 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 15 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 10 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 7 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 11 |
| `submenu.spec.ts` | 10 | 0.2 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 1 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 9 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 12 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 5 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 6 |
| `feed-route.spec.ts` | 22 | 0.1 min | shard 5 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 14 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 3 |
| `menu-rows.spec.ts` | 2 | 0.1 min | shard 4 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 1 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 2 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 4 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 6 | 0.1 min | shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 13 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 7 |
| `i18n-bundle.spec.ts` | 2 | 0.1 min | shard 11 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 8 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 14 |
| `submenu-look.spec.ts` | 2 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 16 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 4 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 283.5 s |
| `failure-crawl-admin-content.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 109.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 102.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 78.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 69.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 67.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 66.9 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 66.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 60.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 58.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 57.3 s |
| `import-security.spec.ts` › @private-identity IG-3 categories: a changed file cannot be committed and previews are rate limited | mobile-360 | 55.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-55 /admin/locations as staff: loads clean and says every failed read | mobile-360 | 52.8 s |

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46258356137-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 46258356137-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46258356137-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46258356137-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46258356137-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 2, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46258356137-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 46258356137-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46258356137-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 19 (pool 4, fresh 15)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 46258356137-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46258356137-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 3, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 46258356137-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 11 (pool 3, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46258356137-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 46258356137-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 15 (pool 4, fresh 11)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 46258356137-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 46258356137-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 34 (pool 4, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 46258356137-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 27 (pool 4, fresh 23)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 46258356137-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 46258356137-local-16
```

## Server errors: smoke

No `[ssr-error]` lines in the `smoke` log (or no log was uploaded).

## Client errors: smoke

No `[client-error]` lines in the `smoke` log (or no log was uploaded).

## Server errors: shard 12

No `[ssr-error]` lines in the `shard 12` log (or no log was uploaded).

## Client errors: shard 12

No `[client-error]` lines in the `shard 12` log (or no log was uploaded).

## smoke: no results file

smoke: no results file — the process failed outside test results (setup/teardown/preflight).

- Failed step: `acceptance-doors-guard` (outcome failure) — Acceptance-doors guard FAIL: admin_set_pause(text,boolean): missing acceptance check and allowance

```text
Step acceptance-doors-guard: outcome failure
  Acceptance-doors guard FAIL: admin_set_pause(text,boolean): missing acceptance check and allowance
```

```text
(no log tail was uploaded for this source)
```
