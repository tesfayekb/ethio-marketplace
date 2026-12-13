# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 49175421478 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/49175421478
- Commit: `7f118066003ad598a92e86f61d0c32fc1840c454`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-5a031b7d187b… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 541 s, largest 710 s (lane 8, +31 %); finding: over the 25 % limit — the lanes' measured times no longer match the plan's weights
- Written (UTC): 2026-12-13T23:21:30.561Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 8` · auth-caller-gates.spec.ts › CG-1 a deactivated account is refused at the doors that had no gate — Test timeout of 180000ms exceeded.
- FLAKY (passed on retry) · `mobile-360` · source `shard 13` · settings.spec.ts › ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 — Test timeout of 90000ms exceeded.

## Flaky bodies (DEC-078)

### auth-caller-gates.spec.ts › CG-1 a deactivated account is refused at the doors that had no gate

- Source: `shard 8`
- Project: `desktop-1280`

```text
Test timeout of 180000ms exceeded.
--- further error 1 ---
Test timeout of 180000ms exceeded while running "afterEach" hook.

  24 | }
  25 |
> 26 | test.afterEach(async ({ page }) => {
     |      ^
  27 |   await stopPageBeforePurge(page);
  28 |   const admin = adminClient();
  29 |   for (const id of [...freshIds, ...consumerIds]) {
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/auth-caller-gates.spec.ts:26:6
--- further error 2 ---
Error: page.goto: Test ended.

   at helpers/posting.ts:2489

  2487 |     await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => undefined);
  2488 |   }
> 2489 |   await page.goto("about:blank");
       |              ^
  2490 | }
  2491 |
  2492 | /**
    at stopPageBeforePurge (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/posting.ts:2489:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/auth-caller-gates.spec.ts:27:3
--- further error 3 ---
Error: [e2e:browser-client] the page's database client never arrived: the app hands it over after mount (DEC-261) and none was there within 15000 ms (page.waitForFunction: Target page, context or browser has been closed)

   at helpers/browser-client.ts:89

  87 |     await page.waitForFunction(() => Boolean(window.__ethioSupabase), undefined, { timeout });
  88 |   } catch (error) {
> 89 |     throw new Error(clientNeverArrived(timeout, error));
     |           ^
  90 |   }
  91 | }
  92 |
    at awaitBrowserClient (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/browser-client.ts:89:11)
    at inBrowserClient (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/browser-client.ts:112:3)
    at expectAal2 (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:1375:13)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/auth-caller-gates.spec.ts:148:5
```

Context: context file not found for `auth-caller-gates-CG-1-a-deactivated-account-is-refused-at-the-doors-that-had-no-gate-desktop-1280` — Playwright's name `auth-caller-gates-CG-1-a-d-2ee30--the-doors-that-had-no-gate-desktop-1280`; this run carried 1 context file(s); of the same spec: none

### settings.spec.ts › ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10

- Source: `shard 13`
- Project: `mobile-360`

```text
Test timeout of 90000ms exceeded.
--- further error 1 ---
Error: locator.fill: Test timeout of 90000ms exceeded.
Call log:
  - waiting for locator('#new-email')


  259 |     action: "an e-mail change",
  260 |     act: async (page: Page) => {
> 261 |       await page.locator("#new-email").fill(mintEmail(5));
      |                                        ^
  262 |       await page.getByRole("button", { name: en["settings.changeEmail"] }).click();
  263 |     },
  264 |   },
    at act (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/settings.spec.ts:261:40)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/settings.spec.ts:286:11
```

Context:

```text
              - generic [ref=e261]: Contact
        - navigation "Help" [ref=e262]:
          - heading "Help" [level=2] [ref=e263]
          - list [ref=e264]:
            - listitem [ref=e265]:
              - generic [ref=e266]: Safety
            - listitem [ref=e267]:
              - link "Why ads are refused" [ref=e268] [cursor=pointer]:
                - /url: /why-refused
        - navigation "Legal" [ref=e269]:
          - heading "Legal" [level=2] [ref=e270]
          - list [ref=e271]:
            - listitem [ref=e272]:
              - link "Terms" [ref=e273] [cursor=pointer]:
                - /url: /terms
            - listitem [ref=e274]:
              - link "Privacy" [ref=e275] [cursor=pointer]:
                - /url: /privacy
      - paragraph [ref=e277]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

83 line(s), 31 message(s): 4 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 10 | shard 6, shard 11 |
| `screening-start screening job [account id] second refused transport` | 5 | shard 1, shard 8 |
| `categories badHeader` (quiet) | 4 | shard 13, shard 14 |
| `categories wrongFile` (quiet) | 4 | shard 13, shard 14 |
| `definitions badHeader` (quiet) | 4 | shard 14, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 14, shard 16 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 1, shard 8, shard 11 |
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
| `screening-start screening job [account id] apply refused transport` | 2 | shard 8 |
| `strings badHeader` (quiet) | 2 | shard 14 |
| `strings emptyFile` (quiet) | 2 | shard 14 |
| `strings nulByte` (quiet) | 2 | shard 14 |
| `strings tooManyRows` (quiet) | 2 | shard 14 |
| `strings unknownColumn` (quiet) | 2 | shard 14 |
| `strings wrongFile` (quiet) | 2 | shard 14 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 10 · Sources: shard 6, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-44 a business with its name and no first or last name publishes (INC-423) ×2 · AT-17 an inherited row names its origin and clears the child's card flag ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 5 · Sources: shard 1, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×2 · FCR-75 /admin/legal/$versionId as staff: loads clean and says every failed read ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 1, shard 8, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · MLA-15 Edit, complete: a second city and a channel apply at once from the Place  ×1 · PW-188 a list that hangs under another answer offers its shared Other last under ×1 · PW-75 the required mark is uniform across steps (D72) ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] apply refused transport

- Count: 2 · Sources: shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 164 of 164

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-13T22:59:56.824Z | 7.2 min |
| email | 2026-12-13T22:59:17.728Z | 0.3 min |
| webkit | 2026-12-13T22:58:56.083Z | 10.5 min |
| shard 1 | 2026-12-13T22:59:19.339Z | 10.8 min |
| shard 2 | 2026-12-13T22:59:15.754Z | 8.4 min |
| shard 3 | 2026-12-13T22:59:06.678Z | 8.2 min |
| shard 4 | 2026-12-13T23:00:27.674Z | 7.0 min |
| shard 5 | 2026-12-13T22:59:42.660Z | 10.4 min |
| shard 6 | 2026-12-13T23:01:02.150Z | 7.8 min |
| shard 7 | 2026-12-13T23:11:24.745Z | 9.4 min |
| shard 8 | 2026-12-13T23:00:57.386Z | 11.8 min |
| shard 9 | 2026-12-13T22:58:58.477Z | 9.4 min |
| shard 10 | 2026-12-13T22:59:47.818Z | 9.0 min |
| shard 11 | 2026-12-13T22:59:19.922Z | 8.9 min |
| shard 12 | 2026-12-13T22:59:26.998Z | 7.7 min |
| shard 13 | 2026-12-13T22:59:26.497Z | 8.6 min |
| shard 14 | 2026-12-13T22:59:24.817Z | 9.7 min |
| shard 15 | 2026-12-13T22:58:58.038Z | 8.5 min |
| shard 16 | 2026-12-13T22:59:03.029Z | 8.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 10.1 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.2 min | shard 5 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.1 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 10 | 7.8 min | shard 3 |
| `admin-attributes-library.spec.ts` | 42 | 6.4 min | shard 6 |
| `auth-caller-gates.spec.ts` | 8 | 6.4 min | shard 8 |
| `admin-roles.spec.ts` | 32 | 6.3 min | shard 7 |
| `admin-listings.spec.ts` | 82 | 6.1 min | webkit, shard 9 |
| `auth-signout.spec.ts` | 48 | 6.0 min | webkit, shard 4 |
| `admin-locations.spec.ts` | 46 | 5.9 min | shard 10 |
| `admin-translations-console.spec.ts` | 48 | 5.8 min | smoke, shard 8 |
| `admin-services.spec.ts` | 48 | 5.7 min | smoke, shard 15 |
| `admin-screening.spec.ts` | 64 | 5.7 min | webkit, shard 16 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.6 min | shard 14 |
| `dialogs.spec.ts` | 36 | 5.4 min | webkit, shard 11 |
| `import-security.spec.ts` | 36 | 5.1 min | shard 14 |
| `admin-attributes-links.spec.ts` | 34 | 5.1 min | shard 7 |
| `admin-categories-console.spec.ts` | 34 | 4.9 min | shard 11 |
| `feed-screens.spec.ts` | 42 | 4.9 min | webkit, shard 16 |
| `post-wizard-specs.spec.ts` | 82 | 4.9 min | shard 11 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 13 |
| `post-wizard-place.spec.ts` | 40 | 4.8 min | shard 12 |
| `admin-translations-governance.spec.ts` | 32 | 4.6 min | smoke, shard 10 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.6 min | shard 13 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.3 min | shard 10 |
| `failure-crawl-admin-system-site.spec.ts` | 10 | 4.3 min | shard 9 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.2 min | shard 8 |
| `photo-pipeline.spec.ts` | 74 | 4.2 min | webkit, shard 2 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 5 |
| `admin-users.spec.ts` | 28 | 4.1 min | shard 15 |
| `admin-attributes-editor.spec.ts` | 36 | 4.0 min | shard 14 |
| `failure-crawl-public.spec.ts` | 30 | 3.8 min | shard 3 |
| `post-wizard-where.spec.ts` | 32 | 3.6 min | shard 12 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 1 |
| `admin-monetisation.spec.ts` | 34 | 3.5 min | smoke, shard 13 |
| `post-wizard-category.spec.ts` | 54 | 3.4 min | webkit, shard 7 |
| `sage-bands.spec.ts` | 76 | 3.4 min | shard 5 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.4 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 6 |
| `failure-crawl-admin-system-controls.spec.ts` | 8 | 3.2 min | shard 15 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 12 |
| `post-wizard-pricing.spec.ts` | 52 | 3.0 min | shard 8 |
| `admin-attributes-safety.spec.ts` | 18 | 3.0 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 16 | 2.9 min | shard 16 |
| `choice-lists.spec.ts` | 96 | 2.9 min | shard 4 |
| `posting-routes.spec.ts` | 80 | 2.7 min | shard 11 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 9 |
| `admin-guides.spec.ts` | 24 | 2.5 min | shard 13 |
| `failure-crawl-member-account.spec.ts` | 18 | 2.4 min | shard 6 |
| `post-wizard-resets.spec.ts` | 34 | 2.4 min | shard 3 |
| `settings.spec.ts` | 16 | 2.3 min | shard 13 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 2 |
| `one-line-slots-admin.spec.ts` | 18 | 2.1 min | shard 4 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 1 |
| `sage-ad-page.spec.ts` | 34 | 2.1 min | webkit, shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 14 |
| `legal-certify.spec.ts` | 50 | 1.8 min | shard 8 |
| `admin-attributes-import.spec.ts` | 40 | 1.8 min | shard 16 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 1 |
| `sage-tiers.spec.ts` | 52 | 1.5 min | webkit, shard 6 |
| `phone-frame.spec.ts` | 28 | 1.3 min | shard 12 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 7 |
| `screening-pipeline.spec.ts` | 46 | 1.1 min | smoke, shard 1 |
| `my-listings-page.spec.ts` | 24 | 1.1 min | webkit, shard 14 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 3 |
| `sage-shell.spec.ts` | 80 | 1.1 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 5 |
| `press.spec.ts` | 22 | 1.0 min | shard 12 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 4 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 7 |
| `house-style.spec.ts` | 18 | 0.9 min | shard 15 |
| `sage-cards.spec.ts` | 40 | 0.9 min | webkit, shard 13 |
| `user-guides.spec.ts` | 20 | 0.9 min | shard 8 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 9 |
| `admin-listings-detail.spec.ts` | 4 | 0.9 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 10 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 6 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 11 |
| `my-listings-screening.spec.ts` | 14 | 0.7 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 11 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 5 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 4 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 12 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 2 |
| `layout.spec.ts` | 18 | 0.5 min | webkit, shard 15 |
| `legal-pages.spec.ts` | 14 | 0.5 min | shard 10 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 3 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 15 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 12 |
| `primitives-law.spec.ts` | 24 | 0.5 min | shard 14 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 2 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 10 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 16 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 6 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 11 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 3 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 16 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 8 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 7 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 6 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 15 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 1 |
| `screening-readings.spec.ts` | 14 | 0.3 min | shard 9 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 14 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 11 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 13 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 12 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 6 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 12 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 3 |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 9 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 8 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 2 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 13 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 1 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 16 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 14 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 4 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 13 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 10 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 3 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 10 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 14 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 4 |
| `offline.spec.ts` | 2 | 0.1 min | shard 5 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 16 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 1 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 11 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 15 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 13 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `auth-caller-gates.spec.ts` › CG-1 a deactivated account is refused at the doors that had no gate | desktop-1280 | 369.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 292.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 125.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 118.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 95.6 s |
| `settings.spec.ts` › ACS-E5b: an e-mail change on a page whose sign-in ended elsewhere says the sign-in ended (INC-1274) uf:S18.10 | mobile-360 | 92.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 82.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 79.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 75.8 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 72.0 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.7 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 69.1 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 63.5 s |
