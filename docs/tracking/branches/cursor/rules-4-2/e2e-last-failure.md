# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50721290575
- Commit: `d4fda1334e426716510ebc310db41dc12233049a`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-5efe83442770… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 579 s, largest 704 s (lane 7, +22 %); within the 25 % limit
- Written (UTC): 2026-12-21T03:47:54.391Z
- Passed: 3112 · Skipped: 454 · Failed: 1
- Gating failures: 1 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### failure-crawl-member-account.spec.ts › FAILURE CRAWL — the member's account pages (DEC-459 c) › FCR-30 /account as member: loads clean and says every failed read

- Source: `shard 1`
- Project: `mobile-360`

```text
Error: /account rpc my_seller_line (server): page error TypeError: Failed to fetch
/account rpc my_seller_line (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/account rpc my_seller_line (server): page error TypeError: Failed to fetch",
+   "/account rpc my_seller_line (server): the read failed and the screen said nothing (no failure notice)",
+ ]
--- further error 1 ---
Error: /account rpc my_seller_line (server): page error TypeError: Failed to fetch
/account rpc my_seller_line (server): the read failed and the screen said nothing (no failure notice)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/account rpc my_seller_line (server): page error TypeError: Failed to fetch",
+   "/account rpc my_seller_line (server): the read failed and the screen said nothing (no failure notice)",
+ ]

   at helpers/failure-crawl-tests.ts:44

  42 |         contentType: "application/json",
  43 |       });
> 44 |       expect(result.problems, result.problems.join("\n")).toEqual([]);
     |                                                           ^
```

Context:

```text
            - generic [ref=e207]: Contact
      - navigation "Help" [ref=e208]:
        - heading "Help" [level=2] [ref=e209]
        - list [ref=e210]:
          - listitem [ref=e211]:
            - generic [ref=e212]: Safety
          - listitem [ref=e213]:
            - link "Why ads are refused" [ref=e214] [cursor=pointer]:
              - /url: /why-refused
      - navigation "Legal" [ref=e215]:
        - heading "Legal" [level=2] [ref=e216]
        - list [ref=e217]:
          - listitem [ref=e218]:
            - link "Terms" [ref=e219] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e220]:
            - link "Privacy" [ref=e221] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e223]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

80 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 3, shard 16 |
| `screening-start screening job [account id] first refused transport` | 5 | shard 3, shard 6 |
| `categories badHeader` (quiet) | 4 | shard 11, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 11, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 3, shard 14 |
| `definitions wrongFile` (quiet) | 4 | shard 3, shard 14 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 6 |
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
| `screening-start screening job [account id] apply refused transport` | 1 | shard 6 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 8 · Sources: shard 3, shard 16
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-4 identity: the alias is saved, and a second seller cannot take it ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 5 · Sources: shard 3, shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · ASF-1 Overview opens from the admin menu and draws its staff caller's door answe ×1 · ASF-3 Dials draws every real-door row read only, unsealed values as Not set and  ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): ASF-3 Dials draws every real-door row read only, unsealed values as Not set and  ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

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
| smoke | 2026-12-21T03:32:26.542Z | 6.3 min |
| email | 2026-12-21T03:31:29.979Z | 0.3 min |
| webkit | 2026-12-21T03:31:45.178Z | 12.1 min |
| shard 1 | 2026-12-21T03:32:01.041Z | 9.5 min |
| shard 2 | 2026-12-21T03:32:23.513Z | 10.1 min |
| shard 3 | 2026-12-21T03:32:16.440Z | 10.2 min |
| shard 4 | 2026-12-21T03:33:55.120Z | 9.1 min |
| shard 5 | 2026-12-21T03:32:31.028Z | 10.7 min |
| shard 6 | 2026-12-21T03:31:41.225Z | 9.5 min |
| shard 7 | 2026-12-21T03:34:03.428Z | 11.7 min |
| shard 8 | 2026-12-21T03:31:36.754Z | 9.0 min |
| shard 9 | 2026-12-21T03:32:19.349Z | 9.3 min |
| shard 10 | 2026-12-21T03:32:04.379Z | 9.5 min |
| shard 11 | 2026-12-21T03:32:29.827Z | 8.4 min |
| shard 12 | 2026-12-21T03:32:17.409Z | 9.4 min |
| shard 13 | 2026-12-21T03:32:25.508Z | 10.7 min |
| shard 14 | 2026-12-21T03:31:54.035Z | 10.1 min |
| shard 15 | 2026-12-21T03:32:39.813Z | 9.2 min |
| shard 16 | 2026-12-21T03:31:06.524Z | 7.7 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` | 14 | 9.2 min | shard 3 |
| `shell.spec.ts` | 234 | 9.2 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 2 |
| `admin-attributes-library.spec.ts` | 42 | 7.8 min | shard 5 |
| `failure-crawl-admin-people.spec.ts` | 14 | 7.5 min | shard 4 |
| `auth-signout.spec.ts` | 48 | 7.0 min | webkit, shard 7 |
| `admin-translations-console.spec.ts` | 48 | 6.7 min | smoke, shard 9 |
| `admin-services.spec.ts` | 48 | 6.5 min | smoke, shard 6 |
| `admin-screening.spec.ts` | 64 | 6.3 min | webkit, shard 10 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 12 |
| `ad-page.spec.ts` | 104 | 6.2 min | webkit, shard 13 |
| `dialogs.spec.ts` | 36 | 6.0 min | webkit, shard 9 |
| `admin-listings.spec.ts` | 82 | 6.0 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.9 min | shard 14 |
| `admin-categories-console.spec.ts` | 34 | 5.9 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.4 min | shard 15 |
| `admin-attributes-links.spec.ts` | 34 | 5.3 min | shard 7 |
| `admin-locations.spec.ts` | 46 | 5.3 min | shard 11 |
| `import-security.spec.ts` | 36 | 5.3 min | shard 14 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.0 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 4.9 min | shard 7 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 8 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 13 |
| `post-wizard-where.spec.ts` | 32 | 4.4 min | shard 14 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.4 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.3 min | webkit, shard 16 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 8 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.3 min | shard 9 |
| `sage-bands.spec.ts` | 76 | 4.1 min | shard 5 |
| `legal-admin.spec.ts` | 48 | 4.1 min | shard 5 |
| `admin-translations-governance.spec.ts` | 32 | 4.0 min | smoke, shard 8 |
| `viewing-place.spec.ts` | 22 | 4.0 min | shard 6 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 12 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 4 |
| `post-wizard-pricing.spec.ts` | 52 | 3.7 min | shard 15 |
| `mfa-stepup.spec.ts` | 28 | 3.7 min | webkit, shard 16 |
| `admin-categories-lifecycle.spec.ts` | 52 | 3.7 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 3.6 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 20 | 3.6 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 2 |
| `my-listings-ad.spec.ts` | 38 | 3.5 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 13 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 2 |
| `post-wizard-resets.spec.ts` | 34 | 3.0 min | shard 6 |
| `post-wizard-category.spec.ts` | 54 | 3.0 min | webkit, shard 4 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.9 min | shard 1 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 8 |
| `admin-guides.spec.ts` | 24 | 2.9 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 1 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.4 min | webkit, shard 16 |
| `admin-attributes-import.spec.ts` | 40 | 2.4 min | shard 3 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 9 |
| `phone-frame.spec.ts` | 28 | 2.0 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.0 min | webkit, shard 3 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 16 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 2 |
| `user-guides.spec.ts` | 20 | 1.4 min | shard 5 |
| `screening-pipeline.spec.ts` | 46 | 1.4 min | smoke, shard 14 |
| `house-style.spec.ts` | 18 | 1.3 min | shard 2 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 13 |
| `press.spec.ts` | 22 | 1.2 min | shard 12 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 3 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 15 |
| `admin-screening-reject.spec.ts` | 10 | 1.0 min | shard 14 |
| `my-listings-page.spec.ts` | 24 | 1.0 min | webkit, shard 1 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 11 |
| `permissions-move.spec.ts` | 6 | 1.0 min | shard 7 |
| `legal-doors.spec.ts` | 34 | 0.9 min | smoke, shard 3 |
| `sage-shell.spec.ts` | 80 | 0.9 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 0.8 min | webkit, shard 1 |
| `settings.spec.ts` | 16 | 0.8 min | shard 2 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 15 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 16 |
| `posting-routes-catalog.spec.ts` | 18 | 0.7 min | shard 4 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 1 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.6 min | shard 5 |
| `my-listings-doors.spec.ts` | 28 | 0.6 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 9 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 10 |
| `ad-page-doors.spec.ts` | 30 | 0.5 min | shard 8 |
| `breadcrumbs.spec.ts` | 6 | 0.5 min | shard 7 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 10 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 6 |
| `post-wizard-details.spec.ts` | 8 | 0.5 min | shard 9 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 14 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.5 min | shard 7 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 8 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 6 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 12 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 11 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 13 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 4 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 10 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `rbac.spec.ts` | 6 | 0.3 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 3 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 13 |
| `messages-safety.spec.ts` | 16 | 0.3 min | shard 12 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 16 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 9 |
| `messages-deny.spec.ts` | 16 | 0.3 min | shard 12 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 4 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 1 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 13 |
| `door-refusals.spec.ts` | 14 | 0.3 min | shard 7 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 3 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 13 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 8 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 9 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 11 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 11 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 10 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 14 |
| `messages-seller-tools.spec.ts` | 12 | 0.2 min | shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 9 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 6 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 11 |
| `mail-sender.spec.ts` | 10 | 0.2 min | shard 7 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 2 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 16 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 4 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 14 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 8 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 9 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 10 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 12 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 8 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 16 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 5 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 12 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 15 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 308.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 128.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 123.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 105.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 87.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 84.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 75.8 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 72.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 72.2 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 71.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 71.6 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 63.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 63.5 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 1, fresh 7)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 8 user(s) owned by process 50721290575-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50721290575-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 50721290575-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 47 (pool 4, fresh 43)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 45 user(s) owned by process 50721290575-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50721290575-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 42 (pool 4, fresh 38)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 43 user(s) owned by process 50721290575-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 50721290575-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 50721290575-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 17 user(s) owned by process 50721290575-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 19 user(s) owned by process 50721290575-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 13 (pool 4, fresh 9)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 50721290575-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 41 (pool 4, fresh 37)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 41 user(s) owned by process 50721290575-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 24 (pool 4, fresh 20)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 21 user(s) owned by process 50721290575-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 16 (pool 4, fresh 12)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 13 user(s) owned by process 50721290575-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 60 (pool 4, fresh 56)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 83 user(s) owned by process 50721290575-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 22 (pool 4, fresh 18)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 33 user(s) owned by process 50721290575-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 81 (pool 4, fresh 77)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 77 user(s) owned by process 50721290575-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 32 (pool 4, fresh 28)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 33 user(s) owned by process 50721290575-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 34 (pool 4, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 50721290575-local-16
```

## Server errors: shard 1

No `[ssr-error]` lines in the `shard 1` log (or no log was uploaded).

## Client errors: shard 1

```text
[client-error] request failed: GET /assets/dist-CCUFQhgi.js (net::ERR_ABORTED)
[client-error] request failed: GET /assets/dialog-look-CgFrbiJ6.js (net::ERR_ABORTED)
[client-error] request failed: POST /rest/v1/rpc/my_panel_notices (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_seller_line (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_listings (net::ERR_FAILED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_FAILED)
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_panel_notices ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
[client-error] console.error: [seller-review] my_seller_line ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-BBfdtHNA.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-67Bh-O59.js:12:19) at async Promise.all (index 2) at async http://127.0.0.1:4173/assets/account-BKfD84Z8.js:89:40
[client-error] console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)
[client-error] console.error: Failed to load resource: net::ERR_FAILED ×2
[client-error] HTTP 503 POST https://127.0.0.1:31321/rest/v1/rpc/my_seller_line ({"code":"PGRST000","details":"could not translate host name \"supabase_db_ethio-ci-local\" to address: Name does not resolve\n","hint":null,"message":"Database connection error."})
[client-error] pageerror: ReaderError: TypeError: Failed to fetch at readFailed (http://127.0.0.1:4173/assets/reader-failure-BBfdtHNA.js:218:9) at readMyListings (http://127.0.0.1:4173/assets/my-listings-CNVOJ1TI.js:173:19) at async Promise.all (index 1) at async http://127.0.0.1:4173/assets/account-BKfD84Z8.js:89:40
[client-error] console.error: [seller-review] my_seller_line ReaderError: Database connection error. at readFailed (http://127.0.0.1:4173/assets/reader-failure-BBfdtHNA.js:218:9) at readSellerReview (http://127.0.0.1:4173/assets/seller-review-67Bh-O59.js:12:19) at async Promise.all (index 2)
[client-error] request failed: POST /rest/v1/rpc/my_panel_notices (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_seller_line (net::ERR_INTERNET_DISCONNECTED)
[client-error] request failed: POST /rest/v1/rpc/my_listings (net::ERR_FAILED)
[client-error] request failed: GET /rest/v1/profiles (net::ERR_FAILED)
```
