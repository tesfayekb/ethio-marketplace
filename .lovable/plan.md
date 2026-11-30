# L6 — the screen findings of the foundation close (plan only)

Base: lovable/next = dev c2e4f24fd. Dev CI (last completed, ci-status.md): 49e9798 SUCCESS; e2e-last-failure.md: run 46401877983 on c2e4f24fd ran no lanes (tree proven by 46398393024).

## Items 1–9

**1 INC-1374 (preview card onto ListingDetail).** `listing-preview.tsx` is mounted by `wizard.tsx:1069` and `step-review.tsx:700`; both already open `PreviewSheet` (full `ListingDetail`). Proposal: `ListingDetail` gains one prop `compact` (B3: extend by props) drawing cover, title, price, deal, places, specs and channels from its own sections; `ListingPreview` becomes a thin mount `<ListingDetail compact …/>`; allowlist line `listing-detail.census.test.ts:34` goes; `MOUNTS` gains `listing-preview.tsx` (ADV-1). Test ids kept (C9): compact mode emits the `post-review-*` ids read by e2e.
**2 INC-1365 (places read).** `listing-detail.tsx:318-323`: a failed tree leaves `placesPending` true for ever. Fix: `tree.failed && names missing` → `FailureNotice size="line"` testid `listing-detail-places-failed`, retry `tree.retry`, visible at 360.
**3 INC-1375 (photo sizes).** `PHOTO_ROW_SELECT` gains `width,height`; `photoRowOf`/`DraftPhotoRow` carry them; `galleryPhotos` already uses them.
**4 INC-1368.** Guide part key `methods` → `signIn` in `settings.tsx:135`; new key `settings.guide.part.signIn`; old key retired (no reader outside locales).
**5 INC-1373.** `featureOff` gets words in `TRANSLATION_REFUSALS` and `CATEGORY_REFUSALS`.
**6 INC-1385.** New `src/lib/static-json.ts` (readStaticJson, types); `route-client.ts` loses it; `use-translations.ts:4` imports the new module; census skip list (`route-client.test.ts:147`) names it.
**7 ACT-034.** Returns to you. No build stamp exists (`rg import.meta.env` finds only DEV/SSR/VITE_SUPABASE_*/VITE_E2E). A version needs a `define` or `VITE_*` value in `vite.config.ts` (build config), fed by the host's commit. Not in my files.
**8 INC-1394.** `scripts/conformance/slow-tests.ts` + `.test.ts`: limit 2500 ms (half vitest's 5000 ms default timeout), measured as vitest's per-test `result.duration` from a JSON report of the component-test run. The report must be written by the component-test job (`--reporter=json --outputFile`), which is `.github/**`/`package.json` (NEVER). Running the suite inside the census would double CI time. Census half is mine; the wiring returns to you.
**9 Overview Markets.** `locations-overview.tsx` uses `useAdminMarkets` (`use-countries.ts:39`, `admin_markets`, the existing service; no new call), gated `mayCall({door:"admin_markets"})`; value `open · planned · paused`. Words: **Market** = a country the site serves (the readiness registry, `admin_markets`); **Price region** = monetisation's per-country price record (`market_settings`, Monetisation › Markets, `admin.monetisation.markets.title`). Rename is proposed only, not built.

## Census

- **consumers** — 1: listing-preview.tsx, preview/listing-detail.tsx, listing-detail.census.test.ts, new preview/listing-detail-compact.test.tsx, step-review.test.tsx (kept). 2: listing-detail.tsx, new preview/listing-detail-places-failed.test.tsx, failure-crawl-allowlist.txt. 3: posting-service.ts, new preview/photo-gallery-sizes.test.tsx (owner read; staff blocked, see premises). 4: settings.tsx, en-guide.ts, am-guide.ts, settings-states.test.tsx. 5: translations-service.ts, category-refusals.ts, their tests. 6: src/lib/static-json.ts (+ static-json.test.ts, cases moved from route-client.census.test.ts:128-160), route-client.ts, use-translations.ts, scripts/conformance/route-client.test.ts. 8: scripts/conformance/slow-tests{,.test}.ts. 9: locations-overview.tsx, locations-overview-states.test.tsx, en/am-admin.ts.
- **definition** — ad-drawing screens: l.$slug.tsx, my-listing-page.tsx, admin-listings/listing-page.tsx, preview-sheet.tsx (ADV-1) + listing-preview.tsx; feed `ListingCard` is a card, not the ad view. Failed reads on the ad view: place tree (item 2), map (has its notice, listing-detail-map-failed.test), counts (allowlist line 39, own words), section bar offset (logOnDemandFailure, layout only). Galleries: ListingDetail's PhotoGallery via owner read, staff door, public read. featureOff screens: wizard writing help (done), background removal (`post.photos.background.off`, done), translations translate, categories generate-image and suggest-icon; name-check catch-up is a job. readStaticJson: one reader. No difference beyond the task's files.
- **lists** — user-facing rows: A21.2 rewording, a row for the places notice, A-row for each AI-off line (you give ids). Strings: en-guide/am-guide, en-admin/am-admin. Census line 34 goes. route-budgets.mjs: every page −~117 B shared-shell (item 6); ceilings only by your measurement.
- **old-file-readers** — `rg -n "post-review-(preview|title|price|deal-size|deal-term|places|description|specs|spec|channels)\b" src e2e scripts`: e2e/post-wizard-specs.spec.ts:1775,1953,2170; post-wizard-category.spec.ts:666,705; post-wizard-pricing.spec.ts:1177-1183; post-wizard-place.spec.ts:615,617,745; step-review.test.tsx:109. `rg -n "settings.guide.part.methods"`: en-guide.ts:191, am-guide.ts:168 only. `rg -n "settings-guide-part-methods"`: none.
- **second-readers** — PHOTO_ROW_SELECT: posting-service.ts:418, use-edit-draft.ts:152. readStaticJson: route-client.census.test.ts, use-translations.ts:411. appVersion: schemas/error-report.ts:43, server/error-reports.ts, admin-errors pages/service, tests.
- **chunk-graph** — static-json.ts lands in the translations console's chunk; shared-shell.js shrinks on every page. Item 9 and 5 stay in admin chunks; item 1 may move listing-detail weight onto the wizard chunk (measured by you).
- **environments** — 360/768/1280; no database change.
- **mechanisms** — ListingDetail (extended by a prop), FailureNotice, readRefusal family words, galleryPhotos width rule, route client + new static-json seam, error-report sender (untouched), kit.ts `walkFiles`/`readAllowlist`.
- **premises** — (a) Item 3 staff read is NOT `PHOTO_ROW_SELECT`: it is door `admin_listing_photos` (posting-service.ts:539; migration 20261123020700 returns no width/height). Staff galleries need a SQL change — Cursor's. (b) Item 4 needs a part-key rename, which changes the guide test id `settings-guide-part-methods` (no reader; C9). (c) Item 2 on /l/$slug: names come from the server; the tree only feeds the maps query, so no notice there (allowlist line 29 stays with reason). (d) Item 6 needs a census skip-list line. OPEN: item 7's version.
- **callee-codes** — translate: featureOff (new words), providerUnavailable, languageNotAssigned, badShape…badItem, rateLimited, permission/stepUp (existing words). Categories images: featureOff (new), providerUnavailable, unknownCategory, badShape, rateLimited, provider 4xx (existing words or the step line).
- **whole-app-calls** — none new; item 9 uses `useAdminMarkets`.
- **findings** — translate/category providerUnavailable reads generic words (translations-service.ts:465); errors-page groups null app versions (errors-page.tsx:368).
- **gate-reach** — no gate changes.
- **user-cases** — review card (title, price, deal, places, specs, photos-soon) → LPV-1..4; places failed + Refresh → ADPF-1,2; owner gallery srcset widths → GALW-1; guide line → SGG-1; AI off on translate/icon/image → AIOFF-1..3; static read → STJ-1..4; slow census → SLOW-1,2; Markets tile states → OVM-1..3, UFA-62 rewritten. All at 360/768/1280 by component tests; e2e is Cursor's.
- **queued** — hits only in reports: cursor-bundle-8b.report.md:367,774,966 (ACT-034), cursor-bundle-c2a.report.md:7,247,286 (INC-1394); none in briefs or roadmap.md.

## New keys (English only)
- `settings.guide.part.signIn`: "Password: add or remove your password. A linked account is shown and can be removed."
- `admin.translations.error.featureOff`: "Machine translation is switched off for now."
- `admin.categories.error.iconFeatureOff`: "Icon suggestions are switched off for now."
- `admin.categories.error.imageFeatureOff`: "Picture generation is switched off for now."
- `admin.overview.markets.caption.markets`: "Open · planned · paused"
- `admin.overview.placesFailed`: none (FailureNotice's own words).

## Conflicts and questions
1. Item 1: `compact` prop on ListingDetail, or replace the review card with the full ListingDetail?
2. Item 3 staff half and item 7 and item 8's report wiring return to you.
3. Item 4: accept the guide test-id change?
4. Item 2: keep allowlist line 29 for /l/$slug?
5. Category images: one featureOff word for both tools, or two keys as listed?
