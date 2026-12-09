# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48259690530
- Commit: `48a50cf657849481c4fe8c2f4dba479c4d4bde6c`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-c3253f29aa5d… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 544 s, largest 647 s (lane 3, +19 %); within the 25 % limit
- Written (UTC): 2026-12-09T08:38:38.612Z
- Passed: 2938 · Skipped: 432 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### one-line-slots-admin.spec.ts › OLS-10 the remaining admin tables stay one line

- Source: `shard 11`
- Project: `mobile-360`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: expect.toHaveAttribute: Target page, context or browser has been closed

   at helpers/ui.ts:1379

  1377 |   await page.getByTestId("language-switcher").click();
  1378 |   await page.getByTestId(`language-option-${code}`).click();
> 1379 |   await expect(page.locator("html")).toHaveAttribute("lang", code, { timeout: 15000 });
       |                                      ^
  1380 |   await expect(
  1381 |     page.getByRole("menu"),
  1382 |     "the language menu stayed open after a pick (INC-1004)",
    at switchLanguage (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:1379:38)
    at walk (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/one-line-slots-admin.spec.ts:73:9)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/one-line-slots-admin.spec.ts:99:3
```

Context:

```text
        - navigation [ref=e1134]:
          - heading [level=2] [ref=e1135]: ሕጋዊ
          - list [ref=e1136]:
            - listitem [ref=e1137]:
              - link [ref=e1138] [cursor=pointer]:
                - /url: /terms
                - text: ውሎች
            - listitem [ref=e1139]:
              - link [ref=e1140] [cursor=pointer]:
                - /url: /privacy
                - text: ግላዊነት
      - paragraph [ref=e1142]: © 2026 ethio.com — መብቱ በሙሉ የተጠበቀ ነው።
  - menu "ቋንቋ" [ref=e1144]:
    - group [ref=e1145]:
      - menuitemradio "እንግሊዝኛ" [ref=e1146]:
        - generic [ref=e1149]: እንግሊዝኛ
      - menuitemradio "አማርኛ" [checked] [active] [ref=e1150]:
        - img [ref=e1153]
        - generic [ref=e1156]: አማርኛ
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 3 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 4, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 4, shard 12 |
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

- Count: 8 · Sources: smoke, shard 3
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 156 of 156

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-09T08:25:59.964Z | 5.8 min |
| email | 2026-12-09T08:23:07.039Z | 0.3 min |
| webkit | 2026-12-09T08:23:19.888Z | 11.7 min |
| shard 1 | 2026-12-09T08:23:21.346Z | 9.1 min |
| shard 2 | 2026-12-09T08:23:51.193Z | 10.3 min |
| shard 3 | 2026-12-09T08:23:44.572Z | 10.8 min |
| shard 4 | 2026-12-09T08:23:27.332Z | 8.5 min |
| shard 5 | 2026-12-09T08:27:41.690Z | 9.8 min |
| shard 6 | 2026-12-09T08:23:29.519Z | 9.2 min |
| shard 7 | 2026-12-09T08:25:23.866Z | 8.1 min |
| shard 8 | 2026-12-09T08:23:11.824Z | 8.6 min |
| shard 9 | 2026-12-09T08:23:25.810Z | 8.3 min |
| shard 10 | 2026-12-09T08:23:19.175Z | 7.7 min |
| shard 11 | 2026-12-09T08:23:40.263Z | 10.5 min |
| shard 12 | 2026-12-09T08:25:03.345Z | 10.6 min |
| shard 13 | 2026-12-09T08:22:57.795Z | 8.3 min |
| shard 14 | 2026-12-09T08:23:20.953Z | 8.4 min |
| shard 15 | 2026-12-09T08:23:37.467Z | 7.9 min |
| shard 16 | 2026-12-09T08:22:57.084Z | 8.8 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 9.3 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.3 min | shard 3 |
| `failure-crawl-admin-system.spec.ts` | 24 | 9.2 min | shard 2 |
| `import-security.spec.ts` | 36 | 8.4 min | shard 12 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.0 min | shard 5 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 6.6 min | webkit, shard 11 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 16 |
| `admin-translations-console.spec.ts` | 48 | 6.5 min | smoke, shard 9 |
| `admin-attributes-library.spec.ts` | 42 | 6.0 min | shard 8 |
| `admin-services.spec.ts` | 48 | 5.9 min | smoke, shard 15 |
| `dialogs.spec.ts` | 36 | 5.9 min | webkit, shard 6 |
| `admin-roles.spec.ts` | 32 | 5.8 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 5.8 min | webkit, shard 3 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.7 min | shard 6 |
| `admin-screening.spec.ts` | 64 | 5.6 min | webkit, shard 16 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 13 |
| `feed-screens.spec.ts` | 42 | 5.3 min | webkit, shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 11 |
| `admin-categories-console.spec.ts` | 34 | 5.1 min | shard 15 |
| `post-wizard-place.spec.ts` | 40 | 5.0 min | shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 4.6 min | shard 7 |
| `ad-page.spec.ts` | 104 | 4.4 min | webkit, shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.3 min | shard 5 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 7 |
| `admin-translations-governance.spec.ts` | 32 | 4.0 min | smoke, shard 3 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 6 |
| `failure-crawl-public.spec.ts` | 30 | 4.0 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.9 min | shard 12 |
| `legal-admin.spec.ts` | 48 | 3.9 min | shard 12 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 8 |
| `admin-users.spec.ts` | 28 | 3.9 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.7 min | shard 4 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.6 min | shard 11 |
| `one-line-slots-admin.spec.ts` | 10 | 3.4 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.1 min | webkit, shard 1 |
| `posting-routes.spec.ts` | 80 | 3.1 min | shard 5 |
| `post-wizard-pricing.spec.ts` | 52 | 3.1 min | shard 13 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 2 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 9 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.8 min | shard 10 |
| `sage-bands.spec.ts` | 76 | 2.7 min | shard 14 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 16 |
| `sage-ad-page.spec.ts` | 34 | 2.5 min | webkit, shard 5 |
| `post-wizard-resets.spec.ts` | 34 | 2.5 min | shard 16 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 1 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.0 min | shard 9 |
| `legal-certify.spec.ts` | 50 | 1.9 min | shard 14 |
| `admin-guides.spec.ts` | 14 | 1.9 min | shard 2 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 7 |
| `screening-pipeline.spec.ts` | 54 | 1.7 min | smoke, shard 12 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 8 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 15 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 9 |
| `admin-attributes-import.spec.ts` | 40 | 1.5 min | shard 4 |
| `phone-frame.spec.ts` | 18 | 1.4 min | shard 3 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 10 |
| `press.spec.ts` | 22 | 1.2 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 3 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 6 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 12 |
| `staff-gate.spec.ts` | 6 | 1.1 min | shard 6 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 6 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 12 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 4 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 11 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 5 |
| `user-guides.spec.ts` | 18 | 0.9 min | shard 13 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 4 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 6 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 3 |
| `my-listings-levels.spec.ts` | 28 | 0.6 min | shard 14 |
| `settings.spec.ts` | 16 | 0.6 min | shard 1 |
| `screening-judge.spec.ts` | 20 | 0.6 min | shard 16 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 8 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 5 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 8 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 7 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 5 |
| `post-wizard-finder.spec.ts` | 8 | 0.4 min | shard 2 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 13 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 1 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 13 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 12 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 16 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 4 |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 10 |
| `shell-bands.spec.ts` | 16 | 0.3 min | smoke, shard 2 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 7 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 3 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 14 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 1 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `overlays.spec.ts` | 8 | 0.2 min | shard 3 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 16 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 4 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 8 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 14 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 9 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 15 |
| `feed-route.spec.ts` | 22 | 0.1 min | shard 4 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 1 |
| `post-wizard-recent.spec.ts` | 2 | 0.1 min | shard 2 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 15 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 5 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 9 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 10 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 14 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 14 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 10 |
| `offline.spec.ts` | 2 | 0.1 min | shard 7 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 12 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 6 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 11 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 294.3 s |
| `one-line-slots-admin.spec.ts` › OLS-10 the remaining admin tables stay one line | mobile-360 | 129.6 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.3 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 126.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 91.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 90.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 78.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 77.4 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 74.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 68.3 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 67.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 66.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 64.4 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 1, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 48259690530-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48259690530-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 48259690530-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 35 (pool 4, fresh 31)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 48259690530-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48259690530-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 48259690530-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48259690530-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 48259690530-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 48259690530-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 48259690530-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 48259690530-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 3, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 48259690530-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 25 user(s) owned by process 48259690530-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48259690530-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 89 (pool 4, fresh 85)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 87 user(s) owned by process 48259690530-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 48259690530-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 33 user(s) owned by process 48259690530-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 4, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 48259690530-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 9 user(s) owned by process 48259690530-local-16
```

## Server errors: shard 11

No `[ssr-error]` lines in the `shard 11` log (or no log was uploaded).

## Client errors: shard 11

```text
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /rest/v1/profiles (net::ERR_FAILED)
[client-error] request failed: POST /rest/v1/rpc/get_active_impersonation (net::ERR_ABORTED) ×2
[client-error] request failed: GET /auth/v1/user (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-B-KnAAEK.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-V99kkCWP.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-B-KnAAEK.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-b8_V06Lc.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-C9BrBQpc.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-B-KnAAEK.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/sw-register-V99kkCWP.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-parts-look-D9gzS97o.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/install-offer-DrNHj-7k.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/overlays-impl-b8_V06Lc.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/visible-area-BkviFi5P.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/app-version-B-KnAAEK.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dist-C9BrBQpc.js (net::ERR_ABORTED)
```
