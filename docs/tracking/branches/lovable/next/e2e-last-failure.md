# Last E2E failure (auto-generated — do not edit by hand)

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47556365386
- Commit: `37caed7ad76fde5989a666e811b3083dbc6487ab`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-0506b08bc136… (0 read)
- Repeat: 17 of 17 tests repeated — specs directly changed 2/2, importers of a changed helper 0/0; budget 987 s
- Measured lane spread (DEC-375 b): mean 529 s, largest 601 s (lane 1, +14 %); within the 25 % limit
- Written (UTC): 2026-12-05T19:13:52.294Z
- Passed: 2968 · Skipped: 427 · Failed: 4
- Gating failures: 4 · STAGING-SINK (INC-1175, still gating): 0
- Flaky (passed on retry, DEC-030, non-gating): 0
- Post-test errors (DEC-059, non-gating): smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat
- Sources without results: none
- Errors outside any test (INC-589): none

## Gating failures

### legal-admin.spec.ts › Admin Legal › LGA-1 Legal cards, facts and the permission-gated admin menu

- Source: `shard 9`
- Project: `mobile-360`

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  257 |     await expect(page.getByTestId("legal-fact-providers")).toHaveCount(0);
  258 |     // The shared admin rail has viewport twins; inspect their href census, not a prefix .first().
> 259 |     expect(await page.locator('a[href="/admin/legal"]').count()).toBeGreaterThan(0);
      |                                                                  ^
  260 |     const admin = await leaseUser();
  261 |     await grantRole(admin.id, "admin");
  262 |     await signInStaff(page, admin);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-admin.spec.ts:259:66
```

Context:

```text
          - listitem [ref=e537]:
            - generic [ref=e538]: About
          - listitem [ref=e539]:
            - generic [ref=e540]: Contact
      - navigation "Help" [ref=e541]:
        - heading "Help" [level=2] [ref=e542]
        - list [ref=e543]:
          - listitem [ref=e544]:
            - generic [ref=e545]: Safety
      - navigation "Legal" [ref=e546]:
        - heading "Legal" [level=2] [ref=e547]
        - list [ref=e548]:
          - listitem [ref=e549]:
            - link "Terms" [ref=e550] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e551]:
            - link "Privacy" [ref=e552] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e554]: © 2026 ethio.com — All rights reserved.
```
```

### legal-admin.spec.ts › Admin Legal › LGA-1 Legal cards, facts and the permission-gated admin menu

- Source: `shard 9`
- Project: `desktop-1280`

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

  257 |     await expect(page.getByTestId("legal-fact-providers")).toHaveCount(0);
  258 |     // The shared admin rail has viewport twins; inspect their href census, not a prefix .first().
> 259 |     expect(await page.locator('a[href="/admin/legal"]').count()).toBeGreaterThan(0);
      |                                                                  ^
  260 |     const admin = await leaseUser();
  261 |     await grantRole(admin.id, "admin");
  262 |     await signInStaff(page, admin);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-admin.spec.ts:259:66
```

Context:

```text
          - listitem [ref=e424]:
            - generic [ref=e425]: About
          - listitem [ref=e426]:
            - generic [ref=e427]: Contact
      - navigation "Help" [ref=e428]:
        - heading "Help" [level=2] [ref=e429]
        - list [ref=e430]:
          - listitem [ref=e431]:
            - generic [ref=e432]: Safety
      - navigation "Legal" [ref=e433]:
        - heading "Legal" [level=2] [ref=e434]
        - list [ref=e435]:
          - listitem [ref=e436]:
            - link "Terms" [ref=e437] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e438]:
            - link "Privacy" [ref=e439] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e441]: © 2026 ethio.com — All rights reserved.
```
```

### legal-admin.spec.ts › Admin Legal › LGA-17 an overdue review: the card says overdue and the admin menu's Legal entry carries the mark for its own reader; a review clears both; a person without legal:view is refused

- Source: `shard 9`
- Project: `desktop-1280`

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
--- further error 1 ---
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate

  827 |     await expect(block.getByTestId("legal-review-overdue")).toBeVisible();
  828 |     let scope = await openRailScope(page);
> 829 |     await expect.poll(() => scope.locator(marked).count()).toBeGreaterThan(0);
      |     ^
  830 |     const rows = scope.locator(marked);
  831 |     for (let i = 0; i < (await rows.count()); i++)
  832 |       await expect(rows.nth(i).getByTestId("rail-alert")).toHaveCount(1);
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/legal-admin.spec.ts:829:5
```

Context:

```text
          - listitem [ref=e450]:
            - generic [ref=e451]: About
          - listitem [ref=e452]:
            - generic [ref=e453]: Contact
      - navigation "Help" [ref=e454]:
        - heading "Help" [level=2] [ref=e455]
        - list [ref=e456]:
          - listitem [ref=e457]:
            - generic [ref=e458]: Safety
      - navigation "Legal" [ref=e459]:
        - heading "Legal" [level=2] [ref=e460]
        - list [ref=e461]:
          - listitem [ref=e462]:
            - link "Terms" [ref=e463] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e464]:
            - link "Privacy" [ref=e465] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e467]: © 2026 ethio.com — All rights reserved.
```
```

### menu-rows.spec.ts › ROWS-E2 the admin menu from 768 px fits at 32 px or more, or scrolls with a visible scrollbar

- Source: `shard 16`
- Project: `desktop-1280`

```text
Error: ROWS-E2 a panel row equals a rail row

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 1
Received:    36
--- further error 1 ---
Error: ROWS-E2 a panel row equals a rail row

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 1
Received:    36

  212 |           Math.abs(row - railRow),
  213 |           "ROWS-E2 a panel row equals a rail row",
> 214 |         ).toBeLessThanOrEqual(1);
      |           ^
  215 |       await page.mouse.move(900, height - 20);
  216 |       await expect(page.getByTestId("submenu-panel")).toHaveCount(0);
  217 |     }
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/menu-rows.spec.ts:214:11
```

Context:

```text
            - listitem [ref=e264]:
              - generic [ref=e265]: Safety
        - navigation "Legal" [ref=e266]:
          - heading "Legal" [level=2] [ref=e267]
          - list [ref=e268]:
            - listitem [ref=e269]:
              - link "Terms" [ref=e270] [cursor=pointer]:
                - /url: /terms
            - listitem [ref=e271]:
              - link "Privacy" [ref=e272] [cursor=pointer]:
                - /url: /privacy
      - paragraph [ref=e274]: © 2026 ethio.com — All rights reserved.
  - region "Listings" [ref=e275]:
    - list [ref=e276]:
      - listitem [ref=e277]:
        - link "All listings" [ref=e278] [cursor=pointer]:
          - /url: /admin/listings
          - img [ref=e280]
          - generic [ref=e282]: All listings
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

62 line(s), 27 message(s): 0 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `categories badHeader` (quiet) | 4 | shard 7, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 7, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 13 |
| `definitions wrongFile` (quiet) | 4 | shard 13 |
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

Off the allowlist: none.

## Accessibility (DEC-084, gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

142 page×project check(s): serious=0 critical=0 — home mobile-360 serious=0 critical=0 · auth mobile-360 serious=0 critical=0 · wizard-1 mobile-360 serious=0 critical=0 · wizard-3 mobile-360 serious=0 critical=0 · wizard-5 mobile-360 serious=0 critical=0 · home desktop-1280 serious=0 critical=0 · auth desktop-1280 serious=0 critical=0 · wizard-1 desktop-1280 serious=0 critical=0 · wizard-3 desktop-1280 serious=0 critical=0 · wizard-5 desktop-1280 serious=0 critical=0 · FCR-70 mobile serious=0 critical=0 · FCR-70 desktop serious=0 critical=0 · FCR-20 mobile serious=0 critical=0 · FCR-20 desktop serious=0 critical=0 · FCR-21 mobile serious=0 critical=0 · FCR-21 desktop serious=0 critical=0 · FCR-22 mobile serious=0 critical=0 · FCR-22 desktop serious=0 critical=0 · FCR-71 mobile serious=0 critical=0 · FCR-71 desktop serious=0 critical=0 · FCR-23 mobile serious=0 critical=0 · FCR-23 desktop serious=0 critical=0 · FCR-24 mobile serious=0 critical=0 · FCR-72 mobile serious=0 critical=0 · FCR-24 desktop serious=0 critical=0 · FCR-72 desktop serious=0 critical=0 · FCR-25 mobile serious=0 critical=0 · FCR-25 desktop serious=0 critical=0 · FCR-26 mobile serious=0 critical=0 · FCR-26 desktop serious=0 critical=0 · FCR-73 mobile serious=0 critical=0 · FCR-73 desktop serious=0 critical=0 · FCR-77 mobile serious=0 critical=0 · FCR-77 desktop serious=0 critical=0 · FCR-78 mobile serious=0 critical=0 · FCR-78 desktop serious=0 critical=0 · FCR-79 mobile serious=0 critical=0 · FCR-79 desktop serious=0 critical=0 · FCR-80 mobile serious=0 critical=0 · FCR-80 desktop serious=0 critical=0 · FCR-81 mobile serious=0 critical=0 · FCR-81 desktop serious=0 critical=0 · FCR-83 mobile serious=0 critical=0 · FCR-83 desktop serious=0 critical=0 · FCR-84 mobile serious=0 critical=0 · FCR-84 desktop serious=0 critical=0 · FCR-85 mobile serious=0 critical=0 · FCR-85 desktop serious=0 critical=0 · FCR-86 mobile serious=0 critical=0 · FCR-86 desktop serious=0 critical=0 · FCR-40 mobile serious=0 critical=0 · FCR-40 desktop serious=0 critical=0 · FCR-41 mobile serious=0 critical=0 · FCR-41 desktop serious=0 critical=0 · FCR-1 mobile serious=0 critical=0 · FCR-1 desktop serious=0 critical=0 · FCR-2 mobile serious=0 critical=0 · FCR-2 desktop serious=0 critical=0 · FCR-3 mobile serious=0 critical=0 · FCR-3 desktop serious=0 critical=0 · FCR-4 mobile serious=0 critical=0 · FCR-4 desktop serious=0 critical=0 · FCR-5 mobile serious=0 critical=0 · FCR-5 desktop serious=0 critical=0 · FCR-6 mobile serious=0 critical=0 · FCR-6 desktop serious=0 critical=0 · FCR-7 mobile serious=0 critical=0 · FCR-7 desktop serious=0 critical=0 · FCR-8 mobile serious=0 critical=0 · FCR-8 desktop serious=0 critical=0 · FCR-9 mobile serious=0 critical=0 · FCR-9 desktop serious=0 critical=0 · FCR-10 mobile serious=0 critical=0 · FCR-10 desktop serious=0 critical=0 · FCR-11 mobile serious=0 critical=0 · FCR-11 desktop serious=0 critical=0 · FCR-12 mobile serious=0 critical=0 · FCR-12 desktop serious=0 critical=0 · FCR-13 mobile serious=0 critical=0 · FCR-13 desktop serious=0 critical=0 · FCR-82 mobile serious=0 critical=0 · FCR-82 desktop serious=0 critical=0 · FCR-42 mobile serious=0 critical=0 · FCR-42 desktop serious=0 critical=0 · FCR-43 mobile serious=0 critical=0 · FCR-43 desktop serious=0 critical=0 · FCR-44 mobile serious=0 critical=0 · FCR-44 desktop serious=0 critical=0 · FCR-50 mobile serious=0 critical=0 · FCR-50 desktop serious=0 critical=0 · FCR-51 mobile serious=0 critical=0 · FCR-51 desktop serious=0 critical=0 · FCR-52 mobile serious=0 critical=0 · FCR-52 desktop serious=0 critical=0 · FCR-53 mobile serious=0 critical=0 · FCR-53 desktop serious=0 critical=0 · FCR-54 mobile serious=0 critical=0 · FCR-54 desktop serious=0 critical=0 · FCR-55 mobile serious=0 critical=0 · FCR-55 desktop serious=0 critical=0 · FCR-56 mobile serious=0 critical=0 · FCR-56 desktop serious=0 critical=0 · FCR-57 mobile serious=0 critical=0 · FCR-57 desktop serious=0 critical=0 · FCR-58 mobile serious=0 critical=0 · FCR-58 desktop serious=0 critical=0 · FCR-60 mobile serious=0 critical=0 · FCR-60 desktop serious=0 critical=0 · FCR-61 mobile serious=0 critical=0 · FCR-61 desktop serious=0 critical=0 · FCR-62 mobile serious=0 critical=0 · FCR-62 desktop serious=0 critical=0 · FCR-63 mobile serious=0 critical=0 · FCR-63 desktop serious=0 critical=0 · FCR-65 mobile serious=0 critical=0 · FCR-65 desktop serious=0 critical=0 · FCR-66 mobile serious=0 critical=0 · FCR-66 desktop serious=0 critical=0 · FCR-67 mobile serious=0 critical=0 · FCR-67 desktop serious=0 critical=0 · FCR-30 mobile serious=0 critical=0 · FCR-30 desktop serious=0 critical=0 · FCR-31 mobile serious=0 critical=0 · FCR-31 desktop serious=0 critical=0 · FCR-32 mobile serious=0 critical=0 · FCR-32 desktop serious=0 critical=0 · FCR-33 mobile serious=0 critical=0 · FCR-33 desktop serious=0 critical=0 · FCR-34 mobile serious=0 critical=0 · FCR-34 desktop serious=0 critical=0 · FCR-35 mobile serious=0 critical=0 · FCR-35 desktop serious=0 critical=0 · FCR-36 mobile serious=0 critical=0 · FCR-36 desktop serious=0 critical=0 · FCR-37 mobile serious=0 critical=0 · FCR-37 desktop serious=0 critical=0 · FCR-74 mobile serious=0 critical=0 · FCR-74 desktop serious=0 critical=0 · FCR-75 mobile serious=0 critical=0 · FCR-75 desktop serious=0 critical=0 · FCR-76 mobile serious=0 critical=0 · FCR-76 desktop serious=0 critical=0

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-05T18:57:46.468Z | 6.3 min |
| email | 2026-12-05T18:58:30.528Z | 0.3 min |
| webkit | 2026-12-05T18:58:06.711Z | 14.7 min |
| shard 1 | 2026-12-05T18:58:02.255Z | 10.0 min |
| shard 2 | 2026-12-05T18:57:14.251Z | 8.8 min |
| shard 3 | 2026-12-05T18:58:06.982Z | 9.3 min |
| shard 4 | 2026-12-05T18:57:46.647Z | 9.0 min |
| shard 5 | 2026-12-05T18:58:24.198Z | 9.9 min |
| shard 6 | 2026-12-05T18:57:48.784Z | 8.6 min |
| shard 7 | 2026-12-05T18:57:55.414Z | 8.9 min |
| shard 8 | 2026-12-05T18:57:42.125Z | 9.3 min |
| shard 9 | 2026-12-05T18:57:19.433Z | 8.4 min |
| shard 10 | 2026-12-05T18:59:16.732Z | 7.8 min |
| shard 11 | 2026-12-05T18:59:44.491Z | 9.0 min |
| shard 12 | 2026-12-05T18:57:03.301Z | 7.5 min |
| shard 13 | 2026-12-05T18:57:27.815Z | 7.6 min |
| shard 14 | 2026-12-05T19:01:56.372Z | 7.8 min |
| shard 15 | 2026-12-05T18:57:56.593Z | 9.1 min |
| shard 16 | 2026-12-05T18:58:09.928Z | 9.9 min |
| repeat | 2026-12-05T18:57:40.638Z | 13.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `shell.spec.ts` | 234 | 11.2 min | shard 1 |
| `admin-services.spec.ts` | 110 | 8.9 min | smoke, shard 12, repeat |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 8.5 min | shard 4 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.4 min | shard 5 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.0 min | shard 3 |
| `admin-shell.spec.ts` | 60 | 7.8 min | shard 8, repeat |
| `failure-crawl-admin-system.spec.ts` | 18 | 7.5 min | shard 2 |
| `dialogs.spec.ts` | 36 | 7.4 min | webkit, shard 16 |
| `admin-listings.spec.ts` | 82 | 7.1 min | webkit, shard 6 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 6.6 min | shard 11 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 15 |
| `admin-screening.spec.ts` | 64 | 6.1 min | webkit, shard 9 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.0 min | shard 8 |
| `admin-categories-console.spec.ts` | 34 | 6.0 min | shard 16 |
| `auth-signout.spec.ts` | 48 | 5.9 min | webkit, shard 14 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 12 |
| `photo-pipeline.spec.ts` | 74 | 5.8 min | webkit, shard 5 |
| `post-wizard-place.spec.ts` | 40 | 5.5 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.1 min | webkit, shard 13 |
| `import-security.spec.ts` | 36 | 5.0 min | shard 13 |
| `ad-page.spec.ts` | 104 | 4.8 min | webkit, shard 2 |
| `post-wizard-specs.spec.ts` | 82 | 4.7 min | shard 10 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 4.4 min | shard 7 |
| `admin-attributes-links.spec.ts` | 34 | 4.2 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.1 min | shard 12 |
| `viewing-place.spec.ts` | 22 | 4.1 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 4.1 min | shard 8 |
| `post-wizard-where.spec.ts` | 32 | 4.0 min | shard 4 |
| `admin-monetisation.spec.ts` | 34 | 4.0 min | smoke, shard 11 |
| `admin-translations-governance.spec.ts` | 24 | 3.9 min | smoke, shard 2 |
| `admin-attributes-editor.spec.ts` | 36 | 3.9 min | shard 11 |
| `post-wizard-category.spec.ts` | 54 | 3.9 min | webkit, shard 6 |
| `failure-crawl-public.spec.ts` | 28 | 3.7 min | shard 3 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 6 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 10 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.5 min | shard 1 |
| `posting-routes.spec.ts` | 80 | 3.4 min | shard 15 |
| `post-wizard-pricing.spec.ts` | 52 | 3.4 min | shard 9 |
| `legal-admin.spec.ts` | 48 | 3.4 min | shard 9 |
| `mfa-stepup.spec.ts` | 28 | 3.3 min | webkit, shard 14 |
| `sage-ad-page.spec.ts` | 34 | 3.0 min | webkit, shard 16 |
| `admin-countries.spec.ts` | 20 | 3.0 min | smoke, shard 5 |
| `admin-attributes-safety.spec.ts` | 18 | 2.9 min | shard 7 |
| `post-wizard-resets.spec.ts` | 34 | 2.7 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.5 min | shard 1 |
| `admin-translations-data.spec.ts` | 10 | 2.4 min | shard 3 |
| `failure-crawl-member-account.spec.ts` | 16 | 2.3 min | shard 11 |
| `sage-tiers.spec.ts` | 52 | 2.3 min | webkit, shard 3 |
| `legal-certify.spec.ts` | 48 | 2.2 min | shard 9 |
| `admin-audit.spec.ts` | 18 | 2.2 min | shard 12 |
| `admin-guides.spec.ts` | 14 | 1.9 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 10 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 7 |
| `admin-attributes-import.spec.ts` | 40 | 1.6 min | shard 13 |
| `one-line-slots-admin.spec.ts` | 10 | 1.5 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.4 min | webkit, shard 6 |
| `my-listings-promote.spec.ts` | 10 | 1.4 min | shard 7 |
| `screening-pipeline.spec.ts` | 42 | 1.4 min | smoke, shard 5 |
| `user-guides.spec.ts` | 18 | 1.2 min | shard 15 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 5 |
| `staff-gate.spec.ts` | 6 | 1.2 min | shard 13 |
| `press.spec.ts` | 22 | 1.1 min | shard 14 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 16 |
| `legal-doors.spec.ts` | 34 | 1.1 min | smoke, shard 1 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 4 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 8 |
| `phone-frame.spec.ts` | 18 | 1.0 min | shard 13 |
| `sage-cards.spec.ts` | 40 | 1.0 min | webkit, shard 12 |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 13 |
| `locations-tree.spec.ts` | 8 | 0.9 min | shard 6 |
| `posting-routes-catalog.spec.ts` | 18 | 0.9 min | shard 15 |
| `settings.spec.ts` | 16 | 0.9 min | shard 3 |
| `layout.spec.ts` | 18 | 0.9 min | webkit, shard 1 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 4 |
| `permissions-move.spec.ts` | 6 | 0.6 min | shard 14 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 6 |
| `supabase-door.spec.ts` | 12 | 0.6 min | shard 16 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 3 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 3 |
| `legal-accept.spec.ts` | 12 | 0.5 min | shard 11 |
| `auth-caller-gates.spec.ts` | 8 | 0.5 min | shard 1 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 13 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 6 |
| `breadcrumbs.spec.ts` | 6 | 0.4 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 4 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 14 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 5 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 15 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 10 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 2 |
| `auth-reset.spec.ts` | 7 | 0.4 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 14 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 12 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 2 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 6 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 11 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 9 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 10 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `rbac.spec.ts` | 6 | 0.2 min | shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 8 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 4 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 12 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 8 |
| `menu-rows.spec.ts` | 6 | 0.2 min | smoke, shard 16 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 15 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 7 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 15 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 1 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 7 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 6 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 9 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 5 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 11 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 3 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 4 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 14 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 7 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 9 |
| `fonts.spec.ts` | 2 | 0.1 min | shard 1 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 12 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 2 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 10 |
| `geo.spec.ts` | 10 | 0.0 min | shard 5 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 16 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 284.9 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 126.2 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 118.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 109.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 96.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 90.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 80.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 80.0 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 73.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 68.0 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 67.8 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 65.0 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 62.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 60.9 s |

## Post-test errors: smoke

smoke: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 1, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 6 user(s) owned by process 47556365386-localproof
```

## Post-test errors: email

email: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 1 (pool 0, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-email
```

## Post-test errors: webkit

webkit: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 2, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 4 user(s) owned by process 47556365386-local-webkit
```

## Post-test errors: shard 1

shard 1: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 7 (pool 4, fresh 3)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-1
```

## Post-test errors: shard 2

shard 2: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-2
```

## Post-test errors: shard 3

shard 3: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-3
```

## Post-test errors: shard 4

shard 4: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47556365386-local-4
```

## Post-test errors: shard 5

shard 5: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 53 (pool 4, fresh 49)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 51 user(s) owned by process 47556365386-local-5
```

## Post-test errors: shard 6

shard 6: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 14 (pool 4, fresh 10)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 11 user(s) owned by process 47556365386-local-6
```

## Post-test errors: shard 7

shard 7: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 9 (pool 4, fresh 5)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47556365386-local-7
```

## Post-test errors: shard 8

shard 8: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 5 (pool 3, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-8
```

## Post-test errors: shard 9

shard 9: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-9
```

## Post-test errors: shard 10

shard 10: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 6 (pool 4, fresh 2)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 3 user(s) owned by process 47556365386-local-10
```

## Post-test errors: shard 11

shard 11: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 10 (pool 4, fresh 6)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 7 user(s) owned by process 47556365386-local-11
```

## Post-test errors: shard 12

shard 12: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 18 (pool 4, fresh 14)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 15 user(s) owned by process 47556365386-local-12
```

## Post-test errors: shard 13

shard 13: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 29 (pool 4, fresh 25)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 37 user(s) owned by process 47556365386-local-13
```

## Post-test errors: shard 14

shard 14: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 33 (pool 3, fresh 30)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 47 user(s) owned by process 47556365386-local-14
```

## Post-test errors: shard 15

shard 15: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 12 (pool 4, fresh 8)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 23 user(s) owned by process 47556365386-local-15
```

## Post-test errors: shard 16

shard 16: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 8 (pool 4, fresh 4)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 5 user(s) owned by process 47556365386-local-16
```

## Post-test errors: repeat

repeat: every test's verdict stands — these lines were printed OUTSIDE any test (fixture teardown / process exit) and are non-gating.

```text
[e2e:teardown] accounts signed in this run: 3 (pool 2, fresh 1)
[e2e:teardown] transport retries this run: 0 (by method: none; by code: none; ran out: 0)
[e2e:teardown] deleted 2 user(s) owned by process 47556365386-local-repeat
[e2e:teardown] accounts signed in this run: 2 (pool 1, fresh 1)
```

## Server errors: shard 9

No `[ssr-error]` lines in the `shard 9` log (or no log was uploaded).

## Client errors: shard 9

No `[client-error]` lines in the `shard 9` log (or no log was uploaded).

## Server errors: shard 16

No `[ssr-error]` lines in the `shard 16` log (or no log was uploaded).

## Client errors: shard 16

No `[client-error]` lines in the `shard 16` log (or no log was uploaded).
