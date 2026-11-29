# L2 — one button, one loading state, one ad view, footer actions, gallery widths

Base read: `lovable/next = dev c20e38de1`. Plan only; build after the ruling, from the dev that holds 8c-3c.

## Part 1 — One button (INC-899)

Command: `git grep -c "<button" HEAD -- 'src/*.tsx' ':!src/components/ui/*' ':!*.test.tsx'` on c20e38de1 → **128 in 36 files** (same as yours):
app-shell 3 · language-switcher 1 · searchable-picker 1 · shell/app-header 4 · shell/app-rail 4 · shell/bottom-bar 1 · shell/data-table 1 · shell/date-field 2 · shell/filter-choices 1 · shell/impersonation-notice 2 · shell/location-selector 1 · shell/panel-header 1 · shell/panel-tabs 1 · shell/theme-toggle 1 · admin-locations/location-form-fields 1 · admin-monetisation/product-name-toggle 1 · admin/impersonation/impersonation-banner 1 · posting/catalog-words 1 · posting/field 1 · posting/map/map-pin-dropper 1 · posting/phone-number-field 1 · posting/photo-editor 2 · posting/preview/photo-gallery 6 · posting/step-category 6 · step-details 2 · step-photos 10 · step-pricing 2 · step-review 7 · step-specifications 5 · step-where 9 · step-who 7 · wizard 8 · routes/auth 12 · auth_.callback 3 · auth_.reset 3 · settings 15.

Variant rule (draws as today): each button's existing classes are kept as `className` on `Button variant="ghost"` (no fill) or `variant="link"` (text links), `size` = `touch` where the class already sets ≥44 px, otherwise the size whose height matches; `type` stays explicit. A per-line table (file:line → variant/size) is produced in the build commit message's body and the report, from the census output; no visual change accepted — any button whose base classes Button cannot neutralise becomes a STOP item.

Not-a-button candidates (allowlist lines `key | reason | until`):
- `searchable-picker.tsx:52` — `role="option"`, a listbox row.
- `shell/panel-tabs.tsx:67` — `role="tab"`.
- `shell/date-field.tsx:121,141` — field trigger styled as an input / its clear.
- `shell/location-selector.tsx:86` — field trigger styled as an input.
- `posting/phone-number-field.tsx:206` — country-code field trigger.
- `posting/field.tsx:89` — field-level control inside the Field primitive (read at build; allowlist only if it is an input-styled trigger).
- `shell/filter-choices.tsx:49` — chip toggle (`aria-pressed`) inside a filter; read at build.
- `posting/photo-editor.tsx` crop/photo hit areas and `photo-gallery.tsx` thumbs/swipe surfaces, if they are image hit-areas rather than buttons styled as buttons.
- `step-review.tsx` / `step-*` choice tiles that carry `role="radio"`-style semantics, if any (census decides).

Mechanism guard: `src/components/ui/button.census.test.ts` (RBC-1 no raw `<button` outside `src/components/ui/` except allowlist; RBC-2 planted raw button is refused; RBC-3 stale/expired allowlist line fails).

Tests that find a control by tag (by `querySelector("button")` etc.), kept byte for byte, named here: `shell/block-guide.test.tsx`, `shell/columns-button.test.tsx`, `ui/dialog-parts.test.tsx`, `admin-monetisation/monetisation-page.test.tsx`. Button still renders `<button>`, so they hold.

Files: the 36 above (minus allowlisted lines) + the census test. `src/routes/auth*.tsx` are screen files (not `src/features/auth/`) — confirm in the ruling they are in scope.

## Part 2 — One loading state

Inventory (rg of `<Spinner`, `<Skeleton`, `animate-pulse`, `t("…loading…")` in `.tsx`, tests excluded): **98 sites in 72 files**. Key families:
- Spinner: `marketplace/feed.tsx:238,250,319`, `shell/guide-sheet.tsx:105`, `shell/strings-layer-gate.tsx:54`, `posting/step-review.tsx:535` (an inline "checking" spinner on a button — an action's busy state, not a screen's loading; allowlist).
- Skeleton + sr-only: `shell/chart-frame.tsx:109`, `shell/detail-panel.tsx:48`, `shell/stat-card.tsx:66`; hand pulse `shell/app-rail.tsx:700,706`.
- Text `<p>{t("…loading")}</p>`: account-overview:135, saved-page:92, admin-ai (ai-calls:141, ai-page:254, ai-spend-days:80), admin-attributes (589, 757, dialog 281), admin-categories (1109, dialogs 918, image 246), admin-countries (345, verbs 225), admin-errors (155, 48), admin-listings (listing-page 218,1037; listing-photos 97; listing-settings 173; listings-page 672; tier-dialog 157), admin-locations 452, admin-monetisation (180, 367), admin-screening (name-checks 233, photo-changes 109, photo-reviews 119, screening-page 745), audit 343, impersonation-view 287, legal (editor-form 168, editor 25, page 42/325, version-view 51/191, user-legal-card 45), roles (detail 34, list 236), translations (data-scope 251, delete-language 122, history-drawer 136, language-picker 56, languages-page 653), shell/location-selector 279, and the rest of the 98 listed in the build's census output.

Mechanism proposed: `src/components/ui/loading-state.tsx` — `LoadingState({ label, shape })`, `role="status"`, sr-only translated label, `shape` = `"line" | "block" | "rows" | "spinner"` drawn from `Skeleton`/`Spinner`; `FeedFallback` and the Skeleton-based `detail-panel`/`stat-card`/`chart-frame` stay as sized shapes and are its named shaped callers (they already hold the box). Labels stay the existing keys — no new strings.

Guard: `src/components/ui/loading-state.census.test.ts` (LST-1 no `<Spinner`/`<Skeleton`/`animate-pulse`/`t("…loading")` paragraph outside the mechanism and its allowlist; LST-2 planted one refused; LST-3 stale line fails).

Out of my lane, allowlisted with reason: `src/features/auth/**` loading sites (none found by the rg in auth; will re-check), `admin.listings_.$listingId_.edit.tsx` (C1's). Note: `listing-page.tsx`/`screening-page.tsx` are in scope here unless the ruling says Cursor still holds them.

Risk named: this touches ~72 files; screen tests asserting `getByText("Loading…")` keep passing because the sr-only label keeps the words; any test using `role="status"` counts differently — census at build, STOP if an assertion would change.

## Part 3 — One ad view (D232)

Mounts of `<ListingDetail`: `routes/l.$slug.tsx:291`, `my-listings/my-listing-page.tsx:696`, `admin-listings/listing-page.tsx:589`, `posting/preview/preview-sheet.tsx:63`. No other screen mounts it. Other screens drawing ad sections by themselves (gallery, price/title block, seller card, specifications): rg for `PhotoGallery`, `SellerCard`, spec-list parts outside `posting/preview/` finds none beyond the cards in the feed (a card is not the ad view). Confirmed at build by the census itself.
Guard: `src/features/posting/preview/listing-detail.census.test.ts` (ADV-1 the four mounts exactly; ADV-2 the ad's section parts are imported only by `listing-detail.tsx`; ADV-3 planted screen importing a section is refused). No screen move expected.

## Part 4 — Footer holds only actions (INC-1265)

`<PanelFooter` sites (32): toolbar-panel:87 (`{foot}` prop — the census follows to callers' `foot`), category-modal:81 (`{footer}` prop, same), report-ad-dialog:160, name-checks:340, screening-page:900, screening-reject-dialog:102, legal-editor-form:416, legal-page:480, legal-publish-dialog:163, ai-bulk-bar:349, approve-bar:163, delete-language-dialog:178, pseudo-bar:122, auth/mfa/step-up-dialog:127 (read only), certify-confirm:83, my-listing-page:859, my-listings-page:891, promote-sheet:133, background-dialog:227, category-move-dialog:45, map-pin-dropper:595, photo-editor:357, listing-detail:1432, photo-gallery:442, preview-sheet:69, admin.listings_.$listingId_.edit:146 (C1's — read only), dev.style:668,738,789,819,881,1378.
The children seen are `Button`, `AlertDialogCancel`, `AlertDialogAction`, conditionals of those. The build lists each footer's children in the report; any footer holding text is a finding (not moved unless the ruling says).
Guard: `src/components/ui/dialog-parts-footer.census.test.ts` (PFC-1 every footer's JSX children are actions: Button, AlertDialogAction/Cancel, Link with `buttonVariants`, spacer `<span aria-hidden>`; prop-fed footers checked at their callers; PFC-2 planted footer with `<p>` refused; PFC-3 allowlist hygiene).

## Part 5 — Gallery widths (INC-1122)

`photo-gallery.tsx:274` `srcSetOf` writes `480w / 960w / 1600w` by long edge. `listing_photos` has `width`, `height` (migration 20260917113152, lines 35–36; `types.ts` Row).
Source: `galleryPhotos(rows, links)` in `src/features/posting/photo-links.ts:76`, fed by `view.photos` in `listing-detail.tsx:329`. Change: `GalleryPhoto` gains `width/height: number | null`; `srcSetOf` uses `round(variantLongEdge × width / max(width,height))`; unknown dimensions keep today's values.
Unconfirmed and a precondition: whether the ad readers (public listing JSON, owner and staff readers) return `width`/`height` in each photo row. If they do not, the source is SQL / `src/server` (Cursor's) and Part 5 STOPs with that finding. `photo-links.ts` is `src/features/posting/` — in scope.
Tests: `photo-gallery.test.tsx` new cases GSW-1 portrait (3000×4000 → `360w, 720w`) and GSW-2 landscape (4000×3000 → `480w, 960w`); PP-23 untouched.

## Test ids (checked free in src/, e2e/, scripts/ on c20e38de1)
RBC-1..3, LST-1..3, PFC-1..3, GSW-1..2 free. `ADC-` is taken once, so Part 3 uses ADV-1..3 (verify free at build).

## First download
Part 1 grows every public page that draws a moved button (header, rail, bottom bar, auth, settings, wizard) by Button's import where absent — `/`, `/c/$slug`, `/l/$slug`, `/auth`, `/settings`, `/post`. Part 2 grows pages using `LoadingState` (`/`, `/c/$slug`, admin pages). Part 5 grows `/l/$slug` by bytes only. You measure and give ceiling lines.

## New strings
None.

## Build
One commit per part, checks after each, write-back last from the ruling's base.

## Questions for the ruling
1. `src/routes/auth.tsx`, `auth_.callback.tsx`, `auth_.reset.tsx` in Part 1 scope?
2. Part 2's breadth (72 files) in this task, or a staged subset?
3. Part 5 if the readers do not return dimensions: stop, or ship with fallback only?
